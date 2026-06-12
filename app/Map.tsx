"use client";

import { MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip } from "react-leaflet";
import L from "leaflet";
import { noiseColor, type Boat, type Hydrophone } from "@/lib/types";

export interface FogZone {
  id: string;
  center: [number, number];
  radiusDeg: number;
}

interface MapProps {
  hydrophones: Hydrophone[];
  boats?: Boat[];
  showBoats?: boolean;
  fogZones?: FogZone[];
  selectedId?: string | null;
  onSelectHydrophone?: (id: string) => void;
  onSelectBoat?: (id: string) => void;
  center?: [number, number];
  zoom?: number;
}

function hydrophoneIcon(h: Hydrophone, selected: boolean): L.DivIcon {
  const color = noiseColor(h.noiseLevel);
  const active = h.detectingMotor || h.noiseLevel >= 0.25;
  return L.divIcon({
    className: "",
    html: `<div class="hp-marker hp-${color} ${active ? "hp-active" : ""}" style="${
      selected ? "transform:scale(1.5)" : ""
    }"><div class="hp-ring"></div><div class="hp-core"></div></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

const boatIcon = L.divIcon({
  className: "",
  html: `<div class="boat-marker">🚤</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

// Build an approximate circle polygon (Leaflet has Circle, but Polygon keeps styling via className).
function circlePolygon(center: [number, number], radiusDeg: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let a = 0; a < 360; a += 18) {
    const rad = (a * Math.PI) / 180;
    pts.push([center[0] + radiusDeg * Math.sin(rad), center[1] + radiusDeg * Math.cos(rad) * 1.4]);
  }
  return pts;
}

export default function Map({
  hydrophones,
  boats = [],
  showBoats = false,
  fogZones = [],
  selectedId = null,
  onSelectHydrophone,
  onSelectBoat,
  center = [46.15, 50.6],
  zoom = 8,
}: MapProps) {
  const byId = new globalThis.Map<string, Hydrophone>(hydrophones.map((h) => [h.id, h]));

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="h-full w-full"
      zoomControl={false}
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {fogZones.map((f) => (
        <Polygon key={f.id} positions={circlePolygon(f.center, f.radiusDeg)} pathOptions={{ className: "fog-zone" }} />
      ))}

      {showBoats &&
        boats.map((boat) =>
          boat.detectedBy.map((hid) => {
            const h = byId.get(hid);
            if (!h) return null;
            return (
              <Polyline
                key={`${boat.id}-${hid}`}
                positions={[
                  [h.lat, h.lng],
                  [boat.lat, boat.lng],
                ]}
                pathOptions={{ color: "#2dd4bf", weight: 1.5, opacity: 0.6, dashArray: "5 6" }}
              />
            );
          })
        )}

      {hydrophones.map((h) => (
        <Marker
          key={h.id}
          position={[h.lat, h.lng]}
          icon={hydrophoneIcon(h, selectedId === h.id)}
          eventHandlers={{ click: () => onSelectHydrophone?.(h.id) }}
        >
          <Tooltip direction="top" offset={[0, -10]}>
            <strong>{h.name}</strong>
            <br />
            {h.lat.toFixed(2)}, {h.lng.toFixed(2)}
          </Tooltip>
        </Marker>
      ))}

      {showBoats &&
        boats.map((boat) => (
          <Marker
            key={boat.id}
            position={[boat.lat, boat.lng]}
            icon={boatIcon}
            eventHandlers={{ click: () => onSelectBoat?.(boat.id) }}
          >
            <Tooltip direction="top" offset={[0, -12]} permanent>
              <strong>Лодка</strong> · {(boat.confidence * 100).toFixed(0)}%
              <br />
              {boat.lat.toFixed(4)}, {boat.lng.toFixed(4)}
              {boat.status && <br />}
              {boat.status && <em>{boat.status}</em>}
            </Tooltip>
          </Marker>
        ))}
    </MapContainer>
  );
}
