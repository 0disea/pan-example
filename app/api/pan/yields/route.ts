import { NextResponse } from "next/server"
import { pan } from "@/lib/pan-client"

export async function GET() {
  try {
    const yields = await pan.yields.getAll()
    return NextResponse.json(yields)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to get yields"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
