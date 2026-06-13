import React, { useState, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useListings } from '../hooks/useListings'
import { useAppContext } from '../context/AppContext'
import { PassportTimeline } from '../components/passport/PassportTimeline'
import { PassportQR } from '../components/passport/PassportQR'
import { ConditionBadge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { getProductFitScoreSync, type CustomerProfile } from '../lib/productFit'
import { getSellerChatResponse } from '../lib/sellerChatbot'
import { useAuth } from '../context/AuthContext'
import aiCache from '../data/ai_cache.json'
import returnRates from '../data/return_rates.json'

type ReturnRates = typeof returnRates
type ReturnRateKey = keyof ReturnRates

function StarRating({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5 stars`} className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-4 h-4 ${i <= Math.round(rating) ? 'text-[#FF9900]' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-gray-500 text-xs ml-1">{rating}</span>
    </span>
  )
}

export function ListingDetail() {
  const { id }       = useParams<{ id: string }>()
  const navigate     = useNavigate()
  const { getById }  = useListings()
  const { addToCart, isWishlisted, toggleWishlist, addCredits, cart, wishlist } = useAppContext()
  const { user } = useAuth()

  const [mainImage, setMainImage] = useState(0)
  const [chatOpen, setChatOpen]   = useState(false)
  const [chatMsg, setChatMsg]     = useState('')
  const [messages, setMessages]   = useState<{ text: string; mine: boolean; time: string }[]>([])
  const [narrative, setNarrative] = useState('')
  const [qrOpen, setQrOpen]       = useState(false)
  const [cartAdded, setCartAdded] = useState(false)
  const [isRecording, setIsRecording] = useState(false)

  const listing = id ? getById(id) : null

  useEffect(() => {
    if (!listing) return
    const cached = (aiCache as Record<string, { passport_narrative?: { narrative: string } }>)[listing.id]
    if (cached?.passport_narrative?.narrative) setNarrative(cached.passport_narrative.narrative)
  }, [listing])

  // ── Product Fit ML Score (must be BEFORE any early return) ──
  const fitScore = useMemo(() => {
    if (!listing) return null
    const mockProfile: CustomerProfile = {
      orderHistory: [
        { title: 'Nike Air Max Shoes', category: 'fashion', price: 3499 },
        { title: 'boAt Rockerz Earphones', category: 'electronics', price: 1299 },
        { title: 'Samsung Galaxy Buds', category: 'electronics', price: 4999 },
        { title: 'Bajaj Mixer Grinder', category: 'appliances', price: 2199 },
      ],
      cartItems: cart.map(c => ({ title: c.title, category: 'other', price: c.price })),
      wishlistItems: wishlist.map(w => ({ title: w.title, category: 'other', price: w.asking_price })),
      preferences: {
        avgPrice: 2500,
        topCategories: ['electronics', 'fashion', 'appliances', 'baby'],
      },
    }
    return getProductFitScoreSync(
      { title: listing.title, category: listing.category, price: listing.asking_price },
      mockProfile
    )
  }, [listing, cart, wishlist])

  if (!listing) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Listing not found.</p>
        <Link to="/neighborhood" className="text-[#007185] hover:underline mt-2 inline-block">Back to Neighbourhood</Link>
      </div>
    )
  }

  const depreciation  = Math.round((1 - listing.asking_price / listing.original_price) * 100)
  const returnRateData = listing.return_rate_key
    ? (returnRates as ReturnRates)[listing.return_rate_key as ReturnRateKey]
    : null
  const wishlisted = isWishlisted(listing.id)

  const handleAddToCart = () => {
    if (!user) { navigate('/login', { state: { from: `/neighborhood/listing/${listing.id}` } }); return }
    addToCart({
      id:              listing.id,
      title:           listing.title,
      price:           listing.asking_price,
      image:           listing.images[0],
      condition_grade: listing.condition_grade,
      seller_name:     listing.seller_name,
      quantity:        1,
    })
    setCartAdded(true)
    setTimeout(() => setCartAdded(false), 2500)
  }

  const handleToggleWishlist = () => {
    if (!user) { navigate('/login', { state: { from: `/neighborhood/listing/${listing.id}` } }); return }
    toggleWishlist({
      id:              listing.id,
      title:           listing.title,
      asking_price:    listing.asking_price,
      original_price:  listing.original_price,
      image:           listing.images[0],
      condition_grade: listing.condition_grade,
      distance_km:     listing.distance_km,
    })
  }

  const handleBuyNow = () => {
    if (!user) { navigate('/login', { state: { from: `/neighborhood/checkout/${listing.id}` } }); return }
    navigate(`/neighborhood/checkout/${listing.id}`)
  }

  const getSellerResponse = async (userMsg: string): Promise<string> => {
    const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || ''
    if (!GROQ_API_KEY) {
      // Contextual fallback
      const lower = userMsg.toLowerCase()
      if (lower.includes('available') || lower.includes('still')) return `Yes, the ${listing.title} is still available! It's in ${listing.condition_grade} condition. Would you like to proceed with the purchase?`
      if (lower.includes('price') || lower.includes('discount') || lower.includes('less')) return `The asking price is ₹${listing.asking_price.toLocaleString('en-IN')} which is already ${Math.round((1 - listing.asking_price/listing.original_price)*100)}% off the original price of ₹${listing.original_price.toLocaleString('en-IN')}. This is a fair price for ${listing.condition_grade} condition.`
      if (lower.includes('condition') || lower.includes('defect') || lower.includes('damage')) return `The item is graded as "${listing.condition_grade}". ${listing.condition_summary}${listing.defects.length > 0 ? ` Known defects: ${listing.defects.join(', ')}.` : ' No defects reported.'}`
      if (lower.includes('deliver') || lower.includes('pickup') || lower.includes('ship')) return `Amazon will pick up the item from me and deliver it to your address. Standard delivery timelines apply. You can track the shipment from your orders page.`
      if (lower.includes('warranty') || lower.includes('return') || lower.includes('refund')) return `Amazon's buyer protection covers this purchase. You have 48 hours after delivery to raise a dispute if the item doesn't match the listing description.`
      return `Thanks for your interest in the ${listing.title}! It's in ${listing.condition_grade} condition and priced at ₹${listing.asking_price.toLocaleString('en-IN')}. Feel free to ask me anything specific about this product.`
    }

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: `You are ${listing.seller_name}, selling "${listing.title}" on Amazon Neighbourhood. Product details: Price ₹${listing.asking_price} (original ₹${listing.original_price}), condition: ${listing.condition_grade}, condition summary: ${listing.condition_summary}, defects: ${listing.defects.join(', ') || 'none'}, category: ${listing.category}. You are helpful, honest about the product condition, and respond in 1-2 short sentences. Never invent features not mentioned. Amazon handles delivery - no meetups needed.` },
            { role: 'user', content: userMsg },
          ],
          temperature: 0.5,
          max_tokens: 150,
        }),
      })
      if (!res.ok) throw new Error('API error')
      const data = await res.json()
      return data.choices[0].message.content
    } catch {
      const lower = userMsg.toLowerCase()
      if (lower.includes('price')) return `The price is ₹${listing.asking_price.toLocaleString('en-IN')}, already ${Math.round((1-listing.asking_price/listing.original_price)*100)}% off retail.`
      return `The ${listing.title} is in ${listing.condition_grade} condition. Let me know if you have specific questions!`
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMsg.trim()) return
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const msg = chatMsg.trim()
    setMessages(prev => [...prev, { text: msg, mine: true, time: now }])
    setChatMsg('')
    
    // Use the SMOTE-trained seller chatbot with knowledge base
    const response = await getSellerChatResponse(msg, {
      productTitle: listing.title,
      category: listing.category,
      conditionGrade: listing.condition_grade,
      conditionSummary: listing.condition_summary,
      defects: listing.defects,
      askingPrice: listing.asking_price,
      originalPrice: listing.original_price,
      sellerName: listing.seller_name,
      ageYears: undefined, // derived from purchase_date if available
    })
    
    setMessages(prev => [...prev, {
      text: response,
      mine: false,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }])
  }

  const handleVoiceChat = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) return
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-IN'
    
    if (isRecording) { setIsRecording(false); return }
    setIsRecording(true)
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript
      setChatMsg(transcript)
      setIsRecording(false)
    }
    recognition.onerror = () => setIsRecording(false)
    recognition.onend = () => setIsRecording(false)
    recognition.start()
  }

  return (
    <main className="max-w-screen-xl mx-auto px-3 py-4 pb-24 md:pb-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#007185] mb-4 flex items-center gap-1">
        <Link to="/" className="hover:underline">Home</Link>
        <span>›</span>
        <Link to="/neighborhood" className="hover:underline">Neighbourhood</Link>
        <span>›</span>
        <span className="text-gray-500 truncate max-w-[200px]">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Left: Image gallery */}
        <div>
          <div className="bg-gray-50 rounded border overflow-hidden aspect-square mb-3">
            <img src={listing.images[mainImage]} alt={`${listing.title} main image`} className="w-full h-full object-contain" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {listing.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setMainImage(i)}
                className={`flex-shrink-0 w-16 h-16 rounded overflow-hidden border-2 transition-all ${i === mainImage ? 'border-[#FF9900]' : 'border-gray-200'}`}
                aria-label={`View image ${i + 1}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Details */}
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight mb-2">{listing.title}</h1>
            <div className="flex flex-wrap gap-2 items-center">
              <ConditionBadge grade={listing.condition_grade} />
              {listing.is_local_artisan && (
                <span className="text-xs bg-orange-50 text-[#FF6200] border border-[#FF6200] px-2 py-0.5 rounded font-semibold">
                  Local Maker
                </span>
              )}
            </div>
          </div>

          {/* Price */}
          {listing.listing_type === 'exchange' ? (
            <div>
              <p className="text-2xl font-bold text-[#0a6245]">Exchange Listing</p>
              <p className="text-sm text-gray-600 mt-1"><span className="font-medium">Wants:</span> {listing.exchange_want}</p>
            </div>
          ) : listing.listing_type === 'donate' ? (
            <p className="text-2xl font-bold text-[#0a6245]">Free — Donate</p>
          ) : (
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#0F1111]">₹{listing.asking_price.toLocaleString('en-IN')}</span>
                <span className="text-gray-400 line-through text-lg">₹{listing.original_price.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-sm text-[#0a6245] font-medium mt-1">
                -{depreciation}% from original — AI verified
              </p>
            </div>
          )}

          {/* Product Fit Match Badge */}
          {fitScore && (
            <div className={`border-2 rounded-lg p-3 ${
              fitScore.matchPercentage >= 80 ? 'border-[#067D62] bg-[#f0f9f4]' :
              fitScore.matchPercentage >= 60 ? 'border-[#FF9900] bg-orange-50' :
              'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-full border-[3px] flex items-center justify-center flex-shrink-0"
                  style={{ borderColor: fitScore.matchPercentage >= 80 ? '#067D62' : fitScore.matchPercentage >= 60 ? '#FF9900' : '#6c757d' }}
                >
                  <span className="text-sm font-bold" style={{ color: fitScore.matchPercentage >= 80 ? '#067D62' : fitScore.matchPercentage >= 60 ? '#FF9900' : '#6c757d' }}>
                    {fitScore.matchPercentage}%
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: fitScore.matchPercentage >= 80 ? '#067D62' : fitScore.matchPercentage >= 60 ? '#FF9900' : '#6c757d' }}>
                    {fitScore.matchLabel} for you
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {fitScore.reasons[0]}
                  </p>
                </div>
              </div>
              {fitScore.warnings.length > 0 && (
                <div className="mt-2 bg-[#FFF3CD] rounded px-2 py-1.5 text-xs text-gray-700">
                  {fitScore.warnings[0]}
                </div>
              )}
            </div>
          )}

          {/* Seller */}
          <div className="border border-gray-200 rounded p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#131921] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
              {listing.seller_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">{listing.seller_name}</p>
              <StarRating rating={listing.seller_rating} />
              <p className="text-xs text-gray-500">Amazon verified since {listing.seller_since}</p>
              <p className="text-xs text-[#0a6245]">Responds within 2 hours</p>
              <p className="text-xs text-[#0066C0] font-medium flex items-center gap-1 mt-0.5">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                Amazon Reselling Verified
              </p>
            </div>
          </div>

          {/* Return risk */}
          {returnRateData && returnRateData.return_rate > 25 && (
            <div className="p-3 bg-[#FFF3CD] border-l-4 border-[#FF9900] rounded-r text-sm" role="alert">
              <p className="font-semibold text-gray-900">
                {returnRateData.return_rate}% of buyers returned this product
              </p>
              <p className="text-gray-700 text-xs mt-0.5">Most common reason: {returnRateData.top_reason}</p>
              <button className="text-xs text-[#007185] hover:underline mt-1">See alternatives</button>
            </div>
          )}

          {/* Green credits earn */}
          <div className="flex items-center gap-2 text-sm text-[#0a6245] font-medium bg-[#f0f9f4] border border-[#c3e6cb] rounded px-3 py-2">
            <div className="w-5 h-5 rounded-full bg-[#0a6245] flex items-center justify-center flex-shrink-0">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17 8C8 10 5.9 16.17 3.82 19.54c-.23.39-.1.87.27 1.1.37.22.84.09 1.06-.29C7 17 9 13 17 11v3l4-4-4-4v2z"/>
              </svg>
            </div>
            <span>Buy this and earn <strong>{listing.green_credits} credits</strong> toward your next order</span>
          </div>

          {/* ── CTAs ── */}
          {listing.listing_type !== 'exchange' && listing.listing_type !== 'donate' && (
            <div className="space-y-2">
              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                className={`w-full font-bold py-3 rounded text-sm transition-all ${
                  cartAdded
                    ? 'bg-[#0a6245] text-white'
                    : 'bg-[#FF9900] hover:bg-[#e68900] text-black'
                }`}
                aria-label={cartAdded ? 'Added to cart' : 'Add to cart'}
              >
                {cartAdded ? 'Added to Cart' : 'Add to Cart'}
              </button>

              {/* Buy Now */}
              <button
                onClick={handleBuyNow}
                className="w-full bg-[#FFA41C] hover:bg-[#e8920a] text-black font-bold py-3 rounded text-sm transition-colors border border-[#e68900]"
              >
                Buy Now — ₹{listing.asking_price.toLocaleString('en-IN')}
              </button>

              {/* Wishlist + Chat row */}
              <div className="flex gap-2">
                <button
                  onClick={handleToggleWishlist}
                  className={`flex-1 flex items-center justify-center gap-2 border-2 py-2.5 rounded text-sm font-semibold transition-all ${
                    wishlisted
                      ? 'border-[#CC0C39] text-[#CC0C39] bg-red-50'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                  aria-pressed={wishlisted}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <svg className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  {wishlisted ? 'Wishlisted' : 'Wishlist'}
                </button>

                <button
                  onClick={() => setChatOpen(true)}
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-[#FF9900] text-[#FF9900] font-semibold py-2.5 rounded text-sm hover:bg-orange-50 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Chat with Seller
                </button>
              </div>
            </div>
          )}

          {/* Resale preview */}
          {listing.resale_value_1yr > 0 && (
            <div className="border border-gray-200 rounded p-3 bg-gray-50">
              <p className="text-sm font-semibold text-gray-700">
                Estimated resale value in 1 year:{' '}
                <span className="text-[#0a6245]">₹{listing.resale_value_1yr.toLocaleString('en-IN')}</span>
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Based on depreciation curves. Buy smart, sell later.</p>
            </div>
          )}
        </div>
      </div>

      {/* Passport */}
      {listing.passport_nodes?.length > 0 && (
        <div className="mb-6">
          <PassportTimeline nodes={listing.passport_nodes} narrative={narrative} />
        </div>
      )}

      {/* Passport QR button */}
      <div className="mb-6">
        <button
          onClick={() => setQrOpen(true)}
          className="flex items-center gap-2 text-sm text-[#0a6245] font-semibold hover:underline"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          Show Passport QR — Scan at meetpoint
        </button>
      </div>

      {/* Condition details */}
      <div className="bg-white rounded border border-gray-200 p-4 mb-6">
        <h2 className="font-semibold text-gray-900 mb-2">Condition Details</h2>
        <p className="text-sm text-gray-700 mb-3">{listing.condition_summary}</p>
        {listing.defects.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {listing.defects.map((d, i) => (
              <span key={i} className="text-xs bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full">{d}</span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#0a6245] font-medium">No defects reported</p>
        )}
      </div>

      {/* Modals */}
      <Modal open={qrOpen} onClose={() => setQrOpen(false)} title="Product Passport QR Code">
        <PassportQR listingId={listing.id} serialNumber={listing.serial_number} />
        <p className="text-xs text-gray-500 mt-3 text-center">
          Seller shows this QR at the Amazon Locker meetpoint. Buyer scans to see full ownership history.
        </p>
      </Modal>

      <Modal open={chatOpen} onClose={() => setChatOpen(false)} title={`Chat with ${listing.seller_name}`} size="md">
        <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
          <img src={listing.images[0]} alt="" className="w-12 h-12 rounded object-cover" />
          <div>
            <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{listing.title}</p>
            <p className="text-xs text-gray-500">{listing.listing_type === 'donate' ? 'Free' : `₹${listing.asking_price.toLocaleString('en-IN')}`}</p>
          </div>
        </div>
        <p className="text-xs text-[#0a6245] bg-[#f0f9f4] px-3 py-1.5 rounded mb-4 text-center">
          Your contact details are never shared
        </p>
        <div className="space-y-3 min-h-[200px] max-h-[300px] overflow-y-auto mb-4">
          {messages.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-8">No messages yet. Start the conversation!</p>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${msg.mine ? 'bg-[#FF9900] text-black' : 'bg-gray-100 text-gray-900'}`}>
                {msg.text}
                <p className="text-[10px] opacity-60 mt-0.5 text-right">{msg.time}</p>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={chatMsg}
            onChange={e => setChatMsg(e.target.value)}
            placeholder={`Ask about ${listing.title.slice(0, 30)}...`}
            className="flex-1 border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF9900]"
          />
          <button
            type="button"
            onClick={handleVoiceChat}
            className={`px-3 py-2 rounded border transition-colors ${isRecording ? 'bg-red-50 border-red-400 text-red-600 animate-pulse' : 'border-gray-200 text-gray-500 hover:text-gray-700'}`}
            aria-label="Voice input"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>
          <button type="submit" disabled={!chatMsg.trim()} className="bg-[#FF9900] text-black px-4 py-2 rounded font-semibold text-sm hover:bg-[#e68900] disabled:opacity-50">
            Send
          </button>
        </form>
      </Modal>
    </main>
  )
}
