import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { 
  Menu,
  X,
  ArrowUp
} from "lucide-react";
import fleetCloudLogo from "@/assets/fleet-cloud-logo.png";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ModernTemplate from "@/components/templates/ModernTemplate";
import ClassicTemplate from "@/components/templates/ClassicTemplate";
import BoldTemplate from "@/components/templates/BoldTemplate";

interface Company {
  id: string;
  name: string;
  tagline: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  facebook: string | null;
  instagram: string | null;
  linkedin: string | null;
  logo_url: string | null;
  map_embed_url: string | null;
  whatsapp: string | null;
}

interface Partner {
  id: string;
  name: string;
  logo_url: string;
  website: string | null;
}

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
}

interface Testimonial {
  id: string;
  client_name: string;
  client_company: string | null;
  client_image_url: string | null;
  client_logo_url: string | null;
  comment: string;
  rating: number | null;
}

interface GalleryImage {
  id: string;
  image_url: string;
  title: string | null;
  category: string | null;
}

interface HeroSlide {
  id: string;
  title: string | null;
  subtitle: string | null;
  image_url: string | null;
  button_text: string | null;
  button_url: string | null;
}

interface Stat {
  id: string;
  value: string;
  label: string;
  suffix: string | null;
}

interface SiteStyles {
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  background_color: string | null;
  text_color: string | null;
  font_heading: string | null;
  font_body: string | null;
  border_radius: string | null;
  layout_template: string | null;
}

interface PageContent {
  id: string;
  section_type: string;
  title: string | null;
  subtitle: string | null;
  content: string | null;
  button_text: string | null;
  button_url: string | null;
  image_url: string | null;
  extra_data: Record<string, unknown> | null;
}

interface StaticSiteData {
  company: Company;
  services: Service[];
  partners: Partner[];
  testimonials: Testimonial[];
  gallery: GalleryImage[];
  heroSlides: HeroSlide[];
  stats: Stat[];
  siteStyles: SiteStyles | null;
  pagesContent: Array<{
    id: string;
    section_type: string;
    title: string | null;
    subtitle: string | null;
    content: string | null;
    button_text: string | null;
    button_url: string | null;
    image_url: string | null;
    extra_data: unknown;
  }>;
  generatedAt: string;
}

// Type guard to safely cast extra_data
const getExtraData = (data: unknown): Record<string, unknown> | null => {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return data as Record<string, unknown>;
  }
  return null;
};

