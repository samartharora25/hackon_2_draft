import React, { useState } from 'react'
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

export function Navbar({ locationArea = 'New Delhi 110001' }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState('All')
  const navigate = useNavigate()
  const { cartCount, wishlist, totalCredits } = useAppContext()
  const { user, profile, signOut } = useAuth()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/neighborhood?q=${encodeURIComponent(searchQuery)}`)
  }

  return (
    <header className="bg-[#131921] text-white sticky top-0 z-40">

      {/* ── Main row ── */}
      <div className="max-w-screen-2xl mx-auto px-3 py-2 flex items-center gap-2">

        {/* Logo — transparent, merges with dark nav */}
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
              {/* Dropdown */}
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
          <button className="flex items-center gap-1.5 px-3 py-2.5 hover:outline hover:outline-1 hover:outline-white rounded transition-all whitespace-nowrap font-bold flex-shrink-0">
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

          {/* Seller Hub — visible in sub-nav */}
          <Link to="/seller/returns" className="px-3 py-2.5 text-sm whitespace-nowrap hover:outline hover:outline-1 hover:outline-white rounded transition-all flex-shrink-0 font-semibold text-[#febd69]">
            Seller Hub
          </Link>

          {[
            { label: 'Fresh',            to: '/fresh' },
            { label: 'MX Player',        to: '/mx-player' },
            { label: 'Sell',             to: '/sell' },
            { label: 'Best Sellers',     to: '/best-sellers' },
            { label: 'Mobiles',          to: '/mobiles' },
            { label: "Today's Deals",    to: '/deals' },
            { label: 'Customer Service', to: '/help' },
            { label: 'Electronics',      to: '/electronics' },
            { label: 'Prime',            to: '/prime' },
          ].map(item => (
            <Link key={item.label} to={item.to} className="px-3 py-2.5 text-sm whitespace-nowrap hover:outline hover:outline-1 hover:outline-white rounded transition-all flex-shrink-0">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  )
}
