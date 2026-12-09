import { CampusLandmark, CampusDataset, LocationMatch } from '../types';
import rawLandmarksData from '../data/landmarks.json';

export const campusDataset: CampusDataset = rawLandmarksData as unknown as CampusDataset;

/**
 * Haversine formula to compute exact great-circle distance between two points in meters
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (value: number) => (value * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Ray-casting algorithm to test if a point is inside the polygon boundary
 */
export function isPointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  const [lat, lon] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];

    const intersect = yi > lon !== yj > lon && lat < ((xj - xi) * (lon - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Match coordinates against SJCIT Campus Landmarks & Geofence
 */
export function matchCampusLocation(
  latitude: number | null,
  longitude: number | null,
  accuracy: number | null = null,
  source: 'live_gps' | 'campus_simulator' | 'unavailable' = 'live_gps',
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unavailable' = 'granted'
): LocationMatch {
  if (latitude === null || longitude === null || isNaN(latitude) || isNaN(longitude)) {
    return {
      latitude: null,
      longitude: null,
      accuracy: null,
      nearest_landmark: null,
      distance_meters: null,
      inside_geofence: false,
      campus_zone: 'Unknown',
      timestamp: new Date().toISOString(),
      location_source: 'unavailable',
      permission_status: permissionStatus,
    };
  }

  const landmarks = campusDataset.landmarks;
  let nearest: CampusLandmark | null = null;
  let minDistance = Infinity;

  for (const landmark of landmarks) {
    const dist = calculateDistance(latitude, longitude, landmark.latitude, landmark.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = landmark;
    }
  }

  // Check overall campus geofence:
  const distToCenter = calculateDistance(
    latitude,
    longitude,
    campusDataset.campus.center.latitude,
    campusDataset.campus.center.longitude
  );

  const polygonCheck = isPointInPolygon(
    [latitude, longitude],
    campusDataset.campus.boundary_polygon
  );

  const insideGeofence = polygonCheck || distToCenter <= campusDataset.campus.geofence_overall_radius_meters;

  const campusZone = nearest ? nearest.zone : (insideGeofence ? 'SJCIT Campus Perimeter' : 'Outside Campus Area');

  return {
    latitude: Number(latitude.toFixed(6)),
    longitude: Number(longitude.toFixed(6)),
    accuracy: accuracy ? Math.round(accuracy) : null,
    nearest_landmark: nearest,
    distance_meters: Math.round(minDistance),
    inside_geofence: insideGeofence,
    campus_zone: campusZone,
    timestamp: new Date().toISOString(),
    location_source: source,
    permission_status: permissionStatus,
  };
}
