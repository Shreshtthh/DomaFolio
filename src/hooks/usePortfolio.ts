'use client'

import { useQuery } from '@tanstack/react-query'
import { DomainAnalytics } from '@/lib/analytics'

interface PortfolioData {
  domains: DomainAnalytics[]
  totalCount: number
  highValueCount: number
}

export function usePortfolio(address: string | undefined) {
  return useQuery<PortfolioData>({
    queryKey: ['portfolio', address],
    queryFn: async () => {
      if (!address) throw new Error('No address provided')
      
      const response = await fetch(`/api/portfolio/${address}`)
      if (!response.ok) {
        throw new Error('Failed to fetch portfolio')
      }
      
      return response.json()
    },
    enabled: !!address,
    staleTime: 30000, // 30 seconds
    gcTime: 300000, // 5 minutes
    retry: 2,
  })
}

export function usePortfolioStats(address: string | undefined) {
  const { data: portfolio } = usePortfolio(address)
  
  if (!portfolio) return null
  
  const totalValue = portfolio.domains.reduce((acc, domain) => {
    const value = parseFloat(domain.estimatedValue.replace(' ETH', ''))
    return acc + value
  }, 0)
  
  const averageScore = portfolio.domains.length > 0 
    ? portfolio.domains.reduce((acc, domain) => acc + domain.opportunityScore, 0) / portfolio.domains.length
    : 0
  
  const categoryDistribution = portfolio.domains.reduce((acc, domain) => {
    acc[domain.category] = (acc[domain.category] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  return {
    totalDomains: portfolio.totalCount,
    totalEstimatedValue: totalValue.toFixed(2),
    averageScore: Math.round(averageScore),
    highValueCount: portfolio.highValueCount,
    categoryDistribution
  }
}
