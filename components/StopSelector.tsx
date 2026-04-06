"use client";

interface Stop {
  stpId: string;
  stpNm: string;
  stpSqno: number;
}

interface StopSelectorProps {
  stops: Stop[];
  selectedStopId: string;
  onSelect: (stopId: string) => void;
  loading?: boolean;
}

export default function StopSelector({
  stops,
  selectedStopId,
  onSelect,
  loading,
}: StopSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-600">
        환승 정류소
      </label>
      <select
        className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-lg font-medium text-gray-800 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        value={selectedStopId}
        onChange={(e) => onSelect(e.target.value)}
        disabled={loading || stops.length === 0}
      >
        <option value="">
          {stops.length === 0 ? "노선을 먼저 선택하세요" : "정류소를 선택하세요"}
        </option>
        {stops.map((stop) => (
          <option key={stop.stpId} value={stop.stpId}>
            {stop.stpNm} (#{stop.stpSqno})
          </option>
        ))}
      </select>
      {loading && (
        <p className="text-sm text-gray-400 animate-pulse">
          정류소 불러오는 중...
        </p>
      )}
    </div>
  );
}
