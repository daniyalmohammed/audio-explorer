import { NextResponse } from 'next/server';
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
}

export async function POST() {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Load samples
    const samplesPath = path.join(process.cwd(), 'data', 'samples.json');

    if (!fs.existsSync(samplesPath)) {
      return NextResponse.json(
        { error: 'Samples file not found. Please generate samples first.' },
        { status: 400 }
      );
    }

    const samples: Sample[] = JSON.parse(
      fs.readFileSync(samplesPath, 'utf-8')
    );

    console.log(`Generating embeddings for ${samples.length} samples...`);

    // Generate embeddings for all transcripts
    const embeddings: { [key: string]: number[] } = {};

    for (const sample of samples) {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-large',
        input: sample.transcript,
      });

      embeddings[sample.id] = response.data[0].embedding;
      console.log(`Generated embedding for: ${sample.id}`);
    }

    // Save embeddings
    const embeddingsPath = path.join(process.cwd(), 'data', 'embeddings.json');
    fs.writeFileSync(embeddingsPath, JSON.stringify(embeddings, null, 2));

    console.log(`Embeddings saved to: ${embeddingsPath}`);

    return NextResponse.json({
      message: `Successfully generated embeddings for ${samples.length} samples`,
      count: samples.length,
    });
  } catch (error) {
    console.error('Error generating embeddings:', error);
    return NextResponse.json(
      { error: 'Failed to generate embeddings' },
      { status: 500 }
    );
  }
}
