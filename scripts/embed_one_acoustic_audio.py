import json
import sys
from pathlib import Path

from precompute_acoustic_audio_embeddings import compute_mfcc_embedding


def main() -> None:
  if len(sys.argv) < 2:
    # Output error as JSON to stdout (expected by API)
    print(json.dumps({'error': 'Missing audio file path'}))
    sys.exit(1)
  
  try:
    inp = sys.argv[1]
    emb = compute_mfcc_embedding(inp)
    # Only output JSON to stdout
    print(json.dumps({
      'embedding': emb,
      'dim': len(emb),
    }))
  except Exception as e:
    # Output error as JSON
    print(json.dumps({'error': str(e)}))
    sys.exit(1)


if __name__ == '__main__':
  main()


