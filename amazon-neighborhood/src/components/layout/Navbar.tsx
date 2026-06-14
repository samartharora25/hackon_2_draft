import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'

const SEARCH_CATEGORIES = [
  'All', 'Electronics', 'Fashion', 'Books', 'Mobiles', 'Computers',
  'Home & Kitchen', 'Toys & Games', 'Sports', 'Grocery', 'Beauty',
]

interface NavbarProps {
  locationArea?: string
}

// ── "All" Sidebar ─────────────────────────────────────────────────────────────
function AllSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const sidebarRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={sidebarRef}
        className={`fixed top-0 left-0 h-full w-80 bg-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : '-translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
      >
        {/* Header */}
        <div className="bg-[#232F3E] text-white px-4 py-4 flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
            </svg>
          </div>
          <span className="font-bold text-base">Hello, sign in</span>
          <button
            onClick={onClose}
            className="ml-auto text-gray-300 hover:text-white transition-colors"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">

          {/* Trending */}
          <div className="border-b border-gray-200 py-4 px-4">
            <h2 className="font-bold text-base text-gray-900 mb-3">Trending</h2>
            <Link to="/best-sellers" onClick={onClose} className="block py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded">Bestsellers</Link>
            <Link to="/deals" onClick={onClose} className="block py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded">New Releases</Link>
            <Link to="/deals" onClick={onClose} className="block py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded">Today's Deals</Link>
          </div>

          {/* Digital Content & Devices */}
          <div className="border-b border-gray-200 py-4 px-4">
            <h2 className="font-bold text-base text-gray-900 mb-3">Digital Content and Devices</h2>
            {[
              { label: 'Echo & Alexa' },
              { label: 'Fire TV' },
              { label: 'Kindle E-Readers & eBooks' },
              { label: 'Audible Audiobooks' },
              { label: 'Amazon Prime Video' },
              { label: 'Amazon Music' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-2.5 hover:bg-gray-50 px-2 rounded cursor-pointer group">
                <span className="text-sm text-gray-700 group-hover:text-[#007185]">{item.label}</span>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-[#007185]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            ))}
          </div>

          {/* Shop by Category */}
          <div className="border-b border-gray-200 py-4 px-4">
            <h2 className="font-bold text-base text-gray-900 mb-3">Shop by Category</h2>
            {[
              { label: 'Mobiles, Computers', to: '/electronics' },
              { label: 'TV, Appliances, Electronics', to: '/electronics' },
              { label: "Men's Fashion", to: '/fashion' },
              { label: "Women's Fashion", to: '/fashion' },
            ].map(item => (
              <Link key={item.label} to={item.to} onClick={onClose} className="flex items-center justify-between py-2.5 hover:bg-gray-50 px-2 rounded group">
                <span className="text-sm text-gray-700 group-hover:text-[#007185]">{item.label}</span>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-[#007185]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>

          {/* Programs & Features */}
          <div className="border-b border-gray-200 py-4 px-4">
            <h2 className="font-bold text-base text-gray-900 mb-3">Programs & Features</h2>
            {[
              { label: 'Gift Cards & Mobile Recharges', to: '/gift-cards', arrow: true },
              { label: 'Amazon Launchpad', to: '/launchpad' },
              { label: 'Amazon Business', to: '/business' },
              { label: 'Handloom and Handicrafts', to: '/handicrafts' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-2.5 hover:bg-gray-50 px-2 rounded group cursor-pointer">
                <span className="text-sm text-gray-700 group-hover:text-[#007185]">{item.label}</span>
                {item.arrow && (
                  <svg className="w-4 h-4 text-gray-400 group-hover:text-[#007185]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </div>
            ))}

            {/* Amazon Neighbourhood */}
            <Link
              to="/neighborhood"
              onClick={onClose}
              className="flex items-center gap-2 py-2.5 hover:bg-[#f0f9f4] px-2 rounded group"
            >
              <div className="w-5 h-5 rounded-full bg-[#0a6245] flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
              </div>
              <span className="text-sm font-semibold text-[#0a6245] group-hover:underline">Amazon Neighbourhood</span>
            </Link>

            {/* Vocal for Local */}
            <Link
              to="/vocal-for-local"
              onClick={onClose}
              className="flex items-center gap-2 py-2.5 hover:bg-[#fff8e7] px-2 rounded group"
            >
              <div className="w-5 h-5 rounded-full bg-[#e07b00] flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-[#e07b00] group-hover:underline">Amazon Vocal for Local</span>
            </Link>
          </div>

          {/* Help */}
          <div className="py-4 px-4">
            <h2 className="font-bold text-base text-gray-900 mb-3">Help & Settings</h2>
            <Link to="/account" onClick={onClose} className="block py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded">Your Account</Link>
            <Link to="/orders" onClick={onClose} className="block py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded">Your Orders</Link>
            <div className="py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded cursor-pointer">Customer Service</div>
            <div className="py-2 text-sm text-gray-700 hover:text-[#007185] hover:bg-gray-50 px-2 rounded cursor-pointer">Sign In</div>
          </div>
        </div>
      </div>
    </>
  )
}

// ── Navbar ─────────────────────────────────────────────────────────────────────
export function Navbar({ locationArea = 'New Delhi 110001' }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const { cartCount, wishlist, totalCredits } = useAppContext()
  const { user, profile, signOut } = useAuth()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/neighborhood?q=${encodeURIComponent(searchQuery)}`)
  }

  return (
    <>
      <AllSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="bg-[#131921] text-white sticky top-0 z-40">

        {/* ── Main row ── */}
        <div className="max-w-screen-2xl mx-auto px-3 py-2 flex items-center gap-2">

          {/* Logo */}
          <Link to="/" className="flex-shrink-0 mr-1" aria-label="Amazon India Home">
            <svg className="h-8 w-auto" viewBox="0 0 120 36" fill="none" style={{ minWidth: 88 }}>
              <text x="2" y="24" fill="white" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="22">amazon</text>
              <text x="82" y="24" fill="#FF9900" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="12">.in</text>
              <path d="M18 28 C30 34, 60 36, 100 30" stroke="#FF9900" strokeWidth="2" fill="none" strokeLinecap="round"/>
              <polygon points="97,27 103,30 97,33" fill="#FF9900"/>
            </svg>
          </Link>

          {/* Deliver to */}
          <Link to="/neighborhood" className="hidden lg:flex flex-col text-xs hover:outline hover:outline-1 hover:outline-white rounded px-1 py-1 transition-all flex-shrink-0">
            <span className="text-gray-300 text-[10px] leading-none">Deliver to</span>
            <span className="font-bold text-sm leading-snug flex items-center gap-1 mt-0.5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              {locationArea.length > 18 ? locationArea.slice(0, 18) + '…' : locationArea}
            </span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 flex max-w-3xl mx-2" role="search">
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="bg-[#e3e6e6] text-gray-700 text-xs px-2 rounded-l-md border-r border-gray-300 focus:outline-none h-10 flex-shrink-0 cursor-pointer"
              aria-label="Search category"
            >
              {SEARCH_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search Amazon.in"
              className="flex-1 px-3 py-2 text-black text-sm focus:outline-none h-10 min-w-0"
              aria-label="Search Amazon"
            />
            <button
              type="submit"
              className="bg-[#febd69] hover:bg-[#f3a847] text-black px-4 rounded-r-md transition-colors h-10 flex items-center justify-center"
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>

          {/* Right items */}
          <div className="flex items-center gap-1 flex-shrink-0 ml-1">

            {/* Green Credits pill */}
            <Link
              to="/account/green-credits"
              className="flex flex-col items-center hover:outline hover:outline-1 hover:outline-white rounded px-2 py-1 transition-all"
              aria-label={`Green Credits: ${totalCredits}`}
            >
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded-full bg-[#0a6245] flex items-center justify-center flex-shrink-0">
                  <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17 8C8 10 5.9 16.17 3.82 19.54c-.23.39-.1.87.27 1.1.37.22.84.09 1.06-.29C7 17 9 13 17 11v3l4-4-4-4v2z"/>
                  </svg>
                </div>
                <span className="text-[#febd69] font-bold text-sm leading-none">{totalCredits}</span>
              </div>
              <span className="text-gray-400 text-[10px] leading-none mt-0.5">Credits</span>
            </Link>

            {/* Account */}
            {user ? (
              <div className="hidden md:flex flex-col text-xs hover:outline hover:outline-1 hover:outline-white rounded px-2 py-1 transition-all relative group">
                <span className="text-gray-300 text-[10px] leading-none">Hello, {profile?.full_name?.split(' ')[0] || user.email?.split('@')[0]}</span>
                <span className="font-bold text-sm leading-snug">Account &amp; Lists</span>
                <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded shadow-xl p-3 w-56 hidden group-hover:block z-50">
                  <Link to="/account" className="block text-sm text-gray-800 hover:text-[#007185] py-1">Your Account</Link>
                  <Link to="/orders" className="block text-sm text-gray-800 hover:text-[#007185] py-1">Your Orders</Link>
                  <Link to="/account/profile" className="block text-sm text-gray-800 hover:text-[#007185] py-1">Your Profile</Link>
                  <Link to="/account/wishlist" className="block text-sm text-gray-800 hover:text-[#007185] py-1">Wishlist</Link>
                  <div className="border-t border-gray-200 my-2" />
                  <button onClick={signOut} className="w-full text-left text-sm text-[#CC0C39] hover:underline py-1">Sign Out</button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="hidden md:flex flex-col text-xs hover:outline hover:outline-1 hover:outline-white rounded px-2 py-1 transition-all">
                <span className="text-gray-300 text-[10px] leading-none">Hello, sign in</span>
                <span className="font-bold text-sm leading-snug">Account &amp; Lists</span>
              </Link>
            )}

            {/* Returns & Orders */}
            <Link to="/orders" className="hidden md:flex flex-col text-xs hover:outline hover:outline-1 hover:outline-white rounded px-2 py-1 transition-all">
              <span className="text-gray-300 text-[10px] leading-none">Returns</span>
              <span className="font-bold text-sm leading-snug">&amp; Orders</span>
            </Link>

            {/* Wishlist */}
            <Link
              to="/account/wishlist"
              className="hidden md:flex flex-col items-center hover:outline hover:outline-1 hover:outline-white rounded px-2 py-1 transition-all relative"
              aria-label={`Wishlist: ${wishlist.length} items`}
            >
              <div className="relative">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#CC0C39] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-none text-gray-400 mt-0.5">Wishlist</span>
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="flex items-end gap-1 hover:outline hover:outline-1 hover:outline-white rounded px-2 py-1 transition-all"
              aria-label={`Cart: ${cartCount} items`}
            >
              <div className="relative">
                <svg className="w-9 h-8" viewBox="0 0 40 34" fill="none">
                  <text x="22" y="10" fill="#f08804" fontSize="13" fontWeight="bold" textAnchor="middle">
                    {cartCount > 99 ? '99+' : cartCount}
                  </text>
                  <path d="M4 4h3l4.5 18h18l3-12H10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <circle cx="15" cy="28" r="2" fill="white"/>
                  <circle cx="25" cy="28" r="2" fill="white"/>
                </svg>
              </div>
              <span className="font-bold text-sm leading-none pb-1">Cart</span>
            </Link>
          </div>
        </div>

        {/* ── Sub-nav ── */}
        <div className="bg-[#232F3E] px-3">
          <div className="max-w-screen-2xl mx-auto flex items-center gap-0 text-sm overflow-x-auto scrollbar-none">

            {/* All button — opens sidebar */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2.5 hover:outline hover:outline-1 hover:outline-white rounded transition-all whitespace-nowrap font-bold flex-shrink-0"
              aria-label="Open all categories"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              All
            </button>

            <Link to="/neighborhood" className="flex items-center gap-1.5 px-3 py-2 mx-0.5 rounded text-sm font-bold whitespace-nowrap flex-shrink-0 bg-[#067D62] text-white">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              Neighbourhood
            </Link>

            {/* Seller Hub */}
            <Link to="/seller/returns" className="px-3 py-2.5 text-sm whitespace-nowrap hover:outline hover:outline-1 hover:outline-white rounded transition-all flex-shrink-0 font-semibold text-[#febd69]">
              Seller Hub
            </Link>

            {[
              { label: 'Fresh',            to: '/fresh' },
              { label: 'Vocal for Local',  to: '/vocal-for-local' },
              { label: 'Sell',             to: '/sell' },
              { label: 'Best Sellers',     to: '/best-sellers' },
              { label: 'Mobiles',          to: '/mobiles' },
              { label: "Today's Deals",    to: '/deals' },
              { label: 'Customer Service', to: '/help' },
              { label: 'Electronics',      to: '/electronics' },
              { label: 'Prime',            to: '/prime' },
            ].map(item => {
              const isLocal = item.label === 'Vocal for Local'
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={isLocal
                    ? 'flex items-center px-3 py-2 mx-0.5 rounded text-sm font-bold whitespace-nowrap flex-shrink-0 bg-[#e07b00] text-white hover:outline hover:outline-1 hover:outline-white transition-all'
                    : 'px-3 py-2.5 text-sm whitespace-nowrap hover:outline hover:outline-1 hover:outline-white rounded transition-all flex-shrink-0'
                  }
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>
      </header>
    </>
  )
}
