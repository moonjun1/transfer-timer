"use client";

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
      <select
        className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-lg font-medium text-gray-800 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        value={selectedRouteId}
        onChange={(e) => onSelect(e.target.value)}
        disabled={loading}
      >
        <option value="">노선을 선택하세요</option>
        {routes.map((route) => (
          <option key={route.rteId} value={route.rteId}>
            {route.rteNo}번 ({route.stpnt} → {route.edpnt})
          </option>
        ))}
      </select>
      {loading && (
        <p className="text-sm text-gray-400 animate-pulse">
          노선 목록 불러오는 중...
        </p>
      )}
    </div>
  );
}
