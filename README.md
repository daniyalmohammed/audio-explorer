# Audio Dataset Explorer

Search and explore audio datasets using text queries, acoustic similarity, or semantic audio understanding.

## Quick Start

### 1. Install Node Dependencies

```bash
npm install
```

### 2. Install Python Dependencies

```bash
pip install librosa numpy soundfile torch torchvision msclap
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

Get your API key from: https://platform.openai.com/api-keys

### 4. Start the Development Server

```bash
npm run dev
```

Visit: http://localhost:3001

### 5. Generate Embeddings (First Time Only)

Once the app is running, scroll down to the "Manage Embeddings" section and click the buttons to generate:

1. **Text Embeddings** - For text-based search
2. **Acoustic Audio Embeddings** - For acoustic similarity search
3. **Semantic Audio Embeddings** - For semantic audio search
4. **Visualizations** - For embedding exploration

Alternatively, you can generate them via command line:

```bash
# Generate text embeddings
curl -X POST http://localhost:3001/api/generate-embeddings

# Generate acoustic embeddings
python3 scripts/precompute_acoustic_audio_embeddings.py

# Generate semantic embeddings  
python3 scripts/precompute_semantic_audio_embeddings.py

# Generate visualizations
python3 scripts/generate_embedding_viz.py
```

## Features

- 🔍 **Text Search** - Search audio by transcript using OpenAI embeddings
- 🎧 **Acoustic Audio Search** - Find similar-sounding audio using MFCC features
- 🧠 **Semantic Audio Search** - Search by audio meaning using CLAP embeddings
- 🎙️ **Voice Recording** - Record your voice directly in the browser to search
- 🎨 **Interactive Visualizations** - Explore embeddings in 2D space with UMAP
- 🎛️ **Advanced Filters** - Filter by speaker, source, and duration
- 📊 **Waveform Display** - Interactive audio waveforms with playback

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Audio Processing**: Librosa, CLAP (Contrastive Language-Audio Pretraining)
- **Embeddings**: OpenAI text-embedding-3-small, MFCC, CLAP
- **Visualization**: Plotly.js, UMAP dimensionality reduction
- **Audio Player**: WaveSurfer.js

## Project Structure

```
audio-explorer/
├── app/                          # Next.js app directory
│   ├── api/                     # API routes
│   └── page.tsx                 # Main page
├── components/                   # React components
├── data/                        # Audio metadata and embeddings
│   ├── samples.json             # Audio file metadata
│   ├── embeddings.json          # Text embeddings
│   ├── acoustic_audio_embeddings.json
│   ├── semantic_audio_embeddings.json
│   └── *_embedding_viz.json     # Visualization data
├── public/audio/                # Audio files
│   ├── librispeech/            # LibriSpeech samples
│   ├── samples/                # Google TTS samples
│   └── sound_effects/          # Sound effects
└── scripts/                     # Python utility scripts
```

## Adding New Audio Samples

1. Add audio files to `public/audio/`
2. Update `data/samples.json` with metadata
3. Regenerate embeddings using the UI or command line
4. Regenerate visualizations

## Building for Production

```bash
npm run build
npm start
```

## Notes

- First-time setup requires generating all embeddings (may take a few minutes)
- OpenAI API key is required for text search
- Python 3.8+ is required for audio processing
- Large audio files are gitignored by default
