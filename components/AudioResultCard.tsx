'use client';

import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface AudioResultCardProps {
  result: {
    id: string;
    audio_path: string;
    transcript: string;
    duration: number;
    similarity: number;
    speaker?: string;
    dataset?: string;
  };
}

const AudioResultCard = ({ result }: AudioResultCardProps) => {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!waveformRef.current) return;

    setIsLoading(true);
    setIsPlaying(false);
    let isDestroyed = false;

    // Initialize WaveSurfer
    const wavesurfer = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#d1d5db', // gray-300
      progressColor: '#1f2937', // gray-800 (darker for played portion)
      cursorColor: '#3b82f6', // blue-600
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 80,
      normalize: true,
      backend: 'WebAudio',
      interact: true,
      hideScrollbar: true,
    });

    wavesurferRef.current = wavesurfer;

    // Load audio
    wavesurfer.load(result.audio_path);

    // Event listeners
    wavesurfer.on('ready', () => {
      if (!isDestroyed) {
        setIsLoading(false);
      }
    });

    wavesurfer.on('play', () => {
      if (!isDestroyed) {
        setIsPlaying(true);
      }
    });

    wavesurfer.on('pause', () => {
      if (!isDestroyed) {
        setIsPlaying(false);
      }
    });

    wavesurfer.on('finish', () => {
      if (!isDestroyed) {
        setIsPlaying(false);
      }
    });

    wavesurfer.on('error', (error) => {
      console.error('WaveSurfer error:', error);
      if (!isDestroyed) {
        setIsLoading(false);
      }
    });

    // Cleanup
    // NOTE: You may see "AbortError: signal is aborted" in dev console
    // This is EXPECTED and HARMLESS - it means we're properly canceling
    // audio loading when navigating away. It won't show in production.
    return () => {
      isDestroyed = true;
      if (wavesurfer) {
        // Stop any ongoing playback
        try {
          if (wavesurfer.isPlaying && wavesurfer.isPlaying()) {
            wavesurfer.pause();
          }
        } catch (e) {
          // Ignore
        }
        
        // Stop loading by emptying the source
        try {
          wavesurfer.empty();
        } catch (e) {
          // Ignore
        }
        
        // Remove all event listeners
        try {
          wavesurfer.unAll();
        } catch (e) {
          // Ignore
        }
        
        // Finally destroy
        try {
          wavesurfer.destroy();
        } catch (e: any) {
          // AbortError during destroy is expected behavior when audio is loading
          // This is safe to ignore - it just means the fetch was cancelled
          // We check for DOMException with name 'AbortError' or 'AbortSignal'
          const isAbortError = e?.name === 'AbortError' || 
                               e?.constructor?.name === 'AbortError' ||
                               e?.message?.includes('aborted');
          
          if (!isAbortError) {
            // Only log non-abort errors
            console.warn('Non-abort error during WaveSurfer cleanup:', e);
          }
          // Abort errors are silently ignored as they're expected
        }
      }
      wavesurferRef.current = null;
    };
  }, [result.audio_path]);

  const handlePlayPause = () => {
    if (wavesurferRef.current) {
      try {
        wavesurferRef.current.playPause();
      } catch (e) {
        // Handle errors if waveform isn't ready yet
        console.warn('Playback error:', e);
      }
    }
  };

  const similarityPercent = (result.similarity * 100).toFixed(2);

  return (
    <div className="p-6 border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors bg-white">
      {/* Top Section: Play Button + Content + Percentage */}
      <div className="flex items-start gap-4 mb-3">
        {/* Play Button */}
        <button
          onClick={handlePlayPause}
          className="flex-shrink-0 w-12 h-12 bg-black text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity"
        >
          {isPlaying ? (
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M5 4h3v12H5V4zm7 0h3v12h-3V4z" />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 ml-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          )}
        </button>

        {/* Content - Transcript and Metadata */}
        <div className="flex-1 min-w-0">
          <p className="text-lg font-medium mb-2">{result.transcript}</p>
          <div className="flex items-center flex-wrap gap-3 text-sm text-gray-600">
            {result.speaker && (
              <>
                <span className="font-medium">👤 {result.speaker}</span>
                <span>•</span>
              </>
            )}
            {result.dataset && (
              <>
                <span>📁 {result.dataset}</span>
                <span>•</span>
              </>
            )}
            <span>⏱️ {result.duration.toFixed(1)}s</span>
          </div>
        </div>

        {/* Match Percentage - Right Side */}
        <div className="flex-shrink-0 flex items-start">
          <div className="text-right">
            <div className="text-3xl font-bold text-green-600">
              {similarityPercent}%
            </div>
            <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">
              Match
            </div>
          </div>
        </div>
      </div>

      {/* Waveform Section - Full Width Below */}
      <div className="ml-16">
        <div className="relative w-full" style={{ height: '80px' }}>
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 rounded-lg z-10">
              <div className="text-sm text-gray-500">Loading waveform...</div>
            </div>
          )}
          <div
            ref={waveformRef}
            className="cursor-pointer rounded-lg overflow-hidden bg-gray-50 border border-gray-200 w-full h-full"
          />
        </div>
      </div>
    </div>
  );
};

export default AudioResultCard;
