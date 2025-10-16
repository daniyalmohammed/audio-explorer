"""
Generate sample audio files with transcripts using Text-to-Speech.

This bypasses all HuggingFace/TorchCodec issues by generating
audio directly from text using Google's gTTS library.

Usage:
    pip install gtts
    python scripts/generate_sample_data.py
"""

import json
from pathlib import Path

def generate_samples():
    """Generate audio samples using TTS."""

    # Check dependencies
    try:
        from gtts import gTTS
    except ImportError:
        print("❌ Missing required package. Please install:")
        print("   pip install gtts")
        return

    print("=" * 60)
    print("Generating audio samples using Text-to-Speech...")
    print("=" * 60)

    # Sample transcripts - varied content for search testing
    transcripts = [
        "Pop the hood, I need to check the oil pressure.",
        "That knocking noise sounds like a loose timing chain.",
        "We’ll have to rotate the tires and align the wheels.",
        "Your brake pads are worn down to the metal backing.",
        "Let’s run a diagnostic to see why the check engine light’s on.",
        "Grab the torque wrench, we’re tightening the head bolts.",
        "This alternator’s not charging the battery properly.",
        "We’ll flush the coolant and refill it with antifreeze.",
        "The transmission fluid looks burnt, that’s not a good sign.",
        "Fire up the lift, we’ll inspect the undercarriage for rust."
    ]

    # Create directories
    audio_dir = Path("public/audio/samples")
    audio_dir.mkdir(parents=True, exist_ok=True)

    data_dir = Path("data")
    data_dir.mkdir(exist_ok=True)

    # Generate samples
    samples = []

    print(f"\n🎵 Generating {len(transcripts)} audio clips...\n")

    for idx, transcript in enumerate(transcripts):
        try:
            # Generate audio using gTTS
            tts = gTTS(text=transcript, lang='en', slow=False)

            # Save audio file
            audio_filename = f"sample_{idx:03d}.mp3"
            audio_path = audio_dir / audio_filename

            tts.save(str(audio_path))

            # Estimate duration (rough estimate: ~150 words per minute)
            word_count = len(transcript.split())
            duration = (word_count / 150) * 60  # convert to seconds

            # Store metadata
            sample_data = {
                "id": f"sample_{idx:03d}",
                "audio_path": f"/audio/samples/{audio_filename}",
                "transcript": transcript,
                "duration": round(duration, 2),
                "sample_rate": 24000,  # gTTS default
                "dataset": "Generated (gTTS)",
                "language": "en"
            }

            samples.append(sample_data)

            # Print progress
            print(f"  ✓ [{idx + 1:2d}/{len(transcripts)}] {transcript[:60]}...")

        except Exception as e:
            print(f"  ✗ [{idx + 1:2d}/{len(transcripts)}] Error: {e}")
            continue

    # Save metadata JSON
    output_file = data_dir / "samples(2).json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(samples, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 60)
    print(f"✅ Successfully generated {len(samples)} samples!")
    print(f"📁 Audio files: {audio_dir}")
    print(f"📄 Metadata: {output_file}")
    print("=" * 60)

    # Print sample transcript
    if samples:
        print(f"\n📝 Sample transcript:")
        print(f"   \"{samples[0]['transcript']}\"")

    return samples

if __name__ == "__main__":
    generate_samples()
