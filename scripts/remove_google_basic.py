"""
Remove Google Basic samples from dataset (mismatched audio).
Keep Google Mechanic, Google Toronto, Google Tech, and LibriSpeech.
"""

import json
from pathlib import Path

def remove_google_basic():
    data_dir = Path("data")
    samples_file = data_dir / "samples.json"
    
    with open(samples_file, 'r', encoding='utf-8') as f:
        samples = json.load(f)
    
    print(f"Original count: {len(samples)} samples")
    
    # Filter out Google Basic samples
    filtered_samples = [s for s in samples if s.get('speaker') != 'Google Basic']
    
    print(f"Removed {len(samples) - len(filtered_samples)} Google Basic samples")
    print(f"New count: {len(filtered_samples)} samples")
    
    # Save filtered samples
    with open(samples_file, 'w', encoding='utf-8') as f:
        json.dump(filtered_samples, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Updated {samples_file}")
    
    # Show breakdown
    print("\nRemaining samples:")
    speakers = {}
    datasets = {}
    for s in filtered_samples:
        speaker = s.get('speaker', 'unknown')
        dataset = s.get('dataset', 'unknown')
        speakers[speaker] = speakers.get(speaker, 0) + 1
        datasets[dataset] = datasets.get(dataset, 0) + 1
    
    print("\nBy dataset:")
    for k, v in sorted(datasets.items()):
        print(f"  {k}: {v} samples")
    
    print("\nBy speaker:")
    for k, v in sorted(speakers.items()):
        print(f"  {k}: {v} samples")

if __name__ == "__main__":
    remove_google_basic()

