import { NextResponse } from "next/server";
import { fetchRoutes } from "@/lib/api-client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const numOfRows = Number(searchParams.get("numOfRows") ?? 100);
    const pageNo = Number(searchParams.get("pageNo") ?? 1);

    const routes = await fetchRoutes(numOfRows, pageNo);
    return NextResponse.json({ routes });
  } catch (error) {
    console.error("Routes API error:", error);
    return NextResponse.json(
      { error: "노선 정보를 불러올 수 없습니다." },
      { status: 500 }
    );
  }
}
