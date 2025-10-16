"""
Download 10 audio samples with transcripts from LibriSpeech via HuggingFace.

This script downloads the actual audio files and transcripts to your local machine.

Usage:
    pip install datasets soundfile
    python scripts/download_dataset.py
"""

import json
from pathlib import Path
import warnings
import shutil
warnings.filterwarnings('ignore')

def download_samples(num_samples=10):
    """Download audio samples from LibriSpeech dataset."""

    # Check dependencies
    try:
        from datasets import load_dataset
        import soundfile as sf
        import numpy as np
    except ImportError as e:
        print("❌ Missing required packages. Please install:")
        print("   pip install datasets soundfile")
        print(f"\nError: {e}")
        return

    print("=" * 60)
    print("Downloading LibriSpeech samples...")
    print("=" * 60)

    # Load dataset - download the files first (not streaming)
    print("\n📦 Loading dataset from HuggingFace...")
    print("   (This will download audio files to HuggingFace cache...)")

    try:
        # Load the full dataset (not streaming) so files are downloaded
        dataset = load_dataset(
            "hf-internal-testing/librispeech_asr_dummy",
            "clean",
            split="validation",
            streaming=False  # Download files to cache
        )

        print(f"   ✓ Dataset loaded with {len(dataset)} samples")

    except Exception as e:
        print(f"❌ Error loading dataset: {e}")
        import traceback
        traceback.print_exc()
        return

    # Create directories
    audio_dir = Path("public/audio/samples")
    audio_dir.mkdir(parents=True, exist_ok=True)

    data_dir = Path("data")
    data_dir.mkdir(exist_ok=True)

    # Download samples
    samples = []

    print(f"\n🎵 Processing {min(num_samples, len(dataset))} audio clips...\n")

    for idx in range(min(num_samples, len(dataset))):
        try:
            item = dataset[idx]

            # Get transcript
            transcript = item['text']

            # Get audio data - this is already downloaded to HuggingFace cache
            audio_data = item['audio']

            # The audio_data dict should have 'array' and 'sampling_rate'
            if 'array' in audio_data and 'sampling_rate' in audio_data:
                audio_array = np.array(audio_data['array'])
                sample_rate = audio_data['sampling_rate']
            elif 'path' in audio_data and audio_data['path']:
                # If path exists and is absolute, read it
                audio_path = Path(audio_data['path'])
                if audio_path.exists():
                    audio_array, sample_rate = sf.read(str(audio_path))
                else:
                    print(f"  ✗ [{idx + 1:2d}/{num_samples}] Audio file not found: {audio_path}")
                    continue
            else:
                print(f"  ✗ [{idx + 1:2d}/{num_samples}] No audio data found")
                print(f"     Audio data keys: {list(audio_data.keys())}")
                continue

            # Convert to numpy array if needed
            if not isinstance(audio_array, np.ndarray):
                audio_array = np.array(audio_array)

            # Save audio file as WAV
            audio_filename = f"sample_{idx:03d}.wav"
            output_path = audio_dir / audio_filename

            # Write audio file
            sf.write(str(output_path), audio_array, sample_rate)

            # Calculate duration
            duration = len(audio_array) / sample_rate

            # Store metadata
            sample_data = {
                "id": f"sample_{idx:03d}",
                "audio_path": f"/audio/samples/{audio_filename}",
                "transcript": transcript,
                "duration": round(duration, 2),
                "sample_rate": int(sample_rate),
                "dataset": "LibriSpeech",
                "language": "en"
            }

            samples.append(sample_data)

            # Print progress
            print(f"  ✓ [{idx + 1:2d}/{num_samples}] {duration:.1f}s - {transcript[:60]}...")

        except Exception as e:
            print(f"  ✗ [{idx + 1:2d}/{num_samples}] Error: {e}")
            import traceback
            traceback.print_exc()
            continue

    if not samples:
        print("\n❌ No samples were downloaded.")
        print("\n💡 Try installing FFmpeg:")
        print("   macOS: brew install ffmpeg")
        return

    # Save metadata JSON
    output_file = data_dir / "samples.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(samples, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 60)
    print(f"✅ Successfully downloaded {len(samples)} samples!")
    print(f"📁 Audio files: {audio_dir}")
    print(f"📄 Metadata: {output_file}")
    print("=" * 60)

    # Print sample transcript
    if samples:
        print(f"\n📝 Sample transcript:")
        print(f"   \"{samples[0]['transcript']}\"")

    return samples

if __name__ == "__main__":
    download_samples(num_samples=10)
