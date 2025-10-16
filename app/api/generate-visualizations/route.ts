import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export async function POST() {
  try {
    const scriptPath = path.join(process.cwd(), 'scripts', 'generate_embedding_viz.py');
    const venvPath = path.join(process.cwd(), '.venv', 'bin', 'activate');
    
    // Run the Python script to generate visualizations
    const command = `source ${venvPath} && python3 ${scriptPath}`;
    
    const { stdout, stderr } = await execAsync(command, {
      cwd: process.cwd(),
      shell: '/bin/bash',
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });
    
    if (stderr && !stderr.includes('UserWarning')) {
      console.error('Visualization generation stderr:', stderr);
    }
    
    // Parse the output to get counts
    const textMatch = stdout.match(/Saved (\d+) points.*text_embedding_viz/);
    const audioMatch = stdout.match(/Saved (\d+) points.*audio_embedding_viz/);
    
    const textCount = textMatch ? parseInt(textMatch[1]) : 0;
    const audioCount = audioMatch ? parseInt(audioMatch[1]) : 0;
    
    return NextResponse.json({ 
      message: `Successfully generated visualizations`,
      textCount,
      audioCount
    });
  } catch (error: any) {
    console.error('Error generating visualizations:', error);
    return NextResponse.json(
      { error: 'Failed to generate visualizations', details: error.message },
      { status: 500 }
    );
  }
}

