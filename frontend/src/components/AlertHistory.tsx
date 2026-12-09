import React from 'react';
import {
  History,
  Trash2,
  Copy,
  MapPin,
  Check,
  ShieldAlert,
  Eye,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { copyToClipboard } from '../services/emergencyMessageService';

export const AlertHistory: React.FC = () => {
  const { alertHistory, deleteAlert, clearHistory, setCurrentAlert, setActiveTab } = useApp();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="card-cyber h-full w-full flex flex-col justify-between p-3.5 md:p-4 min-h-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-[#293750]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#925CFF]/15 text-[#925CFF] border border-[#925CFF]/30 shadow-[0_0_8px_rgba(146,92,255,0.25)]">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-[#F7FAFF]">
              Emergency SOS History Log
            </h2>
            <p className="text-[10px] text-[#9BAAC1] font-medium">
              {alertHistory.length} Archived Broadcasts • Local Persistence
            </p>
          </div>
        </div>

        {alertHistory.length > 0 && (
          <button
            id="btn-clear-all-history"
            onClick={clearHistory}
            className="btn-danger-outline flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
            title="Delete all records"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* History List */}
      <div className="flex-1 min-h-0 my-2 overflow-y-auto pr-1 flex flex-col gap-2">
        {alertHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1B2940] border border-[#293750] flex items-center justify-center mb-2.5">
              <ShieldAlert className="w-7 h-7 text-[#9BAAC1]/50" />
            </div>
            <span className="text-xs font-bold text-[#F7FAFF]">No SOS Alerts Recorded</span>
            <span className="text-[10px] text-[#9BAAC1] mt-0.5 max-w-xs">
              Alerts triggered by voice recognition or manual actions are securely archived here.
            </span>
          </div>
        ) : (
          alertHistory.map(alert => {
            const isTest = alert.is_test_alert;
            return (
              <div
                key={alert.id}
                className="p-3 rounded-xl bg-[#1B2940] hover:bg-[#233552] border border-[#293750] shadow-md transition-all flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        alert.status === 'CONFIRMED'
                          ? 'bg-[#16C98A]/20 text-[#16C98A] border border-[#16C98A]/40 shadow-[0_0_8px_rgba(22,201,138,0.3)]'
                          : alert.status === 'CANCELLED'
                          ? 'bg-[#293750] text-[#9BAAC1] border border-[#3D5070]'
                          : 'bg-[#FF3548]/20 text-[#FF3548] border border-[#FF3548]/40 shadow-[0_0_8px_rgba(255,53,72,0.3)]'
                      }`}
                    >
                      {alert.status}
                    </span>

                    {isTest && (
                      <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-[#FFB547]/20 text-[#FFB547] border border-[#FFB547]/40 uppercase tracking-widest">
                        TEST
                      </span>
                    )}

                    <span className="text-xs font-bold text-[#F7FAFF]">
                      {alert.emergency_type}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-[#9BAAC1] font-semibold">
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10px] text-[#9BAAC1]">
                  <span className="flex items-center gap-1.5 truncate max-w-[220px] font-medium text-[#F7FAFF]">
                    <MapPin className="w-3.5 h-3.5 text-[#387BFF] shrink-0" />
                    <span className="truncate">
                      {alert.location_match.nearest_landmark?.short_name || 'SJCIT Campus'}
                    </span>
                  </span>

                  <span className="text-[#387BFF] font-mono text-[9px] font-bold">{alert.id}</span>
                </div>

                <div className="text-[10px] font-mono bg-[#0F1728] p-2 rounded-lg border border-[#293750] text-[#9BAAC1] line-clamp-2 select-text">
                  "{alert.trigger_phrase}" • {alert.structured_message.split('\n')[0]}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#293750]/60">
                  <button
                    onClick={() => {
                      setCurrentAlert(alert);
                      setActiveTab('alert');
                    }}
                    className="btn-primary flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View</span>
                  </button>

                  <button
                    onClick={() => handleCopy(alert.id, alert.structured_message)}
                    className="btn-secondary flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    {copiedId === alert.id ? <Check className="w-3 h-3 text-[#16C98A]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === alert.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => deleteAlert(alert.id)}
                    className="btn-danger-outline p-1 rounded-lg cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
