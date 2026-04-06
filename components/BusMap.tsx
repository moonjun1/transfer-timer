"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface BusPosition {
  lat: number;
  lon: number;
  rteNo: string;
  vhcNo: string;
  etaSeconds: number;
}

interface StopPosition {
  lat: number;
  lon: number;
  name: string;
}

interface BusMapProps {
  busA: BusPosition | null;
  busB: BusPosition | null;
  stop: StopPosition | null;
}

// 커스텀 마커 아이콘 (SVG 기반)
function createIcon(color: string, label: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
      <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 24 16 24s16-12 16-24C32 7.16 24.84 0 16 0z" fill="${color}" stroke="white" stroke-width="2"/>
      <text x="16" y="20" text-anchor="middle" fill="white" font-size="14" font-weight="bold" font-family="sans-serif">${label}</text>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  });
}

const busAIcon = createIcon("#3b82f6", "A");
const busBIcon = createIcon("#8b5cf6", "B");
const stopIcon = createIcon("#ef4444", "S");

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}

// 지도 bounds를 자동으로 맞추는 컴포넌트
function FitBounds({
  busA,
  busB,
  stop,
}: {
  busA: BusPosition | null;
  busB: BusPosition | null;
  stop: StopPosition | null;
}) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = [];
    if (busA && busA.lat !== 0 && busA.lon !== 0) points.push([busA.lat, busA.lon]);
    if (busB && busB.lat !== 0 && busB.lon !== 0) points.push([busB.lat, busB.lon]);
    if (stop && stop.lat !== 0 && stop.lon !== 0) points.push([stop.lat, stop.lon]);

    if (points.length >= 2) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    } else if (points.length === 1) {
      map.setView(points[0], 15);
    }
  }, [busA, busB, stop, map]);

  return null;
}

export default function BusMap({ busA, busB, stop }: BusMapProps) {
  // 기본 중심 좌표 (대전 시청 부근)
  const defaultCenter: [number, number] = stop
    ? [stop.lat, stop.lon]
    : [36.3504, 127.3845];

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 shadow-md">
      <MapContainer
        center={defaultCenter}
        zoom={14}
        style={{ height: "250px", width: "100%" }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        <FitBounds busA={busA} busB={busB} stop={stop} />

        {/* 환승 정류소 마커 */}
        {stop && stop.lat !== 0 && stop.lon !== 0 && (
          <Marker position={[stop.lat, stop.lon]} icon={stopIcon}>
            <Popup>
              <strong>환승 정류소</strong>
              <br />
              {stop.name}
            </Popup>
          </Marker>
        )}

        {/* 버스 A 마커 */}
        {busA && busA.lat !== 0 && busA.lon !== 0 && (
          <Marker position={[busA.lat, busA.lon]} icon={busAIcon}>
            <Popup>
              <strong>버스 A - {busA.rteNo}번</strong>
              <br />
              차량: {busA.vhcNo}
              <br />
              도착까지: {formatTime(busA.etaSeconds)}
            </Popup>
          </Marker>
        )}

        {/* 버스 B 마커 */}
        {busB && busB.lat !== 0 && busB.lon !== 0 && (
          <Marker position={[busB.lat, busB.lon]} icon={busBIcon}>
            <Popup>
              <strong>버스 B - {busB.rteNo}번</strong>
              <br />
              차량: {busB.vhcNo}
              <br />
              도착까지: {formatTime(busB.etaSeconds)}
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
