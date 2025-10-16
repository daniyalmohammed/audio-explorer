import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const samplesPath = path.join(process.cwd(), 'data', 'samples.json');
    
    if (!fs.existsSync(samplesPath)) {
      return NextResponse.json({ results: [] });
    }
    
    const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf-8'));
    
    return NextResponse.json({ results: samples });
  } catch (error) {
    console.error('Error loading samples:', error);
    return NextResponse.json(
      { error: 'Failed to load samples' },
      { status: 500 }
    );
  }
}

