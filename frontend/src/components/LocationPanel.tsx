import React, { useState } from 'react';
import {
  MapPin,
  Compass,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  PhoneCall,
  Shield,
  Building2,
} from 'lucide-react';
import { CampusMap } from './CampusMap';
import type { CampusLandmark, LocationMatch } from '../types';
import { campusDataset } from '../services/geofenceService';

interface LocationPanelProps {
  locationMatch: LocationMatch;
  isLoadingLocation: boolean;
  locationError: string | null;
  onRequestLocation: () => void;
  onSimulateLocation: (landmarkId: string | 'outside') => void;
}

export const LocationPanel: React.FC<LocationPanelProps> = ({
  locationMatch,
  isLoadingLocation,
  locationError,
  onRequestLocation,
  onSimulateLocation,
}) => {
  const [selectedLandmark, setSelectedLandmark] = useState<CampusLandmark | null>(
    locationMatch.nearest_landmark
  );

  const landmark = selectedLandmark || locationMatch.nearest_landmark;

  return (
    <div className="card-cyber h-full w-full flex flex-col justify-between p-3 sm:p-3.5 md:p-4 min-h-0 overflow-hidden">
      {/* Header with Simulator Dropdown */}
      <div className="flex items-center justify-between pb-2 sm:pb-2.5 border-b border-[#293750] gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#00D2D3]/15 text-[#00D2D3] border border-[#00D2D3]/30 shadow-[0_0_8px_rgba(0,210,211,0.25)] shrink-0">
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-[#F7FAFF]">
              SJCIT Campus Geofencing
            </h2>
            <p className="text-[9px] sm:text-[10px] text-[#9BAAC1] font-medium">
              Haversine Proximity • 12 Landmark Nodes
            </p>
          </div>
        </div>

        {/* Location Simulator Select */}
        <div className="flex items-center gap-1.5 shrink-0">
          <select
            id="location-simulator-select"
            onChange={e => {
              if (e.target.value === 'live') {
                onRequestLocation();
              } else {
                onSimulateLocation(e.target.value);
              }
            }}
            value={locationMatch.location_source === 'live_gps' ? 'live' : landmark?.id || 'outside'}
            className="bg-[#1B2940] text-[#F7FAFF] text-[10px] sm:text-[11px] font-semibold py-1.5 px-2 rounded-lg border border-[#293750] focus:outline-none focus:border-[#387BFF] max-w-[130px] sm:max-w-[155px] truncate cursor-pointer shadow-sm min-h-[36px]"
            title="Simulate user location to test landmark and geofence matching"
          >
            <option value="live">📍 Live Device GPS</option>
            <optgroup label="SJCIT Campus Buildings">
              {campusDataset.landmarks.map(lm => (
                <option key={lm.id} value={lm.id}>
                  {lm.short_name}
                </option>
              ))}
            </optgroup>
            <option value="outside">⚠️ Outside Campus Area</option>
          </select>

          <button
            id="btn-refresh-location"
            onClick={onRequestLocation}
            className="btn-secondary p-2 rounded-lg text-[#9BAAC1] hover:text-[#387BFF] cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
            title="Acquire live GPS coordinates"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoadingLocation ? 'animate-spin text-[#387BFF]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Geofence Status Pill & Coords Bar */}
      <div className="flex items-center justify-between py-1.5 px-2.5 sm:px-3 my-1 sm:my-1.5 bg-[#0F1728] rounded-xl border border-[#293750] text-[10px] sm:text-[11px] shadow-inner">
        <div className="flex items-center gap-1.5">
          {locationMatch.inside_geofence ? (
            <span className="flex items-center gap-1.5 text-[#16C98A] font-bold text-[9px] sm:text-[10px] uppercase tracking-wider bg-[#16C98A]/15 px-2 py-0.5 rounded-full border border-[#16C98A]/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Inside SJCIT Geofence
            </span>
          ) : locationMatch.latitude !== null ? (
            <span className="flex items-center gap-1.5 text-[#FFB547] font-bold text-[9px] sm:text-[10px] uppercase tracking-wider bg-[#FFB547]/15 px-2 py-0.5 rounded-full border border-[#FFB547]/30">
              <AlertTriangle className="w-3.5 h-3.5" />
              Outside Campus
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[#9BAAC1] font-semibold text-[9px] sm:text-[10px] uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              GPS Unavailable
            </span>
          )}
        </div>

        <div className="text-[9px] sm:text-[10px] font-mono text-[#9BAAC1] font-semibold">
          {locationMatch.latitude !== null && locationMatch.longitude !== null ? (
            <span className="text-[#387BFF]">
              {locationMatch.latitude.toFixed(4)}°, {locationMatch.longitude.toFixed(4)}°
            </span>
          ) : (
            <span>Coords: N/A</span>
          )}
        </div>
      </div>

      {/* Leaflet Map Container */}
      <div className="flex-1 w-full min-h-[140px] sm:min-h-0 my-1 relative">
        <CampusMap
          campusDataset={campusDataset}
          locationMatch={locationMatch}
          selectedLandmarkId={landmark?.id}
          onSelectLandmark={lm => setSelectedLandmark(lm)}
        />
      </div>

      {/* Nearest Landmark & Facilities Detail Card */}
      <div className="bg-[#0F1728] rounded-xl p-2.5 sm:p-3 border border-[#293750] shadow-inner flex flex-col justify-between mt-1 sm:mt-1.5">
        <div className="flex items-center justify-between text-[11px] font-black text-[#F7FAFF] mb-1">
          <div className="flex items-center gap-1.5 truncate">
            <Building2 className="w-3.5 h-3.5 text-[#387BFF] shrink-0" />
            <span className="truncate">{landmark ? landmark.name : 'SJCIT Campus Grounds'}</span>
          </div>
          {locationMatch.distance_meters !== null && (
            <span className="text-[9px] sm:text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#FFB547]/15 text-[#FFB547] border border-[#FFB547]/30 shrink-0 font-bold">
              ~{locationMatch.distance_meters}m away
            </span>
          )}
        </div>

        <div className="text-[9px] sm:text-[10px] text-[#9BAAC1] line-clamp-1 mb-1.5 font-medium">
          {landmark ? landmark.description : 'S.J.C Institute of Technology, Chikkaballapur, Karnataka.'}
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-[#293750] text-[10px]">
          <span className="flex items-center gap-1 text-[#FF3548] font-semibold truncate max-w-[170px] sm:max-w-[220px]">
            <Shield className="w-3 h-3 text-[#FF3548] shrink-0" />
            <span className="truncate">{landmark?.emergency_facility || 'Campus Security Unit'}</span>
          </span>

          {/* Direct phone call link - opens dialer on mobile! */}
          <a
            href={`tel:${landmark?.direct_contact || campusDataset.campus.emergency_dispatch.campus_security_hotline}`}
            className="flex items-center gap-1 text-[#16C98A] font-bold hover:underline shrink-0 bg-[#16C98A]/10 px-2.5 py-1 rounded-lg border border-[#16C98A]/30 min-h-[32px]"
            title="Tap to call emergency unit on phone"
          >
            <PhoneCall className="w-3.5 h-3.5 text-[#16C98A]" />
            <span>Call</span>
          </a>
        </div>
      </div>

      {/* Error message */}
      {locationError && (
        <div className="mt-1 text-[9px] sm:text-[10px] text-[#FFB547] bg-[#FFB547]/15 px-2 py-1 rounded-lg border border-[#FFB547]/30 truncate font-medium">
          {locationError}
        </div>
      )}
    </div>
  );
};
