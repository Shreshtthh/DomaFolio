'use client'

import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { sepolia, baseSepolia } from 'wagmi/chains'
import { domaTestnet } from './contracts'

export const wagmiConfig = getDefaultConfig({
  appName: 'DomaFolio Pro',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
  chains: [domaTestnet, sepolia, baseSepolia],
  ssr: true,
})

export const SUPPORTED_CHAINS = [domaTestnet, sepolia, baseSepolia]
