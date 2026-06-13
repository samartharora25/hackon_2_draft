import { useState, useMemo, useEffect, useCallback } from 'react'
import seedListings from '../data/seed_listings.json'
import { haversineDistance } from '../lib/haversine'
import { fetchAllListings, type SupabaseListing } from '../lib/listingsService'

export interface Listing {
  id: string
  seller_id: string
  seller_name: string
  seller_rating: number
  seller_since: number
  title: string
  category: string
  original_price: number
  asking_price: number
  purchase_date: string
  condition_grade: string
  condition_summary: string
  defects: string[]
  listing_type: string
  exchange_want?: string
  images: string[]
  location_lat: number
  location_lng: number
  location_area: string
  distance_km: number
  status: string
  is_local_artisan: boolean
  serial_number: string
  resale_value_1yr: number
  green_credits: number
  return_rate_key: string | null
  description?: string
  brand?: string
  reviews?: Array<{ rating: number; comment: string; reviewerName: string }>
  passport_nodes: Array<{
    owner_alias: string
    owned_from: string
    owned_until: string | null
    condition_at_transfer: string
    grade_at_transfer: string
    reason_for_transfer: string
    is_original_purchase: boolean
  }>
}

interface UseListingsOptions {
  radiusKm?: number
  userLat?: number
  userLng?: number
  tab?: string
  searchFilters?: {
    category?: string
    max_price?: number | null
    keywords?: string[]
    listing_type_preference?: string
  } | null
}

// ── Fetch products from DummyJSON and convert to Listing format ──────────────

interface DummyJsonProduct {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand: string
  images: string[]
  thumbnail: string
  reviews: Array<{ rating: number; comment: string; reviewerName: string; date: string }>
  returnPolicy: string
  warrantyInformation: string
  shippingInformation: string
}

// Delhi NCR locations for placing DummyJSON products nearby
const DUMMY_LOCATIONS = [
  { lat: 28.6280, lng: 77.2190, area: 'Connaught Place' },
  { lat: 28.5535, lng: 77.2588, area: 'Saket' },
  { lat: 28.6692, lng: 77.4538, area: 'Noida' },
  { lat: 28.4595, lng: 77.0266, area: 'Gurugram' },
  { lat: 28.6353, lng: 77.2250, area: 'Rajiv Chowk' },
  { lat: 28.5672, lng: 77.2100, area: 'Hauz Khas' },
  { lat: 28.6139, lng: 77.2090, area: 'New Delhi' },
  { lat: 28.7041, lng: 77.1025, area: 'Rohini' },
]

const SELLER_NAMES = ['Priya S.', 'Amit K.', 'Rohan M.', 'Sneha G.', 'Vikram P.', 'Neha R.', 'Arjun D.', 'Kavita B.']

function dummyJsonToListing(product: DummyJsonProduct, index: number): Listing {
  const loc = DUMMY_LOCATIONS[index % DUMMY_LOCATIONS.length]
  const seller = SELLER_NAMES[index % SELLER_NAMES.length]
  const secondHandPrice = Math.round(product.price * 55 * (1 - product.discountPercentage / 100)) // Convert USD to INR approx, apply discount
  const originalInr = Math.round(product.price * 83) // USD to INR
  const conditionGrades = ['Like New', 'Good', 'Good', 'Fair']
  const grade = conditionGrades[index % conditionGrades.length]

  return {
    id: `dj-${product.id}`,
    seller_id: `seller-dj-${index}`,
    seller_name: seller,
    seller_rating: Math.round((product.rating + 0.5) * 10) / 10,
    seller_since: 2020 + (index % 5),
    title: product.title,
    category: product.category,
    original_price: originalInr,
    asking_price: secondHandPrice,
    purchase_date: `${2024 - (index % 3)}-${String((index % 12) + 1).padStart(2, '0')}`,
    condition_grade: grade,
    condition_summary: product.description,
    defects: [],
    listing_type: 'resell',
    images: product.images.length > 0 ? product.images : [product.thumbnail],
    location_lat: loc.lat,
    location_lng: loc.lng,
    location_area: loc.area,
    distance_km: 0,
    status: 'active',
    is_local_artisan: false,
    serial_number: `SN-DJ-${product.id}`,
    resale_value_1yr: Math.round(secondHandPrice * 0.6),
    green_credits: Math.round(secondHandPrice * 0.03) + 15,
    return_rate_key: null,
    description: product.description,
    brand: product.brand,
    reviews: product.reviews?.map(r => ({ rating: r.rating, comment: r.comment, reviewerName: r.reviewerName })) || [],
    passport_nodes: [{
      owner_alias: seller,
      owned_from: 'Jan 2024',
      owned_until: null,
      condition_at_transfer: grade,
      grade_at_transfer: grade,
      reason_for_transfer: 'upgrade',
      is_original_purchase: true,
    }],
  }
}

async function fetchDummyJsonListings(): Promise<Listing[]> {
  try {
    const res = await fetch('https://dummyjson.com/products?limit=30&skip=0', { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return []
    const data = await res.json()
    return (data.products || []).map((p: DummyJsonProduct, i: number) => dummyJsonToListing(p, i))
  } catch {
    return []
  }
}

// ── Shared global store for user-published listings (localStorage fallback) ─
const STORAGE_KEY = 'amazon_nh_published_listings'

function loadLocalListings(): Listing[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as Listing[]
  } catch { /* ignore */ }
  return []
}

function saveLocalListings(listings: Listing[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(listings)) } catch { /* ignore */ }
}

