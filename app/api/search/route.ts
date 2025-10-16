import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface Sample {
  id: string;
  audio_path: string;
  transcript: string;
  duration: number;
  sample_rate: number;
  dataset: string;
  language: string;
  embedding?: number[];
}

// Cosine similarity function
function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

// Load samples with embeddings
function loadSamples(): Sample[] {
  const samplesPath = path.join(process.cwd(), 'data', 'samples.json');
  const embeddingsPath = path.join(process.cwd(), 'data', 'embeddings.json');

  if (!fs.existsSync(samplesPath)) {
    throw new Error('Samples file not found');
  }

  const samples: Sample[] = JSON.parse(fs.readFileSync(samplesPath, 'utf-8'));

  // Load embeddings if they exist
  if (fs.existsSync(embeddingsPath)) {
    const embeddings: { [key: string]: number[] } = JSON.parse(
      fs.readFileSync(embeddingsPath, 'utf-8')
    );

    // Merge embeddings with samples
    samples.forEach((sample) => {
      if (embeddings[sample.id]) {
        sample.embedding = embeddings[sample.id];
      }
    });
  }

  return samples;
}

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Load samples
    const samples = loadSamples();

    // Check if embeddings exist, if not generate them
    const samplesWithoutEmbeddings = samples.filter((s) => !s.embedding);
    if (samplesWithoutEmbeddings.length > 0) {
      return NextResponse.json(
        {
          error:
            'Embeddings not found. Please run the generate-embeddings endpoint first.',
        },
        { status: 400 }
      );
    }

    // Generate embedding for the query
    const queryEmbeddingResponse = await openai.embeddings.create({
      model: 'text-embedding-3-large',
      input: query,
    });

    const queryEmbedding = queryEmbeddingResponse.data[0].embedding;

    // Calculate similarities
    const results = samples
      .map((sample) => ({
        ...sample,
        similarity: cosineSimilarity(queryEmbedding, sample.embedding!),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10); // Top 10 results

    // Remove embedding from response (too large)
    const cleanResults = results.map(({ embedding, ...rest }) => rest);

    return NextResponse.json({ results: cleanResults });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    );
  }
}
