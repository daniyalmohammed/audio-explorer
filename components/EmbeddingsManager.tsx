'use client';

import { useState, useEffect } from 'react';

interface EmbeddingsStatus {
  status: 'no_samples' | 'no_embeddings' | 'partial' | 'ready';
  message: string;
  samplesCount: number;
  textEmbeddings: {
    count: number;
    ready: boolean;
  };
  acousticAudioEmbeddings: {
    count: number;
    ready: boolean;
  };
  semanticAudioEmbeddings: {
    count: number;
    ready: boolean;
  };
  visualizations: {
    ready: boolean;
    textReady: boolean;
    audioReady: boolean;
  };
  ready: boolean;
}

const EmbeddingsManager = () => {
  const [status, setStatus] = useState<EmbeddingsStatus | null>(null);
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isGeneratingAcoustic, setIsGeneratingAcoustic] = useState(false);
  const [isGeneratingSemantic, setIsGeneratingSemantic] = useState(false);
  const [isGeneratingViz, setIsGeneratingViz] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [showManager, setShowManager] = useState(false);

  const checkStatus = async () => {
    try {
      const response = await fetch('/api/embeddings-status');
      const data = await response.json();
      setStatus(data);
    } catch (err) {
      console.error('Failed to check embeddings status:', err);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleGenerateTextEmbeddings = async () => {
    setIsGeneratingText(true);
    setError('');
    setProgress('Generating text embeddings with OpenAI...');

    try {
      const response = await fetch('/api/generate-embeddings', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate text embeddings');
      }

      const data = await response.json();
      setProgress(`✓ Generated ${data.count} text embeddings!`);

      setTimeout(() => {
        checkStatus();
        setProgress('');
      }, 2000);
    } catch (err) {
      setError('Failed to generate text embeddings. Check your OpenAI API key.');
      console.error('Text embedding error:', err);
    } finally {
      setTimeout(() => {
        setIsGeneratingText(false);
      }, 2000);
    }
  };

  const handleGenerateAcousticEmbeddings = async () => {
    setIsGeneratingAcoustic(true);
    setError('');
    setProgress('Generating acoustic audio embeddings (MFCCs)...');

    try {
      const response = await fetch('/api/generate-audio-embeddings', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate acoustic audio embeddings');
      }

      const data = await response.json();
      setProgress(`✓ Generated ${data.count} acoustic audio embeddings!`);

      setTimeout(() => {
        checkStatus();
        setProgress('');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to generate acoustic audio embeddings.');
      console.error('Acoustic audio embedding error:', err);
    } finally {
      setTimeout(() => {
        setIsGeneratingAcoustic(false);
      }, 2000);
    }
  };

  const handleGenerateSemanticEmbeddings = async () => {
    setIsGeneratingSemantic(true);
    setError('');
    setProgress('Generating semantic audio embeddings (CLAP)... This may take a while on first run.');

    try {
      const response = await fetch('/api/generate-semantic-audio-embeddings', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate semantic audio embeddings');
      }

      const data = await response.json();
      setProgress(`✓ Generated ${data.count} semantic audio embeddings!`);

      setTimeout(() => {
        checkStatus();
        setProgress('');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to generate semantic audio embeddings.');
      console.error('Semantic audio embedding error:', err);
    } finally {
      setTimeout(() => {
        setIsGeneratingSemantic(false);
      }, 2000);
    }
  };

  const handleGenerateVisualizations = async () => {
    setIsGeneratingViz(true);
    setError('');
    setProgress('Generating 2D visualizations with UMAP...');

    try {
      const response = await fetch('/api/generate-visualizations', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate visualizations');
      }

      const data = await response.json();
      setProgress(`✓ Generated visualizations!`);

      setTimeout(() => {
        checkStatus();
        setProgress('');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to generate visualizations.');
      console.error('Visualization error:', err);
    } finally {
      setTimeout(() => {
        setIsGeneratingViz(false);
      }, 2000);
    }
  };

  if (!status) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="bg-white rounded-2xl shadow-2xl p-4 border-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div className="animate-spin h-5 w-5 border-2 border-gray-300 border-t-black rounded-full"></div>
            <span className="text-sm text-gray-600">Checking status...</span>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = () => {
    switch (status.status) {
      case 'ready':
        return 'bg-green-500';
      case 'partial':
        return 'bg-yellow-500';
      case 'no_embeddings':
        return 'bg-orange-500';
      case 'no_samples':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = () => {
    switch (status.status) {
      case 'ready':
        return '✓';
      case 'partial':
        return '!';
      case 'no_embeddings':
        return '⚠';
      case 'no_samples':
        return '✗';
      default:
        return '?';
    }
  };

  const isGenerating = isGeneratingText || isGeneratingAcoustic || isGeneratingSemantic || isGeneratingViz;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!showManager ? (
        // Compact status indicator
        <button
          onClick={() => setShowManager(true)}
          className="group bg-white rounded-2xl shadow-2xl p-4 border-2 border-gray-200 hover:border-gray-300 transition-all hover:scale-105"
        >
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${getStatusColor()} animate-pulse`}></div>
            <div className="text-left">
              <div className="text-xs text-gray-500 font-medium">Data Manager</div>
              <div className="text-sm font-semibold text-gray-900">
                {status.samplesCount} samples
              </div>
            </div>
            <div className="text-gray-400 group-hover:text-gray-600 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </button>
      ) : (
        // Expanded manager panel
        <div className="bg-white rounded-2xl shadow-2xl border-2 border-gray-200 overflow-hidden w-[420px]">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-6 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold mb-1">Data Manager</h3>
                <p className="text-sm text-purple-100">{status.samplesCount} audio samples</p>
              </div>
              <button
                onClick={() => setShowManager(false)}
                className="text-white hover:bg-white/20 rounded-full p-1 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full ${getStatusColor()} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                {getStatusIcon()}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-purple-100">Status</div>
                <div className="text-base font-semibold">{status.message}</div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {/* System Status Cards */}
            <div className="space-y-3">
              {/* Text Embeddings */}
              <div className={`rounded-xl p-4 border-2 ${status.textEmbeddings.ready ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{status.textEmbeddings.ready ? '✓' : '○'}</span>
                    <span className="font-semibold text-sm text-gray-900">Text Embeddings</span>
                  </div>
                  <span className="text-xs font-medium text-gray-600">
                    {status.textEmbeddings.count}/{status.samplesCount}
                  </span>
                </div>
                <p className="text-xs text-gray-600">OpenAI text-embedding-3-small</p>
              </div>

              {/* Acoustic Audio Embeddings */}
              <div className={`rounded-xl p-4 border-2 ${status.acousticAudioEmbeddings.ready ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{status.acousticAudioEmbeddings.ready ? '✓' : '○'}</span>
                    <span className="font-semibold text-sm text-gray-900">Acoustic Audio</span>
                  </div>
                  <span className="text-xs font-medium text-gray-600">
                    {status.acousticAudioEmbeddings.count} files
                  </span>
                </div>
                <p className="text-xs text-gray-600">MFCC audio features</p>
              </div>

              {/* Semantic Audio Embeddings */}
              <div className={`rounded-xl p-4 border-2 ${status.semanticAudioEmbeddings.ready ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{status.semanticAudioEmbeddings.ready ? '✓' : '○'}</span>
                    <span className="font-semibold text-sm text-gray-900">Semantic Audio</span>
                  </div>
                  <span className="text-xs font-medium text-gray-600">
                    {status.semanticAudioEmbeddings.count} files
                  </span>
                </div>
                <p className="text-xs text-gray-600">CLAP embeddings</p>
              </div>

              {/* Visualizations */}
              <div className={`rounded-xl p-4 border-2 ${status.visualizations.ready ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{status.visualizations.ready ? '✓' : '○'}</span>
                    <span className="font-semibold text-sm text-gray-900">Visualizations</span>
                  </div>
                  <span className="text-xs font-medium text-gray-600">
                    {status.visualizations.textReady && status.visualizations.audioReady ? 'Both' : 
                     status.visualizations.textReady ? 'Text only' :
                     status.visualizations.audioReady ? 'Audio only' : 'None'}
                  </span>
                </div>
                <p className="text-xs text-gray-600">UMAP 2D projections + K-means</p>
              </div>
            </div>

            {/* Progress */}
            {progress && (
              <div className="bg-purple-50 border-2 border-purple-100 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  {isGenerating && (
                    <div className="animate-spin h-4 w-4 border-2 border-purple-300 border-t-purple-600 rounded-full"></div>
                  )}
                  <p className="text-sm text-purple-900 font-medium">{progress}</p>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 border-2 border-red-100 rounded-xl p-4">
                <p className="text-sm text-red-900">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              <button
                onClick={handleGenerateTextEmbeddings}
                disabled={isGenerating || status.status === 'no_samples'}
                className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-xl font-medium hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {isGeneratingText ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    📝 {status.textEmbeddings.ready ? 'Regenerate' : 'Generate'} Text Embeddings
                  </>
                )}
              </button>

              <button
                onClick={handleGenerateAcousticEmbeddings}
                disabled={isGenerating || status.status === 'no_samples'}
                className="w-full bg-purple-600 text-white py-2.5 px-4 rounded-xl font-medium hover:bg-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {isGeneratingAcoustic ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    🎵 {status.acousticAudioEmbeddings.ready ? 'Regenerate' : 'Generate'} Acoustic Audio
                  </>
                )}
              </button>

              <button
                onClick={handleGenerateSemanticEmbeddings}
                disabled={isGenerating || status.status === 'no_samples'}
                className="w-full bg-pink-600 text-white py-2.5 px-4 rounded-xl font-medium hover:bg-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {isGeneratingSemantic ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    🧠 {status.semanticAudioEmbeddings.ready ? 'Regenerate' : 'Generate'} Semantic Audio
                  </>
                )}
              </button>

              <button
                onClick={handleGenerateVisualizations}
                disabled={isGenerating || (!status.textEmbeddings.ready && !status.acousticAudioEmbeddings.ready && !status.semanticAudioEmbeddings.ready)}
                className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-xl font-medium hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {isGeneratingViz ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    📊 {status.visualizations.ready ? 'Regenerate' : 'Generate'} Visualizations
                  </>
                )}
              </button>

              <button
                onClick={checkStatus}
                disabled={isGenerating}
                className="w-full bg-gray-100 text-gray-700 py-2.5 px-4 rounded-xl font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                🔄 Refresh Status
              </button>
            </div>

            {/* Info */}
            <div className="pt-2 border-t-2 border-gray-100">
              <p className="text-xs text-gray-500 leading-relaxed">
                Generate embeddings after adding new samples. Visualizations require embeddings first.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmbeddingsManager;
