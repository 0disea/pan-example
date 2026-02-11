import { NextRequest, NextResponse } from "next/server"
import { pan } from "@/lib/pan-client"

export async function GET(req: NextRequest) {
  try {
    const walletId = req.nextUrl.searchParams.get("walletId")
    if (!walletId) {
      return NextResponse.json({ error: "walletId is required" }, { status: 400 })
    }
    const balances = await pan.wallet.getBalances(walletId)
    return NextResponse.json(balances)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to get balances"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
