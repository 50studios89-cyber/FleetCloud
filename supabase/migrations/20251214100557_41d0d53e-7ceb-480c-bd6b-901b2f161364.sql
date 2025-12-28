-- Add layout_template column to site_styles table
ALTER TABLE public.site_styles 
ADD COLUMN layout_template text DEFAULT 'modern' NOT NULL;

-- Add check constraint for valid template values
ALTER TABLE public.site_styles 
ADD CONSTRAINT valid_layout_template 
CHECK (layout_template IN ('modern', 'classic', 'bold'));