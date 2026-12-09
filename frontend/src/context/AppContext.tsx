import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ApplicationState,
  EmergencyAlert,
  EmergencyType,
  LocationMatch,
  UserSettings,
} from '../types';
import { apiService } from '../services/apiService';
import {
  generateEmergencyMessage,
  speakEmergencyVoiceFeedback,
} from '../services/emergencyMessageService';

const DEFAULT_SETTINGS: UserSettings = {
  user_name: 'Rahul Sharma',
  emergency_contact_name: 'Campus Security & Family',
  emergency_contact_phone: '+91 81562 63182',
  language: 'en-US',
  custom_trigger_phrases: ['help', 'save me', 'ambulance', 'accident'],
  sound_feedback: true,
  test_mode: false,
  mic_sensitivity: 'normal',
  anonymous_mode: false,
};

const STORAGE_KEY_SETTINGS = 'voxguard_user_settings_v1';
const STORAGE_KEY_ALERTS = 'voxguard_alert_history_v1';

interface AppContextType {
  applicationState: ApplicationState;
  setApplicationState: (state: ApplicationState) => void;
  userSettings: UserSettings;
  updateUserSettings: (newSettings: Partial<UserSettings>) => void;
  currentAlert: EmergencyAlert | null;
  setCurrentAlert: React.Dispatch<React.SetStateAction<EmergencyAlert | null>>;
  alertHistory: EmergencyAlert[];
  createEmergencyAlert: (
    triggerPhrase: string,
    transcript: string,
    location: LocationMatch,
    typeOverride?: EmergencyType
  ) => EmergencyAlert;
  confirmCurrentAlert: (sharedVia?: 'clipboard' | 'sms' | 'whatsapp' | 'web_share') => Promise<void>;
  cancelCurrentAlert: () => void;
  deleteAlert: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  activeTab: 'monitor' | 'alert' | 'location' | 'history';
  setActiveTab: (tab: 'monitor' | 'alert' | 'location' | 'history') => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  backendOnline: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Settings with localStorage
  const [userSettings, setUserSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      console.warn('Error reading settings from localStorage:', e);
    }
    return DEFAULT_SETTINGS;
  });

  // Alert History with localStorage
  const [alertHistory, setAlertHistory] = useState<EmergencyAlert[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ALERTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error reading alerts from localStorage:', e);
    }
    return [];
  });

  const [applicationState, setApplicationState] = useState<ApplicationState>('IDLE');
  const [currentAlert, setCurrentAlert] = useState<EmergencyAlert | null>(null);
  const [activeTab, setActiveTab] = useState<'monitor' | 'alert' | 'location' | 'history'>('monitor');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  // Check backend health periodically
  useEffect(() => {
    let isMounted = true;
    const check = async () => {
      const alive = await apiService.checkHealth();
      if (isMounted) setBackendOnline(alive);
    };
    check();
    const interval = setInterval(check, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Persist settings
  const updateUserSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setUserSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(updated));
      } catch (e) {
        console.warn('Error writing settings to localStorage:', e);
      }
      return updated;
    });
  }, []);

  // Save history to localStorage and backend
  const persistHistory = useCallback((alerts: EmergencyAlert[]) => {
    setAlertHistory(alerts);
    try {
      localStorage.setItem(STORAGE_KEY_ALERTS, JSON.stringify(alerts));
    } catch (e) {
      console.warn('Error writing alert history:', e);
    }
  }, []);

  // Create and stage an emergency alert
  const createEmergencyAlert = useCallback(
    (
      triggerPhrase: string,
      transcript: string,
      location: LocationMatch,
      typeOverride?: EmergencyType
    ): EmergencyAlert => {
      // Determine emergency type
      let type: EmergencyType = typeOverride || 'General Emergency';
      if (!typeOverride) {
        const lower = (transcript + ' ' + triggerPhrase).toLowerCase();
        if (lower.includes('ambulance') || lower.includes('medical') || lower.includes('doctor')) {
          type = 'Medical Emergency';
        } else if (lower.includes('stalk') || lower.includes('attack') || lower.includes('danger')) {
          type = 'Security Threat';
        } else if (lower.includes('accident') || lower.includes('crash') || lower.includes('fire')) {
          type = 'Accident';
        } else if (lower.includes('save') || lower.includes('help me') || lower.includes('trapped')) {
          type = 'Personal Safety';
        }
      }

      const alertId = `VXG-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
      const timestamp = new Date().toISOString();

      const nameToDisplay = userSettings.anonymous_mode ? 'Anonymous Student' : userSettings.user_name;

      const message = generateEmergencyMessage(
        nameToDisplay,
        type,
        location,
        new Date().toLocaleTimeString('en-IN'),
        userSettings.test_mode
      );

      const alert: EmergencyAlert = {
        id: alertId,
        emergency_type: type,
        trigger_phrase: triggerPhrase,
        transcript,
        user_name: nameToDisplay,
        user_contact: userSettings.emergency_contact_phone,
        location_match: location,
        structured_message: message,
        timestamp,
        is_test_alert: userSettings.test_mode,
        status: 'PREPARED',
        shared_via: 'none',
      };

      setCurrentAlert(alert);
      setApplicationState('ALERT_READY');
      setActiveTab('alert');

      if (userSettings.sound_feedback) {
        speakEmergencyVoiceFeedback(
          'Emergency detected. SOS alert prepared. Please confirm or cancel.',
          userSettings.language
        );
      }

      // Also notify backend
      apiService.saveAlert(alert);

      return alert;
    },
    [userSettings]
  );

  // User confirmation action
  const confirmCurrentAlert = useCallback(
    async (sharedVia: 'clipboard' | 'sms' | 'whatsapp' | 'web_share' = 'clipboard') => {
      if (!currentAlert) return;

      const updatedAlert: EmergencyAlert = {
        ...currentAlert,
        status: 'CONFIRMED',
        shared_via: sharedVia,
      };

      setCurrentAlert(updatedAlert);
      setApplicationState('CONFIRMED');

      // Update history list (prepend)
      const updatedHistory = [updatedAlert, ...alertHistory.filter(a => a.id !== currentAlert.id)];
      persistHistory(updatedHistory);

      // Notify backend of confirmation
      apiService.confirmAlert(currentAlert.id, sharedVia);

      if (userSettings.sound_feedback) {
        speakEmergencyVoiceFeedback('Alert confirmed and dispatched.', userSettings.language);
      }
    },
    [currentAlert, alertHistory, persistHistory, userSettings.sound_feedback, userSettings.language]
  );

  // User cancel action (False Alarm)
  const cancelCurrentAlert = useCallback(() => {
    if (currentAlert) {
      const cancelledAlert: EmergencyAlert = {
        ...currentAlert,
        status: 'CANCELLED',
      };
      // Keep record in history marked as CANCELLED
      persistHistory([cancelledAlert, ...alertHistory.filter(a => a.id !== currentAlert.id)]);
      apiService.deleteAlert(currentAlert.id);
    }

    setCurrentAlert(null);
    setApplicationState('CANCELLED');

    if (userSettings.sound_feedback) {
      speakEmergencyVoiceFeedback('Emergency alert cancelled.', userSettings.language);
    }

    setTimeout(() => {
      setApplicationState('IDLE');
      setActiveTab('monitor');
    }, 1200);
  }, [currentAlert, alertHistory, persistHistory, userSettings.sound_feedback, userSettings.language]);

  // Delete specific alert
  const deleteAlert = useCallback(
    async (id: string) => {
      const updated = alertHistory.filter(a => a.id !== id);
      persistHistory(updated);
      await apiService.deleteAlert(id);
    },
    [alertHistory, persistHistory]
  );

  // Clear all local history
  const clearHistory = useCallback(async () => {
    persistHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY_ALERTS);
    } catch {}
  }, [persistHistory]);

  return (
    <AppContext.Provider
      value={{
        applicationState,
        setApplicationState,
        userSettings,
        updateUserSettings,
        currentAlert,
        setCurrentAlert,
        alertHistory,
        createEmergencyAlert,
        confirmCurrentAlert,
        cancelCurrentAlert,
        deleteAlert,
        clearHistory,
        activeTab,
        setActiveTab,
        isSettingsOpen,
        setIsSettingsOpen,
        backendOnline,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
