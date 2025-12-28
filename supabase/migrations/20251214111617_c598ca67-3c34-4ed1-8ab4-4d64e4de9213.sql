-- Add last_published_at column to companies table
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS last_published_at TIMESTAMP WITH TIME ZONE;

-- Create public-sites storage bucket for generated JSON files
INSERT INTO storage.buckets (id, name, public)
VALUES ('public-sites', 'public-sites', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to the public-sites bucket
CREATE POLICY "Public can read public-sites"
ON storage.objects FOR SELECT
USING (bucket_id = 'public-sites');

-- Allow authenticated users with company role to upload to public-sites
CREATE POLICY "Company members can upload to public-sites"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'public-sites' 
  AND auth.role() = 'authenticated'
);

-- Allow service role to manage public-sites (for edge function)
CREATE POLICY "Service role can manage public-sites"
ON storage.objects FOR ALL
USING (bucket_id = 'public-sites')
WITH CHECK (bucket_id = 'public-sites');