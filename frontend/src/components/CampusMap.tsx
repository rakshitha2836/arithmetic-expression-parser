import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { CampusLandmark, CampusDataset, LocationMatch } from '../types';

interface CampusMapProps {
  campusDataset: CampusDataset;
  locationMatch: LocationMatch;
  selectedLandmarkId?: string;
  onSelectLandmark?: (landmark: CampusLandmark) => void;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  campusDataset,
  locationMatch,
  selectedLandmarkId,
  onSelectLandmark,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const landmarksLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialLat = locationMatch.latitude || campusDataset.campus.center.latitude;
    const initialLon = locationMatch.longitude || campusDataset.campus.center.longitude;

    // Initialize Leaflet map
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLon],
      zoom: 17,
      zoomControl: true,
      attributionControl: false,
    });

    // Dark styled OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
    }).addTo(map);

    // Campus boundary polygon
    if (campusDataset.campus.boundary_polygon.length > 0) {
      const polygonCoords: L.LatLngExpression[] = campusDataset.campus.boundary_polygon.map(
        ([lat, lon]) => [lat, lon]
      );
      L.polygon(polygonCoords, {
        color: '#387BFF',
        weight: 2,
        fillColor: '#387BFF',
        fillOpacity: 0.12,
        dashArray: '5, 8',
      }).addTo(map);
    }

    // Layer for landmark markers
    const landmarksLayer = L.layerGroup().addTo(map);
    landmarksLayerRef.current = landmarksLayer;

    // Landmark custom icon creator
    // Green campus landmark markers, with emergency center in Red
    campusDataset.landmarks.forEach(landmark => {
      const isEmergencyCenter = landmark.category === 'emergency';
      const isNearest = locationMatch.nearest_landmark?.id === landmark.id;

      // Nearest landmark indicator in Orange (#FFB547), emergency in Red, others in Green (#16C98A)
      const markerColor = isNearest ? '#FFB547' : isEmergencyCenter ? '#FF3548' : '#16C98A';

      const iconHtml = `
        <div style="
          background-color: ${markerColor};
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 800;
          font-size: 11px;
          box-shadow: 0 0 10px ${markerColor}99, 0 2px 6px rgba(0,0,0,0.7);
          ${isNearest ? 'transform: scale(1.15);' : ''}
        ">
          ${isEmergencyCenter ? '✚' : landmark.short_name.substring(0, 1)}
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-campus-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([landmark.latitude, landmark.longitude], { icon: customIcon });

      const popupContent = `
        <div style="min-width: 180px; padding: 2px;">
          <div style="font-weight: 800; font-size: 13px; color: #F7FAFF; margin-bottom: 2px;">${landmark.name}</div>
          <div style="font-size: 10px; color: #9BAAC1; margin-bottom: 5px;">${landmark.zone} • ${landmark.floor_levels} Floors</div>
          <div style="font-size: 10px; color: #387BFF; margin-bottom: 4px;"><strong>Geofence Radius:</strong> ${landmark.geofence_radius_meters}m</div>
          <div style="font-size: 9px; color: #FFB547; line-height: 1.3; margin-bottom: 5px;">${landmark.emergency_facility}</div>
          <div style="font-size: 11px; font-weight: bold; color: #16C98A;">Direct: ${landmark.direct_contact}</div>
        </div>
      `;

      marker.bindPopup(popupContent);
      marker.on('click', () => {
        if (onSelectLandmark) onSelectLandmark(landmark);
      });

      // Draw geofence circle around landmark
      L.circle([landmark.latitude, landmark.longitude], {
        radius: landmark.geofence_radius_meters,
        color: markerColor,
        weight: 1,
        fillColor: markerColor,
        fillOpacity: 0.08,
      }).addTo(landmarksLayer);

      marker.addTo(landmarksLayer);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [campusDataset, onSelectLandmark, locationMatch.nearest_landmark?.id]);

  // Update user position marker dynamically (Blue user-location marker)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (locationMatch.latitude !== null && locationMatch.longitude !== null) {
      const userLatLng: L.LatLngExpression = [locationMatch.latitude, locationMatch.longitude];

      // Blue user-location marker with pulsing radar ring
      const userIconHtml = `
        <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
          <div style="
            position: absolute;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background-color: rgba(56, 123, 255, 0.45);
            animation: ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite;
          "></div>
          <div style="
            width: 15px;
            height: 15px;
            border-radius: 50%;
            background-color: #387BFF;
            border: 2.5px solid white;
            box-shadow: 0 0 14px #387BFF;
          "></div>
        </div>
      `;

      const userIcon = L.divIcon({
        html: userIconHtml,
        className: 'user-location-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng(userLatLng);
      } else {
        const marker = L.marker(userLatLng, { icon: userIcon, zIndexOffset: 1000 });
        marker.bindPopup(
          `<div style="font-weight: 800; font-size: 12px; color: #F7FAFF;">📍 Your Current Location</div>
           <div style="font-size: 10px; color: #9BAAC1;">${locationMatch.nearest_landmark ? locationMatch.nearest_landmark.short_name : 'SJCIT Campus'} (${locationMatch.distance_meters || 0}m away)</div>`
        );
        marker.addTo(map);
        userMarkerRef.current = marker;
      }

      map.panTo(userLatLng, { animate: true });
    } else {
      if (userMarkerRef.current) {
        map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }
    }
  }, [locationMatch]);

  return (
    <div className="relative w-full h-full min-h-[160px] rounded-xl overflow-hidden border border-[#293750] shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
};
