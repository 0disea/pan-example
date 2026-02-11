"use client"

import { useState } from "react"
import {
  Home,
  Users,
  Send,
  ArrowDownLeft,
  Bell,
  Settings,
  Plus,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Dashboard } from "@/components/dashboard"
import { Groups } from "@/components/groups"
import { GroupDetail } from "@/components/group-detail"
import { SendFlow } from "@/components/send-flow"
import { RequestFlow } from "@/components/request-flow"
import { Activity } from "@/components/activity"
import { WalletSetup } from "@/components/wallet-setup"
import { Earn } from "@/components/earn"
import { Button } from "@/components/ui/button"
import { usePan } from "@/hooks/use-pan"

type View = "dashboard" | "groups" | "group-detail" | "send" | "request" | "activity" | "earn"

export function AppShell() {
  const [view, setView] = useState<View>("dashboard")
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [showQuickActions, setShowQuickActions] = useState(false)

  const panHook = usePan()

  const handleGroupSelect = (id: string) => {
    setSelectedGroupId(id)
    setView("group-detail")
  }

  const handleBack = () => {
    setView("groups")
    setSelectedGroupId(null)
  }

  // Show wallet setup if no wallet exists
  if (!panHook.wallet) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-primary-foreground">S</span>
            </div>
            <span className="text-lg font-semibold text-foreground">SplitFlow</span>
          </div>
        </header>
        <main className="flex-1">
          <WalletSetup
            onComplete={() => setView("dashboard")}
            createWallet={panHook.createWallet}
            loading={panHook.loading}
            error={panHook.error}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">S</span>
          </div>
          <span className="text-lg font-semibold text-foreground">SplitFlow</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-muted-foreground hover:text-foreground"
            onClick={() => setView("activity")}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            <span className="sr-only">Notifications</span>
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Settings className="h-5 w-5" />
            <span className="sr-only">Settings</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-24">
        {view === "dashboard" && (
          <Dashboard
            onViewGroups={() => setView("groups")}
            onSend={() => setView("send")}
            onRequest={() => setView("request")}
            onGroupSelect={handleGroupSelect}
            panHook={panHook}
          />
        )}
        {view === "groups" && (
          <Groups onGroupSelect={handleGroupSelect} />
        )}
        {view === "group-detail" && selectedGroupId && (
          <GroupDetail groupId={selectedGroupId} onBack={handleBack} panHook={panHook} />
        )}
        {view === "send" && <SendFlow onBack={() => setView("dashboard")} panHook={panHook} />}
        {view === "request" && <RequestFlow onBack={() => setView("dashboard")} />}
        {view === "activity" && <Activity />}
        {view === "earn" && (
          <Earn
            totalUsdcBalance={panHook.totalUsdcBalance}
            yields={panHook.yields}
            loading={panHook.loading}
            error={panHook.error}
            onGetYields={panHook.getYields}
            onLend={panHook.lend}
            onWithdraw={panHook.withdraw}
            onPollIntent={panHook.pollIntent}
            onRefreshBalances={panHook.getBalances}
          />
        )}
      </main>

      {/* Quick action FAB */}
      <div className="fixed bottom-20 right-4 z-50 flex flex-col items-end gap-2">
        {showQuickActions && (
          <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-4">
            <Button
              size="sm"
              className="gap-2 bg-primary text-primary-foreground shadow-lg hover:bg-primary/90"
              onClick={() => {
                setView("send")
                setShowQuickActions(false)
              }}
            >
              <Send className="h-4 w-4" />
              Send USDC
            </Button>
            <Button
              size="sm"
              className="gap-2 bg-secondary text-secondary-foreground shadow-lg hover:bg-secondary/80"
              onClick={() => {
                setView("request")
                setShowQuickActions(false)
              }}
            >
              <ArrowDownLeft className="h-4 w-4" />
              Request
            </Button>
          </div>
        )}
        <Button
          size="icon"
          className={cn(
            "h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:bg-primary/90",
            showQuickActions && "rotate-45"
          )}
          onClick={() => setShowQuickActions(!showQuickActions)}
        >
          <Plus className="h-6 w-6" />
          <span className="sr-only">Quick actions</span>
        </Button>
      </div>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center justify-around py-2">
          {[
            { id: "dashboard" as const, icon: Home, label: "Home" },
            { id: "groups" as const, icon: Users, label: "Groups" },
            { id: "send" as const, icon: Send, label: "Send" },
            { id: "earn" as const, icon: TrendingUp, label: "Earn" },
            { id: "request" as const, icon: ArrowDownLeft, label: "Request" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id)
                setShowQuickActions(false)
              }}
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-xs transition-colors",
                view === item.id
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
