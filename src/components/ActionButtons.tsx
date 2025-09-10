'use client'

import { useState } from 'react'
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { CONTRACTS, PROXY_DOMA_RECORD_ABI } from '@/lib/contracts'
import { DomainAnalytics } from '@/lib/analytics'

interface ActionButtonsProps {
  domain: DomainAnalytics
}

export function ActionButtons({ domain }: ActionButtonsProps) {
  const [showListModal, setShowListModal] = useState(false)
  const [showBridgeModal, setShowBridgeModal] = useState(false)
  const [listPrice, setListPrice] = useState('')
  const [targetChain, setTargetChain] = useState('eip155:11155111') // Sepolia
  const [targetAddress, setTargetAddress] = useState('')
  
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash })

  const handleBridge = async () => {
    if (!targetAddress) return
    
    try {
      writeContract({
        address: CONTRACTS.PROXY_DOMA_RECORD,
        abi: PROXY_DOMA_RECORD_ABI,
        functionName: 'bridge',
        args: [
          BigInt(domain.tokenId),
          false, // isSynthetic
          targetChain,
          targetAddress
        ],
        value: parseEther('0.001'), // Small fee for bridging
      })
      
      setShowBridgeModal(false)
    } catch (error) {
      console.error('Bridge error:', error)
    }
  }

  const handleDetokenize = async () => {
    if (!confirm(`Are you sure you want to detokenize ${domain.name}? This action cannot be undone.`)) {
      return
    }
    
    try {
      writeContract({
        address: CONTRACTS.PROXY_DOMA_RECORD,
        abi: PROXY_DOMA_RECORD_ABI,
        functionName: 'requestDetokenization',
        args: [
          BigInt(domain.tokenId),
          false // isSynthetic
        ],
      })
    } catch (error) {
      console.error('Detokenize error:', error)
    }
  }

  // For demo purposes - in production you'd integrate with actual marketplace
  const handleViewOnMarketplace = () => {
    window.open(`https://dashboard-testnet.doma.xyz/domain/${domain.tokenId}`, '_blank')
  }

  const isProcessing = isPending || isConfirming

  return (
    <>
      <div className="flex space-x-2">
        <button 
          onClick={handleViewOnMarketplace}
          className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50"
          disabled={isProcessing}
        >
          View
        </button>
        
        <button 
          onClick={() => setShowBridgeModal(true)}
          className="bg-purple-500 text-white px-3 py-1 rounded text-sm hover:bg-purple-600 disabled:opacity-50"
          disabled={isProcessing || domain.isLocked}
        >
          Bridge
        </button>
        
        <button 
          onClick={handleDetokenize}
          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 disabled:opacity-50"
          disabled={isProcessing || domain.isLocked}
        >
          Detokenize
        </button>
      </div>

      {/* Bridge Modal */}
      {showBridgeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Bridge {domain.name}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Chain
                </label>
                <select
                  value={targetChain}
                  onChange={(e) => setTargetChain(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded"
                >
                  <option value="eip155:11155111">Sepolia Testnet</option>
                  <option value="eip155:84532">Base Sepolia</option>
                  <option value="eip155:157">Puppynet (Shibarium)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Address
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={targetAddress}
                  onChange={(e) => setTargetAddress(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
              
              <div className="text-sm text-gray-600">
                <p>Bridge fee: ~0.001 ETH</p>
                <p>This will move your domain token to the selected chain.</p>
              </div>
            </div>

            <div className="flex space-x-2 mt-6">
              <button 
                onClick={handleBridge}
                disabled={isProcessing || !targetAddress}
                className="flex-1 bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Bridge Domain'}
              </button>
              <button 
                onClick={() => setShowBridgeModal(false)}
                className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
