import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export async function POST() {
  try {
    const scriptPath = path.join(process.cwd(), 'scripts', 'precompute_semantic_audio_embeddings.py');
    const venvPath = path.join(process.cwd(), '.venv', 'bin', 'activate');
    
    // Run the Python script to generate semantic audio embeddings
    const command = `source ${venvPath} && python3 ${scriptPath}`;
    
    const { stdout, stderr } = await execAsync(command, {
      cwd: process.cwd(),
      shell: '/bin/bash',
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });
    
    if (stderr && !stderr.includes('UserWarning') && !stderr.includes('FutureWarning')) {
      console.error('Semantic audio embedding generation stderr:', stderr);
    }
    
    // Count how many were generated from stdout
    const lines = stdout.split('\n').filter(line => line.includes('Embedding'));
    const count = lines.length;
    
    return NextResponse.json({ 
      message: `Successfully generated semantic audio embeddings for ${count} samples`,
      count 
    });
  } catch (error: any) {
    console.error('Error generating semantic audio embeddings:', error);
    return NextResponse.json(
      { error: 'Failed to generate semantic audio embeddings', details: error.message },
      { status: 500 }
    );
  }
}

