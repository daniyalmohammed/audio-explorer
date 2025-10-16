import json
import sys
from pathlib import Path

import numpy as np
from umap import UMAP
from sklearn.cluster import KMeans


def generate_viz_data(embedding_file: str, output_file: str, n_clusters: int = 5):
    """Generate 2D visualization data from embeddings using UMAP and K-means clustering."""
    
    repo_root = Path(__file__).resolve().parents[1]
    data_dir = repo_root / 'data'
    
    embeddings_path = data_dir / embedding_file
    samples_path = data_dir / 'samples.json'
    output_path = data_dir / output_file
    
    if not embeddings_path.exists():
        print(f"Error: {embeddings_path} not found", file=sys.stderr)
        return False
    
    if not samples_path.exists():
        print(f"Error: {samples_path} not found", file=sys.stderr)
        return False
    
    # Load data
    print(f"Loading embeddings from {embeddings_path}...")
    embeddings = json.loads(embeddings_path.read_text())
    samples = json.loads(samples_path.read_text())
    
    # Create sample lookup
    sample_map = {s['id']: s for s in samples}
    
    # Convert to matrix
    ids = list(embeddings.keys())
    emb_matrix = np.array([embeddings[id] for id in ids], dtype=np.float32)
    
    print(f"Embedding matrix shape: {emb_matrix.shape}")
    print(f"Reducing {emb_matrix.shape[1]}D to 2D using UMAP...")
    
    # Reduce to 2D using UMAP
    reducer = UMAP(
        n_components=2,
        n_neighbors=15,
        min_dist=0.1,
        metric='cosine',
        random_state=42
    )
    coords_2d = reducer.fit_transform(emb_matrix)
    
    print("Running K-means clustering...")
    # Cluster in original embedding space
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    clusters = kmeans.fit_predict(emb_matrix)
    
    # Build output
    viz_data = []
    for i, id in enumerate(ids):
        sample = sample_map.get(id, {})
        viz_data.append({
            'id': id,
            'x': float(coords_2d[i, 0]),
            'y': float(coords_2d[i, 1]),
            'cluster': int(clusters[i]),
            'transcript': sample.get('transcript', ''),
            'audio_path': sample.get('audio_path', ''),
            'duration': float(sample.get('duration', 0)),
            'dataset': sample.get('dataset', ''),
            'speaker': sample.get('speaker', 'Unknown'),
        })
    
    # Save
    output_path.write_text(json.dumps(viz_data, indent=2))
    print(f"✓ Saved {len(viz_data)} points to {output_path}")
    
    # Print cluster stats
    print("\nCluster distribution:")
    cluster_counts = {}
    for item in viz_data:
        c = item['cluster']
        cluster_counts[c] = cluster_counts.get(c, 0) + 1
    for c, count in sorted(cluster_counts.items()):
        print(f"  Cluster {c}: {count} items")
    
    return True


def main():
    print("=" * 60)
    print("Generating Text Embedding Visualization")
    print("=" * 60)
    success_text = generate_viz_data(
        embedding_file='embeddings.json',
        output_file='text_embedding_viz.json',
        n_clusters=5
    )
    
    print("\n" + "=" * 60)
    print("Generating Acoustic Audio Embedding Visualization")
    print("=" * 60)
    success_acoustic = generate_viz_data(
        embedding_file='acoustic_audio_embeddings.json',
        output_file='audio_embedding_viz.json',
        n_clusters=5
    )
    
    print("\n" + "=" * 60)
    print("Generating Semantic Audio Embedding Visualization")
    print("=" * 60)
    success_semantic = generate_viz_data(
        embedding_file='semantic_audio_embeddings.json',
        output_file='semantic_audio_embedding_viz.json',
        n_clusters=5
    )
    
    if success_text and success_acoustic and success_semantic:
        print("\n✓ All visualization data generated successfully!")
        return 0
    else:
        print("\n✗ Some visualizations failed to generate", file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())

