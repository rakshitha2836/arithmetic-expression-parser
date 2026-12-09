import { CampusDataset, EmergencyAlert, LocationMatch } from '../types';

const API_BASE_URL = '/api';

export const apiService = {
  /**
   * Check if backend is alive
   */
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(2000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  /**
   * Fetch landmarks from backend (with local fallback)
   */
  async fetchLandmarks(): Promise<CampusDataset | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/landmarks`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend landmarks unavailable, using local dataset.');
    }
    return null;
  },

  /**
   * Match location on backend
   */
  async matchLocation(lat: number, lon: number): Promise<LocationMatch | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/location/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: lat, longitude: lon }),
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Handled by local fallback in geofenceService
    }
    return null;
  },

  /**
   * Post prepared alert to backend storage
   */
  async saveAlert(alert: EmergencyAlert): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/alerts/prepare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert),
        signal: AbortSignal.timeout(3000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  /**
   * Mark alert as confirmed on backend
   */
  async confirmAlert(alertId: string, sharedVia: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/alerts/${alertId}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shared_via: sharedVia }),
        signal: AbortSignal.timeout(3000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  /**
   * Fetch all alerts from backend
   */
  async getAlertHistory(): Promise<EmergencyAlert[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/alerts`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback handled locally
    }
    return [];
  },

  /**
   * Delete alert from backend
   */
  async deleteAlert(alertId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/alerts/${alertId}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(3000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
};
