-- Run this in Supabase SQL Editor to create the storage bucket for product images
-- Go to: https://supabase.com/dashboard/project/oagjpqchjmurbjnqqeld/sql/new

-- Create storage bucket for product images (publicly readable)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,  -- publicly accessible (anyone can view images)
  5242880,  -- 5MB max per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- Allow anyone to read images (public bucket)
create policy "Public read access for product images"
on storage.objects for select
using (bucket_id = 'product-images');

-- Allow authenticated users to upload images
create policy "Authenticated users can upload product images"
on storage.objects for insert
with check (bucket_id = 'product-images');

-- Allow users to update their own images
create policy "Users can update own images"
on storage.objects for update
using (bucket_id = 'product-images');

-- Allow users to delete their own images
create policy "Users can delete own images"
on storage.objects for delete
using (bucket_id = 'product-images');
