import { NextRequest, NextResponse } from "next/server"
import { pan } from "@/lib/pan-client"

export async function POST(req: NextRequest) {
  try {
    const { walletId, amount, chain } = await req.json()
    if (!walletId || !amount) {
      return NextResponse.json({ error: "walletId and amount are required" }, { status: 400 })
    }
    const intent = await pan.withdraw({
      walletId,
      amount,
      asset: "USDC",
      chain: chain || "arbitrum-sepolia",
    })
    return NextResponse.json(intent)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create withdraw intent"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
