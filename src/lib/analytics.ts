export interface DomainAnalytics {
  tokenId: string
  name: string
  length: number
  hasNumbers: boolean
  hasHyphens: boolean
  isWord: boolean
  isPronunceable: boolean
  opportunityScore: number
  estimatedValue: string
  category: 'Premium' | 'Good' | 'Average' | 'Poor'
  expiration?: number
  isLocked?: boolean
  registrarId?: number
}

// Enhanced word list for better detection
const PREMIUM_WORDS = [
  'app', 'web', 'dev', 'crypto', 'nft', 'defi', 'dao', 'swap', 'trade', 'pay',
  'bank', 'coin', 'token', 'chain', 'meta', 'verse', 'game', 'play', 'win',
  'shop', 'buy', 'sell', 'market', 'store', 'art', 'music', 'video', 'ai',
  'bot', 'chat', 'link', 'cloud', 'data', 'tech', 'code', 'hack', 'build'
]

const VOWELS = 'aeiou'

function isPronunceable(name: string): boolean {
  if (name.length <= 2) return true
  
  let vowelCount = 0
  let consonantStreak = 0
  
  for (const char of name.toLowerCase()) {
    if (VOWELS.includes(char)) {
      vowelCount++
      consonantStreak = 0
    } else if (char.match(/[a-z]/)) {
      consonantStreak++
      if (consonantStreak > 3) return false
    }
  }
  
  return vowelCount > 0 && vowelCount / name.length >= 0.2
}

function calculateEstimatedValue(score: number): string {
  if (score >= 90) return `${(5 + Math.random() * 10).toFixed(2)} ETH`
  if (score >= 75) return `${(1 + Math.random() * 4).toFixed(2)} ETH`
  if (score >= 60) return `${(0.1 + Math.random() * 0.9).toFixed(2)} ETH`
  return `${(0.01 + Math.random() * 0.09).toFixed(3)} ETH`
}

function getCategory(score: number): 'Premium' | 'Good' | 'Average' | 'Poor' {
  if (score >= 80) return 'Premium'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Average'
  return 'Poor'
}

export function analyzeDomain(domainName: string, metadata?: {
  expiration?: number
  isLocked?: boolean
  registrarId?: number
}): DomainAnalytics {
  // Remove .eth or other extensions for analysis
  const cleanName = domainName.replace(/\.(eth|com|xyz|io)$/, '').toLowerCase()
  
  const length = cleanName.length
  const hasNumbers = /\d/.test(cleanName)
  const hasHyphens = /-/.test(cleanName)
  const isPronounceableResult = isPronunceable(cleanName)
  
  // Start with base score
  let score = 50
  
  // Length scoring (shorter is generally better)
  if (length === 1) score += 40
  else if (length === 2) score += 35
  else if (length === 3) score += 30
  else if (length === 4) score += 25
  else if (length === 5) score += 15
  else if (length === 6) score += 10
  else if (length <= 8) score += 5
  else score -= (length - 8) * 3
  
  // Character composition scoring
  if (hasNumbers && hasHyphens) score -= 30
  else if (hasNumbers) score -= 15
  else if (hasHyphens) score -= 20
  
  // Pronounceability bonus
  if (isPronounceableResult) score += 15
  
  // Premium word detection
  const isWord = PREMIUM_WORDS.some(word => 
    cleanName === word || 
    cleanName.startsWith(word) || 
    cleanName.endsWith(word)
  )
  if (isWord) score += 25
  
  // Pattern bonuses
  if (/^[a-z]{3,6}$/.test(cleanName) && isPronounceableResult) score += 10
  if (/^(get|the|my|go|be)[a-z]+$/.test(cleanName)) score += 15
  if (/[a-z]+(app|web|bot|ai|nft)$/.test(cleanName)) score += 20
  
  // Penalties for confusing patterns
  if (/(.)\1{2,}/.test(cleanName)) score -= 10 // Triple letters
  if (/^[0-9]+$/.test(cleanName)) score -= 20 // All numbers
  
  // Ensure score is within bounds
  score = Math.max(0, Math.min(100, score))
  
  return {
    tokenId: '', // Will be filled by caller
    name: domainName,
    length,
    hasNumbers,
    hasHyphens,
    isWord,
    isPronunceable: isPronounceableResult,
    opportunityScore: score,
    estimatedValue: calculateEstimatedValue(score),
    category: getCategory(score),
    expiration: metadata?.expiration,
    isLocked: metadata?.isLocked,
    registrarId: metadata?.registrarId,
  }
}

export function sortDomainsByScore(domains: DomainAnalytics[]): DomainAnalytics[] {
  return domains.sort((a, b) => b.opportunityScore - a.opportunityScore)
}

export function filterHighValueDomains(domains: DomainAnalytics[], minScore: number = 70): DomainAnalytics[] {
  return domains.filter(domain => domain.opportunityScore >= minScore)
}
