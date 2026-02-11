export type Contact = {
  id: string
  name: string
  avatar: string
  address: string
}

export type Group = {
  id: string
  name: string
  members: Contact[]
  totalExpenses: number
  currency: "USDC"
}

export type Expense = {
  id: string
  description: string
  amount: number
  paidBy: Contact
  splitBetween: Contact[]
  date: string
  groupId: string
  category: string
}

export type Settlement = {
  from: Contact
  to: Contact
  amount: number
}

export type ActivityItem = {
  id: string
  type: "expense" | "settlement" | "request" | "group_created"
  description: string
  amount?: number
  date: string
  user: Contact
  groupName?: string
}

export const contacts: Contact[] = [
  { id: "1", name: "You", avatar: "Y", address: "0x1a2b...3c4d" },
  { id: "2", name: "Alex Chen", avatar: "AC", address: "0x5e6f...7g8h" },
  { id: "3", name: "Sarah Kim", avatar: "SK", address: "0x9i0j...1k2l" },
  { id: "4", name: "Marcus J.", avatar: "MJ", address: "0x3m4n...5o6p" },
  { id: "5", name: "Priya Patel", avatar: "PP", address: "0x7q8r...9s0t" },
  { id: "6", name: "Jordan Lee", avatar: "JL", address: "0xab12...cd34" },
]

export const groups: Group[] = [
  {
    id: "g1",
    name: "NYC Trip",
    members: [contacts[0], contacts[1], contacts[2], contacts[3]],
    totalExpenses: 1842.50,
    currency: "USDC",
  },
  {
    id: "g2",
    name: "Apartment",
    members: [contacts[0], contacts[1], contacts[4]],
    totalExpenses: 3240.00,
    currency: "USDC",
  },
  {
    id: "g3",
    name: "Dinner Club",
    members: [contacts[0], contacts[2], contacts[3], contacts[4], contacts[5]],
    totalExpenses: 567.80,
    currency: "USDC",
  },
]

export const expenses: Expense[] = [
  {
    id: "e1",
    description: "Hotel - 2 nights",
    amount: 680.00,
    paidBy: contacts[0],
    splitBetween: [contacts[0], contacts[1], contacts[2], contacts[3]],
    date: "2026-02-10",
    groupId: "g1",
    category: "Lodging",
  },
  {
    id: "e2",
    description: "Broadway tickets",
    amount: 520.00,
    paidBy: contacts[1],
    splitBetween: [contacts[0], contacts[1], contacts[2], contacts[3]],
    date: "2026-02-09",
    groupId: "g1",
    category: "Entertainment",
  },
  {
    id: "e3",
    description: "Uber rides",
    amount: 142.50,
    paidBy: contacts[2],
    splitBetween: [contacts[0], contacts[1], contacts[2], contacts[3]],
    date: "2026-02-08",
    groupId: "g1",
    category: "Transport",
  },
  {
    id: "e4",
    description: "Restaurant dinner",
    amount: 500.00,
    paidBy: contacts[0],
    splitBetween: [contacts[0], contacts[1], contacts[2], contacts[3]],
    date: "2026-02-07",
    groupId: "g1",
    category: "Food",
  },
  {
    id: "e5",
    description: "February rent",
    amount: 2400.00,
    paidBy: contacts[0],
    splitBetween: [contacts[0], contacts[1], contacts[4]],
    date: "2026-02-01",
    groupId: "g2",
    category: "Rent",
  },
  {
    id: "e6",
    description: "Electric bill",
    amount: 180.00,
    paidBy: contacts[4],
    splitBetween: [contacts[0], contacts[1], contacts[4]],
    date: "2026-02-03",
    groupId: "g2",
    category: "Utilities",
  },
  {
    id: "e7",
    description: "WiFi subscription",
    amount: 60.00,
    paidBy: contacts[1],
    splitBetween: [contacts[0], contacts[1], contacts[4]],
    date: "2026-02-01",
    groupId: "g2",
    category: "Utilities",
  },
  {
    id: "e8",
    description: "Grocery run",
    amount: 600.00,
    paidBy: contacts[0],
    splitBetween: [contacts[0], contacts[1], contacts[4]],
    date: "2026-02-05",
    groupId: "g2",
    category: "Groceries",
  },
  {
    id: "e9",
    description: "Sushi Omakase",
    amount: 312.00,
    paidBy: contacts[3],
    splitBetween: [contacts[0], contacts[2], contacts[3], contacts[4], contacts[5]],
    date: "2026-02-06",
    groupId: "g3",
    category: "Food",
  },
  {
    id: "e10",
    description: "Wine bar",
    amount: 255.80,
    paidBy: contacts[0],
    splitBetween: [contacts[0], contacts[2], contacts[3], contacts[4], contacts[5]],
    date: "2026-02-04",
    groupId: "g3",
    category: "Food",
  },
]

