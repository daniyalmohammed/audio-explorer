import json
import os
import sys
from pathlib import Path

import numpy as np
import librosa


def compute_mfcc_embedding(audio_path: str, target_sr: int = 16000, n_mfcc: int = 40) -> list[float]:
  y, sr = librosa.load(audio_path, sr=target_sr, mono=True)
  if y.size == 0:
    raise RuntimeError(f"Empty audio: {audio_path}")

  # MFCCs + deltas
  mfcc = librosa.feature.mfcc(y=y, sr=target_sr, n_mfcc=n_mfcc)
  delta = librosa.feature.delta(mfcc)
  delta2 = librosa.feature.delta(mfcc, order=2)

  # Statistical pooling across time (per coefficient)
  def pool(feat: np.ndarray) -> np.ndarray:
    mean = np.mean(feat, axis=1)
    std = np.std(feat, axis=1)
    return np.concatenate([mean, std], axis=0)

  emb = np.concatenate([pool(mfcc), pool(delta), pool(delta2)], axis=0)
  return emb.astype(np.float32).tolist()


def main() -> None:
  repo_root = Path(__file__).resolve().parents[1]
  data_dir = repo_root / 'data'
  public_dir = repo_root / 'public'
  samples_json = data_dir / 'samples.json'
  out_json = data_dir / 'acoustic_audio_embeddings.json'

  if not samples_json.exists():
    print(f"samples.json not found at {samples_json}", file=sys.stderr)
    sys.exit(1)

  samples = json.loads(samples_json.read_text())
  id_to_embedding: dict[str, list[float]] = {}

  for s in samples:
    sid = s.get('id')
    rel_audio_path = s.get('audio_path')  # like '/audio/...'
    if not sid or not rel_audio_path:
      continue
    fs_path = (public_dir / rel_audio_path.lstrip('/')).as_posix()
    if not os.path.exists(fs_path):
      print(f"Skipping missing audio: {fs_path}", file=sys.stderr)
      continue

    try:
      emb = compute_mfcc_embedding(fs_path)
      id_to_embedding[sid] = emb
      print(f"Embedded {sid}")
    except Exception as e:
      print(f"Failed {sid}: {e}", file=sys.stderr)

  out_json.write_text(json.dumps(id_to_embedding, indent=2))
  print(f"Wrote embeddings for {len(id_to_embedding)} items to {out_json}")


if __name__ == '__main__':
  main()


