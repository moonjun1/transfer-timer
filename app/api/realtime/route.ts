import { NextResponse } from "next/server";
import { fetchBusLocations, fetchStops } from "@/lib/api-client";
import { haversine } from "@/lib/haversine";

interface BusArrivalInfo {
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

function findNearestBus(
  buses: Awaited<ReturnType<typeof fetchBusLocations>>,
  stopLat: number,
  stopLon: number,
  rteId: string,
  rteNo: string
): BusArrivalInfo | null {
  if (buses.length === 0) return null;

  let nearest: BusArrivalInfo | null = null;
  let minDist = Infinity;

  for (const bus of buses) {
    const dist = haversine(bus.lat, bus.lon, stopLat, stopLon);
    if (dist < minDist) {
      minDist = dist;
      const speedMs = Math.max((bus.spd * 1000) / 3600, 3); // 최소 3m/s
      const isStopped = bus.spd === 0;
      nearest = {
        rteId,
        rteNo,
        vhcNo: bus.vhcNo,
        distanceM: Math.round(dist),
        speedKmh: bus.spd,
        etaSeconds: Math.round(dist / speedMs),
        isStopped,
        lat: bus.lat,
        lon: bus.lon,
      };
    }
  }

  return nearest;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rteIdA = searchParams.get("rteIdA");
    const rteIdB = searchParams.get("rteIdB");
    const rteNoA = searchParams.get("rteNoA") ?? "";
    const rteNoB = searchParams.get("rteNoB") ?? "";
    const stopId = searchParams.get("stopId");

    if (!rteIdA || !rteIdB || !stopId) {
      return NextResponse.json(
        { error: "rteIdA, rteIdB, stopId 파라미터가 필요합니다." },
        { status: 400 }
      );
    }

    // 환승 정류소 위치 조회 (노선A의 정류소 목록에서 찾기)
    const [stopsA, busesA, busesB] = await Promise.all([
      fetchStops(rteIdA),
      fetchBusLocations(rteIdA),
      fetchBusLocations(rteIdB),
    ]);

    const targetStop = stopsA.find((s) => s.stpId === stopId);
    if (!targetStop) {
      // 노선B에서도 찾기 시도
      const stopsB = await fetchStops(rteIdB);
      const targetStopB = stopsB.find((s) => s.stpId === stopId);
      if (!targetStopB) {
        return NextResponse.json(
          { error: "해당 정류소를 찾을 수 없습니다." },
          { status: 404 }
        );
      }
      const busA = findNearestBus(busesA, targetStopB.lat, targetStopB.lon, rteIdA, rteNoA);
      const busB = findNearestBus(busesB, targetStopB.lat, targetStopB.lon, rteIdB, rteNoB);

      const transferWalkSeconds = 120;
      let transferMarginSeconds: number | null = null;
      if (busA && busB) {
        transferMarginSeconds = busB.etaSeconds - busA.etaSeconds - transferWalkSeconds;
      }

      return NextResponse.json({
        busA,
        busB,
        transferWalkSeconds,
        transferMarginSeconds,
        stopName: targetStopB.stpNm,
        stopLat: targetStopB.lat,
        stopLon: targetStopB.lon,
      });
    }

    const busA = findNearestBus(busesA, targetStop.lat, targetStop.lon, rteIdA, rteNoA);
    const busB = findNearestBus(busesB, targetStop.lat, targetStop.lon, rteIdB, rteNoB);

    const transferWalkSeconds = 120;
    let transferMarginSeconds: number | null = null;
    if (busA && busB) {
      transferMarginSeconds = busB.etaSeconds - busA.etaSeconds - transferWalkSeconds;
    }

    return NextResponse.json({
      busA,
      busB,
      transferWalkSeconds,
      transferMarginSeconds,
      stopName: targetStop.stpNm,
      stopLat: targetStop.lat,
      stopLon: targetStop.lon,
    });
  } catch (error) {
    console.error("Realtime API error:", error);
    return NextResponse.json(
      { error: "실시간 정보를 불러올 수 없습니다." },
      { status: 500 }
    );
  }
}
