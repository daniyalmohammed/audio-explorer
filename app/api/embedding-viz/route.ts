import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'text';
    
    if (type !== 'text' && type !== 'audio' && type !== 'semantic') {
      return NextResponse.json(
        { error: 'Invalid type. Must be "text", "audio", or "semantic"' },
        { status: 400 }
      );
    }
    
    const filename = type === 'text' 
      ? 'text_embedding_viz.json'
      : type === 'semantic'
      ? 'semantic_audio_embedding_viz.json'
      : 'audio_embedding_viz.json';
    
    const filePath = path.join(process.cwd(), 'data', filename);
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: `Visualization data not found. Please run: python scripts/generate_embedding_viz.py` },
        { status: 404 }
      );
    }
    
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    return NextResponse.json({ 
      type,
      count: data.length,
      data 
    });
  } catch (error) {
    console.error('Error loading visualization data:', error);
    return NextResponse.json(
      { error: 'Failed to load visualization data' },
      { status: 500 }
    );
  }
}

