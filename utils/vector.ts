const preferenceIndex: Record<string, number> = {
  music: 0,
  gaming: 1,
  fitness: 2,
  art: 3,
  coffee: 4,
  reading: 5,
  "early-bird": 6,
  "night-owl": 7,
  "quiet-study": 8,
  "group-study": 9,
  clean: 10,
  social: 11,
}

const studentMatchIndex: Record<string, number> = {
  "delhi university": 0,
  "miranda house": 1,
  "lady shri ram college": 2,
  "iit delhi": 3,
  "jamia millia islamia": 4,
  "amity university": 5,
  music: 6,
  gaming: 7,
  fitness: 8,
  art: 9,
  coffee: 10,
  reading: 11,
  cooking: 12,
  dance: 13,
  "early-bird": 14,
  "night-owl": 15,
  "quiet-study": 16,
  "group-study": 17,
  clean: 18,
  social: 19,
  delhi: 20,
  noida: 21,
  gurugram: 22,
  chandigarh: 23,
}

const bioGroups: Array<{ index: number; terms: string[] }> = [
  { index: 0, terms: ["study", "library", "academ", "focus", "exam"] },
  { index: 1, terms: ["music", "dance", "guitar", "playlist", "concert"] },
  { index: 2, terms: ["fit", "gym", "run", "sport", "workout"] },
  { index: 3, terms: ["cook", "food", "cafe", "coffee", "chai"] },
  { index: 4, terms: ["clean", "organized", "calm", "quiet", "peaceful"] },
  { index: 5, terms: ["social", "hangout", "friend", "creative", "design"] },
]

const studentBioGroups: Array<{ index: number; terms: string[] }> = [
  { index: 0, terms: ["study", "library", "focus", "exam", "academic"] },
  { index: 1, terms: ["quiet", "calm", "peaceful", "minimal", "private"] },
  { index: 2, terms: ["social", "friends", "hangout", "friendly", "outgoing"] },
  { index: 3, terms: ["music", "dance", "guitar", "playlist", "concert"] },
  { index: 4, terms: ["fitness", "gym", "run", "workout", "sport"] },
  { index: 5, terms: ["coffee", "cafe", "food", "cook", "chai"] },
  { index: 6, terms: ["clean", "organized", "tidy", "routine"] },
  { index: 7, terms: ["creative", "design", "art", "writing", "poetry"] },
  { index: 8, terms: ["tech", "coding", "startup", "project", "engineering"] },
  { index: 9, terms: ["metro", "commute", "campus", "north campus", "south campus"] },
  { index: 10, terms: ["night", "late", "owl", "after midnight"] },
  { index: 11, terms: ["early", "morning", "sunrise", "routine"] },
]

function normalizeVector(values: number[]) {
  const rawMagnitude = Math.sqrt(values.reduce((sum, value) => sum + value * value, 0))
  if (!rawMagnitude) {
    const fallback = Array.from({ length: values.length }, (_, index) => (index === 0 ? 1 : 0))
    return fallback
  }

  const magnitude = rawMagnitude
  return values.map((value) => Number((value / magnitude).toFixed(6)))
}

export function buildPreferenceVector(interests: string[] = [], habits: string[] = []) {
  const vector = Array.from({ length: 12 }, () => 0)
  for (const item of [...interests, ...habits]) {
    const index = preferenceIndex[item.toLowerCase()]
    if (index !== undefined) vector[index] += 1
  }
  return normalizeVector(vector)
}

export function buildBioVector(text: string) {
  const vector = Array.from({ length: 6 }, () => 0)
  const normalized = text.toLowerCase()
  for (const group of bioGroups) {
    for (const term of group.terms) {
      if (normalized.includes(term)) vector[group.index] += 1
    }
  }
  return normalizeVector(vector)
}

function addHashedSignal(vector: number[], text: string, startIndex: number, bucketCount: number) {
  const normalized = text.toLowerCase().trim()
  if (!normalized) return

  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean)
  for (const token of tokens) {
    let hash = 0
    for (let i = 0; i < token.length; i += 1) {
      hash = (hash * 31 + token.charCodeAt(i)) % bucketCount
    }
    vector[startIndex + hash] += 1
  }
}

export function buildStudentMatchVector(input: {
  college?: string | null
  city?: string | null
  interests?: string[] | null
  habits?: string[] | null
}) {
  const vector = Array.from({ length: 24 }, () => 0)

  for (const item of [input.college ?? "", input.city ?? "", ...(input.interests ?? []), ...(input.habits ?? [])]) {
    const key = item.toLowerCase().trim()
    const index = studentMatchIndex[key]
    if (index !== undefined) {
      vector[index] += 1
    }
  }

  addHashedSignal(vector, input.college ?? "", 20, 4)
  addHashedSignal(vector, input.city ?? "", 20, 4)

  return normalizeVector(vector)
}

export function buildStudentBioVector(text: string) {
  const vector = Array.from({ length: 12 }, () => 0)
  const normalized = text.toLowerCase()

  for (const group of studentBioGroups) {
    for (const term of group.terms) {
      if (normalized.includes(term)) {
        vector[group.index] += 1
      }
    }
  }

  return normalizeVector(vector)
}

export function toPgVectorLiteral(values: number[]) {
  return `[${values.join(",")}]`
}
