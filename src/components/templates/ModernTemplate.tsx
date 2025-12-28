import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { 
  Truck, 
  Warehouse, 
  Globe, 
  Clock, 
  Phone, 
  Mail, 
  MapPin,
  Star,
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  ChevronRight,
  ChevronLeft,
  Quote,
  Package,
  Shield,
  Zap,
  Settings,
  Users,
  MessageCircle,
} from "lucide-react";
import { getLocalizedContent } from "@/components/MultilingualInput";

// Icon mapping for dynamic icons
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Truck, Warehouse, Globe, Clock, Package, Shield, Zap, Settings, Users, Mail, Phone, MapPin,
};

interface TemplateProps {
  company: any;
  partners: any[];
  services: any[];
  testimonials: any[];
  galleryImages: any[];
  heroSlides: any[];
  stats: any[];
  heroContent: any;
  aboutContent: any;
  ctaContent: any;
  currentSlide: number;
  setCurrentSlide: (slide: number) => void;
  displayHeroSlides: any[];
}

// Helper to parse values like "50K", "100K", "200" into numbers
const parseStatValue = (value: string): { numericValue: number; displaySuffix: string } => {
  const upperValue = value.toUpperCase().trim();
  if (upperValue.endsWith('K')) {
    return { numericValue: parseFloat(upperValue.slice(0, -1)) * 1000, displaySuffix: 'K' };
  }
  if (upperValue.endsWith('M')) {
    return { numericValue: parseFloat(upperValue.slice(0, -1)) * 1000000, displaySuffix: 'M' };
  }
  return { numericValue: parseFloat(value) || 0, displaySuffix: '' };
};

