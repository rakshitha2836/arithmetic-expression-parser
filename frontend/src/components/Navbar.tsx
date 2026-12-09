import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Mic,
  MicOff,
  Settings,
  History,
  Activity,
  Radio,
  MapPin,
  AlertTriangle,
  Wifi,
  WifiOff,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VoiceState } from '../types';

interface NavbarProps {
  voiceState: VoiceState;
  onInstantEmergency: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ voiceState, onInstantEmergency }) => {
  const {
    activeTab,
    setActiveTab,
    currentAlert,
    setIsSettingsOpen,
    alertHistory,
    backendOnline,
  } = useApp();

  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getMicStatusBadge = () => {
    switch (voiceState) {
      case 'listening':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#387BFF]/15 text-[#387BFF] border border-[#387BFF]/40 shadow-[0_0_12px_rgba(56,123,255,0.3)] animate-pulse">
            <Mic className="w-3.5 h-3.5 animate-bounce" />
            <span className="hidden sm:inline tracking-wider">VOICE ACTIVE</span>
          </div>
        );
      case 'processing':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#925CFF]/15 text-[#925CFF] border border-[#925CFF]/40 animate-pulse">
            <Activity className="w-3.5 h-3.5 animate-spin" />
            <span className="hidden sm:inline tracking-wider">PROCESSING</span>
          </div>
        );
      case 'denied':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FF3548]/15 text-[#FF3548] border border-[#FF3548]/40">
            <MicOff className="w-3.5 h-3.5" />
            <span className="hidden sm:inline tracking-wider">MIC BLOCKED</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium bg-[#1B2940] text-[#9BAAC1] border border-[#293750]">
            <Radio className="w-3 h-3 text-[#387BFF]" />
            <span className="hidden sm:inline tracking-wider">STANDBY</span>
          </div>
        );
    }
  };

  return (
    <header className="h-14 min-h-[56px] max-h-14 w-full bg-[#0F1728]/95 backdrop-blur-md border-b border-[#293750] px-3 md:px-5 flex items-center justify-between select-none z-30 shadow-lg shadow-black/40">
      {/* Brand Identity */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#FF3548] via-[#925CFF] to-[#387BFF] p-0.5 shadow-[0_0_15px_rgba(255,53,72,0.35)] shrink-0">
          <div className="w-full h-full bg-[#080D18] rounded-[10px] flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF3548] animate-pulse" />
          </div>
          {voiceState === 'listening' && (
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#387BFF] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#387BFF]"></span>
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-sm sm:text-base tracking-wider bg-gradient-to-r from-[#F7FAFF] via-[#7AA8FF] to-[#925CFF] bg-clip-text text-transparent">
              VOXGUARD
            </span>
            <span className="px-1.5 py-0.2 text-[8px] sm:text-[9px] font-black tracking-widest uppercase rounded bg-[#FF3548]/20 text-[#FF3548] border border-[#FF3548]/40 shadow-[0_0_8px_rgba(255,53,72,0.3)]">
              SOS
            </span>
          </div>
          <span className="text-[9px] text-[#9BAAC1] tracking-tight hidden sm:block font-medium truncate max-w-[200px] md:max-w-none">
            Emergency Dispatch • SJCIT Campus
          </span>
        </div>
      </div>

      {/* Desktop Center Tab Navigation (Hidden on Mobile, handled by bottom bar) */}
      <div className="hidden lg:flex items-center bg-[#151F32] p-1 rounded-xl border border-[#293750] shadow-inner text-xs font-semibold gap-1">
        {/* Voice Monitor Tab */}
        <button
          id="nav-tab-monitor"
          onClick={() => setActiveTab('monitor')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
            activeTab === 'monitor'
              ? 'bg-gradient-to-r from-[#387BFF] to-[#1E5AD6] text-white shadow-[0_2px_10px_rgba(56,123,255,0.4)]'
              : 'text-[#9BAAC1] hover:text-[#F7FAFF] hover:bg-[#1B2940]'
          }`}
        >
          <Radio className="w-3.5 h-3.5 text-[#387BFF]" />
          <span>Voice Monitor</span>
        </button>

        {/* SOS Alert Tab */}
        <button
          id="nav-tab-alert"
          onClick={() => setActiveTab('alert')}
          className={`relative flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
            activeTab === 'alert'
              ? 'bg-gradient-to-r from-[#FF3548] to-[#D81A2D] text-white shadow-[0_2px_12px_rgba(255,53,72,0.5)]'
              : currentAlert
              ? 'text-[#FF3548] bg-[#FF3548]/15 border border-[#FF3548]/40 animate-pulse'
              : 'text-[#9BAAC1] hover:text-[#F7FAFF] hover:bg-[#1B2940]'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-[#FF3548]" />
          <span>SOS Alert</span>
          {currentAlert && currentAlert.status === 'PREPARED' && (
            <span className="flex h-2 w-2 rounded-full bg-[#FF3548] shadow-[0_0_6px_#FF3548]" />
          )}
        </button>

        {/* Campus Map Tab */}
        <button
          id="nav-tab-location"
          onClick={() => setActiveTab('location')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
            activeTab === 'location'
              ? 'bg-gradient-to-r from-[#00D2D3] to-[#0E9AA7] text-white shadow-[0_2px_10px_rgba(0,210,211,0.4)]'
              : 'text-[#9BAAC1] hover:text-[#F7FAFF] hover:bg-[#1B2940]'
          }`}
        >
          <MapPin className="w-3.5 h-3.5 text-[#00D2D3]" />
          <span>SJCIT Map</span>
        </button>

        {/* History Tab */}
        <button
          id="nav-tab-history"
          onClick={() => setActiveTab('history')}
          className={`relative flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-gradient-to-r from-[#925CFF] to-[#7B42EC] text-white shadow-[0_2px_10px_rgba(146,92,255,0.4)]'
              : 'text-[#9BAAC1] hover:text-[#F7FAFF] hover:bg-[#1B2940]'
          }`}
        >
          <History className="w-3.5 h-3.5 text-[#925CFF]" />
          <span>History</span>
          {alertHistory.length > 0 && (
            <span className="px-1.5 text-[9px] rounded-full bg-[#1B2940] text-[#925CFF] border border-[#925CFF]/40 font-mono font-bold">
              {alertHistory.length}
            </span>
          )}
        </button>
      </div>

      {/* Right Controls & Telemetry */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Live Clock on desktop */}
        <div className="hidden lg:flex flex-col text-right pr-1">
          <span className="text-[11px] font-mono text-[#F7FAFF] font-bold tracking-wider">
            {currentTime}
          </span>
          <span className="text-[9px] text-[#9BAAC1]">IST (UTC+5:30)</span>
        </div>

        {/* Backend Status Badge */}
        <div
          title={backendOnline ? 'FastAPI Backend Online' : 'Local Demo Mode'}
          className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold border transition-all ${
            backendOnline
              ? 'bg-[#16C98A]/15 text-[#16C98A] border-[#16C98A]/40 shadow-[0_0_8px_rgba(22,201,138,0.25)]'
              : 'bg-[#FFB547]/15 text-[#FFB547] border-[#FFB547]/40'
          }`}
        >
          {backendOnline ? (
            <>
              <Wifi className="w-3 h-3 text-[#16C98A]" />
              <span className="hidden md:inline">API LIVE</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3 text-[#FFB547]" />
              <span className="hidden md:inline">OFFLINE</span>
            </>
          )}
        </div>

        {/* Microphone State Badge */}
        {getMicStatusBadge()}

        {/* Prominent Red Emergency Button */}
        <button
          id="nav-instant-sos-btn"
          onClick={onInstantEmergency}
          title="Trigger Instant Emergency SOS"
          className="btn-emergency flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs tracking-wider uppercase cursor-pointer min-h-[36px]"
        >
          <Flame className="w-3.5 h-3.5 fill-current animate-pulse shrink-0" />
          <span className="font-extrabold">SOS</span>
        </button>

        {/* Settings Button */}
        <button
          id="nav-settings-btn"
          onClick={() => setIsSettingsOpen(true)}
          title="Open Settings"
          className="btn-secondary p-2 rounded-lg text-[#9BAAC1] hover:text-white cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
