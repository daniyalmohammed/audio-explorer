'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import AudioResultCard from './AudioResultCard';

interface SearchResult {
  id: string;
  audio_path: string;
  transcript: string;
  duration: number;
  similarity: number;
  speaker?: string;
  dataset?: string;
}

interface Filters {
  speakers: string[];
  minDuration: number;
  maxDuration: number;
  datasets: string[];
}

type SearchMode = 'text' | 'acoustic' | 'semantic';

const SPEAKER_COLORS: Record<string, string> = {
  'Google Mechanic': '#3B82F6',
  'Google Toronto': '#10B981',
  'Google Tech': '#EF4444',
  'soundEffect': '#DC2626',
  'Speaker 2277': '#F59E0B',
  'Speaker 2035': '#8B5CF6',
  'Speaker 2086': '#EC4899',
  'Speaker 7976': '#14B8A6',
  'Speaker 1988': '#F97316',
  'Speaker 777': '#6366F1',
  'Speaker 84': '#84CC16',
  'Speaker 1673': '#06B6D4',
  'Speaker 8297': '#eab308',
  'Speaker 5536': '#a855f7',
};

const DATASET_COLORS: Record<string, string> = {
  'Google TTS': '#8B5CF6',
  'LibriSpeech': '#3B82F6',
  'SoundEffects': '#EF4444',
};

const getSpeakerColor = (speaker: string): string => {
  return SPEAKER_COLORS[speaker] || '#6366F1';
};

const getDatasetColor = (dataset: string): string => {
  return DATASET_COLORS[dataset] || '#10B981';
};