export const activityFeed: ActivityItem[] = [
  {
    id: "a1",
    type: "expense",
    description: "added \"Hotel - 2 nights\"",
    amount: 680.00,
    date: "2026-02-10T14:30:00",
    user: contacts[0],
    groupName: "NYC Trip",
  },
  {
    id: "a2",
    type: "settlement",
    description: "paid",
    amount: 130.00,
    date: "2026-02-10T10:00:00",
    user: contacts[1],
  },
  {
    id: "a3",
    type: "expense",
    description: "added \"Broadway tickets\"",
    amount: 520.00,
    date: "2026-02-09T18:00:00",
    user: contacts[1],
    groupName: "NYC Trip",
  },
  {
    id: "a4",
    type: "request",
    description: "requested from you",
    amount: 62.40,
    date: "2026-02-09T12:00:00",
    user: contacts[3],
  },
  {
    id: "a5",
    type: "expense",
    description: "added \"Sushi Omakase\"",
    amount: 312.00,
    date: "2026-02-06T21:00:00",
    user: contacts[3],
    groupName: "Dinner Club",
  },
  {
    id: "a6",
    type: "group_created",
    description: "created \"Dinner Club\"",
    date: "2026-02-04T09:00:00",
    user: contacts[0],
  },
]

// Calculate what "you" (contacts[0]) owe or are owed in each group
export function calculateBalances(groupId: string): Settlement[] {
  const groupExpenses = expenses.filter((e) => e.groupId === groupId)
  const balanceMap = new Map<string, number>()

  for (const expense of groupExpenses) {
    const splitAmount = expense.amount / expense.splitBetween.length
    // Payer gains credit
    balanceMap.set(
      expense.paidBy.id,
      (balanceMap.get(expense.paidBy.id) || 0) + expense.amount - splitAmount
    )
    // Others owe
    for (const member of expense.splitBetween) {
      if (member.id !== expense.paidBy.id) {
        balanceMap.set(
          member.id,
          (balanceMap.get(member.id) || 0) - splitAmount
        )
      }
    }
  }

  const settlements: Settlement[] = []
  const debtors: { contact: Contact; amount: number }[] = []
  const creditors: { contact: Contact; amount: number }[] = []

  const group = groups.find((g) => g.id === groupId)
  if (!group) return []

  for (const member of group.members) {
    const balance = balanceMap.get(member.id) || 0
    if (balance < -0.01) {
      debtors.push({ contact: member, amount: Math.abs(balance) })
    } else if (balance > 0.01) {
      creditors.push({ contact: member, amount: balance })
    }
  }

  // Simplify debts
  let i = 0
  let j = 0
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount)
    settlements.push({
      from: debtors[i].contact,
      to: creditors[j].contact,
      amount: Math.round(amount * 100) / 100,
    })
    debtors[i].amount -= amount
    creditors[j].amount -= amount
    if (debtors[i].amount < 0.01) i++
    if (creditors[j].amount < 0.01) j++
  }

  return settlements
}

export function getYourNetBalance(): number {
  let net = 0
  for (const group of groups) {
    const settlements = calculateBalances(group.id)
    for (const s of settlements) {
      if (s.from.id === "1") net -= s.amount
      if (s.to.id === "1") net += s.amount
    }
  }
  return Math.round(net * 100) / 100
}
