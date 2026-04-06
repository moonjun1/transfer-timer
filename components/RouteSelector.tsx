"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDownIcon } from "lucide-react";

interface Route {
  rteId: string;
  rteNo: string;
  rteType: string;
  stpnt: string;
  edpnt: string;
}

interface RouteSelectorProps {
  label: string;
  routes: Route[];
  selectedRouteId: string;
  onSelect: (rteId: string) => void;
  loading?: boolean;
}

export default function RouteSelector({
  label,
  routes,
  selectedRouteId,
  onSelect,
  loading,
}: RouteSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedRoute = routes.find((r) => r.rteId === selectedRouteId);

  const filtered = useMemo(() => {
    if (!search.trim()) return routes;
    const q = search.trim().toLowerCase();
    return routes.filter(
      (r) =>
        r.rteNo.toLowerCase().includes(q) ||
        r.stpnt.toLowerCase().includes(q) ||
        r.edpnt.toLowerCase().includes(q)
    );
  }, [routes, search]);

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

  function handleOpen() {
    if (loading) return;
    setOpen(true);
    setSearch("");
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function handleSelect(rteId: string) {
    onSelect(rteId);
    setOpen(false);
    setSearch("");
  }

  const displayText = selectedRoute
    ? `${selectedRoute.rteNo}번 (${selectedRoute.stpnt} → ${selectedRoute.edpnt})`
    : "";

  return (
    <div className="flex flex-col gap-2" ref={containerRef}>
      <label className="text-sm font-semibold text-gray-600">{label}</label>

      <div className="relative">
        {/* 트리거 버튼 */}
        <button
          type="button"
          onClick={handleOpen}
          disabled={loading}
          className="flex w-full items-center justify-between gap-1 rounded-lg border border-input bg-transparent px-3 py-2.5 text-sm font-medium text-left transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 h-12"
        >
          <span className={`truncate ${!selectedRoute ? "text-muted-foreground" : ""}`}>
            {selectedRoute ? displayText : "노선을 선택하세요"}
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
                placeholder="노선번호 또는 기종점 검색..."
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
                filtered.map((route) => (
                  <button
                    key={route.rteId}
                    type="button"
                    onClick={() => handleSelect(route.rteId)}
                    className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-left transition-colors hover:bg-accent hover:text-accent-foreground ${
                      route.rteId === selectedRouteId
                        ? "bg-accent text-accent-foreground font-semibold"
                        : ""
                    }`}
                  >
                    <span className="font-bold text-primary shrink-0">
                      {route.rteNo}번
                    </span>
                    <span className="truncate text-muted-foreground">
                      {route.stpnt} → {route.edpnt}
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
          노선 목록 불러오는 중...
        </p>
      )}
    </div>
  );
}
