// Utility functions for tracking usage

export interface UsageData {
  emailsGenerated: number
  leadRunsUsed: number
  lastReset: string // ISO date string
}

export interface SubscriptionData {
  subscriptionId: string
  status: string
  planId: string
  emailLimit: number
  leadRunLimit: number
  currentPeriodEnd: number
}

export function getUsageData(): UsageData {
  if (typeof window === "undefined") return { emailsGenerated: 0, leadRunsUsed: 0, lastReset: new Date().toISOString() }

  const data = localStorage.getItem("usageData")
  if (!data) {
    const initialData: UsageData = {
      emailsGenerated: 0,
      leadRunsUsed: 0,
      lastReset: new Date().toISOString(),
    }
    localStorage.setItem("usageData", JSON.stringify(initialData))
    return initialData
  }
  return JSON.parse(data)
}

export function updateUsageData(updates: Partial<UsageData>) {
  const current = getUsageData()
  const updated = { ...current, ...updates }
  localStorage.setItem("usageData", JSON.stringify(updated))
  return updated
}

export function incrementEmailCount(count = 1) {
  const usage = getUsageData()
  return updateUsageData({ emailsGenerated: usage.emailsGenerated + count })
}

export function incrementLeadRunCount() {
  const usage = getUsageData()
  return updateUsageData({ leadRunsUsed: usage.leadRunsUsed + 1 })
}

export function getSubscriptionData(): SubscriptionData | null {
  if (typeof window === "undefined") return null

  const data = localStorage.getItem("subscription")
  if (!data) return null
  return JSON.parse(data)
}

export function checkEmailLimit(): { allowed: boolean; remaining: number } {
  const usage = getUsageData()
  const subscription = getSubscriptionData()

  const limit = subscription?.emailLimit || 100 // Default to Dabbling plan
  const remaining = limit - usage.emailsGenerated

  return {
    allowed: remaining > 0,
    remaining: Math.max(0, remaining),
  }
}

export function checkLeadRunLimit(): { allowed: boolean; remaining: number } {
  const usage = getUsageData()
  const subscription = getSubscriptionData()

  const limit = subscription?.leadRunLimit || 5 // Default to Dabbling plan
  const remaining = limit - usage.leadRunsUsed

  return {
    allowed: remaining > 0,
    remaining: Math.max(0, remaining),
  }
}

export function resetUsageIfNeeded() {
  const usage = getUsageData()
  const lastReset = new Date(usage.lastReset)
  const now = new Date()

  // Check if it's been more than 30 days since last reset
  const daysSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24)

  if (daysSinceReset >= 30) {
    updateUsageData({
      emailsGenerated: 0,
      leadRunsUsed: 0,
      lastReset: now.toISOString(),
    })
  }
}
