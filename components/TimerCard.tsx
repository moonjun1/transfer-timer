"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface TimerCardProps {
  label: string;
  rteNo: string;
  etaSeconds: number | null;
  distanceM: number | null;
  isStopped: boolean;
  speedKmh?: number | null;
  color: "blue" | "purple";
  collectedAt?: string | null;
}

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}

/** 원형 프로그레스 SVG (도착까지 남은 시간 시각화) */
function CircularProgress({
  etaSeconds,
  color,
}: {
  etaSeconds: number;
  color: "blue" | "purple";
}) {
  // 최대 20분(1200초) 기준으로 비율 계산, 시간이 줄어들수록 바가 채워짐
  const maxSeconds = 1200;
  const clamped = Math.min(etaSeconds, maxSeconds);
  const progress = 1 - clamped / maxSeconds; // 가까울수록 1에 가까움
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  const strokeColor = color === "blue" ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.9)";
  const trackColor = "rgba(255,255,255,0.15)";

  return (
    <svg
      width="130"
      height="130"
      viewBox="0 0 120 120"
      className="mx-auto"
    >
      {/* 배경 트랙 */}
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth="8"
      />
      {/* 프로그레스 바 */}
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke={strokeColor}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 60 60)"
        className="transition-all duration-1000 ease-linear"
      />
      {/* 중앙 시간 텍스트 */}
      <text
        x="60"
        y="55"
        textAnchor="middle"
        fill="white"
        fontSize="22"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        {Math.floor(etaSeconds / 60)}:{String(etaSeconds % 60).padStart(2, "0")}
      </text>
      <text
        x="60"
        y="74"
        textAnchor="middle"
        fill="rgba(255,255,255,0.7)"
        fontSize="11"
        fontFamily="system-ui, sans-serif"
      >
        {formatTime(etaSeconds)}
      </text>
    </svg>
  );
}

export default function TimerCard({
  label,
  rteNo,
  etaSeconds,
  distanceM,
  isStopped,
  speedKmh,
  color,
  collectedAt,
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
      className={`flex flex-1 flex-col items-center justify-center text-white shadow-xl ring-4 ${colors.bg} ${colors.ring} min-h-[260px] border-0 p-0`}
    >
      <CardHeader className="items-center pb-0">
        <p className="text-sm font-medium opacity-80">{label}</p>
        <CardTitle className="text-2xl font-bold text-white">
          {rteNo}번
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-1">
        {noData ? (
          <div className="text-center">
            <p className="text-lg opacity-90">버스 운행 정보를</p>
            <p className="text-lg opacity-90">기다리는 중...</p>
            <div className="mt-3 h-2 w-16 animate-pulse rounded-full bg-white/30" />
          </div>
        ) : (
          <>
            <CircularProgress etaSeconds={etaSeconds} color={color} />
            <p className="text-sm opacity-80">
              {isStopped ? (
                <span>🚏 정류소 정차 중</span>
              ) : speedKmh != null && speedKmh === 0 ? (
                <span>🚏 정류소 정차 중</span>
              ) : (
                <span>약 {distanceM}m 거리</span>
              )}
            </p>
            {collectedAt && (
              <p className="text-xs opacity-50">{collectedAt} 기준</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