const PublicSite = () => {
  const { slug } = useParams();
  const { t } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // State for database data
  const [company, setCompany] = useState<Company | null>(null);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [siteStyles, setSiteStyles] = useState<SiteStyles | null>(null);
  const [heroContent, setHeroContent] = useState<PageContent | null>(null);
  const [aboutContent, setAboutContent] = useState<PageContent | null>(null);
  const [ctaContent, setCtaContent] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Handle scroll for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fetch from static JSON first, fallback to database
  useEffect(() => {
    const fetchData = async () => {
      if (!slug) return;
      
      setLoading(true);
      
      // Try to fetch from static JSON first (with cache-busting timestamp)
      const { data: urlData } = supabase.storage
        .from('public-sites')
        .getPublicUrl(`${slug}.json`);
      const staticUrl = `${urlData.publicUrl}?t=${Date.now()}`;
      
      try {
        const response = await fetch(staticUrl, {
          cache: 'no-store',
        });
        
        if (response.ok) {
          const staticData: StaticSiteData = await response.json();
          console.log('Loaded from static JSON:', staticData.generatedAt);
          
          // Set all data from static JSON
          setCompany(staticData.company);
          setServices(staticData.services);
          setPartners(staticData.partners);
          setTestimonials(staticData.testimonials);
          setGalleryImages(staticData.gallery);
          setHeroSlides(staticData.heroSlides);
          setStats(staticData.stats);
          setSiteStyles(staticData.siteStyles);
          
          // Map pages content
          const mapPageContent = (p: StaticSiteData['pagesContent'][0]): PageContent => ({
            id: p.id,
            section_type: p.section_type,
            title: p.title,
            subtitle: p.subtitle,
            content: p.content,
            button_text: p.button_text,
            button_url: p.button_url,
            image_url: p.image_url,
            extra_data: getExtraData(p.extra_data),
          });
          
          const heroData = staticData.pagesContent.find(p => p.section_type === 'hero');
          const aboutData = staticData.pagesContent.find(p => p.section_type === 'about');
          const ctaData = staticData.pagesContent.find(p => p.section_type === 'cta');
          
          setHeroContent(heroData ? mapPageContent(heroData) : null);
          setAboutContent(aboutData ? mapPageContent(aboutData) : null);
          setCtaContent(ctaData ? mapPageContent(ctaData) : null);
          
          setLoading(false);
          return;
        }
      } catch (error) {
        console.log('Static JSON not found, falling back to database:', error);
      }
      
      // Fallback: fetch from database
      console.log('Fetching from database...');
      
      // First, get the company by slug
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (companyError || !companyData) {
        console.error('Company not found:', companyError);
        setLoading(false);
        return;
      }
      
      setCompany(companyData);
      const companyId = companyData.id;
      
      // Fetch all related data in parallel
      const [
        partnersRes,
        servicesRes,
        testimonialsRes,
        galleryRes,
        heroSlidesRes,
        statsRes,
        stylesRes,
        pagesContentRes
      ] = await Promise.all([
        supabase.from('partners').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
        supabase.from('services').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
        supabase.from('testimonials').select('*').eq('company_id', companyId).eq('is_visible', true),
        supabase.from('gallery').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
        supabase.from('hero_slides').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
        supabase.from('stats').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
        supabase.from('site_styles').select('*').eq('company_id', companyId).maybeSingle(),
        supabase.from('pages_content').select('*').eq('company_id', companyId),
      ]);
      
      setPartners(partnersRes.data || []);
      setServices(servicesRes.data || []);
      setTestimonials(testimonialsRes.data || []);
      setGalleryImages(galleryRes.data || []);
      setHeroSlides(heroSlidesRes.data || []);
      setStats(statsRes.data || []);
      setSiteStyles(stylesRes.data);
      
      // Set pages content
      const pagesContent = pagesContentRes.data || [];
      const mapPageContent = (p: typeof pagesContent[0]): PageContent => ({
        id: p.id,
        section_type: p.section_type,
        title: p.title,
        subtitle: p.subtitle,
        content: p.content,
        button_text: p.button_text,
        button_url: p.button_url,
        image_url: p.image_url,
        extra_data: getExtraData(p.extra_data),
      });
      const heroData = pagesContent.find(p => p.section_type === 'hero');
      const aboutData = pagesContent.find(p => p.section_type === 'about');
      const ctaData = pagesContent.find(p => p.section_type === 'cta');
      setHeroContent(heroData ? mapPageContent(heroData) : null);
      setAboutContent(aboutData ? mapPageContent(aboutData) : null);
      setCtaContent(ctaData ? mapPageContent(ctaData) : null);
      
      setLoading(false);
    };
    
    fetchData();
  }, [slug]);

  // Apply dynamic styles
  useEffect(() => {
    if (!siteStyles) return;
    
    const root = document.documentElement;
    
    // Helper to convert hex to HSL
    const hexToHsl = (hex: string): string => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      if (!result) return "0 0% 0%";
      
      let r = parseInt(result[1], 16) / 255;
      let g = parseInt(result[2], 16) / 255;
      let b = parseInt(result[3], 16) / 255;
      
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
          case g: h = ((b - r) / d + 2) / 6; break;
          case b: h = ((r - g) / d + 4) / 6; break;
        }
      }
      
      return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
    };
    
    // Apply primary color
    if (siteStyles.primary_color) {
      root.style.setProperty('--primary', hexToHsl(siteStyles.primary_color));
    }
    
    // Apply accent color
    if (siteStyles.accent_color) {
      root.style.setProperty('--accent', hexToHsl(siteStyles.accent_color));
    }
    
    // Apply fonts
    if (siteStyles.font_heading) {
      root.style.setProperty('--font-heading', siteStyles.font_heading);
    }
    if (siteStyles.font_body) {
      root.style.setProperty('--font-body', siteStyles.font_body);
    }
    
    // Cleanup on unmount
    return () => {
      root.style.removeProperty('--primary');
      root.style.removeProperty('--accent');
      root.style.removeProperty('--font-heading');
      root.style.removeProperty('--font-body');
    };
  }, [siteStyles]);

  // Hero slideshow
  useEffect(() => {
    if (heroSlides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">{t('publicSite.companyNotFound')}</h1>
          <p className="text-muted-foreground">{t('publicSite.companyNotFoundDesc')}</p>
          <Link to="/">
            <Button className="mt-4">{t('publicSite.goHome')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Check if site has any content (services, testimonials, gallery, hero slides, or page content)
  const hasContent = services.length > 0 || 
    testimonials.length > 0 || 
    galleryImages.length > 0 || 
    heroSlides.length > 0 ||
    heroContent !== null ||
    aboutContent !== null ||
    ctaContent !== null ||
    partners.length > 0 ||
    stats.length > 0;

  // Show "Under Construction" page for empty sites
  if (!hasContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          {company.logo_url ? (
            <img src={company.logo_url} alt={company.name} className="h-20 w-auto mx-auto mb-6" />
          ) : (
            <img src={fleetCloudLogo} alt="Fleet Cloud" className="h-20 w-auto mx-auto mb-6" />
          )}
          <h1 className="text-3xl font-bold text-foreground mb-2">{company.name}</h1>
          <p className="text-lg text-muted-foreground mb-8">
            {t('underConstruction.subtitle')}
          </p>
          <div className="bg-card border rounded-xl p-8 shadow-lg mb-6">
            <img src={fleetCloudLogo} alt="Fleet Cloud" className="h-16 w-auto mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {t('underConstruction.title')}
            </h2>
            <p className="text-muted-foreground">
              {t('underConstruction.description')}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('underConstruction.poweredBy')} <Link to="/" className="text-primary hover:underline">Fleet Cloud</Link>
          </p>
        </div>
      </div>
    );
  }

  // Fallback hero slides if none exist (should rarely happen now)
  const displayHeroSlides = heroSlides.length > 0 ? heroSlides : [
    {
      id: '1',
      image_url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80",
      title: company.name,
      subtitle: company.tagline || "Delivering Excellence",
      button_text: null,
      button_url: null,
    }
  ];

  // Template props
  const templateProps = {
    company,
    partners,
    services,
    testimonials,
    galleryImages,
    heroSlides,
    stats,
    heroContent,
    aboutContent,
    ctaContent,
    currentSlide,
    setCurrentSlide,
    displayHeroSlides,
  };

  // Get the layout template
  const layoutTemplate = siteStyles?.layout_template || 'modern';

  // Render the appropriate template
  const renderTemplate = () => {
    switch (layoutTemplate) {
      case 'classic':
        return <ClassicTemplate {...templateProps} />;
      case 'bold':
        return <BoldTemplate {...templateProps} />;
      case 'modern':
      default:
        return <ModernTemplate {...templateProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {company.logo_url ? (
              <img src={company.logo_url} alt={company.name} className="h-10 w-auto" />
            ) : (
              <img src={fleetCloudLogo} alt="Fleet Cloud" className="h-10 w-auto" />
            )}
            <span className="text-xl font-bold text-foreground">{company.name}</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {services.length > 0 && <a href="#services" className="text-foreground font-medium hover:text-primary transition-colors">{t('publicSite.nav.services')}</a>}
            <a href="#about" className="text-foreground font-medium hover:text-primary transition-colors">{t('publicSite.nav.about')}</a>
            {galleryImages.length > 0 && <a href="#gallery" className="text-foreground font-medium hover:text-primary transition-colors">{t('publicSite.nav.gallery')}</a>}
            {testimonials.length > 0 && <a href="#testimonials" className="text-foreground font-medium hover:text-primary transition-colors">{t('publicSite.nav.testimonials')}</a>}
            <a href="#contact" className="text-foreground font-medium hover:text-primary transition-colors">{t('publicSite.nav.contact')}</a>
            <LanguageSwitcher />
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-background border-t">
            <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
              {services.length > 0 && (
                <a href="#services" className="text-foreground font-medium hover:text-primary transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>{t('publicSite.nav.services')}</a>
              )}
              <a href="#about" className="text-foreground font-medium hover:text-primary transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>{t('publicSite.nav.about')}</a>
              {galleryImages.length > 0 && (
                <a href="#gallery" className="text-foreground font-medium hover:text-primary transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>{t('publicSite.nav.gallery')}</a>
              )}
              {testimonials.length > 0 && (
                <a href="#testimonials" className="text-foreground font-medium hover:text-primary transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>{t('publicSite.nav.testimonials')}</a>
              )}
              <a href="#contact" className="text-foreground font-medium hover:text-primary transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>{t('publicSite.nav.contact')}</a>
              <div className="py-2">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Render selected template */}
      {renderTemplate()}

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 start-6 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default PublicSite;
