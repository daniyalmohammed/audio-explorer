'use client';

import { useState } from 'react';
import AudioResultCard from './AudioResultCard';

interface SearchResult {
  id: string;
  audio_path: string;
  transcript: string;
  duration: number;
  similarity: number;
}

const SearchSection = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  const exampleQueries = [
    'hello',
    'thank you',
    'question about pricing',
    'good morning',
    'weather',
  ];

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setError('');

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setResults(data.results);
    } catch (err) {
      setError('Failed to search. Please try again.');
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleExampleClick = (example: string) => {
    setQuery(example);
    handleSearch(example);
  };

  return (
    <section
      id="search-section"
      className="min-h-screen flex flex-col items-center justify-start px-8 py-20"
    >
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-5xl font-normal mb-4">Search Audio Dataset</h2>
          <p className="text-xl text-gray-600">
            Search through audio clips using natural language
          </p>
        </div>

        {/* Search Input */}
        <div className="mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch(query)}
              placeholder="Search for audio clips..."
              className="flex-1 px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:outline-none focus:border-black transition-colors"
            />
            <button
              onClick={() => handleSearch(query)}
              disabled={isSearching || !query.trim()}
              className="px-8 py-4 bg-black text-white rounded-full text-lg font-medium hover:opacity-80 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>

          {/* Example Queries */}
          <div className="mt-6">
            <p className="text-sm text-gray-600 mb-3">Try these examples:</p>
            <div className="flex flex-wrap gap-2">
              {exampleQueries.map((example) => (
                <button
                  key={example}
                  onClick={() => handleExampleClick(example)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
            {error}
          </div>
        )}

        {/* Results */}
        <div>
          {results.length > 0 && (
            <div>
              <h3 className="text-2xl font-normal mb-6">
                Found {results.length} results
              </h3>
              <div className="space-y-4">
                {results.map((result) => (
                  <AudioResultCard key={result.id} result={result} />
                ))}
              </div>
            </div>
          )}

          {!isSearching && results.length === 0 && query && (
            <div className="text-center text-gray-500 py-12">
              No results found. Try a different search query.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SearchSection;
