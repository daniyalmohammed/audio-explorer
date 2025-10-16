'use client';

import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Plot to avoid SSR issues
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

interface VizPoint {
  id: string;
  x: number;
  y: number;
  cluster: number;
  transcript: string;
  audio_path: string;
  duration: number;
  dataset: string;
  speaker?: string;
}

type EmbeddingType = 'text' | 'audio' | 'semantic';

const SPEAKER_COLORS: Record<string, string> = {
  'Google Mechanic': '#3B82F6', // blue
  'Google Toronto': '#10B981', // green
  'Google Tech': '#EF4444', // red
  'soundEffect': '#DC2626', // bright red
  'Speaker 2277': '#F59E0B', // amber
  'Speaker 2035': '#8B5CF6', // purple
  'Speaker 2086': '#EC4899', // pink
  'Speaker 7976': '#14B8A6', // teal
  'Speaker 1988': '#F97316', // orange
  'Speaker 777': '#6366F1', // indigo
  'Speaker 84': '#84CC16', // lime
  'Speaker 1673': '#06B6D4', // cyan
  'Speaker 8297': '#eab308', // yellow
  'Speaker 5536': '#a855f7', // violet
};

const EmbeddingVizSection = () => {
  const [mode, setMode] = useState<EmbeddingType>('text');
  const [data, setData] = useState<VizPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPoint, setSelectedPoint] = useState<VizPoint | null>(null);
  const [excludedSpeakers, setExcludedSpeakers] = useState<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    loadData(mode);
  }, [mode]);

  const loadData = async (type: EmbeddingType) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/embedding-viz?type=${type}`);
      const result = await response.json();
      
      if (!response.ok) {
        setError(result.error || 'Failed to load visualization');
        return;
      }
      
      setData(result.data);
    } catch (err) {
      setError('Network error loading visualization');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePointClick = (event: any) => {
    if (event.points && event.points.length > 0) {
      const clickedPoint = event.points[0];
      // Get the full point data from customdata
      const pointId = clickedPoint.customdata[0];
      const point = data.find(p => p.id === pointId);

      if (point) {
        setSelectedPoint(point);

        // Auto-play audio
        if (audioRef.current) {
          audioRef.current.src = point.audio_path;
          audioRef.current.play();
        }
      }
    }
  };

  // Filter data by excluded speakers
  const filteredData = data.filter(point => !excludedSpeakers.has(point.speaker || 'Unknown'));

  // Group data by speaker
  const groups = filteredData.reduce((acc, point) => {
    const speaker = point.speaker || 'Unknown';
    
    if (!acc[speaker]) {
      acc[speaker] = [];
    }
    acc[speaker].push(point);
    return acc;
  }, {} as Record<string, VizPoint[]>);

  // Get all unique speakers from original data for toggle buttons
  const allSpeakers = Array.from(new Set(data.map(p => p.speaker || 'Unknown'))).sort();

  // Sort groups for consistent display
  const sortedGroups = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));

  const plotData = sortedGroups.map(([speaker, points]) => ({
    x: points.map(p => p.x),
    y: points.map(p => p.y),
    mode: 'markers' as const,
    type: 'scatter' as const,
    name: speaker,
    marker: {
      size: 16,
      color: SPEAKER_COLORS[speaker] || '#94a3b8', // default gray if not defined
      line: {
        color: 'white',
        width: 2,
      },
    },
    text: points.map(p => p.transcript),
    customdata: points.map(p => [p.id, p.dataset, p.duration, p.speaker || 'Unknown']),
    hovertemplate:
      '<b style="font-size: 14px">%{text}</b><br>' +
      '<span style="font-size: 13px">Speaker: %{customdata[3]}</span><br>' +
      '<span style="font-size: 13px">Source: %{customdata[1]}</span><br>' +
      '<span style="font-size: 13px">Duration: %{customdata[2]}s</span><br>' +
      '<extra></extra>',
  }));

  const toggleSpeaker = (speaker: string) => {
    setExcludedSpeakers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(speaker)) {
        newSet.delete(speaker);
      } else {
        newSet.add(speaker);
      }
      return newSet;
    });
  };

  return (
    <section
      id="explore-section"
      className="min-h-screen flex flex-col items-center justify-start px-8 py-24"
    >
      <div className="w-full max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-6xl md:text-7xl lg:text-8xl font-medium mb-8 leading-tight tracking-tight">
            <span className="text-black font-semibold">Explore</span>{' '}
            <span className="text-blue-600 font-medium">Embeddings</span>
          </h2>
          <p className="text-2xl text-gray-700 font-normal">
            Visualize how audio clips cluster by speaker
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-gray-100 rounded-2xl p-2 gap-2 shadow-lg border border-gray-200">
            <button
              onClick={() => setMode('text')}
              className={`px-8 py-4 rounded-xl text-lg font-medium transition-all ${
                mode === 'text'
                  ? 'bg-white text-black shadow-md border border-gray-200'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              📝 Text Embeddings
            </button>
            <button
              onClick={() => setMode('audio')}
              className={`px-8 py-4 rounded-xl text-lg font-medium transition-all ${
                mode === 'audio'
                  ? 'bg-white text-black shadow-md border border-gray-200'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              🎧 Acoustic Audio
            </button>
            <button
              onClick={() => setMode('semantic')}
              className={`px-8 py-4 rounded-xl text-lg font-medium transition-all ${
                mode === 'semantic'
                  ? 'bg-white text-black shadow-md border border-gray-200'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              🧠 Semantic Audio
            </button>
          </div>
        </div>

        {/* Speaker Filters */}
        {allSpeakers.length > 0 && (
          <div className="mb-8">
            <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-6 border-2 border-blue-200 shadow-sm">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">👥 Filter by Speaker</h3>
              <div className="flex flex-wrap gap-3">
                {allSpeakers.map((speaker) => {
                  const isExcluded = excludedSpeakers.has(speaker);
                  const color = SPEAKER_COLORS[speaker] || '#94a3b8';
                  return (
                    <button
                      key={speaker}
                      onClick={() => toggleSpeaker(speaker)}
                      className={`px-5 py-2.5 rounded-full text-base font-medium transition-all border-2 ${
                        isExcluded
                          ? 'bg-white text-gray-400 border-gray-300 opacity-50 hover:opacity-75'
                          : 'text-white shadow-md hover:shadow-lg'
                      }`}
                      style={!isExcluded ? {
                        backgroundColor: color,
                        borderColor: color,
                      } : {}}
                    >
                      {speaker}
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-gray-600 mt-4">
                {excludedSpeakers.size > 0 
                  ? `${excludedSpeakers.size} speaker${excludedSpeakers.size > 1 ? 's' : ''} hidden. Click to show.`
                  : 'Click a speaker to hide their data from the visualization.'}
              </p>
            </div>
          </div>
        )}

        {/* Loading / Error */}
        {loading && (
          <div className="text-center py-16">
            <div className="animate-spin h-12 w-12 border-4 border-gray-300 border-t-black rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading visualization...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-8 text-red-700">
            {error}
          </div>
        )}

        {/* Visualization */}
        {!loading && !error && data.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-lg">
            <Plot
              data={plotData}
              layout={{
                title: {
                  text: `${mode === 'text' ? 'Text' : mode === 'semantic' ? 'Semantic Audio' : 'Acoustic Audio'} Embedding Space (UMAP 2D Projection)`,
                  font: { size: 24, family: 'inherit' },
                },
                hovermode: 'closest',
                showlegend: true,
                legend: {
                  x: 1,
                  y: 1,
                  xanchor: 'right',
                  font: { size: 14 },
                },
                xaxis: { 
                  title: { text: 'UMAP Dimension 1', font: { size: 16 } }, 
                  showgrid: true, 
                  zeroline: false,
                  tickfont: { size: 14 },
                },
                yaxis: { 
                  title: { text: 'UMAP Dimension 2', font: { size: 16 } }, 
                  showgrid: true, 
                  zeroline: false,
                  tickfont: { size: 14 },
                },
                autosize: true,
                height: 700,
                plot_bgcolor: '#f9fafb',
                paper_bgcolor: 'white',
              }}
              config={{
                displayModeBar: true,
                displaylogo: false,
                toImageButtonOptions: {
                  format: 'png',
                  filename: `${mode}_embeddings`,
                  height: 1000,
                  width: 1400,
                },
              }}
              onClick={handlePointClick}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler
            />
          </div>
        )}

        {/* Selected Point Details */}
        {selectedPoint && (
          <div className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-2xl p-8 animate-fade-in">
            <h3 className="text-2xl font-medium mb-4">Selected Clip</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Transcript:</p>
                <p className="text-lg font-normal mb-4">{selectedPoint.transcript}</p>
                
                <div className="space-y-2 text-sm">
                  {selectedPoint.speaker && (
                    <p><strong>👤 Speaker:</strong> {selectedPoint.speaker}</p>
                  )}
                  <p><strong>📁 Source:</strong> {selectedPoint.dataset}</p>
                  <p><strong>⏱️ Duration:</strong> {selectedPoint.duration.toFixed(1)}s</p>
                  <p className="text-xs text-gray-500"><strong>ID:</strong> {selectedPoint.id}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">Audio Player:</p>
                <audio
                  ref={audioRef}
                  controls
                  className="w-full"
                  preload="metadata"
                >
                  <source src={selectedPoint.audio_path} type="audio/mpeg" />
                  <source src={selectedPoint.audio_path} type="audio/wav" />
                </audio>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default EmbeddingVizSection;

