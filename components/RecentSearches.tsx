"use client";

import { useEffect, useState } from "react";

export interface RecentSearch {
  rteIdA: string;
  rteNoA: string;
  rteIdB: string;
  rteNoB: string;
  stopId: string;
  stopName: string;
  timestamp: number;
}

const STORAGE_KEY = "transfer-timer-recent";
const MAX_ITEMS = 3;

export function getRecentSearches(): RecentSearch[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RecentSearch[];
  } catch {
    return [];
  }
}

export function saveRecentSearch(search: Omit<RecentSearch, "timestamp">) {
  const list = getRecentSearches();
  // 같은 조합이 있으면 제거 후 맨 앞에 추가
  const filtered = list.filter(
    (s) =>
      !(
        s.rteIdA === search.rteIdA &&
        s.rteIdB === search.rteIdB &&
        s.stopId === search.stopId
      )
  );
  filtered.unshift({ ...search, timestamp: Date.now() });
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(filtered.slice(0, MAX_ITEMS))
  );
}

interface RecentSearchesProps {
  onSelect: (search: RecentSearch) => void;
  currentKey?: string; // "rteIdA-rteIdB-stopId"
}

export default function RecentSearches({
  onSelect,
  currentKey,
}: RecentSearchesProps) {
  const [searches, setSearches] = useState<RecentSearch[]>([]);

  useEffect(() => {
    setSearches(getRecentSearches());
  }, []);

  if (searches.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        최근 검색
      </p>
      <div className="flex flex-wrap gap-2">
        {searches.map((s) => {
          const key = `${s.rteIdA}-${s.rteIdB}-${s.stopId}`;
          const isActive = key === currentKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(s)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all ${
                isActive
                  ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <span className="text-base">🚌</span>
              <span>{s.rteNoA}</span>
              <span className="text-gray-300">→</span>
              <span>{s.rteNoB}</span>
              <span className="text-xs text-gray-400">@ {s.stopName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
