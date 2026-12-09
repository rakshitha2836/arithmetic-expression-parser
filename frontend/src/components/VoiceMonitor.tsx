import React from 'react';
import {
  Mic,
  MicOff,
  Radio,
  Volume2,
  AlertCircle,
  Sparkles,
  Play,
  Square,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { AudioWaveform } from './AudioWaveform';
import { useApp } from '../context/AppContext';
import type { VoiceState } from '../types';

interface VoiceMonitorProps {
  voiceState: VoiceState;
  interimTranscript: string;
  finalTranscript: string;
  lastDetectedPhrase: string | null;
  lastDetectedTime: string | null;
  errorMessage: string | null;
  audioLevel: number;
  isSupported: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onSimulatePhrase: (phrase: string) => void;
}

const PRESET_TRIGGER_PHRASES = [
  { phrase: 'Help me', color: 'bg-[#387BFF]/15 text-[#387BFF] border-[#387BFF]/40 hover:bg-[#387BFF]/25' },
  { phrase: 'SOS', color: 'bg-[#FF3548]/15 text-[#FF3548] border-[#FF3548]/40 hover:bg-[#FF3548]/25' },
  { phrase: 'Emergency', color: 'bg-[#FFB547]/15 text-[#FFB547] border-[#FFB547]/40 hover:bg-[#FFB547]/25' },
  { phrase: 'Medical emergency', color: 'bg-[#00D2D3]/15 text-[#00D2D3] border-[#00D2D3]/40 hover:bg-[#00D2D3]/25' },
  { phrase: 'Accident on campus', color: 'bg-[#FF7675]/15 text-[#FF7675] border-[#FF7675]/40 hover:bg-[#FF7675]/25' },
  { phrase: 'I am in danger', color: 'bg-[#925CFF]/15 text-[#925CFF] border-[#925CFF]/40 hover:bg-[#925CFF]/25' },
  { phrase: 'Please help me', color: 'bg-[#16C98A]/15 text-[#16C98A] border-[#16C98A]/40 hover:bg-[#16C98A]/25' },
];

export const VoiceMonitor: React.FC<VoiceMonitorProps> = ({
  voiceState,
  interimTranscript,
  finalTranscript,
  lastDetectedPhrase,
  lastDetectedTime,
  errorMessage,
  audioLevel,
  onStartListening,
  onStopListening,
  onSimulatePhrase,
}) => {
  const { userSettings, updateUserSettings } = useApp();
  const isListening = voiceState === 'listening';
  const isProcessing = voiceState === 'processing';

  const getMicContainerClasses = () => {
    if (isListening) {
      return 'bg-gradient-to-tr from-[#387BFF] via-[#1E5AD6] to-[#00D2D3] animate-listening-glow';
    }
    if (isProcessing) {
      return 'bg-gradient-to-tr from-[#925CFF] to-[#7B42EC] shadow-[0_0_25px_rgba(146,92,255,0.5)]';
    }
    if (voiceState === 'denied') {
      return 'bg-[#1B2940] border-2 border-[#FF3548]/60 shadow-[0_0_20px_rgba(255,53,72,0.3)]';
    }
    return 'bg-[#1B2940] border-2 border-[#293750] hover:border-[#387BFF]/50 shadow-lg';
  };

  return (
    <div className="card-cyber h-full w-full flex flex-col justify-between p-3 sm:p-3.5 md:p-4 min-h-0 overflow-hidden">
      {/* Header Info */}
      <div className="flex items-center justify-between pb-2 sm:pb-2.5 border-b border-[#293750]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#387BFF]/15 text-[#387BFF] border border-[#387BFF]/30 shadow-[0_0_8px_rgba(56,123,255,0.25)] shrink-0">
            <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-[#F7FAFF]">
              Voice Monitoring Engine
            </h2>
            <p className="text-[9px] sm:text-[10px] text-[#9BAAC1] font-medium">
              Web Speech API • Real-Time Trigger
            </p>
          </div>
        </div>

        {/* Language selector */}
        <div className="flex items-center gap-1">
          <select
            id="voice-language-select"
            value={userSettings.language}
            onChange={e => updateUserSettings({ language: e.target.value })}
            className="bg-[#1B2940] text-[#F7FAFF] text-[10px] sm:text-[11px] font-semibold py-1 px-1.5 sm:px-2 rounded-lg border border-[#293750] focus:outline-none focus:border-[#387BFF] shadow-sm cursor-pointer min-h-[32px]"
          >
            <option value="en-US">EN (US)</option>
            <option value="en-IN">EN (IN)</option>
            <option value="kn-IN">KN (ಕನ್ನಡ)</option>
            <option value="hi-IN">HI (हिन्दी)</option>
          </select>
        </div>
      </div>

      {/* Main Microphone Interaction Circle */}
      <div className="flex flex-col items-center justify-center my-auto py-1 sm:py-2">
        <div className="relative flex items-center justify-center">
          {/* Pulsing Wave Ring when listening */}
          {isListening && (
            <div className="absolute w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full border-2 border-[#387BFF]/40 animate-ping pointer-events-none" />
          )}

          {/* Central Glow Disc */}
          <div
            className={`w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full flex items-center justify-center transition-all duration-300 p-1 ${getMicContainerClasses()}`}
          >
            <button
              id="voice-mic-main-btn"
              onClick={isListening ? onStopListening : onStartListening}
              className={`w-full h-full rounded-full flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer touch-manipulation ${
                isListening
                  ? 'bg-[#080D18]/90 text-[#387BFF]'
                  : isProcessing
                  ? 'bg-[#080D18]/90 text-[#925CFF]'
                  : 'bg-[#151F32] text-[#9BAAC1] hover:text-[#F7FAFF]'
              }`}
              title={isListening ? 'Tap to Stop Listening' : 'Tap to Start Voice Monitoring'}
            >
              {isListening ? (
                <Mic className="w-7 h-7 sm:w-8 sm:h-8 text-[#387BFF] animate-pulse" />
              ) : isProcessing ? (
                <Radio className="w-7 h-7 sm:w-8 sm:h-8 text-[#925CFF] animate-spin" />
              ) : voiceState === 'denied' ? (
                <MicOff className="w-7 h-7 sm:w-8 sm:h-8 text-[#FF3548]" />
              ) : (
                <Mic className="w-7 h-7 sm:w-8 sm:h-8 text-[#387BFF] transition-colors" />
              )}
              <span className="text-[9px] sm:text-[10px] font-black mt-1 tracking-widest uppercase">
                {isListening ? 'MONITORING' : isProcessing ? 'CONNECTING...' : 'START VOICE'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Audio Waveform */}
        <div className="w-full max-w-sm mt-2 sm:mt-3">
          <AudioWaveform isListening={isListening} audioLevel={audioLevel} />
        </div>

        {/* Start / Stop Controls */}
        <div className="flex items-center gap-2 mt-2 sm:mt-2.5">
          {!isListening ? (
            <button
              id="voice-start-listening-btn"
              onClick={onStartListening}
              className="btn-primary flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs tracking-wider uppercase cursor-pointer min-h-[44px]"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Listening</span>
            </button>
          ) : (
            <button
              id="voice-stop-listening-btn"
              onClick={onStopListening}
              className="btn-danger-outline flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase cursor-pointer min-h-[44px]"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Listening</span>
            </button>
          )}

          <div className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#1B2940] border border-[#293750] text-[10px] sm:text-[11px] font-semibold text-[#9BAAC1] min-h-[44px]">
            <Volume2 className="w-3.5 h-3.5 text-[#387BFF]" />
            <span>Mode: Normal</span>
          </div>
        </div>
      </div>

      {/* Real-Time Transcript Window */}
      <div className="bg-[#0F1728] rounded-xl p-2 sm:p-2.5 border border-[#293750] shadow-inner flex flex-col justify-between min-h-[58px] max-h-[76px]">
        <div className="flex items-center justify-between text-[10px] text-[#9BAAC1] mb-0.5">
          <span className="font-bold uppercase tracking-wider flex items-center gap-1 text-[#387BFF]">
            <Sparkles className="w-3.5 h-3.5" />
            Live Speech Transcript
          </span>
          {lastDetectedPhrase && (
            <span className="text-[9px] sm:text-[10px] font-bold text-[#FF3548] flex items-center gap-1 bg-[#FF3548]/15 px-1.5 py-0.5 rounded border border-[#FF3548]/30">
              <CheckCircle2 className="w-3 h-3 text-[#FF3548]" />
              Trigger: "{lastDetectedPhrase}"
            </span>
          )}
        </div>

        <div className="text-[11px] sm:text-xs text-[#F7FAFF] font-mono select-text truncate">
          {finalTranscript ? (
            <span className="text-[#F7FAFF] font-medium">{finalTranscript}</span>
          ) : interimTranscript ? (
            <span className="text-[#9BAAC1] italic">{interimTranscript}...</span>
          ) : (
            <span className="text-[#9BAAC1]/60 italic">
              {isListening
                ? 'Listening... Speak a trigger phrase (e.g. "Help me", "SOS")...'
                : 'Microphone in standby. Tap button above or use quick simulator chips.'}
            </span>
          )}
        </div>
      </div>

      {/* Error or Warning Display */}
      {errorMessage && (
        <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#FFB547] bg-[#FFB547]/15 p-1.5 rounded-lg border border-[#FFB547]/30">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#FFB547]" />
          <span className="truncate font-medium">{errorMessage}</span>
        </div>
      )}

      {/* Mobile-Friendly Swipeable / Responsive Quick Voice Trigger Simulator Chips */}
      <div className="mt-1.5 pt-1.5 border-t border-[#293750]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#9BAAC1] flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#FFB547]" />
            Quick Voice Trigger Simulator (1-Tap Test)
          </span>
          <span className="text-[9px] text-[#9BAAC1] hidden sm:inline">No mic required</span>
        </div>

        <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible no-scrollbar py-0.5 gap-1.5 touch-pan-x">
          {PRESET_TRIGGER_PHRASES.map(({ phrase, color }) => (
            <button
              key={phrase}
              id={`simulate-trigger-${phrase.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => onSimulatePhrase(phrase)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer shadow-sm shrink-0 whitespace-nowrap min-h-[32px] flex items-center ${color}`}
              title={`Simulate voice input: "${phrase}"`}
            >
              "{phrase}"
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
