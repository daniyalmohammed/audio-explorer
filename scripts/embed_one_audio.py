import json
import sys
from pathlib import Path

from precompute_audio_embeddings import compute_mfcc_embedding


def main() -> None:
  if len(sys.argv) < 2:
    print("Usage: python embed_one_audio.py /absolute/path/to/audio.(wav|mp3)")
    sys.exit(1)
  inp = sys.argv[1]
  emb = compute_mfcc_embedding(inp)
  print(json.dumps({
    'embedding': emb,
    'dim': len(emb),
  }))


if __name__ == '__main__':
  main()


