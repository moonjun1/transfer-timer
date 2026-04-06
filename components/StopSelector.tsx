"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDownIcon } from "lucide-react";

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
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedStop = stops.find((s) => s.stpId === selectedStopId);

  const filtered = useMemo(() => {
    if (!search.trim()) return stops;
    const q = search.trim().toLowerCase();
    return stops.filter(
      (s) =>
        s.stpNm.toLowerCase().includes(q) ||
        String(s.stpSqno).includes(q)
    );
  }, [stops, search]);

  // 외부 클릭 시 닫기
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  const disabled = loading || stops.length === 0;

  function handleOpen() {
    if (disabled) return;
    setOpen(true);
    setSearch("");
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function handleSelect(stopId: string) {
    onSelect(stopId);
    setOpen(false);
    setSearch("");
  }

  const displayText = selectedStop
    ? `${selectedStop.stpNm} (#${selectedStop.stpSqno})`
    : "";

  const placeholder =
    stops.length === 0 ? "노선을 먼저 선택하세요" : "정류소를 선택하세요";

  return (
    <div className="flex flex-col gap-2" ref={containerRef}>
      <label className="text-sm font-semibold text-gray-600">환승 정류소</label>

      <div className="relative">
        {/* 트리거 버튼 */}
        <button
          type="button"
          onClick={handleOpen}
          disabled={disabled}
          className="flex w-full items-center justify-between gap-1 rounded-lg border border-input bg-transparent px-3 py-2.5 text-sm font-medium text-left transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 h-12"
        >
          <span className={`truncate ${!selectedStop ? "text-muted-foreground" : ""}`}>
            {selectedStop ? displayText : placeholder}
          </span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </button>

        {/* 드롭다운 */}
        {open && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border bg-popover shadow-lg ring-1 ring-foreground/10">
            {/* 검색 입력 */}
            <div className="border-b p-2">
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="정류소명 검색..."
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              />
            </div>

            {/* 목록 */}
            <div className="max-h-60 overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                  검색 결과 없음
                </p>
              ) : (
                filtered.map((stop) => (
                  <button
                    key={stop.stpId}
                    type="button"
                    onClick={() => handleSelect(stop.stpId)}
                    className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-left transition-colors hover:bg-accent hover:text-accent-foreground ${
                      stop.stpId === selectedStopId
                        ? "bg-accent text-accent-foreground font-semibold"
                        : ""
                    }`}
                  >
                    <span className="font-medium">{stop.stpNm}</span>
                    <span className="text-muted-foreground shrink-0">
                      #{stop.stpSqno}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {loading && (
        <p className="text-sm text-gray-400 animate-pulse">
          정류소 불러오는 중...
        </p>
      )}
    </div>
  );
}
