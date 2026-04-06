"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import RouteSelector from "@/components/RouteSelector";
import StopSelector from "@/components/StopSelector";
import TimerCard from "@/components/TimerCard";
import TransferJudge from "@/components/TransferJudge";
import UsageGuide from "@/components/UsageGuide";
import RecentSearches, {
  saveRecentSearch,
  type RecentSearch,
} from "@/components/RecentSearches";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { RefreshCwIcon } from "lucide-react";

// SSR 방지: Leaflet은 window 객체에 의존
const BusMap = dynamic(() => import("@/components/BusMap"), { ssr: false });

const REFRESH_INTERVAL = 15; // seconds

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
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedRouteA = routes.find((r) => r.rteId === rteIdA);
  const selectedRouteB = routes.find((r) => r.rteId === rteIdB);
  const selectedStop = stopsA.find((s) => s.stpId === selectedStopId);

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
          setCountdown(REFRESH_INTERVAL);

          // 최근 검색 저장
          const stopName =
            selectedStop?.stpNm ?? data.stopName ?? "정류소";
          saveRecentSearch({
            rteIdA,
            rteNoA,
            rteIdB,
            rteNoB,
            stopId: selectedStopId,
            stopName,
          });
        }
      })
      .catch(() => {})
      .finally(() => setRealtimeLoading(false));
  }, [rteIdA, rteIdB, selectedStopId, selectedRouteA, selectedRouteB, selectedStop]);

  // 자동 새로고침 (15초) + 카운트다운
  useEffect(() => {
    if (!rteIdA || !rteIdB || !selectedStopId) return;

    fetchRealtime();

    // 카운트다운 타이머 (1초마다)
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, 1000);

    // 실시간 데이터 갱신 (15초마다)
    const refreshInterval = setInterval(() => {
      fetchRealtime();
    }, REFRESH_INTERVAL * 1000);

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      clearInterval(refreshInterval);
    };
  }, [rteIdA, rteIdB, selectedStopId, fetchRealtime]);

  // 수동 새로고침
  const handleManualRefresh = () => {
    setCountdown(REFRESH_INTERVAL);
    fetchRealtime();
  };

  // 최근 검색 선택
  const handleRecentSelect = (search: RecentSearch) => {
    setRteIdA(search.rteIdA);
    setRteIdB(search.rteIdB);
    // stopId는 stopsA 로드 후에 세팅해야 하므로 약간의 딜레이 후
    setTimeout(() => {
      setSelectedStopId(search.stopId);
    }, 500);
  };

  const allSelected = !!rteIdA && !!rteIdB && !!selectedStopId;
  const currentSearchKey = allSelected
    ? `${rteIdA}-${rteIdB}-${selectedStopId}`
    : undefined;

  // 수집 시간 포맷
  const collectedTimeStr = lastRefresh
    ? lastRefresh.toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  // 카운트다운 프로그레스 (0~1)
  const countdownProgress = countdown / REFRESH_INTERVAL;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-8">
      {/* 타이틀 */}
      <header className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
          <span className="text-5xl">⏱️</span> 뛰어? 말어?
        </h1>
        <p className="mt-2 text-lg text-gray-500">환승 타이머</p>
      </header>

      {/* 최근 검색 */}
      <RecentSearches
        onSelect={handleRecentSelect}
        currentKey={currentSearchKey}
      />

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
            speedKmh={realtime?.busA?.speedKmh ?? null}
            color="blue"
            collectedAt={collectedTimeStr}
          />
          <TimerCard
            label="버스 B"
            rteNo={selectedRouteB?.rteNo ?? "-"}
            etaSeconds={realtime?.busB?.etaSeconds ?? null}
            distanceM={realtime?.busB?.distanceM ?? null}
            isStopped={realtime?.busB?.isStopped ?? false}
            speedKmh={realtime?.busB?.speedKmh ?? null}
            color="purple"
            collectedAt={collectedTimeStr}
          />
        </div>
      )}

      {/* 도착 예측 정확도 안내 */}
      {allSelected && realtime && (
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <span>📡 GPS 기반 예측 (오차 ±30초)</span>
          {collectedTimeStr && (
            <>
              <span className="text-gray-300">|</span>
              <span>{collectedTimeStr} 기준</span>
            </>
          )}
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

      {/* 새로고침 / 카운트다운 */}
      {allSelected && (
        <div className="flex flex-col items-center gap-3">
          <Button
            onClick={handleManualRefresh}
            disabled={realtimeLoading}
            size="lg"
            className="rounded-full px-8 py-3 text-lg font-semibold shadow-lg gap-2"
          >
            <RefreshCwIcon
              className={`size-5 ${realtimeLoading ? "animate-spin" : ""}`}
            />
            {realtimeLoading ? "조회 중..." : "지금 갱신"}
          </Button>

          {/* 카운트다운 프로그레스 */}
          <div className="w-full max-w-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-400">자동 갱신</span>
              <span className="text-xs font-mono text-gray-500">
                {countdown}초 후
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-400 transition-all duration-1000 ease-linear"
                style={{ width: `${countdownProgress * 100}%` }}
              />
            </div>
          </div>

          {lastRefresh && (
            <p className="text-xs text-gray-400">
              마지막 업데이트: {lastRefresh.toLocaleTimeString("ko-KR")}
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
