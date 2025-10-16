"""
Generate diverse audio samples with different accents and topics.

Categories:
- Mechanic speak (US English, male default)
- Toronto slang (Canadian English)
- Tech bro speak (UK/Australian English)

Usage:
    pip install gtts
    python scripts/generate_diverse_samples.py
"""

import json
from pathlib import Path
from gtts import gTTS

def get_mechanic_transcripts():
    """Mechanic-related phrases."""
    return [
        "Pop the hood, I need to check the oil pressure.",
        "That knocking noise sounds like a loose timing chain.",
        "We'll have to rotate the tires and align the wheels.",
        "Your brake pads are worn down to the metal backing.",
        "Let's run a diagnostic to see why the check engine light's on.",
        "Grab the torque wrench, we're tightening the head bolts.",
        "This alternator's not charging the battery properly.",
        "We'll flush the coolant and refill it with antifreeze.",
        "The transmission fluid looks burnt, that's not a good sign.",
        "Fire up the lift, we'll inspect the undercarriage for rust."
    ]

def get_toronto_slang_transcripts():
    """Toronto slang phrases."""
    return [
        "Yo fam, this place is so wallahi, we gotta bounce to Scarborough.",
        "Man said he's going to link up at the Tim's on Queen Street.",
        "That party was so waste, nobody even showed up eh.",
        "She's moving bare sus, something's definitely up with her.",
        "My bredrin just copped the new kicks, they're so fire.",
        "We're heading to Sauga later, you tryna come through?",
        "This TTC delay is peak, I'm gonna be late again.",
        "He thinks he's so sick but he's just a waste yute.",
        "Let's grab some patties from Randy's, I'm starving still.",
        "The 6ix is undefeated, no cap best city in the world."
    ]

def get_tech_bro_transcripts():
    """Tech bro speak phrases."""
    return [
        "We need to pivot our go-to-market strategy and leverage synergies.",
        "Let's circle back on this and schedule a sync to align stakeholders.",
        "Our MVP is gaining traction, we're seeing hockey stick growth.",
        "We're disrupting the space with our AI-powered blockchain solution.",
        "Let's move fast and break things, we can iterate later.",
        "We need to optimize our funnel and improve our conversion metrics.",
        "This is a game changer, we're going to absolutely crush it.",
        "Let's touch base offline and drill down into the granular details.",
        "We're building a scalable ecosystem with network effects.",
        "Our north star metric is user engagement, we're laser focused on growth."
    ]

def generate_samples():
    """Generate all sample categories."""
    
    print("=" * 70)
    print("Generating diverse audio samples with different voices...")
    print("=" * 70)

    # Create directories
    audio_dir = Path("public/audio/samples")
    audio_dir.mkdir(parents=True, exist_ok=True)

    # Define categories
    categories = [
        {
            'name': 'Mechanic',
            'transcripts': get_mechanic_transcripts(),
            'lang': 'en',  # US English
            'tld': 'com',  # .com domain for US
            'dataset': 'Google TTS (Mechanic)',
            'speaker': 'Google'
        },
        {
            'name': 'Toronto Slang',
            'transcripts': get_toronto_slang_transcripts(),
            'lang': 'en',  # English
            'tld': 'ca',   # .ca domain for Canadian accent
            'dataset': 'Google TTS (Toronto)',
            'speaker': 'Google'
        },
        {
            'name': 'Tech Bro',
            'transcripts': get_tech_bro_transcripts(),
            'lang': 'en',  # English
            'tld': 'co.uk',  # .co.uk domain for UK accent
            'dataset': 'Google TTS (Tech)',
            'speaker': 'Google'
        }
    ]

    all_samples = []
    sample_counter = 0

    for category in categories:
        print(f"\n🎵 Generating {category['name']} samples ({category['tld']} accent)...\n")
        
        for idx, transcript in enumerate(category['transcripts']):
            try:
                # Generate audio using gTTS with specific accent
                tts = gTTS(
                    text=transcript,
                    lang=category['lang'],
                    tld=category['tld'],
                    slow=False
                )

                # Save audio file
                audio_filename = f"sample_{sample_counter:03d}.mp3"
                audio_path = audio_dir / audio_filename

                tts.save(str(audio_path))

                # Estimate duration (rough estimate: ~150 words per minute)
                word_count = len(transcript.split())
                duration = (word_count / 150) * 60  # convert to seconds

                # Store metadata
                sample_data = {
                    "id": f"sample_{sample_counter:03d}",
                    "audio_path": f"/audio/samples/{audio_filename}",
                    "transcript": transcript,
                    "duration": round(duration, 2),
                    "dataset": category['dataset'],
                    "speaker": category['speaker']
                }

                all_samples.append(sample_data)

                # Print progress
                print(f"  ✓ [{idx + 1:2d}/10] {transcript[:60]}...")
                
                sample_counter += 1

            except Exception as e:
                print(f"  ✗ [{idx + 1:2d}/10] Error: {e}")
                continue

    # Save new samples to a temporary file
    data_dir = Path("data")
    data_dir.mkdir(exist_ok=True)
    
    temp_file = data_dir / "new_samples_temp.json"
    with open(temp_file, 'w', encoding='utf-8') as f:
        json.dump(all_samples, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 70)
    print(f"✅ Successfully generated {len(all_samples)} samples!")
    print(f"📁 Audio files: {audio_dir}")
    print(f"📄 Temp metadata: {temp_file}")
    print("\n💡 Next step: Run merge script to add to samples.json")
    print("=" * 70)

    # Print sample from each category
    print("\n📝 Sample transcripts:")
    for i, cat_name in enumerate(['Mechanic', 'Toronto Slang', 'Tech Bro']):
        sample = all_samples[i * 10] if i * 10 < len(all_samples) else None
        if sample:
            print(f"   {cat_name}: \"{sample['transcript'][:70]}...\"")

    return all_samples

if __name__ == "__main__":
    generate_samples()

