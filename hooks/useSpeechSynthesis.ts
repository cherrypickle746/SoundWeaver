import { useState, useEffect, useCallback, useRef } from 'react';
import { chunkText } from '../services/ttsService';

export type PlaybackState = 'stopped' | 'playing' | 'paused';

interface SpeechSynthesisControls {
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  preview: () => void;
}

/**
 * 封装了Web Speech API所有逻辑的自定义Hook。
 * @param textContent 要转换为语音的文本。
 * @returns 包含语音状态、可用声音列表、错误信息和控制函数的对象。
 */
export const useSpeechSynthesis = (textContent: string) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('stopped');
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const utteranceQueue = useRef<SpeechSynthesisUtterance[]>([]);
  const currentUtteranceIndex = useRef(0);
  const wakeLockInterval = useRef<number | null>(null);

  // 使用 ref 来追踪最新的播放状态，以便在 interval 的闭包中访问
  const playbackStateRef = useRef(playbackState);
  useEffect(() => {
    playbackStateRef.current = playbackState;
  }, [playbackState]);

  // “唤醒锁”：防止浏览器在后台暂停语音
  const stopWakeLock = useCallback(() => {
    if (wakeLockInterval.current) {
      clearInterval(wakeLockInterval.current);
      wakeLockInterval.current = null;
    }
  }, []);
  
  const startWakeLock = useCallback(() => {
    stopWakeLock(); // 先清除旧的，防止多个定时器运行
    wakeLockInterval.current = window.setInterval(() => {
      const synthesis = window.speechSynthesis;
      if (synthesis.speaking) {
        // 如果正在播放，一个温和的 resume() 调用可以作为“保活”信号。
        // 如果没有被暂停，这个调用是无害的。
        synthesis.resume();
      } else if (playbackStateRef.current === 'playing') {
        // 如果我们的状态是“播放中”，但浏览器语音引擎却“沉默”了，
        // 说明它可能被浏览器在后台暂停了。
        // 再次调用 resume() 尝试唤醒它。
        synthesis.resume();
      } else {
        // 如果不是在播放状态，我们就不需要这个定时器了。
        stopWakeLock();
      }
    }, 5000); // 每5秒检查一次，这是一个比较安全且有效的频率。
  }, [stopWakeLock]);

  // 加载并设置声音列表
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        if (!selectedVoiceURI) {
          const defaultVoice = 
            availableVoices.find(v => v.lang.startsWith('zh-CN')) ||
            availableVoices.find(v => v.lang.startsWith('en-US') && v.default) ||
            availableVoices.find(v => v.lang.startsWith('en-US')) ||
            availableVoices[0];
          if (defaultVoice) {
            setSelectedVoiceURI(defaultVoice.voiceURI);
          }
        }
      }
    };

    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();

    // 组件卸载时清理
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      stopWakeLock();
    };
  }, [selectedVoiceURI, stopWakeLock]);


  const createUtterances = useCallback((text: string, onEnd: () => void, onError: (e: SpeechSynthesisErrorEvent) => void) => {
    const chunks = chunkText(text);
    const selectedVoice = voices.find(v => v.voiceURI === selectedVoiceURI);

    return chunks.map((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }
        utterance.onend = () => {
            currentUtteranceIndex.current++;
            if (currentUtteranceIndex.current < utteranceQueue.current.length) {
                window.speechSynthesis.speak(utteranceQueue.current[currentUtteranceIndex.current]);
            } else {
                onEnd();
            }
        };
        utterance.onerror = onError;
        return utterance;
    });
  }, [voices, selectedVoiceURI]);

  const playSpeech = useCallback((text: string, durationLimit?: number) => {
    if (!text) return;

    setError(null);
    window.speechSynthesis.cancel();
    
    let timeoutId: number | null = null;
    
    const handleEnd = () => {
        if(timeoutId) clearTimeout(timeoutId);
        setPlaybackState('stopped');
        setIsPreviewing(false);
        stopWakeLock();
    };

    const handleError = (event: SpeechSynthesisErrorEvent) => {
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
            setError(`语音合成错误: ${event.error}`);
        }
        handleEnd();
    };

    currentUtteranceIndex.current = 0;
    utteranceQueue.current = createUtterances(text, handleEnd, handleError);

    if (utteranceQueue.current.length > 0) {
        window.speechSynthesis.speak(utteranceQueue.current[0]);
        startWakeLock();
        if (durationLimit) {
            timeoutId = window.setTimeout(() => {
                window.speechSynthesis.cancel();
            }, durationLimit * 1000);
        }
    } else {
        handleEnd();
    }
  }, [createUtterances, startWakeLock, stopWakeLock]);
  
  const controls: SpeechSynthesisControls = {
    play: () => {
      setPlaybackState('playing');
      playSpeech(textContent);
    },
    pause: () => {
      window.speechSynthesis.pause();
      setPlaybackState('paused');
      stopWakeLock();
    },
    resume: () => {
      window.speechSynthesis.resume();
      setPlaybackState('playing');
      startWakeLock();
    },
    stop: () => {
      window.speechSynthesis.cancel();
      setPlaybackState('stopped');
      stopWakeLock();
    },
    preview: () => {
      setIsPreviewing(true);
      setPlaybackState('playing'); // technically it is playing
      playSpeech(textContent, 20); // 20-second limit
    },
  };

  return {
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    playbackState,
    isPreviewing,
    error,
    controls,
  };
};