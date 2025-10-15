export function getAllSubjectExamples(): string[] {
  const stored = localStorage.getItem("emailSubjectExamples")
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      console.log("[v0] Error parsing stored subject examples, using defaults")
    }
  }
  return [
    "Fellow Goldman Alum Reaching Out",
    "Spotted You're in LA Too — Fellow Founder Reaching Out",
    "Neighbor in Palo Alto + Fellow Founder Reaching Out",
    "Follow Immigrant Founder Reaching Out",
    "Stanford MBA Dropout / Luka Fan Reaching Out",
    "Fellow Founder + YouTuber Reaching Out",
    "3yr Stripe Customer Reaching Out",
    "Fellow GTM Geek + Founder Reaching Out",
  ]
}
