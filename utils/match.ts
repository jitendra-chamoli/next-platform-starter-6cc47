export type MatchInput = {
  budgetMin?: number | null
  budgetMax?: number | null
  interests?: string[] | null
  hobbies?: string[] | null
  habits?: string[] | null
}

function normalize(values: string[] = []) {
  return values.map((value) => value.toLowerCase().trim()).filter(Boolean)
}

function cosineSimilarity(left: string[] = [], right: string[] = []) {
  const terms = Array.from(new Set([...normalize(left), ...normalize(right)]))
  if (!terms.length) return 0

  const leftSet = new Set(normalize(left))
  const rightSet = new Set(normalize(right))
  const dot = terms.reduce((sum, term) => sum + (leftSet.has(term) && rightSet.has(term) ? 1 : 0), 0)
  const leftMagnitude = Math.sqrt(leftSet.size || 1)
  const rightMagnitude = Math.sqrt(rightSet.size || 1)

  return dot / (leftMagnitude * rightMagnitude)
}

function budgetScore(left: MatchInput, right: MatchInput) {
  const leftMin = left.budgetMin ?? 0
  const leftMax = left.budgetMax ?? leftMin
  const rightMin = right.budgetMin ?? 0
  const rightMax = right.budgetMax ?? rightMin
  if (!leftMax || !rightMax) return 0.5

  const overlap = Math.max(0, Math.min(leftMax, rightMax) - Math.max(leftMin, rightMin))
  const span = Math.max(leftMax, rightMax) - Math.min(leftMin, rightMin) || 1
  return overlap / span
}

export function calculateCompatibility(current: MatchInput, candidate: MatchInput) {
  const budget = budgetScore(current, candidate)
  const interests = cosineSimilarity(current.interests ?? [], candidate.interests ?? [])
  const hobbies = cosineSimilarity(current.hobbies ?? [], candidate.hobbies ?? [])
  const habits = cosineSimilarity(current.habits ?? [], candidate.habits ?? [])

  return Math.round((budget * 0.35 + interests * 0.3 + hobbies * 0.2 + habits * 0.15) * 100)
}
