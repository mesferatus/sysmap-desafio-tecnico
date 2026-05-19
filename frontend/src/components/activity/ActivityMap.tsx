import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const SAO_PAULO: [number, number] = [-23.55052, -46.633308];

function ClickHandler({ onSelect }: { onSelect: (point: { lat: number; lng: number }) => void }) {
  useMapEvents({
    click: (event) => onSelect({ lat: event.latlng.lat, lng: event.latlng.lng }),
  });
  return null;
}

function ResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => map.invalidateSize(), 120);
    return () => window.clearTimeout(timeoutId);
  }, [map]);

  return null;
}

interface ActivityMapProps {
  lat?: number;
  lng?: number;
  interactive?: boolean;
  onSelect?: (point: { lat: number; lng: number }) => void;
  height?: number;
}

export function ActivityMap({ lat, lng, interactive = false, onSelect, height = 200 }: ActivityMapProps) {
  const position: [number, number] = lat !== undefined && lng !== undefined ? [lat, lng] : SAO_PAULO;

  return (
    <MapContainer
      center={position}
      zoom={15}
      style={{ height, width: "100%", borderRadius: 8, zIndex: 0 }}
      scrollWheelZoom={interactive}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {lat !== undefined && lng !== undefined ? <Marker position={[lat, lng]} /> : null}
      {interactive && onSelect ? <ClickHandler onSelect={onSelect} /> : null}
      <ResizeHandler />
    </MapContainer>
  );
}
