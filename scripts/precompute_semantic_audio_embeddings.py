"""
Generate semantic audio embeddings using CLAP (Contrastive Language-Audio Pretraining).
These embeddings capture the semantic meaning of audio, not just acoustic properties.
"""

import json
import os
import sys
from pathlib import Path
import warnings

# Suppress warnings
warnings.filterwarnings('ignore')
os.environ['TOKENIZERS_PARALLELISM'] = 'false'

def main() -> None:
    from laion_clap import CLAP_Module
    
    repo_root = Path(__file__).resolve().parents[1]
    data_dir = repo_root / 'data'
    public_dir = repo_root / 'public'
    samples_json = data_dir / 'samples.json'
    out_json = data_dir / 'semantic_audio_embeddings.json'

    if not samples_json.exists():
        print(f"samples.json not found at {samples_json}", file=sys.stderr)
        sys.exit(1)

    samples = json.loads(samples_json.read_text())
    id_to_embedding: dict[str, list[float]] = {}

    print("Loading CLAP model (this may take a moment on first run)...")
    
    # Initialize CLAP model ONCE (not per-file)
    # Use default model which matches the checkpoint
    model = CLAP_Module(enable_fusion=False, device='cpu')
    model.load_ckpt()  # Uses music_audioset model by default
    print("✓ CLAP model loaded successfully")
    
    for i, s in enumerate(samples):
        sid = s.get('id')
        rel_audio_path = s.get('audio_path')  # like '/audio/...'
        if not sid or not rel_audio_path:
            continue
        fs_path = (public_dir / rel_audio_path.lstrip('/')).as_posix()
        if not os.path.exists(fs_path):
            print(f"Skipping missing audio: {fs_path}", file=sys.stderr)
            continue

        try:
            print(f"[{i+1}/{len(samples)}] Embedding {sid}...")
            
            # Get audio embedding
            audio_embed = model.get_audio_embedding_from_filelist(
                x=[fs_path], 
                use_tensor=False
            )
            
            # Returns shape (1, 512) - flatten to list
            emb = audio_embed[0].tolist()
            id_to_embedding[sid] = emb
            
        except Exception as e:
            print(f"Failed {sid}: {e}", file=sys.stderr)
            import traceback
            traceback.print_exc()

    out_json.write_text(json.dumps(id_to_embedding, indent=2))
    print(f"\n✓ Wrote {len(id_to_embedding)} semantic audio embeddings to {out_json}")


if __name__ == '__main__':
    main()

