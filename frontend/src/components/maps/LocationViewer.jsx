import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin } from 'lucide-react';

const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export const LocationViewer = ({ latitude, longitude, title, address, height = 'h-56' }) => {
  if (!latitude || !longitude) {
    return (
      <div className={`${height} w-full rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 text-xs border border-slate-200`}>
        <MapPin className="w-4 h-4 mr-1 text-slate-400" />
        No location coordinates available
      </div>
    );
  }

  const position = [parseFloat(latitude), parseFloat(longitude)];

  return (
    <div className={`${height} w-full rounded-xl overflow-hidden border border-slate-200 shadow-xs relative z-0`}>
      <MapContainer
        center={position}
        zoom={14}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={customMarkerIcon}>
          <Popup>
            <div className="text-xs">
              <strong className="block font-bold text-slate-800">{title || 'Grievance Location'}</strong>
              {address && <p className="text-slate-600 mt-0.5">{address}</p>}
              <p className="text-[10px] text-slate-400 mt-1 font-mono">
                {position[0]}, {position[1]}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};
