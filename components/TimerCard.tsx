"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface TimerCardProps {
  label: string;
  rteNo: string;
  etaSeconds: number | null;
  distanceM: number | null;
  isStopped: boolean;
  color: "blue" | "purple";
}

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}

export default function TimerCard({
  label,
  rteNo,
  etaSeconds,
  distanceM,
  isStopped,
  color,
}: TimerCardProps) {
  const colorMap = {
    blue: {
      bg: "bg-gradient-to-br from-blue-500 to-blue-700",
      ring: "ring-blue-300",
    },
    purple: {
      bg: "bg-gradient-to-br from-purple-500 to-purple-700",
      ring: "ring-purple-300",
    },
  };

  const colors = colorMap[color];
  const noData = etaSeconds === null;

  return (
    <Card
      className={`flex flex-1 flex-col items-center justify-center text-white shadow-xl ring-4 ${colors.bg} ${colors.ring} min-h-[200px] border-0 p-0`}
    >
      <CardHeader className="items-center pb-0">
        <p className="text-sm font-medium opacity-80">{label}</p>
        <CardTitle className="text-2xl font-bold text-white">
          {rteNo}번
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col items-center">
        {noData ? (
          <div className="text-center">
            <p className="text-lg opacity-90">버스 운행 정보를</p>
            <p className="text-lg opacity-90">기다리는 중...</p>
            <div className="mt-3 h-2 w-16 animate-pulse rounded-full bg-white/30" />
          </div>
        ) : (
          <>
            <p className="text-5xl font-extrabold tabular-nums tracking-tight">
              {formatTime(etaSeconds)}
            </p>
            <p className="mt-2 text-sm opacity-80">
              {isStopped ? "정류소 정차 중" : `약 ${distanceM}m 거리`}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
