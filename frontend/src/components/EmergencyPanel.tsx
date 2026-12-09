import React, { useState, useEffect } from 'react';
import {
  AlertOctagon,
  Copy,
  Check,
  Send,
  MessageSquare,
  Share2,
  XCircle,
  MapPin,
  Clock,
  ShieldAlert,
  Flame,
  UserCheck,
  HeartPulse,
  FileText,
  Edit3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { EmergencyType } from '../types';
import {
  copyToClipboard,
  openSmsApp,
  openWhatsApp,
  triggerNativeShare,
  generateEmergencyMessage,
} from '../services/emergencyMessageService';

// Classifications with prescribed distinctive colors
const EMERGENCY_TYPES: {
  type: EmergencyType;
  icon: any;
  activeColor: string;
  idleColor: string;
}[] = [
  {
    type: 'Personal Safety',
    icon: UserCheck,
    activeColor: 'bg-[#387BFF] text-white border-[#387BFF] shadow-[0_0_12px_rgba(56,123,255,0.5)]',
    idleColor: 'bg-[#387BFF]/10 text-[#387BFF] border-[#387BFF]/30 hover:bg-[#387BFF]/20',
  },
  {
    type: 'Medical Emergency',
    icon: HeartPulse,
    activeColor: 'bg-[#00D2D3] text-black border-[#00D2D3] shadow-[0_0_12px_rgba(0,210,211,0.5)]',
    idleColor: 'bg-[#00D2D3]/10 text-[#00D2D3] border-[#00D2D3]/30 hover:bg-[#00D2D3]/20',
  },
  {
    type: 'Security Threat',
    icon: ShieldAlert,
    activeColor: 'bg-[#925CFF] text-white border-[#925CFF] shadow-[0_0_12px_rgba(146,92,255,0.5)]',
    idleColor: 'bg-[#925CFF]/10 text-[#925CFF] border-[#925CFF]/30 hover:bg-[#925CFF]/20',
  },
  {
    type: 'Accident',
    icon: Flame,
    activeColor: 'bg-[#FFB547] text-black border-[#FFB547] shadow-[0_0_12px_rgba(255,181,71,0.5)]',
    idleColor: 'bg-[#FFB547]/10 text-[#FFB547] border-[#FFB547]/30 hover:bg-[#FFB547]/20',
  },
  {
    type: 'General Emergency',
    icon: AlertOctagon,
    activeColor: 'bg-[#FF3548] text-white border-[#FF3548] shadow-[0_0_12px_rgba(255,53,72,0.5)]',
    idleColor: 'bg-[#FF3548]/10 text-[#FF3548] border-[#FF3548]/30 hover:bg-[#FF3548]/20',
  },
];

export const EmergencyPanel: React.FC = () => {
  const {
    currentAlert,
    setCurrentAlert,
    confirmCurrentAlert,
    cancelCurrentAlert,
    userSettings,
    createEmergencyAlert,
  } = useApp();

  const [editableMessage, setEditableMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (currentAlert) {
      setEditableMessage(currentAlert.structured_message);
    } else {
      setEditableMessage('');
    }
  }, [currentAlert]);

  const handleTypeChange = (newType: EmergencyType) => {
    if (!currentAlert) return;
    const updated = {
      ...currentAlert,
      emergency_type: newType,
      structured_message: generateEmergencyMessage(
        currentAlert.user_name,
        newType,
        currentAlert.location_match,
        new Date().toLocaleTimeString('en-IN'),
        currentAlert.is_test_alert
      ),
    };
    setCurrentAlert(updated);
  };

  const handleCopy = async () => {
    const success = await copyToClipboard(editableMessage);
    if (success) {
      setCopied(true);
      setShareSuccess('Message copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
      setTimeout(() => setShareSuccess(null), 3000);
      confirmCurrentAlert('clipboard');
    }
  };

  const handleSms = () => {
    openSmsApp(userSettings.emergency_contact_phone, editableMessage);
    confirmCurrentAlert('sms');
    setShareSuccess('SMS composer launched.');
    setTimeout(() => setShareSuccess(null), 3000);
  };

  const handleWhatsApp = () => {
    openWhatsApp(userSettings.emergency_contact_phone, editableMessage);
    confirmCurrentAlert('whatsapp');
    setShareSuccess('WhatsApp launched.');
    setTimeout(() => setShareSuccess(null), 3000);
  };

  const handleNativeShare = async () => {
    const shared = await triggerNativeShare('VOXGUARD Emergency SOS', editableMessage);
    if (shared) {
      confirmCurrentAlert('web_share');
      setShareSuccess('Shared via system sheet.');
      setTimeout(() => setShareSuccess(null), 3000);
    }
  };

  // If no alert is currently staged, show Standby State
  if (!currentAlert) {
    return (
      <div className="card-cyber h-full w-full flex flex-col items-center justify-center p-4 text-center min-h-0 overflow-hidden">
        <div className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#1B2940] border border-[#293750] shadow-lg mb-3">
          <ShieldAlert className="w-7 h-7 sm:w-8 sm:h-8 text-[#387BFF]" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16C98A] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#16C98A]"></span>
          </span>
        </div>
        <h3 className="text-sm font-black text-[#F7FAFF] uppercase tracking-wider">
          Emergency Alert Standby
        </h3>
        <p className="text-xs text-[#9BAAC1] max-w-xs mt-1.5 mb-4 leading-relaxed">
          Say <strong className="text-[#387BFF]">"Help me"</strong>, <strong className="text-[#FF3548]">"SOS"</strong>, or tap below to immediately stage a verified distress broadcast.
        </p>

        <button
          id="btn-prepare-manual-sos"
          onClick={() => {
            createEmergencyAlert(
              'Manual Trigger',
              'Manual SOS Triggered via Button',
              {
                latitude: 13.4326,
                longitude: 77.7275,
                accuracy: 5,
                nearest_landmark: null,
                distance_meters: 0,
                inside_geofence: true,
                campus_zone: 'SJCIT Central Admin Area',
                timestamp: new Date().toISOString(),
                location_source: 'campus_simulator',
                permission_status: 'granted',
              },
              'General Emergency'
            );
          }}
          className="btn-emergency flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs tracking-wider uppercase cursor-pointer min-h-[46px]"
        >
          <AlertOctagon className="w-4 h-4" />
          <span>Stage Manual SOS Alert</span>
        </button>
      </div>
    );
  }

  const isConfirmed = currentAlert.status === 'CONFIRMED';

  return (
    <div
      className={`h-full w-full flex flex-col justify-between p-3 sm:p-3.5 md:p-4 rounded-xl border transition-all min-h-0 overflow-hidden ${
        isConfirmed
          ? 'card-cyber border-[#16C98A]/50 shadow-[0_0_20px_rgba(22,201,138,0.2)]'
          : 'card-emergency-active animate-emergency-border'
      }`}
    >
      {/* Alert Header */}
      <div className="flex items-center justify-between pb-1.5 sm:pb-2 border-b border-[#293750]">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            className={`p-1.5 sm:p-2 rounded-xl border ${
              isConfirmed
                ? 'bg-[#16C98A]/20 text-[#16C98A] border-[#16C98A]/40'
                : 'bg-[#FF3548]/20 text-[#FF3548] border-[#FF3548]/40 animate-pulse'
            }`}
          >
            <AlertOctagon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#F7FAFF]">
                {isConfirmed ? 'SOS Alert Dispatched' : 'Emergency Alert Detected'}
              </span>
              <span
                className={`text-[8px] sm:text-[9px] font-black px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isConfirmed
                    ? 'bg-[#16C98A] text-black shadow-[0_0_8px_rgba(22,201,138,0.5)]'
                    : 'bg-[#FF3548] text-white shadow-[0_0_8px_rgba(255,53,72,0.6)] animate-pulse'
                }`}
              >
                {currentAlert.status}
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 text-[9px] sm:text-[10px] text-[#9BAAC1] mt-0.5">
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3 text-[#387BFF]" />
                {new Date(currentAlert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="truncate max-w-[140px] sm:max-w-none">
                Trigger: <strong className="text-[#F7FAFF] font-mono">"{currentAlert.trigger_phrase}"</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Location pill */}
        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1B2940] text-[9px] sm:text-[10px] font-semibold text-[#F7FAFF] border border-[#293750] shrink-0">
          <MapPin className="w-3 h-3 text-[#FF3548]" />
          <span className="truncate max-w-[100px] sm:max-w-[130px]">
            {currentAlert.location_match.nearest_landmark?.short_name || 'SJCIT Area'}
          </span>
        </div>
      </div>

      {/* Emergency Classification Accent Selector */}
      <div className="my-1 sm:my-1.5">
        <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-extrabold text-[#9BAAC1] block mb-1">
          Classification:
        </span>
        <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible no-scrollbar py-0.5 gap-1 sm:gap-1.5 touch-pan-x">
          {EMERGENCY_TYPES.map(({ type, icon: Icon, activeColor, idleColor }) => {
            const isSelected = currentAlert.emergency_type === type;
            return (
              <button
                key={type}
                onClick={() => handleTypeChange(type)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[9px] sm:text-[10px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 min-h-[32px] ${
                  isSelected ? activeColor : idleColor
                }`}
              >
                <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>{type}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Elevated Generated SOS Message Preview Card */}
      <div className="flex-1 flex flex-col justify-between bg-[#0F1728] rounded-xl p-2.5 sm:p-3 border border-[#293750] shadow-inner min-h-[70px] sm:min-h-0 my-1 overflow-hidden">
        <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-[#9BAAC1] mb-1 pb-1 border-b border-[#293750]/60">
          <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#387BFF]">
            <FileText className="w-3.5 h-3.5" />
            Generated SOS Broadcast
          </span>
          <span className="flex items-center gap-1 text-[9px] text-[#16C98A] font-semibold">
            <Edit3 className="w-3 h-3" /> Live Editable
          </span>
        </div>

        <textarea
          id="sos-message-textarea"
          value={editableMessage}
          onChange={e => setEditableMessage(e.target.value)}
          rows={4}
          className="w-full flex-1 bg-transparent text-[#F7FAFF] font-mono text-[10px] sm:text-[11px] leading-relaxed resize-none focus:outline-none border-0 p-0 text-left select-text"
          placeholder="Emergency SOS message preview..."
        />
      </div>

      {/* Toast Feedback */}
      {shareSuccess && (
        <div className="text-[10px] text-[#16C98A] bg-[#16C98A]/15 py-1 px-2.5 rounded-lg border border-[#16C98A]/40 text-center font-bold my-0.5 shadow-sm">
          ✓ {shareSuccess}
        </div>
      )}

      {/* Confirmation & Multi-Channel Sharing Controls */}
      <div className="pt-1.5 sm:pt-2 border-t border-[#293750] flex flex-col gap-1.5 sm:gap-2">
        {/* Primary Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            id="btn-confirm-sos"
            onClick={() => handleCopy()}
            className="btn-emergency flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs tracking-wider uppercase cursor-pointer min-h-[44px]"
          >
            <Send className="w-4 h-4" />
            <span>CONFIRM & DISPATCH SOS</span>
          </button>

          <button
            id="btn-cancel-sos"
            onClick={cancelCurrentAlert}
            className="btn-danger-outline flex items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer min-h-[44px]"
            title="Cancel this alert if triggered accidentally"
          >
            <XCircle className="w-4 h-4" />
            <span>CANCEL</span>
          </button>
        </div>

        {/* Distinct Colored Multi-Channel Shortcuts */}
        <div className="flex items-center justify-between gap-1 sm:gap-1.5 pt-0.5">
          {/* Copy (Blue) */}
          <button
            id="btn-copy-clipboard"
            onClick={handleCopy}
            className="btn-primary flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[10px] font-bold cursor-pointer min-h-[38px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* SMS (Green) - Launches Native SMS App on Mobile */}
          <button
            id="btn-share-sms"
            onClick={handleSms}
            className="btn-success flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[10px] font-bold cursor-pointer min-h-[38px]"
            title="Launch native phone SMS app"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>SMS</span>
          </button>

          {/* WhatsApp (Brand Green) - Launches WhatsApp App on Mobile */}
          <button
            id="btn-share-whatsapp"
            onClick={handleWhatsApp}
            className="btn-whatsapp flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[10px] font-bold cursor-pointer min-h-[38px]"
            title="Launch WhatsApp messenger"
          >
            <Send className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>

          {/* Native Share (Purple) - Launches iOS / Android System Sheet */}
          <button
            id="btn-share-native"
            onClick={handleNativeShare}
            className="btn-share flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[10px] font-bold cursor-pointer min-h-[38px]"
            title="Open phone share sheet"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
};
