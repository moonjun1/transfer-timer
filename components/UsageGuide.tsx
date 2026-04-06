"use client";

import { Card, CardContent } from "@/components/ui/card";

interface UsageGuideProps {
  hasRouteA: boolean;
  hasRouteB: boolean;
  hasStop: boolean;
}

interface StepProps {
  number: string;
  emoji: string;
  text: string;
  done: boolean;
  active: boolean;
}

function Step({ number, emoji, text, done, active }: StepProps) {
  const baseClass =
    "flex items-center gap-3 rounded-lg border p-3 transition-all duration-300";
  let stateClass: string;

  if (done) {
    stateClass = "guide-step-done border-green-200 bg-green-50";
  } else if (active) {
    stateClass = "guide-step-active border-blue-300 bg-blue-50";
  } else {
    stateClass = "border-gray-200 bg-gray-50 opacity-50";
  }

  return (
    <div className={`${baseClass} ${stateClass}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-bold shadow-sm">
        {done ? "✅" : number}
      </span>
      <span className="text-base">
        {emoji} {text}
      </span>
    </div>
  );
}

export default function UsageGuide({
  hasRouteA,
  hasRouteB,
  hasStop,
}: UsageGuideProps) {
  return (
    <Card className="border-2 border-dashed border-blue-200 bg-blue-50/30 shadow-sm">
      <CardContent className="flex flex-col gap-3 py-6">
        <p className="mb-1 text-center text-lg font-semibold text-gray-700">
          사용 방법
        </p>
        <Step
          number="1"
          emoji="🚌"
          text="노선 A를 선택하세요"
          done={hasRouteA}
          active={!hasRouteA}
        />
        <Step
          number="2"
          emoji="🚍"
          text="노선 B를 선택하세요"
          done={hasRouteB}
          active={hasRouteA && !hasRouteB}
        />
        <Step
          number="3"
          emoji="🚏"
          text="환승 정류소를 선택하세요"
          done={hasStop}
          active={hasRouteA && hasRouteB && !hasStop}
        />
        {hasRouteA && hasRouteB && hasStop && (
          <p className="mt-2 text-center text-sm text-green-600 font-medium">
            실시간 도착 예측이 시작됩니다!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
