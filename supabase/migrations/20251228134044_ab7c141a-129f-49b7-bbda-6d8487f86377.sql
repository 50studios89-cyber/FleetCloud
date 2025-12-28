-- Add social_links_template column to site_styles table
ALTER TABLE public.site_styles
ADD COLUMN social_links_template text DEFAULT 'space';