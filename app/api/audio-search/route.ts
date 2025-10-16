import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { spawnSync } from 'child_process';

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  const ma = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const mb = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  return dot / (ma * mb);
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const embeddingType = (formData.get('embeddingType') as string) || 'acoustic'; // 'acoustic' or 'semantic'
    const topKParam = formData.get('topK');
    const topK = Math.min(20, Math.max(1, Number(topKParam) || 10));

    if (!file || !(file as any).arrayBuffer) {
      return NextResponse.json({ error: 'Missing file' }, { status: 400 });
    }

    const arrayBuffer = await (file as File).arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadDir = path.join(process.cwd(), 'tmp');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    const ext = (file as File).name.split('.').pop() || 'wav';
    const tmpPath = path.join(uploadDir, `query_${Date.now()}.${ext}`);
    fs.writeFileSync(tmpPath, buffer);

    const scriptsDir = path.join(process.cwd(), 'scripts');
    const venvBin = path.join(process.cwd(), '.venv', 'bin');
    const pythonBin = fs.existsSync(path.join(venvBin, 'python')) ? path.join(venvBin, 'python') : 'python3';
    
    // Choose script based on embedding type
    const scriptPath = embeddingType === 'semantic' 
      ? path.join(scriptsDir, 'embed_one_semantic_audio.py')
      : path.join(scriptsDir, 'embed_one_acoustic_audio.py');

    const proc = spawnSync(pythonBin, [scriptPath, tmpPath], { encoding: 'utf8' });
    try { fs.unlinkSync(tmpPath); } catch {}
    if (proc.status !== 0) {
      return NextResponse.json({ error: 'Embedding failed', detail: proc.stderr || proc.stdout }, { status: 500 });
    }

    const parsed = JSON.parse(proc.stdout);
    const queryEmb: number[] = parsed.embedding;

    // Load appropriate embeddings file
    const embeddingFileName = embeddingType === 'semantic' 
      ? 'semantic_audio_embeddings.json' 
      : 'acoustic_audio_embeddings.json';
    const audioEmbPath = path.join(process.cwd(), 'data', embeddingFileName);
    
    if (!fs.existsSync(audioEmbPath)) {
      return NextResponse.json({ 
        error: `${embeddingType === 'semantic' ? 'Semantic' : 'Acoustic'} audio embeddings not found. Run precompute script.` 
      }, { status: 400 });
    }
    const idToEmb: Record<string, number[]> = JSON.parse(fs.readFileSync(audioEmbPath, 'utf-8'));

    const samplesPath = path.join(process.cwd(), 'data', 'samples.json');
    const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf-8')) as Array<any>;
    const idToSample = new Map<string, any>(samples.map((s: any) => [s.id, s]));

    const scored = Object.entries(idToEmb)
      .map(([id, emb]) => ({ id, emb, similarity: cosineSimilarity(queryEmb, emb) }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .map(({ id, similarity }) => {
        const s = idToSample.get(id);
        return s ? { ...s, similarity } : { id, similarity };
      });

    return NextResponse.json({ results: scored });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Audio search failed' }, { status: 500 });
  }
}


