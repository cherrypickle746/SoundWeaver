import React from 'react';
import { PlayIcon, PauseIcon, StopIcon, LoaderIcon } from './Icons';
import type { PlaybackState } from '../hooks/useSpeechSynthesis';

interface PlaybackControlsProps {
  playbackState: PlaybackState;
  isPreparing: boolean;
  isPlaybackReady: boolean;
  onPrepare: () => void;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  isBusy: boolean;
}

/**
 * 包含准备、播放、暂停、继续和停止按钮的播放控制面板。
 */
export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  playbackState,
  isPreparing,
  isPlaybackReady,
  onPrepare,
  onPlay,
  onPause,
  onResume,
  onStop,
  isBusy
}) => {
  const baseButtonClasses = "w-48 inline-flex items-center justify-center px-6 py-3 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 transform disabled:scale-100";
  const primaryButtonClasses = `${baseButtonClasses} bg-indigo-600 hover:bg-indigo-500 hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed`;

  return (
    <div className="mt-6 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
      <h3 className="text-md font-semibold text-center text-white mb-4">播放控制</h3>
      <div className="flex justify-center items-center flex-wrap gap-4">
        {!isPlaybackReady ? (
          <button
            onClick={onPrepare}
            disabled={isPreparing || isBusy}
            className={primaryButtonClasses}
          >
            {isPreparing ? (
              <LoaderIcon className="h-5 w-5 mr-2 animate-spin" />
            ) : (
              <PlayIcon className="h-5 w-5 mr-2" />
            )}
            {isPreparing ? '准备中...' : '准备音频播放'}
          </button>
        ) : (
          <>
            {playbackState === 'stopped' && (
              <button
                onClick={onPlay}
                disabled={isBusy}
                className={primaryButtonClasses}
              >
                <PlayIcon className="h-5 w-5 mr-2" />
                播放全文
              </button>
            )}
            {playbackState === 'playing' && (
              <button
                onClick={onPause}
                className="w-36 inline-flex items-center justify-center px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg shadow-lg hover:bg-amber-500 transition-all duration-300"
              >
                <PauseIcon className="h-5 w-5 mr-2" />
                暂停
              </button>
            )}
            {playbackState === 'paused' && (
              <button
                onClick={onResume}
                className="w-36 inline-flex items-center justify-center px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg shadow-lg hover:bg-emerald-500 transition-all duration-300"
              >
                <PlayIcon className="h-5 w-5 mr-2" />
                继续
              </button>
            )}
            {(playbackState === 'playing' || playbackState === 'paused') && (
              <button
                onClick={onStop}
                className="w-36 inline-flex items-center justify-center px-6 py-3 bg-red-700 text-white font-semibold rounded-lg shadow-lg hover:bg-red-600 transition-all duration-300"
              >
                <StopIcon className="h-5 w-5 mr-2" />
                停止
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};