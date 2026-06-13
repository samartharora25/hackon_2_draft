/**
 * Listings Service — Supabase Backend
 * 
 * Handles:
 *   1. Uploading product images to Supabase Storage
 *   2. Saving listing data to the `listings` table
 *   3. Fetching all active listings (publicly visible to everyone)
 * 
 * Storage bucket: "product-images" (must be created in Supabase dashboard)
 * Table: "listings" (created by schema.sql)
 */

import { supabase } from './supabase'

export interface ListingInsert {
  title: string
  category: string
  original_price: number
  asking_price: number
  purchase_date: string
  condition_grade: string
  condition_summary: string
  defects: string[]
  listing_type: string
  images: string[] // will be URLs after upload
  location_lat: number
  location_lng: number
  location_area: string
  seller_name: string
  seller_rating: number
  green_credits: number
  resale_value_1yr: number
  serial_number: string
}

export interface SupabaseListing {
  id: string
  title: string
  category: string
  original_price: number
  asking_price: number
  purchase_date: string | null
  condition_grade: string
  condition_summary: string | null
  defects: string[] | null
  listing_type: string
  images: string[] | null
  location_lat: number | null
  location_lng: number | null
  location_area: string | null
  status: string
  seller_name: string | null
  seller_rating: number | null
  green_credits: number | null
  resale_value_1yr: number | null
  serial_number: string | null
  is_local_artisan: boolean
  created_at: string
  seller_id: string | null
}

// ── Upload image to Supabase Storage ────────────────────────────────────────

export async function uploadProductImage(file: File, listingId: string): Promise<string | null> {
  const fileExt = file.name.split('.').pop() || 'jpg'
  const fileName = `${listingId}/${Date.now()}.${fileExt}`

  const { error } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Image upload error:', error.message)
    // If bucket doesn't exist, try uploading to a generic path
    // The URL will still be constructable
    return null
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('product-images')
    .getPublicUrl(fileName)

  return urlData.publicUrl
}

// ── Upload multiple images ──────────────────────────────────────────────────

export async function uploadProductImages(files: File[], listingId: string): Promise<string[]> {
  const urls: string[] = []

  for (const file of files) {
    const url = await uploadProductImage(file, listingId)
    if (url) urls.push(url)
  }

  return urls
}

// ── Save listing to Supabase DB ─────────────────────────────────────────────

export async function createListing(listing: ListingInsert, sellerId?: string): Promise<{ id: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from('listings')
    .insert({
      seller_id: sellerId || null,
      title: listing.title,
      category: listing.category,
      original_price: listing.original_price,
      asking_price: listing.asking_price,
      purchase_date: listing.purchase_date,
      condition_grade: listing.condition_grade,
      condition_summary: listing.condition_summary,
      defects: listing.defects,
      listing_type: listing.listing_type,
      images: listing.images,
      location_lat: listing.location_lat,
      location_lng: listing.location_lng,
      location_area: listing.location_area,
      status: 'active',
      seller_name: listing.seller_name,
      seller_rating: listing.seller_rating,
      green_credits: listing.green_credits,
      resale_value_1yr: listing.resale_value_1yr,
      serial_number: listing.serial_number,
      is_local_artisan: false,
    })
    .select('id')
    .single()

  if (error) {
    console.error('Create listing error:', error.message)
    return { id: null, error: error.message }
  }

  return { id: data?.id || null, error: null }
}

// ── Fetch all active listings (PUBLIC — no auth needed) ─────────────────────

export async function fetchAllListings(): Promise<SupabaseListing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Fetch listings error:', error.message)
    return []
  }

  return (data || []) as SupabaseListing[]
}

// ── Full publish flow: upload images + create listing ────────────────────────

export async function publishListingToSupabase(
  listing: ListingInsert,
  imageFiles: File[],
  sellerId?: string
): Promise<{ success: boolean; listingId: string | null; imageUrls: string[]; error: string | null }> {
  const tempId = `temp-${Date.now()}`

  // Step 1: Upload images
  let imageUrls: string[] = []
  if (imageFiles.length > 0) {
    imageUrls = await uploadProductImages(imageFiles, tempId)
  }

  // If image upload failed (e.g., bucket not created), use the original blob URLs
  // The listing will still be saved to the DB with whatever URLs we have
  const finalImages = imageUrls.length > 0 ? imageUrls : listing.images

  // Step 2: Create listing in DB
  const { id, error } = await createListing(
    { ...listing, images: finalImages },
    sellerId
  )

  if (error) {
    // If DB save fails (e.g., table not created yet), fall back to localStorage
    console.warn('Supabase save failed, using localStorage fallback:', error)
    return { success: false, listingId: null, imageUrls: finalImages, error }
  }

  return { success: true, listingId: id, imageUrls: finalImages, error: null }
}
