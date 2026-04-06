const BASE_URL = "https://apis.data.go.kr/B551982/rte";

function getApiKey(): string {
  const key = process.env.DATA_GO_KR_API_KEY;
  if (!key) throw new Error("DATA_GO_KR_API_KEY is not set");
  return key;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractItems(data: any): unknown[] {
  // 응답 구조: { header: {...}, body: { items: { item: [...] } } }
  // 또는: { header: {...}, body: { item: [...] } }
  // 또는: { response: { body: { items: { item: [...] } } } }
  const body = data?.body ?? data?.response?.body;
  if (!body) return [];

  let items: unknown[] | unknown | undefined;

  if (body.items && typeof body.items === "object") {
    items = (body.items as { item?: unknown[] | unknown }).item;
  }

  if (!items) {
    items = body.item;
  }

  if (!items) return [];
  if (Array.isArray(items)) return items;
  return [items];
}

export interface RouteInfo {
  rteId: string;
  rteNo: string;
  rteType: string;
  stpnt: string;
  edpnt: string;
}

export interface StopInfo {
  stpId: string;
  stpNm: string;
  lat: number;
  lon: number;
  stpSqno: number;
  udDir: string; // 상하행
}

export interface BusLocation {
  vhcNo: string;
  lat: number;
  lon: number;
  dirAngle: number;
  spd: number;
}

export async function fetchRoutes(
  numOfRows: number = 100,
  pageNo: number = 1
): Promise<RouteInfo[]> {
  const url = `${BASE_URL}/mst_info?serviceKey=${getApiKey()}&type=json&numOfRows=${numOfRows}&pageNo=${pageNo}`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`Routes API error: ${res.status}`);

  const data = await res.json();
  const items = extractItems(data);

  return items.map((item: unknown) => {
    const i = item as Record<string, unknown>;
    return {
      rteId: String(i.rteId ?? ""),
      rteNo: String(i.rteNo ?? ""),
      rteType: String(i.rteType ?? ""),
      stpnt: String(i.stpnt ?? ""),
      edpnt: String(i.edpnt ?? ""),
    };
  });
}

export async function fetchStops(
  rteId: string,
  numOfRows: number = 200,
  pageNo: number = 1
): Promise<StopInfo[]> {
  const url = `${BASE_URL}/ps_info?serviceKey=${getApiKey()}&type=json&rteId=${rteId}&numOfRows=${numOfRows}&pageNo=${pageNo}`;

  const res = await fetch(url, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Stops API error: ${res.status}`);

  const data = await res.json();
  const items = extractItems(data);

  return items.map((item: unknown) => {
    const i = item as Record<string, unknown>;
    return {
      stpId: String(i.bstaId ?? ""),
      stpNm: String(i.bstaNm ?? ""),
      lat: Number(i.bstaLat ?? 0),
      lon: Number(i.bstaLot ?? 0),
      stpSqno: Number(i.bstaSn ?? 0),
      udDir: String(i.drcGbnCd ?? ""),
    };
  });
}

export async function fetchBusLocations(
  rteId: string,
  numOfRows: number = 50,
  pageNo: number = 1
): Promise<BusLocation[]> {
  const url = `${BASE_URL}/rtm_loc_info?serviceKey=${getApiKey()}&type=json&rteId=${rteId}&numOfRows=${numOfRows}&pageNo=${pageNo}`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Bus location API error: ${res.status}`);

  const data = await res.json();
  const items = extractItems(data);

  return items.map((item: unknown) => {
    const i = item as Record<string, unknown>;
    return {
      vhcNo: String(i.vhclNo ?? ""),
      lat: Number(i.lat ?? 0),
      lon: Number(i.lot ?? 0),
      dirAngle: Number(i.oprDrct ?? 0),
      spd: Number(i.oprSpd ?? 0),
    };
  });
}
