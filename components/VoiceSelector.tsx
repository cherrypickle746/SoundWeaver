import React from 'react';
import { PlayIcon, LoaderIcon } from './Icons';

interface VoiceSelectorProps {
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string | null;
  setSelectedVoiceURI: (uri: string) => void;
  onPreview: () => void;
  isPreviewing: boolean;
  isBusy: boolean;
}

/**
 * 语音选择下拉菜单和试听按钮的组件。
 */
export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  voices,
  selectedVoiceURI,
  setSelectedVoiceURI,
  onPreview,
  isPreviewing,
  isBusy,
}) => {
  return (
    <div className="mt-6 flex items-end gap-2">
      <div className="flex-grow">
        <label htmlFor="voice-select" className="block text-sm font-medium text-slate-300 mb-2">
          选择一个声音
        </label>
        <select
          id="voice-select"
          value={selectedVoiceURI || ''}
          onChange={(e) => setSelectedVoiceURI(e.target.value)}
          disabled={voices.length === 0 || isBusy}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none p-2.5 disabled:opacity-50"
          aria-label="Select a voice for text to speech"
        >
          {voices.length === 0 ? (
            <option>加载声音中...</option>
          ) : (
            voices.filter(voice => voice.lang.startsWith('en') || voice.lang.startsWith('zh')).map(voice => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))
          )}
        </select>
      </div>
      <button
        onClick={onPreview}
        disabled={isBusy}
        className="flex-shrink-0 inline-flex items-center justify-center px-4 py-2.5 bg-slate-700 text-white font-semibold rounded-lg shadow-lg hover:bg-slate-600 disabled:bg-slate-600/50 disabled:cursor-not-allowed transition-all duration-200"
        aria-label="Preview selected voice"
        title="试听声音 (20秒)"
      >
        {isPreviewing ? (
          <LoaderIcon className="h-5 w-5 animate-spin" />
        ) : (
          <PlayIcon className="h-5 w-5" />
        )}
        <span className="ml-2 hidden sm:inline">试听</span>
      </button>
    </div>
  );
};