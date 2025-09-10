import { NextRequest, NextResponse } from 'next/server'
import { createDomaPublicClient, CONTRACTS, ERC721_ABI } from '@/lib/contracts'
import { analyzeDomain } from '@/lib/analytics'
import { isAddress } from 'viem'

export async function GET(
  request: NextRequest,
  { params }: { params: { address: string } }
) {
  try {
    // Validate address format
    if (!isAddress(params.address)) {
      return NextResponse.json({ error: 'Invalid address format' }, { status: 400 })
    }

    const client = createDomaPublicClient()
    
    // Get user's domain count
    const balance = await client.readContract({
      address: CONTRACTS.OWNERSHIP_TOKEN,
      abi: ERC721_ABI,
      functionName: 'balanceOf',
      args: [params.address as `0x${string}`]
    })

    const domains = []
    const balanceNumber = Number(balance)
    
    if (balanceNumber === 0) {
      return NextResponse.json({ domains: [], totalCount: 0 })
    }

    // Get each domain token with additional metadata
    for (let i = 0; i < balanceNumber; i++) {
      try {
        const tokenId = await client.readContract({
          address: CONTRACTS.OWNERSHIP_TOKEN,
          abi: ERC721_ABI,
          functionName: 'tokenOfOwnerByIndex',
          args: [params.address as `0x${string}`, BigInt(i)]
        })

        // Get additional Doma-specific data
        const [expiration, registrarId, isLocked] = await Promise.all([
          client.readContract({
            address: CONTRACTS.OWNERSHIP_TOKEN,
            abi: ERC721_ABI,
            functionName: 'expirationOf',
            args: [tokenId]
          }).catch(() => 0),
          client.readContract({
            address: CONTRACTS.OWNERSHIP_TOKEN,
            abi: ERC721_ABI,
            functionName: 'registrarOf',
            args: [tokenId]
          }).catch(() => 0),
          client.readContract({
            address: CONTRACTS.OWNERSHIP_TOKEN,
            abi: ERC721_ABI,
            functionName: 'lockStatusOf',
            args: [tokenId]
          }).catch(() => false)
        ])

        // For demo purposes, generate domain names based on tokenId
        const mockDomainName = generateMockDomainName(tokenId.toString())
        
        const analytics = analyzeDomain(mockDomainName, {
          expiration: Number(expiration),
          isLocked: isLocked as boolean,
          registrarId: Number(registrarId)
        })
        
        analytics.tokenId = tokenId.toString()
        domains.push(analytics)
        
      } catch (error) {
        console.error(`Error fetching token at index ${i}:`, error)
        // Continue with other tokens even if one fails
      }
    }

    // Sort by opportunity score (highest first)
    domains.sort((a, b) => b.opportunityScore - a.opportunityScore)

    return NextResponse.json({ 
      domains, 
      totalCount: domains.length,
      highValueCount: domains.filter(d => d.opportunityScore >= 70).length 
    })
    
  } catch (error) {
    console.error('Portfolio API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch portfolio', details: error instanceof Error ? error.message : 'Unknown error' }, 
      { status: 500 }
    )
  }
}

// Helper function to generate realistic mock domain names for demo
function generateMockDomainName(tokenId: string): string {
  const prefixes = ['crypto', 'web3', 'defi', 'nft', 'doma', 'meta', 'swap', 'trade', 'app', 'dev']
  const suffixes = ['hub', 'zone', 'lab', 'pro', 'io', 'ai', 'x', 'dao', 'fi', 'verse']
  const words = ['quick', 'smart', 'cool', 'fast', 'safe', 'best', 'top', 'new', 'super', 'mega']
  
  const id = parseInt(tokenId) % 1000
  
  if (id % 10 === 0) {
    // Single word domains (premium)
    return prefixes[id % prefixes.length] + '.eth'
  } else if (id % 5 === 0) {
    // Two word combinations
    return words[id % words.length] + prefixes[id % prefixes.length] + '.eth'
  } else if (id % 3 === 0) {
    // Word + suffix
    return prefixes[id % prefixes.length] + suffixes[id % suffixes.length] + '.eth'
  } else {
    // Mixed with numbers
    return prefixes[id % prefixes.length] + (id % 100).toString() + '.eth'
  }
}
