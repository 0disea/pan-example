"use client"

import { useState, useEffect, useCallback } from "react"
import type {
  Wallet,
  WalletBalances,
  AllYieldsResponse,
  CreateIntentResponse,
  Intent,
} from "@odisea-labs/pan"

const WALLET_STORAGE_KEY = "pan_wallet"
const USER_ID_STORAGE_KEY = "pan_user_id"

interface StoredWallet {
  walletId: string
  userId: string
  address: string
}

export function usePan() {
  const [wallet, setWallet] = useState<StoredWallet | null>(null)
  const [balances, setBalances] = useState<WalletBalances | null>(null)
  const [yields, setYields] = useState<AllYieldsResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load wallet from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(WALLET_STORAGE_KEY)
    if (stored) {
      try {
        setWallet(JSON.parse(stored))
      } catch {
        localStorage.removeItem(WALLET_STORAGE_KEY)
      }
    }
  }, [])

  // Fetch balances when wallet is available
  useEffect(() => {
    if (wallet) {
      getBalances()
    }
  }, [wallet?.walletId]) // eslint-disable-line react-hooks/exhaustive-deps

  const createWallet = useCallback(async (): Promise<Wallet | null> => {
    setLoading(true)
    setError(null)
    try {
      const userId = `user_${crypto.randomUUID()}`
      const res = await fetch("/api/pan/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const stored: StoredWallet = {
        walletId: data.id,
        userId,
        address: data.address,
      }
      localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(stored))
      localStorage.setItem(USER_ID_STORAGE_KEY, userId)
      setWallet(stored)
      return data
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create wallet"
      setError(msg)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const getBalances = useCallback(async (): Promise<WalletBalances | null> => {
    if (!wallet) return null
    try {
      const res = await fetch(`/api/pan/balances?walletId=${wallet.walletId}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setBalances(data)
      return data
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to get balances"
      setError(msg)
      return null
    }
  }, [wallet])

  const transfer = useCallback(
    async (to: string, amount: number, chain?: string): Promise<CreateIntentResponse | null> => {
      if (!wallet) return null
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("/api/pan/transfer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletId: wallet.walletId,
            to,
            amount,
            chain: chain || "arbitrum-sepolia",
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        return data
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Transfer failed"
        setError(msg)
        return null
      } finally {
        setLoading(false)
      }
    },
    [wallet]
  )

  const lend = useCallback(
    async (amount: number): Promise<CreateIntentResponse | null> => {
      if (!wallet) return null
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("/api/pan/lend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ walletId: wallet.walletId, amount }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        return data
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Lend failed"
        setError(msg)
        return null
      } finally {
        setLoading(false)
      }
    },
    [wallet]
  )

  const withdraw = useCallback(
    async (amount: number, chain?: string): Promise<CreateIntentResponse | null> => {
      if (!wallet) return null
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("/api/pan/withdraw", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletId: wallet.walletId,
            amount,
            chain: chain || "arbitrum-sepolia",
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        return data
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Withdraw failed"
        setError(msg)
        return null
      } finally {
        setLoading(false)
      }
    },
    [wallet]
  )

  const getYields = useCallback(async (): Promise<AllYieldsResponse | null> => {
    try {
      const res = await fetch("/api/pan/yields")
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setYields(data)
      return data
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to get yields"
      setError(msg)
      return null
    }
  }, [])

  const fundWallet = useCallback(async (): Promise<boolean> => {
    if (!wallet) return false
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/pan/fund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletId: wallet.walletId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      // Refresh balances after funding
      await getBalances()
      return true
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fund wallet"
      setError(msg)
      return false
    } finally {
      setLoading(false)
    }
  }, [wallet, getBalances])

  const pollIntent = useCallback(
    async (intentId: string, onUpdate?: (intent: Intent) => void): Promise<Intent | null> => {
      try {
        const poll = async (): Promise<Intent | null> => {
          const res = await fetch(`/api/pan/intent/${intentId}`)
          const data = await res.json()
          if (!res.ok) throw new Error(data.error)
          onUpdate?.(data)
          if (data.status === "completed" || data.status === "failed") {
            return data
          }
          await new Promise((r) => setTimeout(r, 2000))
          return poll()
        }
        return await poll()
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to poll intent"
        setError(msg)
        return null
      }
    },
    []
  )

  // Compute total USDC balance across all chains (API doesn't return totalValueUsd)
  const totalUsdcBalance = balances?.chains?.reduce((total, chain) => {
    const usdc = chain.tokens.find((t) => t.asset === "USDC")
    return total + Number(usdc?.balanceFormatted ?? 0)
  }, 0) ?? 0

  return {
    wallet,
    balances,
    yields,
    loading,
    error,
    totalUsdcBalance,
    createWallet,
    getBalances,
    transfer,
    lend,
    withdraw,
    getYields,
    fundWallet,
    pollIntent,
  }
}
