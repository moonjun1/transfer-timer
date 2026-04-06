"use client";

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
      <div className="rounded-2xl bg-gray-100 px-6 py-8 text-center shadow-inner">
        <p className="text-lg text-gray-500">
          실시간 데이터를 기다리는 중...
        </p>
      </div>
    );
  }

  let emoji: string;
  let message: string;
  let bgClass: string;
  let textClass: string;

  if (marginSeconds > 120) {
    emoji = "🟢";
    message = "여유있어요! 천천히 걸어가세요";
    bgClass = "bg-green-50 border-green-200";
    textClass = "text-green-700";
  } else if (marginSeconds >= 30) {
    emoji = "🟡";
    message = "서두르세요!";
    bgClass = "bg-yellow-50 border-yellow-200";
    textClass = "text-yellow-700";
  } else {
    emoji = "🔴";
    message = "놓칠 수 있어요";
    bgClass = "bg-red-50 border-red-200";
    textClass = "text-red-700";
  }

  return (
    <div
      className={`rounded-2xl border-2 px-6 py-8 text-center shadow-lg ${bgClass}`}
    >
      <p className="mb-2 text-5xl">{emoji}</p>
      <p className={`text-3xl font-extrabold ${textClass}`}>
        {marginSeconds > 0 ? `여유 ${formatTime(marginSeconds)}` : `부족 ${formatTime(marginSeconds)}`}
      </p>
      <p className={`mt-2 text-xl font-semibold ${textClass}`}>{message}</p>
    </div>
  );
}
