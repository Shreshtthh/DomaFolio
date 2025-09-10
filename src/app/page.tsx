import { PortfolioTable } from '@/components/PortfolioTable'
import { WalletConnect } from '@/components/WalletConnect'

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          DomaFolio Pro
        </h1>
        <p className="text-xl text-gray-600 mb-6">
          Portfolio management dashboard for Doma domain investors
        </p>
        <div className="flex justify-center">
          <WalletConnect />
        </div>
      </div>

      {/* Main Portfolio Table */}
      <PortfolioTable />

      {/* Footer */}
      <footer className="text-center text-gray-500 text-sm py-8">
        <p>Built for Doma Protocol • Track 2: Trading Competitions & Portfolio Tools</p>
        <p className="mt-2">
          <a 
            href="https://doma.xyz" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-gray-700 underline"
          >
            Learn more about Doma Protocol
          </a>
        </p>
      </footer>
    </div>
  )
}
