"""
Fix metadata for all Google TTS samples.
- All Google samples should have dataset: "Google TTS"
- Speakers should be: Google Basic, Google Mechanic, Google Toronto, Google Tech
"""

import json
from pathlib import Path

def fix_metadata():
    data_dir = Path("data")
    samples_file = data_dir / "samples.json"
    
    with open(samples_file, 'r', encoding='utf-8') as f:
        samples = json.load(f)
    
    print(f"Loaded {len(samples)} samples")
    print("\nUpdating metadata...")
    
    updated_count = 0
    
    for sample in samples:
        # Skip LibriSpeech samples
        if sample.get('dataset') == 'LibriSpeech':
            continue
        
        # Update Google TTS samples
        if sample.get('dataset') in ['Generated (gTTS)', 'Google TTS (Mechanic)', 'Google TTS (Toronto)', 'Google TTS (Tech)']:
            old_dataset = sample.get('dataset')
            
            # Set dataset to "Google TTS" for all
            sample['dataset'] = 'Google TTS'
            
            # Set speaker based on original dataset
            if old_dataset == 'Generated (gTTS)':
                sample['speaker'] = 'Google Basic'
            elif old_dataset == 'Google TTS (Mechanic)':
                sample['speaker'] = 'Google Mechanic'
            elif old_dataset == 'Google TTS (Toronto)':
                sample['speaker'] = 'Google Toronto'
            elif old_dataset == 'Google TTS (Tech)':
                sample['speaker'] = 'Google Tech'
            
            updated_count += 1
            print(f"  ✓ {sample['id']}: {old_dataset} → dataset='Google TTS', speaker='{sample['speaker']}'")
    
    # Save updated samples
    with open(samples_file, 'w', encoding='utf-8') as f:
        json.dump(samples, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Updated {updated_count} samples")
    print(f"📄 Saved to {samples_file}")
    
    # Show breakdown
    print("\nDataset breakdown:")
    datasets = {}
    speakers = {}
    for s in samples:
        dataset = s.get('dataset', 'unknown')
        speaker = s.get('speaker', 'unknown')
        datasets[dataset] = datasets.get(dataset, 0) + 1
        speakers[speaker] = speakers.get(speaker, 0) + 1
    
    for k, v in sorted(datasets.items()):
        print(f"  {k}: {v} samples")
    
    print("\nSpeaker breakdown:")
    for k, v in sorted(speakers.items()):
        print(f"  {k}: {v} samples")

if __name__ == "__main__":
    fix_metadata()