const UnifiedSearchSection = () => {
  const [mode, setMode] = useState<SearchMode>('text');
  const [query, setQuery] = useState('');
  const [allSamples, setAllSamples] = useState<SearchResult[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [filteredResults, setFilteredResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedAudio, setRecordedAudio] = useState<{ blob: Blob; url: string; file: File } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Uploaded file state
  const [uploadedFile, setUploadedFile] = useState<{ file: File; url: string } | null>(null);
  const uploadPreviewAudioRef = useRef<HTMLAudioElement | null>(null);

  const INITIAL_DISPLAY_COUNT = 4;

  const [filters, setFilters] = useState<Filters>({
    speakers: [],
    minDuration: 0,
    maxDuration: 100,
    datasets: [],
  });

  const exampleQueries = [
    'drake CN Tower slang',
    'savage philosopher',
    'i want to hire daniyal',
    'david ai startup audio lab'
  ];

  // Load all samples on mount
  useEffect(() => {
    const loadAllSamples = async () => {
      try {
        const response = await fetch('/api/samples');
        const data = await response.json();
        if (data.results) {
          setAllSamples(data.results);
          setResults(data.results);
        }
      } catch (err) {
        console.error('Failed to load samples:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadAllSamples();
  }, []);

  // Apply filters to results
  const applyFilters = useCallback((resultsToFilter: SearchResult[]) => {
    let filtered = resultsToFilter;

    // Filter by speakers
    if (filters.speakers.length > 0) {
      filtered = filtered.filter(r => 
        r.speaker && filters.speakers.includes(r.speaker)
      );
    }

    // Filter by duration
    filtered = filtered.filter(r => 
      r.duration >= filters.minDuration && r.duration <= filters.maxDuration
    );

    // Filter by datasets
    if (filters.datasets.length > 0) {
      filtered = filtered.filter(r => 
        r.dataset && filters.datasets.includes(r.dataset)
      );
    }

    setFilteredResults(filtered);
  }, [filters]);

  // Get unique speakers and datasets from all available data
  const dataSource = results.length > 0 ? results : allSamples;
  const availableSpeakers = Array.from(new Set(dataSource.map(r => r.speaker).filter(Boolean) as string[])).sort();
  const availableDatasets = Array.from(new Set(dataSource.map(r => r.dataset).filter(Boolean) as string[])).sort();

  // Reapply filters when results or filters change
  useEffect(() => {
    applyFilters(results);
    setShowAll(false); // Reset pagination when filters change
  }, [results, applyFilters]);

  // Reset showAll when filters change
  useEffect(() => {
    setShowAll(false);
  }, [filters]);

  // Text search handler
  const handleTextSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setError('');
    setShowAll(false);
    setResults([]); // Clear previous results immediately to show loading state
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error ?? 'Search failed');
        return;
      }
      setResults(data.results);
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleExampleClick = (example: string) => {
    setQuery(example);
    handleTextSearch(example);
  };

  // Audio search handler
  const handleAudioSearch = async (file: File) => {
    console.log('🎵 Starting audio search with file:', file.name, 'mode:', mode);
    setIsSearching(true);
    setError('');
    setShowAll(false);
    setResults([]); // Clear previous results immediately to show loading state
    try {
      const form = new FormData();
      form.append('file', file);
      // Send embedding type based on current mode
      form.append('embeddingType', mode === 'semantic' ? 'semantic' : 'acoustic');
      console.log('📡 Sending request to /api/audio-search with embeddingType:', mode === 'semantic' ? 'semantic' : 'acoustic');
      const res = await fetch('/api/audio-search', { method: 'POST', body: form });
      const data = await res.json();
      console.log('📥 Response:', { ok: res.ok, status: res.status, data });
      if (!res.ok) {
        setError(data?.error || 'Audio search failed');
        console.error('❌ Audio search failed:', data);
        return;
      }
      setResults(data.results || []);
      console.log('✅ Set results:', data.results?.length || 0, 'items');
    } catch (e) {
      console.error('❌ Network error:', e);
      setError('Network error. Please try again.');
    } finally {
      setIsSearching(false);
      setDragOver(false);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('📁 File input changed:', file?.name || 'no file');
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedFile({ file, url });
      // Reset the input so the same file can be selected again
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const handleFileSelection = (file: File) => {
    const url = URL.createObjectURL(file);
    setUploadedFile({ file, url });
  };

  const handleSearchWithUpload = async () => {
    if (uploadedFile) {
      await handleAudioSearch(uploadedFile.file);
      // Clean up after search
      URL.revokeObjectURL(uploadedFile.url);
      setUploadedFile(null);
    }
  };

  const handleChooseDifferentFile = () => {
    if (uploadedFile) {
      URL.revokeObjectURL(uploadedFile.url);
      setUploadedFile(null);
    }
    // Trigger file input
    fileInputRef.current?.click();
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
        
        // Save recording for preview instead of immediately searching
        setRecordedAudio({ blob: audioBlob, url: audioUrl, file: audioFile });
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Update recording time every second
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const handleSearchWithRecording = async () => {
    if (recordedAudio) {
      await handleAudioSearch(recordedAudio.file);
      // Clean up after search
      URL.revokeObjectURL(recordedAudio.url);
      setRecordedAudio(null);
    }
  };

  const handleRedoRecording = () => {
    if (recordedAudio) {
      URL.revokeObjectURL(recordedAudio.url);
      setRecordedAudio(null);
    }
  };

  // Cleanup recording and uploaded files on unmount
  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
      if (recordedAudio) {
        URL.revokeObjectURL(recordedAudio.url);
      }
      if (uploadedFile) {
        URL.revokeObjectURL(uploadedFile.url);
      }
    };
  }, [isRecording, recordedAudio, uploadedFile]);

  // Filter helpers
  const toggleSpeakerFilter = (speaker: string) => {
    setFilters(prev => ({
      ...prev,
      speakers: prev.speakers.includes(speaker)
        ? prev.speakers.filter(s => s !== speaker)
        : [...prev.speakers, speaker]
    }));
  };

  const toggleDatasetFilter = (dataset: string) => {
    setFilters(prev => ({
      ...prev,
      datasets: prev.datasets.includes(dataset)
        ? prev.datasets.filter(d => d !== dataset)
        : [...prev.datasets, dataset]
    }));
  };

  const clearFilters = () => {
    setFilters({
      speakers: [],
      minDuration: 0,
      maxDuration: 100,
      datasets: [],
    });
  };

  const resetAll = () => {
    // Reset search query
    setQuery('');
    // Reset filters
    setFilters({
      speakers: [],
      minDuration: 0,
      maxDuration: 100,
      datasets: [],
    });
    // Reset to showing all samples
    setResults(allSamples);
    setShowAll(false);
    setError('');
    // Clear any uploaded file or recording preview
    if (uploadedFile) {
      URL.revokeObjectURL(uploadedFile.url);
      setUploadedFile(null);
    }
    if (recordedAudio) {
      URL.revokeObjectURL(recordedAudio.url);
      setRecordedAudio(null);
    }
    // Reset to text mode
    setMode('text');
  };

  const hasActiveFilters = filters.speakers.length > 0 || 
    filters.datasets.length > 0 || 
    filters.minDuration > 0 || 
    filters.maxDuration < 100;

  const activeFilterCount = filters.speakers.length + filters.datasets.length + 
    (filters.minDuration > 0 ? 1 : 0) + (filters.maxDuration < 100 ? 1 : 0);

  // Check if there's an active search (text query was entered, results are not showing all samples, or there's an uploaded/recorded file)
  const hasActiveSearch = query.trim().length > 0 || results.length !== allSamples.length || uploadedFile !== null || recordedAudio !== null || mode !== 'text';

  // Determine which results to display
  const displayResults = showAll ? filteredResults : filteredResults.slice(0, INITIAL_DISPLAY_COUNT);
  const hasMore = filteredResults.length > INITIAL_DISPLAY_COUNT;

  if (isLoading) {
    return (
      <section
        id="search-section"
        className="min-h-screen flex flex-col items-center justify-center px-8 py-24"
      >
        <div className="text-2xl text-gray-600">Loading dataset...</div>
      </section>
    );
  }

  return (
    <section
      id="search-section"
      className="min-h-screen flex flex-col items-center justify-start px-8 py-24"
    >
      <div className="w-full max-w-6xl"      >
        <div className="text-center mb-12">
          <h2 className="text-6xl md:text-7xl lg:text-8xl font-medium mb-8 leading-tight tracking-tight">
            <span className="text-black font-semibold">Search</span>{' '}
            <span className="text-blue-600 font-medium">Audio</span>
          </h2>
          <p className="text-2xl text-gray-700 font-normal">
            Find audio clips using text queries or audio examples
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 rounded-xl border-2 border-blue-200 hover:border-blue-300 transition-all shadow-sm hover:shadow-md"
            >
              <span className="text-2xl">🎛️</span>
              <span className="text-lg font-semibold text-gray-900">Filters</span>
              {hasActiveFilters && (
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
                  {activeFilterCount}
                </span>
              )}
              <span className="text-gray-500 text-xl font-bold">{showFilters ? '▼' : '▶'}</span>
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={resetAll}
                disabled={!hasActiveFilters && !hasActiveSearch}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                  hasActiveFilters || hasActiveSearch
                    ? 'bg-black hover:bg-gray-800 text-white cursor-pointer'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="text-xl">↺</span>
                <span>Reset All</span>
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-gray-600 hover:text-gray-900 underline"
                >
                  Clear filters only
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-6 space-y-6 animate-fade-in border-2 border-blue-200 shadow-lg">
              {availableSpeakers.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="text-2xl">👤</span>
                    <span>Filter by Speaker</span>
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {availableSpeakers.map((speaker) => {
                      const isActive = filters.speakers.includes(speaker);
                      const color = getSpeakerColor(speaker);
                      return (
                        <button
                          key={speaker}
                          onClick={() => toggleSpeakerFilter(speaker)}
                          className={`px-5 py-2.5 rounded-full text-base font-medium transition-all border-2 ${
                            isActive
                              ? 'text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                          }`}
                          style={isActive ? {
                            backgroundColor: color,
                            borderColor: color,
                          } : {}}
                        >
                          {speaker}
                        </button>
                      );
                    })}
                  </div>
                  {filters.speakers.length > 0 && (
                    <p className="text-sm text-gray-600 mt-3">
                      Filtering by {filters.speakers.length} speaker{filters.speakers.length > 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}

              {availableDatasets.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="text-2xl">📁</span>
                    <span>Filter by Source</span>
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {availableDatasets.map((dataset) => {
                      const isActive = filters.datasets.includes(dataset);
                      const color = getDatasetColor(dataset);
                      return (
                        <button
                          key={dataset}
                          onClick={() => toggleDatasetFilter(dataset)}
                          className={`px-5 py-2.5 rounded-full text-base font-medium transition-all border-2 ${
                            isActive
                              ? 'text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                          }`}
                          style={isActive ? {
                            backgroundColor: color,
                            borderColor: color,
                          } : {}}
                        >
                          {dataset}
                        </button>
                      );
                    })}
                  </div>
                  {filters.datasets.length > 0 && (
                    <p className="text-sm text-gray-600 mt-3">
                      Filtering by {filters.datasets.length} source{filters.datasets.length > 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">⏱️</span>
                  <span>Filter by Duration</span>
                </h3>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">Min (seconds)</label>
                    <input
                      type="number"
                      min="0"
                      max={filters.maxDuration}
                      step="0.5"
                      value={filters.minDuration}
                      onChange={(e) => setFilters(prev => ({ ...prev, minDuration: Number(e.target.value) }))}
                      className="w-28 px-4 py-2.5 border-2 border-gray-300 rounded-xl text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white font-medium"
                      placeholder="0"
                    />
                  </div>
                  <span className="text-2xl text-gray-400 font-bold mt-6">—</span>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">Max (seconds)</label>
                    <input
                      type="number"
                      min={filters.minDuration}
                      max="100"
                      step="0.5"
                      value={filters.maxDuration}
                      onChange={(e) => setFilters(prev => ({ ...prev, maxDuration: Number(e.target.value) }))}
                      className="w-28 px-4 py-2.5 border-2 border-gray-300 rounded-xl text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white font-medium"
                      placeholder="100"
                    />
                  </div>
                </div>
                {(filters.minDuration > 0 || filters.maxDuration < 100) && (
                  <p className="text-sm text-gray-600 mt-3">
                    Showing clips between {filters.minDuration}s and {filters.maxDuration}s
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-center mb-12">
          <div className="inline-flex bg-gray-100 rounded-2xl p-2 gap-2 shadow-lg border border-gray-200">
            <button
              onClick={() => setMode('text')}
              className={`px-6 py-4 rounded-xl text-base font-medium transition-all ${
                mode === 'text'
                  ? 'bg-white text-black shadow-md border border-gray-200'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              🔍 Text Search
            </button>
            <button
              onClick={() => setMode('acoustic')}
              className={`px-6 py-4 rounded-xl text-base font-medium transition-all ${
                mode === 'acoustic'
                  ? 'bg-white text-black shadow-md border border-gray-200'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              🎵 Acoustic Audio
            </button>
            <button
              onClick={() => setMode('semantic')}
              className={`px-6 py-4 rounded-xl text-base font-medium transition-all ${
                mode === 'semantic'
                  ? 'bg-white text-black shadow-md border border-gray-200'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              🧠 Semantic Audio
            </button>
          </div>
        </div>

        {/* Text Search UI */}
        {mode === 'text' && (
          <div className="mb-12 animate-fade-in">
            <div className="flex gap-4 mb-8">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTextSearch(query)}
                placeholder="Search for audio clips..."
                className="flex-1 px-8 py-5 text-xl border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-black transition-colors"
              />
              <button
                onClick={() => handleTextSearch(query)}
                disabled={isSearching || !query.trim()}
                className="px-10 py-5 bg-black text-white rounded-2xl text-xl font-medium hover:opacity-80 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>

            {/* Example Queries */}
            <div>
              <p className="text-base text-gray-700 mb-4 font-normal">Try these examples:</p>
              <div className="flex flex-wrap gap-3">
                {exampleQueries.map((example) => (
                  <button
                    key={example}
                    onClick={() => handleExampleClick(example)}
                    className="px-6 py-3 bg-gray-200 text-gray-800 hover:bg-gray-300 rounded-xl text-base transition-colors font-normal"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Audio Search UI (both acoustic and semantic) */}
        {(mode === 'acoustic' || mode === 'semantic') && (
          <div className="mb-12 animate-fade-in">
            <div
              className={`border-3 border-dashed rounded-3xl p-16 text-center transition-all ${
                dragOver
                  ? 'border-gray-900 bg-gray-50 scale-[1.02]'
                  : 'border-gray-400 hover:border-gray-600'
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileSelection(file);
                setDragOver(false);
              }}
            >
              <div className="mb-8">
                <div className="text-7xl mb-6">{mode === 'semantic' ? '🧠' : '🎧'}</div>
                <p className="text-2xl font-normal mb-2">
                  {dragOver ? 'Drop your audio file here' : 'Drag & drop your audio file'}
                </p>
                <p className="text-lg text-gray-700 font-normal">
                  {mode === 'semantic' 
                    ? 'Search by semantic meaning (what it means)'
                    : 'Search by acoustic properties (how it sounds)'}
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileInput}
                className="hidden"
              />
              
              {!uploadedFile && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isRecording || recordedAudio !== null}
                    className="px-10 py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl text-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    📁 Choose Audio File
                  </button>

                  <div className="text-gray-400 text-lg font-medium">or</div>

                  {!isRecording && !recordedAudio ? (
                    <button
                      onClick={startRecording}
                      disabled={isSearching}
                      className="px-10 py-5 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-2xl text-xl font-semibold hover:from-red-600 hover:to-pink-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      🎙️ Record Voice
                    </button>
                  ) : isRecording ? (
                    <button
                      onClick={stopRecording}
                      className="px-10 py-5 bg-red-600 text-white rounded-2xl text-xl font-semibold hover:bg-red-700 transition-all shadow-xl animate-pulse"
                    >
                      <span className="inline-flex items-center gap-3">
                        <span className="relative flex h-4 w-4">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-white"></span>
                        </span>
                        Recording {recordingTime}s - Click to Stop
                      </span>
                    </button>
                  ) : null}
                </div>
              )}

              <div className="mt-6 text-base text-gray-600 font-normal">
                {isSearching ? (
                  <span className="inline-flex items-center gap-2">
                    <div className="animate-spin h-5 w-5 border-2 border-gray-300 border-t-black rounded-full"></div>
                    Processing audio...
                  </span>
                ) : isRecording ? (
                  <span className="text-red-600 font-medium">
                    🎤 Speak now... Click "Stop" when finished
                  </span>
                ) : recordedAudio || uploadedFile ? null : (
                  'Choose a file or record your voice directly'
                )}
              </div>
            </div>

            {/* Recording Preview */}
            {recordedAudio && !isSearching && (
              <div className="mt-8 p-8 bg-gradient-to-br from-green-50 to-blue-50 border-2 border-green-300 rounded-3xl animate-fade-in">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">✅</div>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">Recording Complete!</h3>
                  <p className="text-lg text-gray-700">Listen to your recording and search, or redo it</p>
                </div>

                {/* Audio Player */}
                <div className="bg-white rounded-2xl p-6 mb-6 shadow-lg">
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-3xl">🎵</div>
                    <audio
                      ref={previewAudioRef}
                      src={recordedAudio.url}
                      controls
                      className="flex-1 max-w-md"
                      style={{ height: '54px' }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={handleSearchWithRecording}
                    className="px-10 py-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl text-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                  >
                    🔍 Search with This
                  </button>
                  
                  <button
                    onClick={handleRedoRecording}
                    className="px-10 py-5 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-2xl text-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                  >
                    🔄 Re-record
                  </button>
                </div>
              </div>
            )}

            {/* Uploaded File Preview */}
            {uploadedFile && !isSearching && (
              <div className="mt-8 p-8 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300 rounded-3xl animate-fade-in">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">📁</div>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">File Uploaded!</h3>
                  <p className="text-lg text-gray-700 mb-2">{uploadedFile.file.name}</p>
                  <p className="text-base text-gray-600">Listen to preview and search, or choose a different file</p>
                </div>

                {/* Audio Player */}
                <div className="bg-white rounded-2xl p-6 mb-6 shadow-lg">
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-3xl">🎵</div>
                    <audio
                      ref={uploadPreviewAudioRef}
                      src={uploadedFile.url}
                      controls
                      className="flex-1 max-w-md"
                      style={{ height: '54px' }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={handleSearchWithUpload}
                    className="px-10 py-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl text-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                  >
                    🔍 Search with This
                  </button>
                  
                  <button
                    onClick={handleChooseDifferentFile}
                    className="px-10 py-5 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-2xl text-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                  >
                    📂 Choose Different File
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-6 bg-red-50 border-2 border-red-200 rounded-2xl text-red-700 text-lg">
            {error}
          </div>
        )}

        {/* Loading State */}
        {isSearching && (
          <div className="py-24 flex flex-col items-center justify-center animate-fade-in">
            <div className="relative mb-8">
              <div className="animate-spin h-20 w-20 border-4 border-gray-300 border-t-black rounded-full"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-3xl">
                  {mode === 'semantic' ? '🧠' : mode === 'acoustic' ? '🎧' : '🔍'}
                </div>
              </div>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {mode === 'semantic' ? 'Analyzing semantic meaning...' : 
               mode === 'acoustic' ? 'Analyzing acoustic features...' : 
               'Searching...'}
            </h3>
            <p className="text-lg text-gray-600">
              {mode === 'semantic' ? 'Using CLAP to understand audio content' :
               mode === 'acoustic' ? 'Extracting MFCCs from audio' :
               'Finding similar clips'}
            </p>
          </div>
        )}

        {/* Results */}
        {!isSearching && (
          <div>
            {filteredResults.length > 0 && (
              <div className="animate-fade-in">
                <h3 className="text-2xl font-medium mb-6 text-gray-800">
                  {query || mode === 'acoustic' || mode === 'semantic' ? (
                    filteredResults.length !== results.length ? (
                      <>{filteredResults.length} {filteredResults.length === 1 ? 'result' : 'results'} (filtered from {results.length})</>
                    ) : (
                      <>{results.length} {results.length === 1 ? 'result' : 'results'}</>
                    )
                  ) : (
                    <>{filteredResults.length} {filteredResults.length === 1 ? 'clip' : 'clips'}</>
                  )}
                </h3>
                <div className="space-y-5">
                  {displayResults.map((result) => (
                    <AudioResultCard key={result.id} result={result} />
                  ))}
                </div>
                
                {!showAll && hasMore && (
                  <div className="text-center mt-8">
                    <button
                      onClick={() => setShowAll(true)}
                      className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-medium transition-colors"
                    >
                      Show {filteredResults.length - INITIAL_DISPLAY_COUNT} more
                    </button>
                  </div>
                )}
              </div>
            )}

            {filteredResults.length === 0 && results.length > 0 && (
              <div className="text-center text-gray-700 py-16 text-lg">
                No results match your filters. Try adjusting the filters.
              </div>
            )}

            {results.length === 0 && allSamples.length === 0 && (
              <div className="text-center text-gray-700 py-16 text-lg">
                No audio samples available.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default UnifiedSearchSection;