let globalLocalListings: Listing[] = loadLocalListings()
let globalListeners: Array<() => void> = []

function notifyListeners() { globalListeners.forEach(fn => fn()) }

export function publishListing(listing: Listing) {
  globalLocalListings = [listing, ...globalLocalListings]
  saveLocalListings(globalLocalListings)
  notifyListeners()
}

// ── Convert Supabase row to Listing interface ───────────────────────────────

function supabaseToListing(row: SupabaseListing): Listing {
  return {
    id: row.id,
    seller_id: row.seller_id || '',
    seller_name: row.seller_name || 'Seller',
    seller_rating: row.seller_rating || 4.5,
    seller_since: 2024,
    title: row.title,
    category: row.category,
    original_price: row.original_price,
    asking_price: row.asking_price,
    purchase_date: row.purchase_date || '',
    condition_grade: row.condition_grade,
    condition_summary: row.condition_summary || '',
    defects: row.defects || [],
    listing_type: row.listing_type || 'resell',
    images: row.images || ['https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80'],
    location_lat: row.location_lat || 28.6139,
    location_lng: row.location_lng || 77.209,
    location_area: row.location_area || 'Delhi NCR',
    distance_km: 0,
    status: row.status,
    is_local_artisan: row.is_local_artisan,
    serial_number: row.serial_number || '',
    resale_value_1yr: row.resale_value_1yr || 0,
    green_credits: row.green_credits || 30,
    return_rate_key: null,
    passport_nodes: [],
  }
}

// ── Hook ────────────────────────────────────────────────────────────────────

export function useListings(options: UseListingsOptions = {}) {
  const {
    radiusKm = 10,
    userLat = 28.6139,
    userLng = 77.209,
    tab = 'all',
    searchFilters = null,
  } = options

  const [localListings, setLocalListings] = useState<Listing[]>(globalLocalListings)
  const [supabaseListings, setSupabaseListings] = useState<Listing[]>([])
  const [dummyJsonListings, setDummyJsonListings] = useState<Listing[]>([])

  // Subscribe to local listing changes (real-time within same browser)
  useEffect(() => {
    const listener = () => setLocalListings([...globalLocalListings])
    globalListeners.push(listener)
    return () => { globalListeners = globalListeners.filter(l => l !== listener) }
  }, [])

  // Fetch from Supabase on mount (visible to everyone globally)
  useEffect(() => {
    let cancelled = false
    fetchAllListings().then(rows => {
      if (!cancelled && rows.length > 0) {
        setSupabaseListings(rows.map(supabaseToListing))
      }
    })
    return () => { cancelled = true }
  }, [])

  // Fetch from DummyJSON (real product data with images, descriptions, reviews)
  useEffect(() => {
    let cancelled = false
    fetchDummyJsonListings().then(listings => {
      if (!cancelled && listings.length > 0) {
        setDummyJsonListings(listings)
      }
    })
    return () => { cancelled = true }
  }, [])

  // Combine: Supabase (highest priority) + local + DummyJSON + seed data
  const allListings = useMemo(() => {
    const supabaseIds = new Set(supabaseListings.map(l => l.id))
    const localFiltered = localListings.filter(l => !supabaseIds.has(l.id))
    return [...supabaseListings, ...localFiltered, ...dummyJsonListings, ...(seedListings as Listing[])]
  }, [supabaseListings, localListings, dummyJsonListings])

  const filtered = useMemo(() => {
    let list = allListings.map((l) => ({
      ...l,
      distance_km: haversineDistance(userLat, userLng, l.location_lat, l.location_lng),
    }))

    list = list.filter((l) => l.distance_km <= radiusKm)

    if (tab === 'resell') list = list.filter((l) => l.listing_type === 'resell')
    else if (tab === 'exchange') list = list.filter((l) => l.listing_type === 'exchange')
    else if (tab === 'donate') list = list.filter((l) => l.listing_type === 'donate')
    else if (tab === 'refurbish') list = list.filter((l) => l.listing_type === 'refurbish')
    else if (tab === 'local') list = list.filter((l) => l.is_local_artisan)

    if (searchFilters) {
      if (searchFilters.category && searchFilters.category !== '') {
        list = list.filter((l) => l.category.toLowerCase().includes(searchFilters.category!.toLowerCase()))
      }
      if (searchFilters.max_price) {
        list = list.filter((l) => l.asking_price <= searchFilters.max_price!)
      }
      if (searchFilters.keywords && searchFilters.keywords.length > 0) {
        list = list.filter((l) =>
          searchFilters.keywords!.some((kw) =>
            l.title.toLowerCase().includes(kw.toLowerCase()) || l.category.toLowerCase().includes(kw.toLowerCase())
          )
        )
      }
      if (searchFilters.listing_type_preference && searchFilters.listing_type_preference !== 'any') {
        list = list.filter((l) => l.listing_type === searchFilters.listing_type_preference)
      }
    }

    return list.sort((a, b) => a.distance_km - b.distance_km)
  }, [allListings, radiusKm, userLat, userLng, tab, searchFilters])

  const getById = useCallback((id: string) => allListings.find((l) => l.id === id) || null, [allListings])

  const addListing = useCallback((listing: Listing) => { publishListing(listing) }, [])

  // Refresh from Supabase
  const refresh = useCallback(() => {
    fetchAllListings().then(rows => {
      if (rows.length > 0) setSupabaseListings(rows.map(supabaseToListing))
    })
  }, [])

  return { listings: filtered, getById, addListing, allListings, refresh }
}
