import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const samplesPath = path.join(process.cwd(), 'data', 'samples.json');
    const textEmbeddingsPath = path.join(process.cwd(), 'data', 'embeddings.json');
    const acousticAudioEmbeddingsPath = path.join(process.cwd(), 'data', 'acoustic_audio_embeddings.json');
    const semanticAudioEmbeddingsPath = path.join(process.cwd(), 'data', 'semantic_audio_embeddings.json');
    const textVizPath = path.join(process.cwd(), 'data', 'text_embedding_viz.json');
    const audioVizPath = path.join(process.cwd(), 'data', 'audio_embedding_viz.json');
    const semanticAudioVizPath = path.join(process.cwd(), 'data', 'semantic_audio_embedding_viz.json');

    // Check if samples exist
    if (!fs.existsSync(samplesPath)) {
      return NextResponse.json({
        status: 'no_samples',
        message: 'No audio samples found.',
        samplesCount: 0,
        textEmbeddings: { count: 0, ready: false },
        audioEmbeddings: { count: 0, ready: false },
        visualizations: { ready: false },
        ready: false,
      });
    }

    const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf-8'));
    const samplesCount = samples.length;

    // Check text embeddings
    let textEmbeddingsCount = 0;
    let textEmbeddingsReady = false;
    if (fs.existsSync(textEmbeddingsPath)) {
      const embeddings = JSON.parse(fs.readFileSync(textEmbeddingsPath, 'utf-8'));
      textEmbeddingsCount = Object.keys(embeddings).length;
      textEmbeddingsReady = textEmbeddingsCount >= samplesCount;
    }

    // Check acoustic audio embeddings
    let acousticAudioEmbeddingsCount = 0;
    let acousticAudioEmbeddingsReady = false;
    if (fs.existsSync(acousticAudioEmbeddingsPath)) {
      const embeddings = JSON.parse(fs.readFileSync(acousticAudioEmbeddingsPath, 'utf-8'));
      acousticAudioEmbeddingsCount = Object.keys(embeddings).length;
      acousticAudioEmbeddingsReady = acousticAudioEmbeddingsCount >= samplesCount;
    }

    // Check semantic audio embeddings
    let semanticAudioEmbeddingsCount = 0;
    let semanticAudioEmbeddingsReady = false;
    if (fs.existsSync(semanticAudioEmbeddingsPath)) {
      const embeddings = JSON.parse(fs.readFileSync(semanticAudioEmbeddingsPath, 'utf-8'));
      semanticAudioEmbeddingsCount = Object.keys(embeddings).length;
      semanticAudioEmbeddingsReady = semanticAudioEmbeddingsCount >= samplesCount;
    }

    // Check visualizations
    const textVizReady = fs.existsSync(textVizPath);
    const audioVizReady = fs.existsSync(audioVizPath);
    const semanticAudioVizReady = fs.existsSync(semanticAudioVizPath);
    const visualizationsReady = textVizReady && audioVizReady && semanticAudioVizReady;

    // Determine overall status
    let status = 'partial';
    let message = 'Some components need to be generated.';
    
    if (textEmbeddingsReady && acousticAudioEmbeddingsReady && semanticAudioEmbeddingsReady && visualizationsReady) {
      status = 'ready';
      message = 'All systems ready!';
    } else if (!textEmbeddingsReady && !acousticAudioEmbeddingsReady && !semanticAudioEmbeddingsReady) {
      status = 'no_embeddings';
      message = 'Generate embeddings to enable search.';
    }

    return NextResponse.json({
      status,
      message,
      samplesCount,
      textEmbeddings: {
        count: textEmbeddingsCount,
        ready: textEmbeddingsReady,
      },
      acousticAudioEmbeddings: {
        count: acousticAudioEmbeddingsCount,
        ready: acousticAudioEmbeddingsReady,
      },
      semanticAudioEmbeddings: {
        count: semanticAudioEmbeddingsCount,
        ready: semanticAudioEmbeddingsReady,
      },
      visualizations: {
        ready: visualizationsReady,
        textReady: textVizReady,
        audioReady: audioVizReady,
        semanticAudioReady: semanticAudioVizReady,
      },
      ready: textEmbeddingsReady,
    });
  } catch (error) {
    console.error('Error checking embeddings status:', error);
    return NextResponse.json(
      { error: 'Failed to check embeddings status' },
      { status: 500 }
    );
  }
}
