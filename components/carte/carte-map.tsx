"use client";

import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";

import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";

import type { GeoContribuable } from "@/lib/services/contribuables";

// ─── Icônes DivIcon colorées par statut ────────────────────────────────────
function makeIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="30" viewBox="0 0 22 30">
      <path d="M11 0C4.925 0 0 4.925 0 11c0 8.25 11 19 11 19S22 19.25 22 11C22 4.925 17.075 0 11 0z"
        fill="${color}" stroke="white" stroke-width="1.8"/>
      <circle cx="11" cy="11" r="4.2" fill="white"/>
    </svg>`,
    iconSize: [22, 30],
    iconAnchor: [11, 30],
    popupAnchor: [0, -32],
  });
}

const ICONS = {
  a_jour: makeIcon("#16A34A"),
  en_retard: makeIcon("#DC2626"),
};

// ─── Fit bounds sur les points visibles ────────────────────────────────────
function FitBounds({
  points,
  trigger,
}: {
  points: GeoContribuable[];
  trigger: number;
}) {
  const map = useMap();
  const didMount = useRef(false);

  useEffect(() => {
    const valid = points.filter((p) => p.lat !== 0 || p.lng !== 0);
    if (valid.length === 0) return;
    const bounds = L.latLngBounds(
      valid.map((p) => [p.lat, p.lng] as [number, number]),
    );
    if (!didMount.current) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
      didMount.current = true;
    } else {
      map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 16, duration: 0.6 });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  return null;
}

// ─── Composant principal carte ──────────────────────────────────────────────
interface Props {
  points: GeoContribuable[];
  fitTrigger: number;
}

export function CarteMap({ points, fitTrigger }: Props) {
  const icons = useMemo(() => ICONS, []);

  const defaultCenter: [number, number] =
    points.length > 0 && (points[0].lat !== 0 || points[0].lng !== 0)
      ? [points[0].lat, points[0].lng]
      : [5.3484, -4.0069]; // Abidjan — fallback

  return (
    <MapContainer
      center={defaultCenter}
      zoom={12}
      className="h-full w-full"
      zoomControl
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <FitBounds points={points} trigger={fitTrigger} />

      {points.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={icons[p.statut]}
        >
          <Popup minWidth={200}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, lineHeight: 1.5 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.nom}</div>
              {p.iuc && (
                <div style={{ color: "#6b7280", fontSize: 11, fontFamily: "monospace", marginBottom: 4 }}>
                  {p.iuc}
                </div>
              )}
              {p.activite && (
                <div style={{ color: "#374151", marginBottom: 2 }}>{p.activite}</div>
              )}
              {p.zone && (
                <div style={{ color: "#6b7280", marginBottom: 4 }}>Zone : {p.zone}</div>
              )}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "2px 8px",
                  borderRadius: 9999,
                  fontSize: 11,
                  fontWeight: 600,
                  background: p.statut === "a_jour" ? "#dcfce7" : "#fee2e2",
                  color: p.statut === "a_jour" ? "#15803d" : "#b91c1c",
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: p.statut === "a_jour" ? "#16a34a" : "#dc2626",
                  }}
                />
                {p.statut === "a_jour" ? "À jour" : "En retard"}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
