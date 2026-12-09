import { useState, useEffect, useCallback, useRef } from 'react';
import { LocationMatch, CampusLandmark } from '../types';
import { campusDataset, matchCampusLocation } from '../services/geofenceService';
import { apiService } from '../services/apiService';

export function useGeolocation() {
  const [locationMatch, setLocationMatch] = useState<LocationMatch>(() => {
    // Default initial location: Admin block preview or unavailable prompt
    return matchCampusLocation(null, null, null, 'unavailable', 'prompt');
  });

  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Update location and check with backend if available
  const updateMatchedLocation = useCallback(
    async (
      lat: number | null,
      lon: number | null,
      accuracy: number | null = null,
      source: 'live_gps' | 'campus_simulator' | 'unavailable' = 'live_gps',
      permStatus: 'prompt' | 'granted' | 'denied' | 'unavailable' = 'granted'
    ) => {
      // Local calculation first (instantaneous & offline safe)
      const localResult = matchCampusLocation(lat, lon, accuracy, source, permStatus);
      setLocationMatch(localResult);

      // Attempt backend verification asynchronously if valid coordinates
      if (lat !== null && lon !== null) {
        try {
          const backendMatch = await apiService.matchLocation(lat, lon);
          if (backendMatch && backendMatch.nearest_landmark) {
            setLocationMatch(prev => ({
              ...prev,
              nearest_landmark: backendMatch.nearest_landmark,
              distance_meters: backendMatch.distance_meters,
              inside_geofence: backendMatch.inside_geofence,
              campus_zone: backendMatch.campus_zone,
            }));
          }
        } catch {
          // Seamless fallback: keep local match
        }
      }
    },
    []
  );

  // Request real device GPS location
  const requestCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      updateMatchedLocation(null, null, null, 'unavailable', 'unavailable');
      return;
    }

    setIsLoadingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      position => {
        setIsLoadingLocation(false);
        const { latitude, longitude, accuracy } = position.coords;
        updateMatchedLocation(latitude, longitude, accuracy, 'live_gps', 'granted');
      },
      error => {
        setIsLoadingLocation(false);
        console.warn('Geolocation error:', error.message);
        let perm: 'denied' | 'unavailable' = 'unavailable';
        if (error.code === error.PERMISSION_DENIED) {
          perm = 'denied';
          setLocationError('Location permission denied. You can still simulate campus positions.');
        } else if (error.code === error.TIMEOUT) {
          setLocationError('GPS signal request timed out.');
        } else {
          setLocationError('Unable to acquire GPS coordinates.');
        }
        updateMatchedLocation(null, null, null, 'unavailable', perm);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      }
    );
  }, [updateMatchedLocation]);

  // Set Simulated Location for test evaluation
  const setSimulatedLocation = useCallback(
    (landmarkId: string | 'outside') => {
      if (landmarkId === 'outside') {
        // Position ~1.5 km outside SJCIT campus towards Chikkaballapur town
        const outsideLat = 13.4445;
        const outsideLon = 77.7420;
        updateMatchedLocation(outsideLat, outsideLon, 15, 'campus_simulator', 'granted');
        setLocationError(null);
        return;
      }

      const landmark = campusDataset.landmarks.find(l => l.id === landmarkId);
      if (landmark) {
        // Small 2m jitter for realistic pinpoint
        updateMatchedLocation(
          landmark.latitude + 0.00001,
          landmark.longitude + 0.00001,
          5,
          'campus_simulator',
          'granted'
        );
        setLocationError(null);
      }
    },
    [updateMatchedLocation]
  );

  // Request initial location on mount
  useEffect(() => {
    // Attempt location request gracefully or check permission
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' as PermissionName }).then(result => {
        if (result.state === 'granted') {
          requestCurrentLocation();
        } else if (result.state === 'prompt') {
          // Default to SJCIT Admin Block in simulator mode for prompt preview
          setSimulatedLocation('SJCIT-ADM-01');
        } else {
          updateMatchedLocation(null, null, null, 'unavailable', 'denied');
        }
      }).catch(() => {
        setSimulatedLocation('SJCIT-ADM-01');
      });
    } else {
      setSimulatedLocation('SJCIT-ADM-01');
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [requestCurrentLocation, setSimulatedLocation, updateMatchedLocation]);

  return {
    locationMatch,
    isLoadingLocation,
    locationError,
    requestCurrentLocation,
    setSimulatedLocation,
    landmarks: campusDataset.landmarks,
    campus: campusDataset.campus,
  };
}
