'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import { usePortfolio, usePortfolioStats } from '@/hooks/usePortfolio'
import { ActionButtons } from './ActionButtons'
import { WalletConnect } from './WalletConnect'
import { DomainAnalytics } from '@/lib/analytics'
import { ChevronUpIcon, ChevronDownIcon } from 'lucide-react'

type SortField = 'name' | 'score' | 'length' | 'value'
type SortDirection = 'asc' | 'desc'

export function PortfolioTable() {
  const { address, isConnecting } = useAccount()
  const { data: portfolio, isLoading, error, refetch } = usePortfolio(address)
  const stats = usePortfolioStats(address)
  
  const [sortField, setSortField] = useState<SortField>('score')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [filterCategory, setFilterCategory] = useState<string>('all')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const getSortedAndFilteredDomains = () => {
    if (!portfolio?.domains) return []
    
    let filtered = portfolio.domains
    if (filterCategory !== 'all') {
      filtered = portfolio.domains.filter(domain => domain.category === filterCategory)
    }
    
    return filtered.sort((a, b) => {
      let aValue: string | number = ''
      let bValue: string | number = ''
      
      switch (sortField) {
        case 'name':
          aValue = a.name
          bValue = b.name
          break
        case 'score':
          aValue = a.opportunityScore
          bValue = b.opportunityScore
          break
        case 'length':
          aValue = a.length
          bValue = b.length
          break
        case 'value':
          aValue = parseFloat(a.estimatedValue.replace(' ETH', ''))
          bValue = parseFloat(b.estimatedValue.replace(' ETH', ''))
          break
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }
      
      return sortDirection === 'asc' 
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number)
    })
  }

  const SortIcon = ({ field }: { field: SortField }) => (
    sortField === field ? (
      sortDirection === 'asc' ? (
        <ChevronUpIcon className="w-4 h-4 inline ml-1" />
      ) : (
        <ChevronDownIcon className="w-4 h-4 inline ml-1" />
      )
    ) : null
  )

  if (!address) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to DomaFolio Pro</h2>
        <p className="text-gray-600 mb-6">Connect your wallet to view your Doma domain portfolio</p>
        <WalletConnect />
      </div>
    )
  }

  if (isConnecting || isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your portfolio...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Portfolio</h3>
          <p className="text-red-600 mb-4">Failed to load your domains. Please try again.</p>
          <button 
            onClick={() => refetch()}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!portfolio?.domains || portfolio.domains.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Domains Found</h3>
        <p className="text-gray-600 mb-4">You dont have any tokenized domains yet.</p>
        <a 
          href="https://testnet.d3.app" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Get Started with Doma
        </a>
      </div>
    )
  }

  const sortedDomains = getSortedAndFilteredDomains()

  return (
    <div className="space-y-6">
      {/* Portfolio Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Total Domains</h3>
            <p className="text-2xl font-bold text-gray-900">{stats.totalDomains}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Estimated Value</h3>
            <p className="text-2xl font-bold text-gray-900">{stats.totalEstimatedValue} ETH</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Average Score</h3>
            <p className="text-2xl font-bold text-gray-900">{stats.averageScore}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">High Value</h3>
            <p className="text-2xl font-bold text-green-600">{stats.highValueCount}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <label className="text-sm font-medium text-gray-700">Filter by category:</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm"
          >
            <option value="all">All Categories</option>
            <option value="Premium">Premium</option>
            <option value="Good">Good</option>
            <option value="Average">Average</option>
            <option value="Poor">Poor</option>
          </select>
          <span className="text-sm text-gray-500">
            Showing {sortedDomains.length} of {portfolio.domains.length} domains
          </span>
        </div>
      </div>

      {/* Portfolio Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('name')}
                >
                  Domain <SortIcon field="name" />
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('score')}
                >
                  Score <SortIcon field="score" />
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('length')}
                >
                  Length <SortIcon field="length" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('value')}
                >
                  Est. Value <SortIcon field="value" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedDomains.map((domain: DomainAnalytics) => (
                <tr key={domain.tokenId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{domain.name}</div>
                        <div className="text-sm text-gray-500">#{domain.tokenId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      domain.opportunityScore >= 80 ? 'bg-green-100 text-green-800' :
                      domain.opportunityScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      domain.opportunityScore >= 40 ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {domain.opportunityScore}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {domain.length}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center space-x-1">
                      {domain.isWord && <span title="Dictionary word">📝</span>}
                      {domain.hasNumbers && <span title="Contains numbers">🔢</span>}
                      {domain.hasHyphens && <span title="Contains hyphens">➖</span>}
                      {domain.isPronunceable && <span title="Pronounceable">🗣️</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {domain.estimatedValue}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        domain.category === 'Premium' ? 'bg-purple-100 text-purple-800' :
                        domain.category === 'Good' ? 'bg-blue-100 text-blue-800' :
                        domain.category === 'Average' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {domain.category}
                      </span>
                      {domain.isLocked && (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          🔒 Locked
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <ActionButtons domain={domain} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
