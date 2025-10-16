# Download Dataset Script

This script downloads 10 audio samples with transcripts from LibriSpeech.

## Setup

1. Install Python dependencies:
```bash
pip install datasets librosa soundfile
```

## Run

From the `audio-explorer` directory, run:
```bash
python scripts/download_dataset.py
```

## What it does

- Downloads 10 English audio clips from LibriSpeech
- Saves audio files to `public/audio/samples/` (sample_000.wav, sample_001.wav, etc.)
- Creates `data/samples.json` with transcripts and metadata

This gives you everything needed for embedding-based search: audio files + transcripts.

## Output Structure

```
audio-explorer/
├── public/
│   └── audio/
│       └── samples/
│           ├── sample_000.wav
│           ├── sample_001.wav
│           └── ...
└── data/
    └── samples.json
```

The `samples.json` file contains:
```json
[
  {
    "id": "cv_000",
    "audio_path": "/audio/samples/sample_000.wav",
    "transcript": "This is the transcribed text",
    "duration": 3.5,
    "sample_rate": 48000,
    "dataset": "CommonVoice 17.0",
    "language": "en"
  }
]
```