// Animated counter component
const AnimatedCounter = ({ value, suffix = "", displayAs }: { value: number; suffix?: string; displayAs?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [isInView, setIsInView] = useState(false);
  
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isInView) {
          setIsInView(true);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [isInView]);
  
  useEffect(() => {
    if (!isInView || value === 0) return;
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [isInView, value]);
  
  const formatDisplay = () => {
    if (displayAs === 'K') return Math.floor(count / 1000);
    if (displayAs === 'M') return (count / 1000000).toFixed(1);
    return count.toLocaleString();
  };
  
  return <span ref={ref}>{formatDisplay()}{displayAs}{suffix}</span>;
};

const ModernTemplate = ({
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
}: TemplateProps) => {
  const { t, i18n } = useTranslation();

  const renderStars = (count: number) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star 
          key={star}
          className={`w-4 h-4 ${star <= count ? "fill-warning text-warning" : "text-muted-foreground"}`} 
        />
      ))}
    </div>
  );

  const getIcon = (iconName: string | null) => {
    if (!iconName || !iconMap[iconName]) return Package;
    return iconMap[iconName];
  };

  return (
    <>
      {/* Hero Section with Slideshow */}
      <section className="relative h-screen min-h-[600px] overflow-hidden pt-16">
        {displayHeroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.image_url || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80'})` }}
            />
            <div 
              className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" 
              style={{ opacity: ((heroContent?.extra_data?.overlay_opacity as number) ?? 60) / 100 }}
            />
          </div>
        ))}
        
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <p className="text-primary-foreground/90 font-semibold mb-4 animate-fade-in">
              {getLocalizedContent(displayHeroSlides[currentSlide]?.subtitle, i18n.language) || company.tagline}
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {getLocalizedContent(displayHeroSlides[currentSlide]?.title, i18n.language) || company.name}
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-xl">
              {getLocalizedContent(heroContent?.content, i18n.language) || t('publicSite.hero.defaultDescription')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="gap-2 text-lg" asChild>
                <a href={heroContent?.button_url || '#contact'}>
                  {getLocalizedContent(heroContent?.button_text, i18n.language) || t('publicSite.hero.getQuote')}
                  <ArrowRight className="w-5 h-5" />
                </a>
              </Button>
              <Button size="lg" variant="outline" className="text-lg bg-white/10 border-white/30 text-white hover:bg-white/20" asChild>
                <a href={heroContent?.extra_data?.secondary_button_url as string || '#about'}>
                  {getLocalizedContent(heroContent?.extra_data?.secondary_button as string, i18n.language) || t('publicSite.hero.learnMore')}
                </a>
              </Button>
            </div>
          </div>
        </div>

        {displayHeroSlides.length > 1 && (
          <>
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
              {displayHeroSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index === currentSlide ? "bg-white w-8" : "bg-white/50 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => setCurrentSlide((currentSlide - 1 + displayHeroSlides.length) % displayHeroSlides.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => setCurrentSlide((currentSlide + 1) % displayHeroSlides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </section>

      {/* Partners Marquee */}
      {partners.length > 0 && (
        <section className="py-8 bg-muted/50 border-y overflow-hidden">
          <div className="flex w-max animate-marquee">
            {[...partners, ...partners, ...partners, ...partners].map((partner, index) => (
              <div key={`${partner.id}-${index}`} className="flex-shrink-0 mx-8">
                <img src={partner.logo_url} alt={partner.name} className="h-12 w-auto grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Services Section */}
      {services.length > 0 && (
        <section id="services" className="py-20 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.services.title')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('publicSite.services.subtitle')}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {services.map((service) => {
                const IconComponent = getIcon(service.icon);
                return (
                  <Card key={service.id} className="group overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all">
                    <div className="relative aspect-video overflow-hidden">
                      <img src={service.image_url || "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&h=400&fit=crop"} alt={getLocalizedContent(service.title, i18n.language)} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                          <IconComponent className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold text-white">{getLocalizedContent(service.title, i18n.language)}</h3>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <p className="text-muted-foreground">{getLocalizedContent(service.description, i18n.language)}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Statistics Section */}
      {stats.length > 0 && (
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center bg-fixed" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1920&q=80')" }} />
          <div className="absolute inset-0 bg-primary/90" />
          <div className="container mx-auto px-4 relative">
            <h2 className="text-3xl font-bold text-white text-center mb-12">{t('publicSite.stats.title')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => {
                const { numericValue, displaySuffix } = parseStatValue(stat.value);
                return (
                  <div key={stat.id} className="text-center">
                    <p className="text-4xl md:text-5xl font-bold text-white mb-2">
                      <AnimatedCounter value={numericValue} suffix={getLocalizedContent(stat.suffix, i18n.language) || ""} displayAs={displaySuffix} />
                    </p>
                    <p className="text-white/80">{getLocalizedContent(stat.label, i18n.language)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section id="about" className="py-20 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                {getLocalizedContent(aboutContent?.title, i18n.language) || `${t('publicSite.about.titlePrefix')} ${company.name}`}
              </h2>
              <div className="space-y-4 text-muted-foreground text-lg">
                {aboutContent?.content ? (
                  <p>{getLocalizedContent(aboutContent.content, i18n.language)}</p>
                ) : (
                  <>
                    <p>{t('publicSite.about.defaultText1')}</p>
                    <p>{t('publicSite.about.defaultText2')}</p>
                  </>
                )}
              </div>
              <Button className="mt-8 gap-2" asChild>
                <a href={aboutContent?.button_url || '#contact'}>
                  {getLocalizedContent(aboutContent?.button_text, i18n.language) || t('publicSite.about.contactUs')} <ArrowRight className="w-4 h-4" />
                </a>
              </Button>
            </div>
            <div className="relative">
              <img src={aboutContent?.image_url || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=80"} alt="Logistics fleet" className="rounded-2xl shadow-2xl" />
              {stats.length > 0 && (
                <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-xl shadow-lg">
                  <p className="text-3xl font-bold">{stats[0].value}{getLocalizedContent(stats[0].suffix, i18n.language)}</p>
                  <p className="text-sm opacity-90">{getLocalizedContent(stats[0].label, i18n.language)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      {galleryImages.length > 0 && (
        <section id="gallery" className="py-20 bg-muted/50 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.gallery.title')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('publicSite.gallery.subtitle')}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {galleryImages.map((image) => (
                <Dialog key={image.id}>
                  <DialogTrigger asChild>
                    <div className="group relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer">
                      <img src={image.image_url} alt={image.title || 'Gallery image'} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-colors flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity text-center">
                          <p className="text-white font-semibold">{image.title}</p>
                          <span className="text-white/80 text-sm">{image.category}</span>
                        </div>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl p-0 bg-transparent border-0">
                    <img src={image.image_url} alt={image.title || 'Gallery image'} className="w-full rounded-lg" />
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Section */}
      {testimonials.length > 0 && (
        <section id="testimonials" className="py-20 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.testimonials.title')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('publicSite.testimonials.subtitle')}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((testimonial) => {
                const clientName = getLocalizedContent(testimonial.client_name, i18n.language);
                const clientCompany = getLocalizedContent(testimonial.client_company, i18n.language);
                const comment = getLocalizedContent(testimonial.comment, i18n.language);
                return (
                  <Card key={testimonial.id} className="border-0 shadow-lg relative overflow-hidden">
                    <div className="absolute top-4 right-4 text-primary/10">
                      <Quote className="w-16 h-16" />
                    </div>
                    <CardContent className="p-6 relative">
                      {renderStars(testimonial.rating || 5)}
                      <p className="text-muted-foreground my-4 italic leading-relaxed">"{comment}"</p>
                      <div className="flex items-center gap-4 pt-4 border-t">
                        {testimonial.client_image_url ? (
                          <img src={testimonial.client_image_url} alt={clientName} className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/20" />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-primary/20">
                            <span className="text-xl font-bold text-primary">{clientName.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-foreground">{clientName}</p>
                          <p className="text-sm text-muted-foreground">{clientCompany}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${ctaContent?.image_url || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80'}')` }} />
        <div className="absolute inset-0 gradient-dark opacity-90" />
        <div className="container mx-auto px-4 relative text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {getLocalizedContent(ctaContent?.title, i18n.language) || t('publicSite.cta.defaultTitle')}
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            {getLocalizedContent(ctaContent?.content, i18n.language) || t('publicSite.cta.defaultDescription')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="gap-2 text-lg" asChild>
              <a href={ctaContent?.button_url || '#contact'}>
                {getLocalizedContent(ctaContent?.button_text, i18n.language) || t('publicSite.cta.getFreeQuote')}
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
            {(ctaContent?.extra_data?.show_secondary_button !== false) && (
              <Button size="lg" variant="outline" className="text-lg bg-white/10 border-white/30 text-white hover:bg-white/20" asChild>
                <a href={ctaContent?.extra_data?.secondary_button_url as string || `tel:${company.phone || ''}`}>
                  <Phone className="w-5 h-5 me-2" />
                  {getLocalizedContent(ctaContent?.extra_data?.secondary_button as string, i18n.language) || t('publicSite.cta.callUs')}
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.contact.title')}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('publicSite.contact.subtitle')}</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{t('publicSite.contact.phone')}</h3>
                  <p className="text-muted-foreground">{company.phone || t('publicSite.contact.notProvided')}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{t('publicSite.contact.email')}</h3>
                  <p className="text-muted-foreground">{company.email || t('publicSite.contact.notProvided')}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{t('publicSite.contact.address')}</h3>
                  <p className="text-muted-foreground">{company.address || t('publicSite.contact.notProvided')}</p>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                {company.facebook && (
                  <a href={company.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
                {company.instagram && (
                  <a href={company.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {company.linkedin && (
                  <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
            <div className="bg-muted rounded-2xl overflow-hidden h-[400px]">
              {company.map_embed_url ? (
                <iframe src={company.map_embed_url} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Company location" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>{t('publicSite.contact.mapNotConfigured')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              {company.logo_url ? (
                <img src={company.logo_url} alt={company.name} className="h-8 w-auto" />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-background/20 flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
              )}
              <span className="font-bold">{company.name}</span>
            </div>
            <p className="text-background/60 text-sm">
              © {new Date().getFullYear()} {company.name}. {t('publicSite.footer.rights')}
            </p>
          </div>
        </div>
      </footer>

      {/* WhatsApp Float */}
      {company.whatsapp && (
        <a
          href={`https://wa.me/${company.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 end-6 z-50 w-14 h-14 rounded-full bg-success text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          aria-label={t('publicSite.whatsapp.chatWithUs')}
        >
          <MessageCircle className="w-7 h-7" />
        </a>
      )}
    </>
  );
};

export default ModernTemplate;
