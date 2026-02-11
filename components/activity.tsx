"use client"

import { Receipt, ArrowRightLeft, ArrowDownLeft, Users } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { activityFeed } from "@/lib/mock-data"

const iconMap = {
  expense: Receipt,
  settlement: ArrowRightLeft,
  request: ArrowDownLeft,
  group_created: Users,
}

const colorMap = {
  expense: "bg-primary/10 text-primary",
  settlement: "bg-success/10 text-success",
  request: "bg-warning/10 text-warning",
  group_created: "bg-secondary text-secondary-foreground",
}

export function Activity() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold text-foreground">Activity</h1>
      <div className="flex flex-col gap-2">
        {activityFeed.map((item) => {
          const Icon = iconMap[item.type]
          const color = colorMap[item.type]
          const date = new Date(item.date)
          const timeStr = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })

          return (
            <Card
              key={item.id}
              className="flex items-center gap-3 border-border bg-card p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6 bg-secondary">
                    <AvatarFallback className="bg-secondary text-[10px] text-secondary-foreground">
                      {item.user.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{item.user.name}</span>{" "}
                    <span className="text-muted-foreground">
                      {item.description}
                    </span>
                  </p>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{timeStr}</span>
                  {item.groupName && (
                    <>
                      <span className="text-xs text-muted-foreground">in</span>
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
                        {item.groupName}
                      </span>
                    </>
                  )}
                </div>
              </div>
              {item.amount && (
                <span className="font-mono text-sm font-semibold text-foreground">
                  ${item.amount.toFixed(2)}
                </span>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
