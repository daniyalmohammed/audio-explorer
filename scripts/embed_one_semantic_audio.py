"""
Embed a single audio file using CLAP for semantic audio understanding.
Outputs JSON with the embedding.
"""

import sys
import json
import warnings
import os

warnings.filterwarnings('ignore')
os.environ['TOKENIZERS_PARALLELISM'] = 'false'

# Redirect all non-JSON output to stderr to keep stdout clean for JSON
def setup_logging():
    import logging
    logging.basicConfig(stream=sys.stderr, level=logging.ERROR)

def embed_audio(audio_path: str) -> list[float]:
    from laion_clap import CLAP_Module
    import numpy as np
    
    # Redirect stdout temporarily to suppress CLAP's print statements
    old_stdout = sys.stdout
    sys.stdout = sys.stderr
    
    try:
        # Use default model (music_audioset)
        model = CLAP_Module(enable_fusion=False, device='cpu')
        model.load_ckpt()
    finally:
        # Restore stdout
        sys.stdout = old_stdout
    
    audio_embed = model.get_audio_embedding_from_filelist(
        x=[audio_path], 
        use_tensor=False
    )
    
    # Ensure it's a numpy array and convert to list
    if isinstance(audio_embed, np.ndarray):
        return audio_embed[0].tolist()
    else:
        return audio_embed[0].tolist()

if __name__ == '__main__':
    setup_logging()
    
    if len(sys.argv) < 2:
        # Write error to stdout as JSON (this is expected format)
        print(json.dumps({'error': 'Missing audio file path'}))
        sys.exit(1)
    
    audio_path = sys.argv[1]
    try:
        embedding = embed_audio(audio_path)
        # ONLY output JSON to stdout - everything else goes to stderr
        print(json.dumps({'embedding': embedding}))
    except Exception as e:
        # Write error to stdout as JSON (expected format for API)
        print(json.dumps({'error': str(e)}))
        sys.exit(1)

