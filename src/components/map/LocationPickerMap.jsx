import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const COLOMBO_CENTER = [6.9271, 79.8612];

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange?.(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

export default function LocationPickerMap({ lat, lng, onChange, readOnly = false, height = '260px' }) {
  const hasCoords = lat !== null && lat !== undefined && lng !== null && lng !== undefined && lat !== '' && lng !== '';
  const center = hasCoords ? [Number(lat), Number(lng)] : COLOMBO_CENTER;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200" style={{ height }}>
      <MapContainer center={center} zoom={hasCoords ? 14 : 11} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {!readOnly && <ClickHandler onChange={onChange} />}
        {hasCoords && <Marker position={center} />}
      </MapContainer>
    </div>
  );
}
