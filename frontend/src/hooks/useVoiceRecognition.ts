import { useState, useEffect, useRef, useCallback } from 'react';
import { detectEmergencyIntent } from '../services/emergencyDetection';
import { VoiceState } from '../types';

interface VoiceRecognitionHookProps {
  language: string;
  customPhrases: string[];
  onEmergencyDetected: (triggerPhrase: string, transcript: string) => void;
}

export function useVoiceRecognition({
  language,
  customPhrases,
  onEmergencyDetected,
}: VoiceRecognitionHookProps) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [finalTranscript, setFinalTranscript] = useState<string>('');
  const [lastDetectedPhrase, setLastDetectedPhrase] = useState<string | null>(null);
  const [lastDetectedTime, setLastDetectedTime] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isSupported, setIsSupported] = useState<boolean>(true);

  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastAlertTimestampRef = useRef<number>(0);

  // Check Web Speech API availability
  useEffect(() => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      setVoiceState('unsupported');
      setErrorMessage('Browser does not support Web Speech API. Use Chrome, Edge, or manual SOS.');
    }
  }, []);

  // Audio waveform visualizer using Web Audio API
  const startAudioAnalyzer = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateMeter = () => {
        if (!isListeningRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();
    } catch (err: any) {
      console.warn('Microphone audio stream could not be analyzed:', err);
    }
  }, []);

  const stopAudioAnalyzer = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  // Initialize SpeechRecognition instance
  const initRecognition = useCallback(() => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) return null;

    const recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language || 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setVoiceState('listening');
      setErrorMessage(null);
    };

    recognition.onresult = (event: any) => {
      let currentInterim = '';
      let currentFinal = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptText = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          currentFinal += transcriptText;
        } else {
          currentInterim += transcriptText;
        }
      }

      if (currentInterim) {
        setInterimTranscript(currentInterim);
      }

      const activeText = (currentFinal || currentInterim).trim();
      if (activeText) {
        setFinalTranscript(activeText);

        // Check for emergency triggers in real-time
        const result = detectEmergencyIntent(activeText, customPhrases);
        if (result.isEmergency && result.matchedPhrase) {
          const now = Date.now();
          // Prevent duplicate trigger bursts within 6 seconds
          if (now - lastAlertTimestampRef.current > 6000) {
            lastAlertTimestampRef.current = now;
            setLastDetectedPhrase(result.matchedPhrase);
            setLastDetectedTime(new Date().toLocaleTimeString());
            onEmergencyDetected(result.matchedPhrase, activeText);
          }
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('SpeechRecognition error:', event.error);
      if (event.error === 'not-allowed') {
        setVoiceState('denied');
        setErrorMessage('Microphone access denied. Please grant permission in browser settings.');
        isListeningRef.current = false;
        stopAudioAnalyzer();
      } else if (event.error === 'no-speech') {
        // Normal silence timeout, keep listening if active
      } else if (event.error === 'network') {
        setErrorMessage('Speech recognition network error. Ensure internet connection or use simulation.');
      } else {
        setErrorMessage(`Voice recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      // Auto-restart if user still wants to listen
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          // Restart delayed
          setTimeout(() => {
            if (isListeningRef.current) {
              try {
                recognition.start();
              } catch {}
            }
          }, 300);
        }
      } else {
        setVoiceState('idle');
        stopAudioAnalyzer();
      }
    };

    return recognition;
  }, [language, customPhrases, onEmergencyDetected, stopAudioAnalyzer]);

  const startListening = useCallback(async () => {
    setErrorMessage(null);
    setVoiceState('processing');

    try {
      // Request mic permission first
      const permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      permissionStream.getTracks().forEach(t => t.stop()); // release test stream

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }

      const recognition = initRecognition();
      if (!recognition) return;

      recognitionRef.current = recognition;
      isListeningRef.current = true;
      recognition.start();
      await startAudioAnalyzer();
    } catch (err: any) {
      console.error('Mic permission failed:', err);
      setVoiceState('denied');
      setErrorMessage(
        err.name === 'NotAllowedError'
          ? 'Microphone permission was denied by user/browser.'
          : 'Failed to access audio hardware.'
      );
      isListeningRef.current = false;
    }
  }, [initRecognition, startAudioAnalyzer]);

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    stopAudioAnalyzer();
    setVoiceState('idle');
    setInterimTranscript('');
  }, [stopAudioAnalyzer]);

  // Clean-up on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      stopAudioAnalyzer();
    };
  }, [stopAudioAnalyzer]);

  // Simulated Voice Trigger function for testing & demonstrations
  const simulateVoiceTrigger = useCallback(
    (phrase: string) => {
      setFinalTranscript(phrase);
      setInterimTranscript('');
      const result = detectEmergencyIntent(phrase, customPhrases);
      if (result.isEmergency && result.matchedPhrase) {
        const now = Date.now();
        lastAlertTimestampRef.current = now;
        setLastDetectedPhrase(result.matchedPhrase);
        setLastDetectedTime(new Date().toLocaleTimeString());
        onEmergencyDetected(result.matchedPhrase, phrase);
      }
    },
    [customPhrases, onEmergencyDetected]
  );

  return {
    voiceState,
    interimTranscript,
    finalTranscript,
    lastDetectedPhrase,
    lastDetectedTime,
    errorMessage,
    audioLevel,
    isSupported,
    startListening,
    stopListening,
    simulateVoiceTrigger,
  };
}
