import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Crosshair } from 'lucide-react';
import toast from 'react-hot-toast';

// Fix Leaflet's default marker icon issue with bundlers
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Component to handle map clicks
function MapEvents({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Component to dynamically re-center map when coordinates change
function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export const LocationPicker = ({ latitude, longitude, onLocationChange }) => {
  // Default coordinates (e.g. Bangalore center: 12.9716, 77.5946)
  const defaultLat = 12.9716;
  const defaultLng = 77.5946;

  const currentLat = latitude ? parseFloat(latitude) : defaultLat;
  const currentLng = longitude ? parseFloat(longitude) : defaultLng;

  const [position, setPosition] = useState([currentLat, currentLng]);
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    if (latitude && longitude) {
      setPosition([parseFloat(latitude), parseFloat(longitude)]);
    }
  }, [latitude, longitude]);

  const handleSelect = (lat, lng) => {
    const fixedLat = parseFloat(lat.toFixed(6));
    const fixedLng = parseFloat(lng.toFixed(6));
    setPosition([fixedLat, fixedLng]);
    onLocationChange(fixedLat, fixedLng);
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setPosition([lat, lng]);
        onLocationChange(lat, lng);
        setDetecting(false);
        toast.success('Current GPS location detected!');
      },
      (err) => {
        setDetecting(false);
        let errorMsg = 'Unable to fetch your location.';
        if (err.code === 1) errorMsg = 'Location permission denied. Please click on the map manually.';
        toast.error(errorMsg);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <MapPin className="w-4 h-4 text-civic-600" />
          <span>
            Selected Coordinates:{' '}
            <strong className="text-slate-800 font-mono">
              {position[0]}, {position[1]}
            </strong>
          </span>
        </div>

        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={detecting}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-civic-50 text-civic-700 hover:bg-civic-100 border border-civic-200 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
        >
          <Navigation className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
          {detecting ? 'Detecting GPS...' : 'Use My Current Location'}
        </button>
      </div>

      <div className="h-64 sm:h-72 w-full rounded-xl overflow-hidden border border-slate-300 shadow-inner relative z-0">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker
            position={position}
            icon={customMarkerIcon}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const marker = e.target;
                const newPos = marker.getLatLng();
                handleSelect(newPos.lat, newPos.lng);
              },
            }}
          />
          <MapEvents onLocationSelect={handleSelect} />
          <ChangeView center={position} />
        </MapContainer>

        <div className="absolute bottom-2 left-2 z-[400] bg-white/90 backdrop-blur px-2.5 py-1 rounded text-[11px] text-slate-600 font-medium shadow-xs border border-slate-200 pointer-events-none">
          Click anywhere or drag the pin to set exact grievance spot
        </div>
      </div>
    </div>
  );
};
