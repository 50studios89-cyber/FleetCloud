
-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('owner', 'admin', 'editor', 'viewer');

-- =====================
-- COMPANIES TABLE (TENANTS)
-- =====================
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  tagline TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  website TEXT,
  facebook TEXT,
  twitter TEXT,
  linkedin TEXT,
  instagram TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- =====================
-- PROFILES TABLE
-- =====================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =====================
-- USER ROLES TABLE
-- =====================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, company_id)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- =====================
-- SECURITY DEFINER FUNCTIONS
-- =====================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _company_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND company_id = _company_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID, _company_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND company_id = _company_id
  )
$$;

CREATE OR REPLACE FUNCTION public.get_user_company_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_id
  FROM public.profiles
  WHERE id = _user_id
$$;

-- =====================
-- PAGES CONTENT TABLE
-- =====================
CREATE TABLE public.pages_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  section_type TEXT NOT NULL, -- 'hero', 'about', 'cta'
  title TEXT,
  subtitle TEXT,
  content TEXT,
  button_text TEXT,
  button_url TEXT,
  image_url TEXT,
  extra_data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (company_id, section_type)
);

ALTER TABLE public.pages_content ENABLE ROW LEVEL SECURITY;

-- =====================
-- SERVICES TABLE
-- =====================
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'Package',
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- =====================
-- TESTIMONIALS TABLE
-- =====================
CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  client_name TEXT NOT NULL,
  client_company TEXT,
  comment TEXT NOT NULL,
  rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  client_image_url TEXT,
  client_logo_url TEXT,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- =====================
-- SITE STYLES TABLE
-- =====================
CREATE TABLE public.site_styles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL UNIQUE,
  primary_color TEXT DEFAULT '#3B82F6',
  secondary_color TEXT DEFAULT '#10B981',
  accent_color TEXT DEFAULT '#F59E0B',
  background_color TEXT DEFAULT '#FFFFFF',
  text_color TEXT DEFAULT '#1F2937',
  font_heading TEXT DEFAULT 'Inter',
  font_body TEXT DEFAULT 'Inter',
  border_radius TEXT DEFAULT 'md',
  custom_css TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_styles ENABLE ROW LEVEL SECURITY;

-- =====================
-- PARTNERS TABLE
-- =====================
CREATE TABLE public.partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  website TEXT,
  sort_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

-- =====================
-- GALLERY TABLE
-- =====================
CREATE TABLE public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  image_url TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  sort_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- =====================
-- STATS TABLE
-- =====================
CREATE TABLE public.stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  suffix TEXT,
  sort_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.stats ENABLE ROW LEVEL SECURITY;

-- =====================
-- MEDIA LIBRARY TABLE
-- =====================
CREATE TABLE public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL, -- 'image', 'video', 'document'
  size INTEGER,
  mime_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;

-- =====================
-- HERO SLIDES TABLE (for slideshow)
-- =====================
CREATE TABLE public.hero_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  subtitle TEXT,
  image_url TEXT,
  button_text TEXT,
  button_url TEXT,
  sort_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

-- =====================
-- RLS POLICIES
-- =====================

-- Companies: Public can view by slug, members can manage
CREATE POLICY "Public can view companies" ON public.companies
  FOR SELECT USING (true);

CREATE POLICY "Company members can update" ON public.companies
  FOR UPDATE USING (public.has_any_role(auth.uid(), id));

-- Profiles: Users can manage their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- User Roles: Only owners/admins can manage roles
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Owners can manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), company_id, 'owner'));

-- Pages Content: Public can view, members can manage
CREATE POLICY "Public can view pages content" ON public.pages_content
  FOR SELECT USING (true);

CREATE POLICY "Members can manage pages content" ON public.pages_content
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Services: Public can view visible, members can manage
CREATE POLICY "Public can view visible services" ON public.services
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Members can manage services" ON public.services
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Testimonials: Public can view visible, members can manage
CREATE POLICY "Public can view visible testimonials" ON public.testimonials
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Members can manage testimonials" ON public.testimonials
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Site Styles: Public can view, members can manage
CREATE POLICY "Public can view site styles" ON public.site_styles
  FOR SELECT USING (true);

CREATE POLICY "Members can manage site styles" ON public.site_styles
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Partners: Public can view visible, members can manage
CREATE POLICY "Public can view visible partners" ON public.partners
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Members can manage partners" ON public.partners
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Gallery: Public can view visible, members can manage
CREATE POLICY "Public can view visible gallery" ON public.gallery
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Members can manage gallery" ON public.gallery
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Stats: Public can view visible, members can manage
CREATE POLICY "Public can view visible stats" ON public.stats
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Members can manage stats" ON public.stats
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Media: Members only
CREATE POLICY "Members can view media" ON public.media
  FOR SELECT USING (public.has_any_role(auth.uid(), company_id));

CREATE POLICY "Members can manage media" ON public.media
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- Hero Slides: Public can view visible, members can manage
CREATE POLICY "Public can view visible hero slides" ON public.hero_slides
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Members can manage hero slides" ON public.hero_slides
  FOR ALL USING (public.has_any_role(auth.uid(), company_id));

-- =====================
-- UPDATED_AT TRIGGER
-- =====================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pages_content_updated_at BEFORE UPDATE ON public.pages_content
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_testimonials_updated_at BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_site_styles_updated_at BEFORE UPDATE ON public.site_styles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_partners_updated_at BEFORE UPDATE ON public.partners
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_gallery_updated_at BEFORE UPDATE ON public.gallery
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stats_updated_at BEFORE UPDATE ON public.stats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hero_slides_updated_at BEFORE UPDATE ON public.hero_slides
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================
-- PROFILE AUTO-CREATE TRIGGER
-- =====================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================
-- STORAGE BUCKET FOR TENANT MEDIA
-- =====================
INSERT INTO storage.buckets (id, name, public) VALUES ('company-assets', 'company-assets', true);

-- Storage policies: organize by company_id folder
CREATE POLICY "Public can view company assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'company-assets');

CREATE POLICY "Members can upload to their company folder" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'company-assets' 
    AND public.has_any_role(auth.uid(), (storage.foldername(name))[1]::uuid)
  );

CREATE POLICY "Members can update their company assets" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'company-assets' 
    AND public.has_any_role(auth.uid(), (storage.foldername(name))[1]::uuid)
  );

CREATE POLICY "Members can delete their company assets" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'company-assets' 
    AND public.has_any_role(auth.uid(), (storage.foldername(name))[1]::uuid)
  );

-- =====================
-- INDEXES FOR PERFORMANCE
-- =====================
CREATE INDEX idx_profiles_company_id ON public.profiles(company_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_company_id ON public.user_roles(company_id);
CREATE INDEX idx_services_company_id ON public.services(company_id);
CREATE INDEX idx_testimonials_company_id ON public.testimonials(company_id);
CREATE INDEX idx_partners_company_id ON public.partners(company_id);
CREATE INDEX idx_gallery_company_id ON public.gallery(company_id);
CREATE INDEX idx_stats_company_id ON public.stats(company_id);
CREATE INDEX idx_media_company_id ON public.media(company_id);
CREATE INDEX idx_hero_slides_company_id ON public.hero_slides(company_id);
CREATE INDEX idx_pages_content_company_id ON public.pages_content(company_id);
CREATE INDEX idx_companies_slug ON public.companies(slug);
