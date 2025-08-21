import React from 'react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { VoiceSelector } from './VoiceSelector';
import { PlaybackControls } from './PlaybackControls';
import { InformationCircleIcon } from './Icons';

interface ContentDisplayProps {
  fileName: string;
  textContent: string;
  onReset: () => void;
}

/**
 * 当文件被加载后，显示文本内容、语音选项和播放控件的主UI区域。
 */
export const ContentDisplay: React.FC<ContentDisplayProps> = ({ fileName, textContent, onReset }) => {
  const {
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    playbackState,
    isPreviewing,
    isPreparing,
    isPlaybackReady,
    error,
    controls,
  } = useSpeechSynthesis(textContent);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-white truncate pr-4">
          内容: <span className="text-indigo-400">{fileName}.txt</span>
        </h2>
        <button onClick={onReset} className="text-sm text-slate-400 hover:text-white transition-colors flex-shrink-0">
          上传新文件
        </button>
      </div>
      <textarea
        readOnly
        value={textContent}
        className="w-full h-48 p-4 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
        aria-label="Text content from uploaded file"
      />
      
      <VoiceSelector
        voices={voices}
        selectedVoiceURI={selectedVoiceURI}
        setSelectedVoiceURI={setSelectedVoiceURI}
        onPreview={controls.preview}
        isPreviewing={isPreviewing}
        isBusy={playbackState !== 'stopped' || isPreviewing || isPreparing}
      />

      <PlaybackControls
        playbackState={playbackState}
        isPreparing={isPreparing}
        isPlaybackReady={isPlaybackReady}
        onPrepare={controls.prepare}
        onPlay={controls.play}
        onPause={controls.pause}
        onResume={controls.resume}
        onStop={controls.stop}
        isBusy={isPreviewing}
      />

      <div className="mt-6 p-4 bg-slate-800 rounded-lg border border-slate-700 flex items-start gap-4">
        <InformationCircleIcon className="h-6 w-6 text-sky-400 flex-shrink-0 mt-1" />
        <div>
          <h4 className="font-semibold text-white">关于音频下载</h4>
          <p className="text-sm text-slate-400 mt-1">
            出于安全原因，浏览器不允许网页直接捕获系统内置语音并生成音频文件。因此，纯前端的TTS应用无法提供直接下载功能。
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">
          {error}
        </div>
      )}
    </div>
  );
};