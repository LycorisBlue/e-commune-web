"use client";

import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { GeoContribuable } from "@/lib/services/contribuables";
import { Badge } from "@/components/ui/badge";
import L from "leaflet";

// Icône personnalisée pour "En retard" (Rouge)
const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Icône personnalisée pour "À jour" (Vert)
const greenIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function MapView({ data }: { data: GeoContribuable[] }) {
  // Coordonnées de la mairie de Séguéla (centre approximatif)
  const position: [number, number] = [7.9611, -6.6731];

  return (
    <div className="w-full h-full min-h-[500px] rounded-xl overflow-hidden border">
      <MapContainer center={position} zoom={15} scrollWheelZoom={true} className="w-full h-full min-h-[500px]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {data.map((point) => (
          <Marker 
            key={point.id} 
            position={[point.lat, point.lng]}
            icon={point.statut === "a_jour" ? greenIcon : redIcon}
          >
            <Popup>
              <div className="flex flex-col gap-1">
                <strong className="text-base">{point.nom}</strong>
                <span className="text-sm text-muted-foreground mb-1">{point.activite}</span>
                <Badge variant={point.statut === "a_jour" ? "default" : "destructive"} className="w-fit">
                  {point.statut === "a_jour" ? "À jour" : "En retard"}
                </Badge>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
