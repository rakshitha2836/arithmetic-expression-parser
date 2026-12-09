export type ApplicationState =
  | 'IDLE'
  | 'REQUESTING_PERMISSION'
  | 'LISTENING'
  | 'PROCESSING'
  | 'EMERGENCY_DETECTED'
  | 'PREPARING_ALERT'
  | 'ALERT_READY'
  | 'CONFIRMED'
  | 'SHARING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'ERROR';

export type EmergencyType =
  | 'Personal Safety'
  | 'Medical Emergency'
  | 'Security Threat'
  | 'Accident'
  | 'General Emergency';

export interface CampusLandmark {
  id: string;
  name: string;
  short_name: string;
  category: 'academic' | 'administrative' | 'amenity' | 'residential' | 'emergency' | 'sports';
  latitude: number;
  longitude: number;
  geofence_radius_meters: number;
  floor_levels: number;
  zone: string;
  description: string;
  emergency_facility: string;
  direct_contact: string;
}

export interface CampusDataset {
  campus: {
    name: string;
    code: string;
    location: string;
    dataset_version: string;
    note: string;
    center: {
      latitude: number;
      longitude: number;
    };
    geofence_overall_radius_meters: number;
    boundary_polygon: [number, number][];
    emergency_dispatch: {
      campus_security_hotline: string;
      campus_ambulance: string;
      control_room_email: string;
      local_police_station: string;
      nearest_hospital: string;
    };
  };
  landmarks: CampusLandmark[];
}

export interface LocationMatch {
  latitude: number | null;
  longitude: number | null;
  accuracy?: number | null;
  nearest_landmark: CampusLandmark | null;
  distance_meters: number | null;
  inside_geofence: boolean;
  campus_zone: string;
  timestamp: string;
  location_source: 'live_gps' | 'campus_simulator' | 'unavailable';
  permission_status: 'prompt' | 'granted' | 'denied' | 'unavailable';
}

export interface EmergencyAlert {
  id: string;
  emergency_type: EmergencyType;
  trigger_phrase: string;
  transcript: string;
  user_name: string;
  user_contact: string;
  location_match: LocationMatch;
  structured_message: string;
  timestamp: string;
  is_test_alert: boolean;
  status: 'PREPARED' | 'CONFIRMED' | 'SHARED' | 'CANCELLED';
  shared_via?: 'clipboard' | 'sms' | 'whatsapp' | 'web_share' | 'none';
}

export interface UserSettings {
  user_name: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  language: string; // 'en-US' | 'kn-IN' | 'hi-IN'
  custom_trigger_phrases: string[];
  sound_feedback: boolean;
  test_mode: boolean;
  mic_sensitivity: 'normal' | 'high';
  anonymous_mode: boolean;
}

export type VoiceState = 'idle' | 'listening' | 'processing' | 'unsupported' | 'denied' | 'error';
