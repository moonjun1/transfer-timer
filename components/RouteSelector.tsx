"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-600">{label}</label>
      <Select
        value={selectedRouteId || null}
        onValueChange={(value) => onSelect(value as string)}
        disabled={loading}
      >
        <SelectTrigger className="w-full h-12 text-base font-medium">
          <SelectValue placeholder="노선을 선택하세요" />
        </SelectTrigger>
        <SelectContent>
          {routes.map((route) => (
            <SelectItem key={route.rteId} value={route.rteId}>
              {route.rteNo}번 ({route.stpnt} → {route.edpnt})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {loading && (
        <p className="text-sm text-gray-400 animate-pulse">
          노선 목록 불러오는 중...
        </p>
      )}
    </div>
  );
}
