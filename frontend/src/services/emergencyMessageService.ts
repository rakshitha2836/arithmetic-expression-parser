import { EmergencyAlert, EmergencyType, LocationMatch, UserSettings } from '../types';

/**
 * Builds the standard VOXGUARD SOS emergency message template
 */
export function generateEmergencyMessage(
  userName: string,
  emergencyType: EmergencyType,
  location: LocationMatch,
  timestampStr?: string,
  isTestAlert: boolean = false
): string {
  const displayTime = timestampStr || new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const nameField = userName.trim() || 'Anonymous User (VOXGUARD)';
  
  let locationField = 'Location unavailable';
  let landmarkField = 'Landmark unavailable';
  let latField = 'Unavailable';
  let lonField = 'Unavailable';

  if (location.latitude !== null && location.longitude !== null) {
    latField = location.latitude.toFixed(6);
    lonField = location.longitude.toFixed(6);

    if (location.nearest_landmark) {
      landmarkField = `${location.nearest_landmark.name} (~${location.distance_meters}m away, ${location.nearest_landmark.zone})`;
      locationField = location.inside_geofence
        ? `Inside SJCIT Campus (${location.nearest_landmark.short_name} Sector)`
        : `Outside Campus (${location.distance_meters}m from ${location.nearest_landmark.short_name})`;
    } else {
      locationField = `Coordinates: ${latField}, ${lonField}`;
    }
  }

  const prefix = isTestAlert ? '[SIMULATED TEST ALERT - NO REAL EMERGENCY]\n\n' : '';

  return `${prefix}EMERGENCY SOS ALERT

I need immediate assistance.

Name: ${nameField}
Emergency Type: ${emergencyType}
Current Location: ${locationField}
Nearest Campus Landmark: ${landmarkField}
Latitude: ${latField}
Longitude: ${lonField}
Time: ${displayTime}

Please respond immediately. This is an emergency alert generated through VOXGUARD.`;
}

/**
 * Copy text to clipboard with fallback
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    return false;
  }
}

/**
 * Trigger SMS app on device with prefilled message and recipient
 */
export function openSmsApp(phone: string, message: string): void {
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const encoded = encodeURIComponent(message);
  // Universal SMS URI scheme
  window.open(`sms:${cleanPhone}?body=${encoded}`, '_blank');
}

/**
 * Trigger WhatsApp with prefilled message
 */
export function openWhatsApp(phone: string, message: string): void {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  if (cleanPhone) {
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
  } else {
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  }
}

/**
 * Trigger native mobile Web Share sheet if supported
 */
export async function triggerNativeShare(title: string, text: string): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({
        title,
        text,
      });
      return true;
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.warn('Native share failed:', err);
      }
      return false;
    }
  }
  return false;
}

/**
 * Spoken audio feedback using SpeechSynthesis
 */
export function speakEmergencyVoiceFeedback(text: string, lang = 'en-US'): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    window.speechSynthesis.cancel(); // Stop prior speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('SpeechSynthesis error:', err);
  }
}
