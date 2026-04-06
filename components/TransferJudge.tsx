"use client";

import { Card, CardContent } from "@/components/ui/card";

interface TransferJudgeProps {
  marginSeconds: number | null;
  walkMinutes?: number;
}

function formatTime(seconds: number): string {
  const abs = Math.abs(seconds);
  const min = Math.floor(abs / 60);
  const sec = abs % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}

export default function TransferJudge({
  marginSeconds,
  walkMinutes = 2,
}: TransferJudgeProps) {
  if (marginSeconds === null) {
    return (
      <Card className="border-0 bg-gray-100 shadow-inner">
        <CardContent className="py-8 text-center">
          <p className="text-lg text-gray-500">
            실시간 데이터를 기다리는 중...
          </p>
        </CardContent>
      </Card>
    );
  }

  let emoji: string;
  let message: string;
  let subMessage: string;
  let bgClass: string;
  let textClass: string;
  let animationClass: string;

  if (marginSeconds > 120) {
    emoji = "🟢";
    message = "여유있어요!";
    subMessage = "천천히 걸어가세요 ☕";
    bgClass = "bg-green-50 border-green-300";
    textClass = "text-green-700";
    animationClass = "transfer-safe";
  } else if (marginSeconds >= 30) {
    emoji = "🟡";
    message = "서두르세요!";
    subMessage = "뛰면 탈 수 있어요 🏃";
    bgClass = "bg-yellow-50 border-yellow-300";
    textClass = "text-yellow-700";
    animationClass = "transfer-warning";
  } else {
    emoji = "🔴";
    message = "놓칠 수 있어요!";
    subMessage = "다음 버스를 기다리세요 😢";
    bgClass = "bg-red-50 border-red-300";
    textClass = "text-red-700";
    animationClass = "transfer-danger";
  }

  return (
    <Card className={`border-2 shadow-lg overflow-hidden ${bgClass} ${animationClass}`}>
      <CardContent className="py-6 text-center">
        {/* 큰 이모지 */}
        <p className="text-7xl mb-3 leading-none">{emoji}</p>

        {/* 환승 여유 시간 */}
        <p className={`text-3xl font-extrabold ${textClass}`}>
          {marginSeconds > 0
            ? `여유 ${formatTime(marginSeconds)}`
            : `부족 ${formatTime(marginSeconds)}`}
        </p>

        {/* 메시지 */}
        <p className={`mt-2 text-xl font-bold ${textClass}`}>{message}</p>
        <p className={`text-base ${textClass} opacity-80`}>{subMessage}</p>

        {/* 환승 시간 설명 */}
        <div className={`mt-4 pt-3 border-t ${bgClass.includes("green") ? "border-green-200" : bgClass.includes("yellow") ? "border-yellow-200" : "border-red-200"}`}>
          <p className="text-sm text-gray-500 flex items-center justify-center gap-1">
            <span>🚌 버스A 하차</span>
            <span className="text-gray-300">→</span>
            <span>🚶 도보 {walkMinutes}분</span>
            <span className="text-gray-300">→</span>
            <span>🚍 버스B 탑승</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
