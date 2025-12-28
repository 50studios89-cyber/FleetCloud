-- Add map_embed_url column to companies table for Google Maps embed
ALTER TABLE public.companies 
ADD COLUMN map_embed_url text;