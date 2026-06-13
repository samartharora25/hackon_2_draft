import React from 'react'
import { GreenWallet } from '../components/credits/GreenWallet'

export function GreenWalletPage() {
  return (
    <main className="max-w-screen-xl mx-auto px-4 py-6 pb-24 md:pb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-full bg-[#0a6245] flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17 8C8 10 5.9 16.17 3.82 19.54c-.23.39-.1.87.27 1.1.37.22.84.09 1.06-.29C7 17 9 13 17 11v3l4-4-4-4v2z"/>
          </svg>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Your Green Impact</h1>
      </div>
      <GreenWallet />
    </main>
  )
}
