import React from 'react';
import { PlayIcon, PauseIcon, StopIcon } from './Icons';
import type { PlaybackState } from '../hooks/useSpeechSynthesis';

interface PlaybackControlsProps {
  playbackState: PlaybackState;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  isBusy: boolean;
}

/**
 * 包含播放、暂停、继续和停止按钮的播放控制面板。
 */
export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  playbackState,
  onPlay,
  onPause,
  onResume,
  onStop,
  isBusy
}) => {
  return (
    <div className="mt-6 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
      <h3 className="text-md font-semibold text-center text-white mb-4">播放控制</h3>
      <div className="flex justify-center items-center flex-wrap gap-4">
        {playbackState === 'stopped' && (
          <button
            onClick={onPlay}
            disabled={isBusy}
            className="w-48 inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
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
      </div>
    </div>
  );
};