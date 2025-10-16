'use client';

import { useState, useCallback } from 'react';
import AudioResultCard from './AudioResultCard';

interface SearchResult {
  id: string;
  audio_path: string;
  transcript: string;
  duration: number;
  similarity: number;
}

const AudioSearchSection = () => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const onDrop = useCallback(async (file: File) => {
    setIsSearching(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/audio-search', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Audio search failed');
        return;
      }
      setResults(data.results || []);
    } catch (e) {
      setError('Network error. Please try again.');
    } finally {
      setIsSearching(false);
      setDragOver(false);
    }
  }, []);

  const handleInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onDrop(file);
    }
  };

  return (
    <section className="min-h-screen flex flex-col items-center justify-start px-8 py-20">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-normal mb-4">Search by Example (Audio → Audio)</h2>
          <p className="text-xl text-gray-600">Drop an audio file (wav or mp3) to find similar clips</p>
        </div>

        <div
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors ${dragOver ? 'border-black bg-gray-50' : 'border-gray-300'}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) onDrop(file);
          }}
        >
          <p className="mb-4">Drag & drop your audio file here, or click to select</p>
          <input
            type="file"
            accept="audio/*"
            onChange={handleInput}
            className="mx-auto block"
          />
          <div className="mt-4 text-sm text-gray-500">{isSearching ? 'Searching…' : 'Supports WAV/MP3'}</div>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">{error}</div>
        )}

        <div className="mt-10">
          {results.length > 0 && (
            <div>
              <h3 className="text-2xl font-normal mb-6">Found {results.length} results</h3>
              <div className="space-y-4">
                {results.map((r) => (
                  <AudioResultCard key={r.id} result={r} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AudioSearchSection;
