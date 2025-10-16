const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function getDurationSeconds(filePath) {
  const res = spawnSync('afinfo', [filePath], { encoding: 'utf8' });
  if (res.status !== 0) {
    throw new Error(`afinfo failed for ${filePath}: ${res.stderr || res.stdout}`);
  }
  const line = res.stdout.split('\n').find((l) => l.toLowerCase().includes('estimated duration')) || '';
  const match = line.match(/estimated duration:\s*([0-9.]+)\s*sec/i);
  if (!match) {
    throw new Error(`Could not parse duration from afinfo for ${filePath}`);
  }
  const seconds = parseFloat(match[1]);
  return Math.round(seconds * 10) / 10; // one decimal place
}

function main() {
  const repoRoot = path.resolve(__dirname, '..');
  const librispeechDir = path.resolve(repoRoot, 'public', 'audio', 'librispeech');
  const samplesJsonPath = path.resolve(repoRoot, 'data', 'samples.json');

  if (!fs.existsSync(librispeechDir)) {
    console.error(`Not found: ${librispeechDir}`);
    process.exit(1);
  }
  if (!fs.existsSync(samplesJsonPath)) {
    console.error(`Not found: ${samplesJsonPath}`);
    process.exit(1);
  }

  const wavFiles = fs
    .readdirSync(librispeechDir)
    .filter((f) => f.endsWith('.wav') && /^sample_\d+\.wav$/.test(f))
    .sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, ''), 10);
      const nb = parseInt(b.replace(/\D/g, ''), 10);
      return na - nb;
    });

  const existing = JSON.parse(fs.readFileSync(samplesJsonPath, 'utf8'));
  if (!Array.isArray(existing)) {
    throw new Error('samples.json is not an array');
  }
  const existingIds = new Set(existing.map((s) => s.id));

  const newEntries = [];

  for (const wav of wavFiles) {
    const base = path.basename(wav, '.wav'); // sample_N
    const n = parseInt(base.replace(/\D/g, ''), 10);
    const id = `librispeech_${String(n).padStart(3, '0')}`;
    if (existingIds.has(id)) {
      continue;
    }

    const txtPath = path.join(librispeechDir, `${base}.txt`);
    if (!fs.existsSync(txtPath)) {
      console.warn(`Missing transcript: ${txtPath}, skipping`);
      continue;
    }
    const transcriptRaw = fs.readFileSync(txtPath, 'utf8').trim();
    const transcript = transcriptRaw.replace(/\s+/g, ' ');

    const wavPath = path.join(librispeechDir, wav);
    let duration = 0.0;
    try {
      duration = getDurationSeconds(wavPath);
    } catch (e) {
      console.warn(String(e));
      continue;
    }

    const entry = {
      id,
      audio_path: `/audio/librispeech/${wav}`,
      transcript,
      duration,
      sample_rate: 16000,
      dataset: 'LibriSpeech',
      language: 'en',
    };

    newEntries.push(entry);
  }

  if (newEntries.length === 0) {
    console.log('No new LibriSpeech entries to append.');
    return;
  }

  const merged = existing.concat(newEntries);
  fs.writeFileSync(samplesJsonPath, JSON.stringify(merged, null, 2) + '\n');
  console.log(`Appended ${newEntries.length} LibriSpeech entries to samples.json`);
}

try {
  main();
} catch (err) {
  console.error(err);
  process.exit(1);
}


