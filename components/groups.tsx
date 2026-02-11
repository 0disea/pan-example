"use client"

import { useState } from "react"
import { Users, Plus, Search } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { groups, calculateBalances, contacts } from "@/lib/mock-data"

type GroupsProps = {
  onGroupSelect: (id: string) => void
}

export function Groups({ onGroupSelect }: GroupsProps) {
  const [search, setSearch] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [newGroupName, setNewGroupName] = useState("")

  const filtered = groups.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Groups</h1>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4" />
              New group
            </Button>
          </DialogTrigger>
          <DialogContent className="border-border bg-card text-card-foreground">
            <DialogHeader>
              <DialogTitle>Create a new group</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 pt-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="group-name" className="text-foreground">Group name</Label>
                <Input
                  id="group-name"
                  placeholder="e.g. Weekend Trip"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Add members</Label>
                <div className="flex flex-wrap gap-2">
                  {contacts.slice(1).map((c) => (
                    <button
                      key={c.id}
                      className="flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5 text-sm text-secondary-foreground transition-colors hover:bg-primary/10 hover:border-primary/30"
                    >
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-muted text-[10px] text-muted-foreground">
                          {c.avatar}
                        </AvatarFallback>
                      </Avatar>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                className="mt-2 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setCreateOpen(false)}
              >
                Create group
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search groups..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-border bg-secondary pl-9 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map((group) => {
          const settlements = calculateBalances(group.id)
          const yourBalance = settlements.reduce((acc, s) => {
            if (s.to.id === "1") return acc + s.amount
            if (s.from.id === "1") return acc - s.amount
            return acc
          }, 0)

          return (
            <Card
              key={group.id}
              className="cursor-pointer border-border bg-card p-4 transition-colors hover:bg-secondary/50"
              onClick={() => onGroupSelect(group.id)}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{group.name}</p>
                  <div className="mt-1 flex items-center gap-1">
                    <div className="flex -space-x-1.5">
                      {group.members.slice(0, 4).map((m) => (
                        <Avatar key={m.id} className="h-5 w-5 border-2 border-card">
                          <AvatarFallback className="bg-secondary text-[8px] text-secondary-foreground">
                            {m.avatar}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    <span className="ml-1 text-xs text-muted-foreground">
                      {group.members.length} members
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-mono text-sm font-semibold ${
                      yourBalance > 0
                        ? "text-success"
                        : yourBalance < 0
                          ? "text-destructive"
                          : "text-muted-foreground"
                    }`}
                  >
                    {yourBalance > 0
                      ? `+$${yourBalance.toFixed(2)}`
                      : yourBalance < 0
                        ? `-$${Math.abs(yourBalance).toFixed(2)}`
                        : "Settled"}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    ${group.totalExpenses.toFixed(2)} total
                  </p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <Users className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">No groups found</p>
        </div>
      )}
    </div>
  )
}
