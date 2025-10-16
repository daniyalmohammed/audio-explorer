"""
Merge newly generated samples into existing samples.json.

Usage:
    python scripts/merge_new_samples.py
"""

import json
from pathlib import Path

def merge_samples():
    """Merge new samples into existing samples.json."""
    
    data_dir = Path("data")
    
    # Load existing samples
    samples_file = data_dir / "samples.json"
    if samples_file.exists():
        with open(samples_file, 'r', encoding='utf-8') as f:
            existing_samples = json.load(f)
        print(f"📚 Loaded {len(existing_samples)} existing samples")
    else:
        existing_samples = []
        print("📚 No existing samples found, starting fresh")
    
    # Load new samples
    temp_file = data_dir / "new_samples_temp.json"
    if not temp_file.exists():
        print("❌ No new samples found. Run generate_diverse_samples.py first!")
        return
    
    with open(temp_file, 'r', encoding='utf-8') as f:
        new_samples = json.load(f)
    print(f"✨ Loaded {len(new_samples)} new samples")
    
    # Merge
    all_samples = existing_samples + new_samples
    print(f"📊 Total samples: {len(all_samples)}")
    
    # Save back to samples.json
    with open(samples_file, 'w', encoding='utf-8') as f:
        json.dump(all_samples, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Merged samples saved to {samples_file}")
    
    # Clean up temp file
    temp_file.unlink()
    print(f"🧹 Cleaned up temporary file")
    
    print("\n" + "=" * 70)
    print("✅ Merge complete!")
    print(f"📈 Dataset now contains {len(all_samples)} samples")
    print("\n💡 Next steps:")
    print("   1. Regenerate embeddings: cd audio-explorer && npm run generate-embeddings")
    print("   2. Regenerate audio embeddings: source .venv/bin/activate && python scripts/precompute_audio_embeddings.py")
    print("   3. Regenerate visualizations: python scripts/generate_embedding_viz.py")
    print("=" * 70)

if __name__ == "__main__":
    merge_samples()

