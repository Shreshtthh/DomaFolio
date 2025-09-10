import { createPublicClient, createWalletClient, http, Address } from 'viem'
import { defineChain } from 'viem'

// Define Doma Testnet Chain
export const domaTestnet = defineChain({
  id: 432201,
  name: 'Doma Testnet',
  network: 'doma-testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc-testnet.doma.xyz'],
    },
    public: {
      http: ['https://rpc-testnet.doma.xyz'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Doma Explorer',
      url: 'https://explorer-testnet.doma.xyz',
    },
  },
  testnet: true,
})

// Contract addresses from Doma documentation
export const CONTRACTS = {
  OWNERSHIP_TOKEN: '0x424bDf2E8a6F52Bd2c1C81D9437b0DC0309DF90f' as Address,
  DOMA_RECORD: '0xF6A92E0f8bEa4174297B0219d9d47fEe335f84f8' as Address,
  PROXY_DOMA_RECORD: '0xb1508299A01c02aC3B70c7A8B0B07105aaB29E99' as Address,
  CROSS_CHAIN_GATEWAY: '0xCE1476C791ff195e462632bf9Eb22f3d3cA07388' as Address,
} as const

// Complete ERC-721 ABI with Doma-specific functions
export const ERC721_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'tokenOfOwnerByIndex',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'index', type: 'uint256' }
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'ownerOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ name: '', type: 'address' }],
  },
  {
    name: 'tokenURI',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ name: '', type: 'string' }],
  },
  // Doma-specific functions
  {
    name: 'expirationOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'id', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'registrarOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'id', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'lockStatusOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'id', type: 'uint256' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'royaltyInfo',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'salePrice', type: 'uint256' }
    ],
    outputs: [
      { name: 'receiver', type: 'address' },
      { name: 'royaltyAmount', type: 'uint256' }
    ],
  },
] as const

// Proxy Doma Record ABI for actual domain operations
export const PROXY_DOMA_RECORD_ABI = [
  {
    name: 'requestTokenization',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { 
        name: 'voucher',
        type: 'tuple',
        components: [
          { name: 'names', type: 'tuple[]' },
          { name: 'nonce', type: 'uint256' },
          { name: 'expiresAt', type: 'uint256' },
          { name: 'ownerAddress', type: 'address' }
        ]
      },
      { name: 'signature', type: 'bytes' }
    ],
  },
  {
    name: 'claimOwnership',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'isSynthetic', type: 'bool' },
      {
        name: 'proofOfContactsVoucher',
        type: 'tuple',
        components: [
          { name: 'registrantHandle', type: 'uint256' },
          { name: 'proofSource', type: 'uint8' },
          { name: 'nonce', type: 'uint256' },
          { name: 'expiresAt', type: 'uint256' }
        ]
      },
      { name: 'signature', type: 'bytes' }
    ],
  },
  {
    name: 'bridge',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'isSynthetic', type: 'bool' },
      { name: 'targetChainId', type: 'string' },
      { name: 'targetOwnerAddress', type: 'string' }
    ],
  },
  {
    name: 'requestDetokenization',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'isSynthetic', type: 'bool' }
    ],
  },
] as const

export function createDomaPublicClient() {
  return createPublicClient({
    chain: domaTestnet,
    transport: http()
  })
}
