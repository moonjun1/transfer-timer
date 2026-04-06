"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TransferJudgeProps {
  marginSeconds: number | null;
}

function formatTime(seconds: number): string {
  const abs = Math.abs(seconds);
  const min = Math.floor(abs / 60);
  const sec = abs % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}

export default function TransferJudge({ marginSeconds }: TransferJudgeProps) {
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
  let bgClass: string;
  let textClass: string;
  let badgeVariant: "default" | "secondary" | "destructive" | "outline";
  let animationClass: string;

  if (marginSeconds > 120) {
    emoji = "🟢";
    message = "여유있어요! 천천히 걸어가세요";
    bgClass = "bg-green-50 border-green-200";
    textClass = "text-green-700";
    badgeVariant = "default";
    animationClass = "transfer-safe";
  } else if (marginSeconds >= 30) {
    emoji = "🟡";
    message = "서두르세요!";
    bgClass = "bg-yellow-50 border-yellow-200";
    textClass = "text-yellow-700";
    badgeVariant = "secondary";
    animationClass = "transfer-warning";
  } else {
    emoji = "🔴";
    message = "놓칠 수 있어요";
    bgClass = "bg-red-50 border-red-200";
    textClass = "text-red-700";
    badgeVariant = "destructive";
    animationClass = "transfer-danger";
  }

  return (
    <Card className={`border-2 shadow-lg ${bgClass} ${animationClass}`}>
      <CardContent className="py-8 text-center">
        <p className="mb-2 text-5xl">{emoji}</p>
        <p className={`text-3xl font-extrabold ${textClass}`}>
          {marginSeconds > 0
            ? `여유 ${formatTime(marginSeconds)}`
            : `부족 ${formatTime(marginSeconds)}`}
        </p>
        <Badge variant={badgeVariant} className="mt-3 text-base px-4 py-1 h-auto">
          {message}
        </Badge>
      </CardContent>
    </Card>
  );
}
