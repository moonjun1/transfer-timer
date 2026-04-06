"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import RouteSelector from "@/components/RouteSelector";
import StopSelector from "@/components/StopSelector";
import TimerCard from "@/components/TimerCard";
import TransferJudge from "@/components/TransferJudge";
import UsageGuide from "@/components/UsageGuide";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

// SSR 방지: Leaflet은 window 객체에 의존
const BusMap = dynamic(() => import("@/components/BusMap"), { ssr: false });

interface Route {
  rteId: string;
  rteNo: string;
  rteType: string;
  stpnt: string;
  edpnt: string;
}

interface Stop {
  stpId: string;
  stpNm: string;
  stpSqno: number;
}

interface BusArrival {
  rteId: string;
  rteNo: string;
  vhcNo: string;
  distanceM: number;
  speedKmh: number;
  etaSeconds: number;
  isStopped: boolean;
  lat: number;
  lon: number;
}

interface RealtimeData {
  busA: BusArrival | null;
  busB: BusArrival | null;
  transferMarginSeconds: number | null;
  stopName: string;
  stopLat: number;
  stopLon: number;
}

export default function Home() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [routesLoading, setRoutesLoading] = useState(true);

  const [rteIdA, setRteIdA] = useState("");
  const [rteIdB, setRteIdB] = useState("");

  const [stopsA, setStopsA] = useState<Stop[]>([]);
  const [stopsLoading, setStopsLoading] = useState(false);
  const [selectedStopId, setSelectedStopId] = useState("");

  const [realtime, setRealtime] = useState<RealtimeData | null>(null);
  const [realtimeLoading, setRealtimeLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const selectedRouteA = routes.find((r) => r.rteId === rteIdA);
  const selectedRouteB = routes.find((r) => r.rteId === rteIdB);

  // 노선 목록 로드
  useEffect(() => {
    setRoutesLoading(true);
    fetch("/api/routes?numOfRows=200")
      .then((res) => res.json())
      .then((data) => setRoutes(data.routes ?? []))
      .catch(() => setRoutes([]))
      .finally(() => setRoutesLoading(false));
  }, []);

  // 노선A 선택 시 정류소 로드
  useEffect(() => {
    if (!rteIdA) {
      setStopsA([]);
      setSelectedStopId("");
      return;
    }
    setStopsLoading(true);
    setSelectedStopId("");
    fetch(`/api/stops?rteId=${rteIdA}`)
      .then((res) => res.json())
      .then((data) => setStopsA(data.stops ?? []))
      .catch(() => setStopsA([]))
      .finally(() => setStopsLoading(false));
  }, [rteIdA]);

  // 실시간 조회
  const fetchRealtime = useCallback(() => {
    if (!rteIdA || !rteIdB || !selectedStopId) return;

    setRealtimeLoading(true);
    const rteNoA = selectedRouteA?.rteNo ?? "";
    const rteNoB = selectedRouteB?.rteNo ?? "";
    const url = `/api/realtime?rteIdA=${rteIdA}&rteIdB=${rteIdB}&rteNoA=${rteNoA}&rteNoB=${rteNoB}&stopId=${selectedStopId}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setRealtime(data);
          setLastRefresh(new Date());
        }
      })
      .catch(() => {})
      .finally(() => setRealtimeLoading(false));
  }, [rteIdA, rteIdB, selectedStopId, selectedRouteA, selectedRouteB]);

  // 자동 새로고침 (15초)
  useEffect(() => {
    if (!rteIdA || !rteIdB || !selectedStopId) return;

    fetchRealtime();
    const interval = setInterval(fetchRealtime, 15000);
    return () => clearInterval(interval);
  }, [rteIdA, rteIdB, selectedStopId, fetchRealtime]);

  const allSelected = !!rteIdA && !!rteIdB && !!selectedStopId;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-8">
      {/* 타이틀 */}
      <header className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
          <span className="text-5xl">⏱️</span> 뛰어? 말어?
        </h1>
        <p className="mt-2 text-lg text-gray-500">환승 타이머</p>
      </header>

      <Separator />

      {/* 노선 선택 */}
      <div className="grid grid-cols-2 gap-4">
        <RouteSelector
          label="버스 A"
          routes={routes}
          selectedRouteId={rteIdA}
          onSelect={setRteIdA}
          loading={routesLoading}
        />
        <RouteSelector
          label="버스 B"
          routes={routes}
          selectedRouteId={rteIdB}
          onSelect={setRteIdB}
          loading={routesLoading}
        />
      </div>

      {/* 환승 정류소 선택 */}
      <StopSelector
        stops={stopsA}
        selectedStopId={selectedStopId}
        onSelect={setSelectedStopId}
        loading={stopsLoading}
      />

      <Separator />

      {/* 타이머 카드 */}
      {allSelected && (
        <div className="grid grid-cols-2 gap-4">
          <TimerCard
            label="버스 A"
            rteNo={selectedRouteA?.rteNo ?? "-"}
            etaSeconds={realtime?.busA?.etaSeconds ?? null}
            distanceM={realtime?.busA?.distanceM ?? null}
            isStopped={realtime?.busA?.isStopped ?? false}
            color="blue"
          />
          <TimerCard
            label="버스 B"
            rteNo={selectedRouteB?.rteNo ?? "-"}
            etaSeconds={realtime?.busB?.etaSeconds ?? null}
            distanceM={realtime?.busB?.distanceM ?? null}
            isStopped={realtime?.busB?.isStopped ?? false}
            color="purple"
          />
        </div>
      )}

      {/* 환승 판정 */}
      {allSelected && (
        <TransferJudge
          marginSeconds={realtime?.transferMarginSeconds ?? null}
        />
      )}

      {/* 버스 위치 미니 지도 */}
      {allSelected && realtime && (
        <BusMap
          busA={
            realtime.busA
              ? {
                  lat: realtime.busA.lat,
                  lon: realtime.busA.lon,
                  rteNo: realtime.busA.rteNo,
                  vhcNo: realtime.busA.vhcNo,
                  etaSeconds: realtime.busA.etaSeconds,
                }
              : null
          }
          busB={
            realtime.busB
              ? {
                  lat: realtime.busB.lat,
                  lon: realtime.busB.lon,
                  rteNo: realtime.busB.rteNo,
                  vhcNo: realtime.busB.vhcNo,
                  etaSeconds: realtime.busB.etaSeconds,
                }
              : null
          }
          stop={
            realtime.stopLat
              ? {
                  lat: realtime.stopLat,
                  lon: realtime.stopLon,
                  name: realtime.stopName,
                }
              : null
          }
        />
      )}

      {/* 새로고침 / 상태 */}
      {allSelected && (
        <div className="flex flex-col items-center gap-2">
          <Button
            onClick={fetchRealtime}
            disabled={realtimeLoading}
            size="lg"
            className="rounded-full px-8 py-3 text-lg font-semibold shadow-lg"
          >
            {realtimeLoading ? "조회 중..." : "🔄 새로고침"}
          </Button>
          {lastRefresh && (
            <p className="text-sm text-gray-400">
              마지막 업데이트:{" "}
              {lastRefresh.toLocaleTimeString("ko-KR")}
              <span className="ml-2">(15초마다 자동 갱신)</span>
            </p>
          )}
        </div>
      )}

      {/* 사용 가이드 (아직 전체 선택이 안 된 경우) */}
      {!allSelected && (
        <UsageGuide
          hasRouteA={!!rteIdA}
          hasRouteB={!!rteIdB}
          hasStop={!!selectedStopId}
        />
      )}
    </div>
  );
}
