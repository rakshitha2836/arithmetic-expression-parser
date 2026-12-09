import React, { useState } from 'react';
import {
  X,
  User,
  Phone,
  Globe,
  Volume2,
  AlertTriangle,
  Plus,
  Trash2,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsDrawer: React.FC = () => {
  const { isSettingsOpen, setIsSettingsOpen, userSettings, updateUserSettings, clearHistory } =
    useApp();

  const [newPhrase, setNewPhrase] = useState<string>('');
  const [saveToast, setSaveToast] = useState<boolean>(false);

  if (!isSettingsOpen) return null;

  const handleAddPhrase = () => {
    if (!newPhrase.trim()) return;
    const clean = newPhrase.trim().toLowerCase();
    if (!userSettings.custom_trigger_phrases.includes(clean)) {
      updateUserSettings({
        custom_trigger_phrases: [...userSettings.custom_trigger_phrases, clean],
      });
      setNewPhrase('');
      showToast();
    }
  };

  const handleRemovePhrase = (phraseToRemove: string) => {
    updateUserSettings({
      custom_trigger_phrases: userSettings.custom_trigger_phrases.filter(p => p !== phraseToRemove),
    });
    showToast();
  };

  const showToast = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-md max-h-[90vh] bg-[#151F32] border border-[#293750] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#293750] bg-[#0F1728]/70">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#387BFF]/15 text-[#387BFF] border border-[#387BFF]/30 shadow-[0_0_8px_rgba(56,123,255,0.25)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-[#F7FAFF] uppercase tracking-wider">
                VOXGUARD Settings
              </h2>
              <p className="text-[10px] text-[#9BAAC1] font-medium">
                Profile, Emergency Dispatch & Voice Configuration
              </p>
            </div>
          </div>

          <button
            id="btn-close-settings"
            onClick={() => setIsSettingsOpen(false)}
            className="p-1.5 rounded-lg text-[#9BAAC1] hover:text-[#F7FAFF] hover:bg-[#1B2940] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* User Profile */}
          <div className="space-y-2.5">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#387BFF] block">
              User Identity
            </span>
            <div className="space-y-1.5">
              <label className="text-[#9BAAC1] flex items-center gap-1.5 text-[11px] font-semibold">
                <User className="w-3.5 h-3.5 text-[#387BFF]" /> Full Name
              </label>
              <input
                id="input-user-name"
                type="text"
                value={userSettings.user_name}
                onChange={e => {
                  updateUserSettings({ user_name: e.target.value });
                  showToast();
                }}
                className="w-full bg-[#0F1728] text-[#F7FAFF] px-3 py-2 rounded-xl border border-[#293750] focus:outline-none focus:border-[#387BFF] text-xs font-medium shadow-inner"
                placeholder="Your Name (e.g., Rahul Sharma)"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#9BAAC1] flex items-center gap-1.5 text-[11px] font-semibold">
                <Phone className="w-3.5 h-3.5 text-[#16C98A]" /> Emergency Contact Phone
              </label>
              <input
                id="input-emergency-phone"
                type="text"
                value={userSettings.emergency_contact_phone}
                onChange={e => {
                  updateUserSettings({ emergency_contact_phone: e.target.value });
                  showToast();
                }}
                className="w-full bg-[#0F1728] text-[#F7FAFF] px-3 py-2 rounded-xl border border-[#293750] focus:outline-none focus:border-[#16C98A] text-xs font-mono font-medium shadow-inner"
                placeholder="Emergency Phone (e.g., +91 81562 63182)"
              />
            </div>
          </div>

          {/* Localization */}
          <div className="space-y-2 pt-2 border-t border-[#293750]">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#00D2D3] block">
              Speech Recognition Language
            </span>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#00D2D3] shrink-0" />
              <select
                id="settings-language-select"
                value={userSettings.language}
                onChange={e => {
                  updateUserSettings({ language: e.target.value });
                  showToast();
                }}
                className="w-full bg-[#0F1728] text-[#F7FAFF] px-3 py-2 rounded-xl border border-[#293750] focus:outline-none focus:border-[#00D2D3] text-xs font-semibold cursor-pointer shadow-inner"
              >
                <option value="en-US">English (United States)</option>
                <option value="en-IN">English (India)</option>
                <option value="kn-IN">Kannada (ಕನ್ನಡ - ಭಾರತ)</option>
                <option value="hi-IN">Hindi (हिन्दी - भारत)</option>
              </select>
            </div>
          </div>

          {/* Trigger Phrases Config */}
          <div className="space-y-2 pt-2 border-t border-[#293750]">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#925CFF] block">
              Configurable Trigger Phrases
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPhrase}
                onChange={e => setNewPhrase(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddPhrase()}
                placeholder="Add custom trigger phrase..."
                className="flex-1 bg-[#0F1728] text-[#F7FAFF] px-3 py-1.5 rounded-xl border border-[#293750] focus:outline-none focus:border-[#925CFF] text-xs shadow-inner"
              />
              <button
                onClick={handleAddPhrase}
                className="btn-share px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
              {userSettings.custom_trigger_phrases.map(phrase => (
                <span
                  key={phrase}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1B2940] text-[11px] font-bold text-[#925CFF] border border-[#925CFF]/30 shadow-sm"
                >
                  "{phrase}"
                  <button
                    onClick={() => handleRemovePhrase(phrase)}
                    className="text-[#9BAAC1] hover:text-[#FF3548] ml-0.5 cursor-pointer font-extrabold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Audio & Safety Toggles */}
          <div className="space-y-3 pt-2 border-t border-[#293750]">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#FFB547] block">
              Audio & Safety Preferences
            </span>

            {/* Sound Feedback */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#0F1728] border border-[#293750]">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-4 h-4 text-[#387BFF]" />
                <div>
                  <span className="text-[#F7FAFF] font-bold block text-xs">Spoken Voice Feedback</span>
                  <span className="text-[10px] text-[#9BAAC1]">Speech synthesis confirms alert dispatch</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={userSettings.sound_feedback}
                onChange={e => {
                  updateUserSettings({ sound_feedback: e.target.checked });
                  showToast();
                }}
                className="w-4 h-4 accent-[#387BFF] rounded cursor-pointer"
              />
            </div>

            {/* Test Alert Mode */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#0F1728] border border-[#293750]">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#FFB547]" />
                <div>
                  <span className="text-[#F7FAFF] font-bold block text-xs">Simulated Test Alert Mode</span>
                  <span className="text-[10px] text-[#9BAAC1]">Appends [SIMULATED TEST ALERT] tag</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={userSettings.test_mode}
                onChange={e => {
                  updateUserSettings({ test_mode: e.target.checked });
                  showToast();
                }}
                className="w-4 h-4 accent-[#FFB547] rounded cursor-pointer"
              />
            </div>

            {/* Anonymous Mode */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#0F1728] border border-[#293750]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#16C98A]" />
                <div>
                  <span className="text-[#F7FAFF] font-bold block text-xs">Anonymous Mode</span>
                  <span className="text-[10px] text-[#9BAAC1]">Hide real name from emergency SOS message</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={userSettings.anonymous_mode}
                onChange={e => {
                  updateUserSettings({ anonymous_mode: e.target.checked });
                  showToast();
                }}
                className="w-4 h-4 accent-[#16C98A] rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Reset / Clear Data */}
          <div className="pt-2 border-t border-[#293750] flex justify-between items-center">
            <button
              onClick={() => {
                if (window.confirm('Clear all local SOS alert logs?')) {
                  clearHistory();
                }
              }}
              className="btn-danger-outline flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Local Alert History</span>
            </button>

            {saveToast && (
              <span className="text-[10px] text-[#16C98A] flex items-center gap-1 font-bold bg-[#16C98A]/15 px-2 py-1 rounded-lg border border-[#16C98A]/40">
                <Check className="w-3.5 h-3.5" /> Saved
              </span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#0F1728]/70 border-t border-[#293750] flex justify-end">
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="btn-primary px-5 py-2 rounded-xl text-xs font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
