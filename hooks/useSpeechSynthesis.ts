import { useState, useEffect, useCallback, useRef } from 'react';
import { chunkText } from '../services/ttsService';

export type PlaybackState = 'stopped' | 'playing' | 'paused';

interface SpeechSynthesisControls {
  prepare: () => void;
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
  const [isPreparing, setIsPreparing] = useState<boolean>(false);
  const [isPlaybackReady, setIsPlaybackReady] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const utteranceQueue = useRef<SpeechSynthesisUtterance[]>([]);
  const currentUtteranceIndex = useRef(0);
  const wakeLockInterval = useRef<number | null>(null);

  const playbackStateRef = useRef(playbackState);
  useEffect(() => {
    playbackStateRef.current = playbackState;
  }, [playbackState]);

  const stopWakeLock = useCallback(() => {
    if (wakeLockInterval.current) {
      clearInterval(wakeLockInterval.current);
      wakeLockInterval.current = null;
    }
  }, []);
  
  const startWakeLock = useCallback(() => {
    stopWakeLock();
    wakeLockInterval.current = window.setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.resume();
      } else if (playbackStateRef.current === 'playing') {
        window.speechSynthesis.resume();
      } else {
        stopWakeLock();
      }
    }, 5000);
  }, [stopWakeLock]);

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

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      stopWakeLock();
    };
  }, [selectedVoiceURI, stopWakeLock]);

  const handleSpeechEnd = useCallback(() => {
    setPlaybackState('stopped');
    stopWakeLock();
  }, [stopWakeLock]);

  const handleSpeechError = useCallback((event: SpeechSynthesisErrorEvent) => {
    if (event.error !== 'interrupted' && event.error !== 'canceled') {
      setError(`语音合成错误: ${event.error}`);
    }
    handleSpeechEnd();
  }, [handleSpeechEnd]);

  const createUtterances = useCallback((text: string) => {
    const chunks = chunkText(text);
    const selectedVoice = voices.find(v => v.voiceURI === selectedVoiceURI);

    return chunks.map((chunk) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }
        utterance.onerror = handleSpeechError;
        return utterance;
    });
  }, [voices, selectedVoiceURI, handleSpeechError]);

  const controls: SpeechSynthesisControls = {
    prepare: async () => {
        setIsPreparing(true);
        setIsPlaybackReady(false);
        setError(null);
        window.speechSynthesis.cancel();

        // 1. Warm-up the speech engine
        try {
            const warmup = new SpeechSynthesisUtterance(' ');
            warmup.volume = 0;
            await new Promise<void>((resolve) => {
                warmup.onend = () => resolve();
                warmup.onerror = (e) => {
                    console.warn('Speech synthesis warm-up failed.', e);
                    resolve();
                };
                window.speechSynthesis.speak(warmup);
            });
        } catch (e) {
            console.error("Error during warm-up", e);
        }

        // 2. Prepare utterance queue
        currentUtteranceIndex.current = 0;
        const utterances = createUtterances(textContent);
        utterances.forEach(utterance => {
            utterance.onend = () => {
                currentUtteranceIndex.current++;
                if (currentUtteranceIndex.current < utteranceQueue.current.length) {
                    window.speechSynthesis.speak(utteranceQueue.current[currentUtteranceIndex.current]);
                } else {
                    handleSpeechEnd();
                }
            };
        });
        utteranceQueue.current = utterances;

        setIsPlaybackReady(true);
        setIsPreparing(false);
    },
    play: () => {
        if (!isPlaybackReady || utteranceQueue.current.length === 0) return;
        setPlaybackState('playing');
        window.speechSynthesis.speak(utteranceQueue.current[currentUtteranceIndex.current]);
        startWakeLock();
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
      setIsPlaybackReady(false); // Force re-preparation
      stopWakeLock();
    },
    preview: () => {
      setIsPreviewing(true);
      setPlaybackState('playing');
      window.speechSynthesis.cancel();
      setIsPlaybackReady(false); // Preview invalidates main preparation
      
      let timeoutId: number | null = null;
      
      const onPreviewEnd = () => {
        if(timeoutId) clearTimeout(timeoutId);
        setPlaybackState('stopped');
        setIsPreviewing(false);
        stopWakeLock();
      };
      
      const onPreviewError = (event: SpeechSynthesisErrorEvent) => {
          if (event.error !== 'interrupted' && event.error !== 'canceled') {
              setError(`语音合成错误: ${event.error}`);
          }
          onPreviewEnd();
      };

      const utterances = createUtterances(textContent);
      let previewIndex = 0;
      
      const speakNextPreviewChunk = () => {
        if (previewIndex < utterances.length) {
            const u = utterances[previewIndex];
            u.onerror = onPreviewError;
            u.onend = () => {
                previewIndex++;
                speakNextPreviewChunk();
            };
            window.speechSynthesis.speak(u);
        } else {
            onPreviewEnd();
        }
      };

      if (utterances.length > 0) {
        speakNextPreviewChunk();
        startWakeLock();
        timeoutId = window.setTimeout(() => {
            window.speechSynthesis.cancel();
        }, 20000); // 20-second limit
      } else {
        onPreviewEnd();
      }
    },
  };

  return {
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    playbackState,
    isPreviewing,
    isPreparing,
    isPlaybackReady,
    error,
    controls,
  };
};