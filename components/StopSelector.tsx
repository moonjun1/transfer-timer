"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
      <Select
        value={selectedStopId || null}
        onValueChange={(value) => onSelect(value as string)}
        disabled={loading || stops.length === 0}
      >
        <SelectTrigger className="w-full h-12 text-base font-medium">
          <SelectValue
            placeholder={
              stops.length === 0
                ? "노선을 먼저 선택하세요"
                : "정류소를 선택하세요"
            }
          />
        </SelectTrigger>
        <SelectContent>
          {stops.map((stop) => (
            <SelectItem key={stop.stpId} value={stop.stpId}>
              {stop.stpNm} (#{stop.stpSqno})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {loading && (
        <p className="text-sm text-gray-400 animate-pulse">
          정류소 불러오는 중...
        </p>
      )}
    </div>
  );
}
