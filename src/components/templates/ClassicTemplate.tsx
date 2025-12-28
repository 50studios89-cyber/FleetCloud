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
  Quote,
  Package,
  Shield,
  Zap,
  Settings,
  Users,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import { getLocalizedContent } from "@/components/MultilingualInput";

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

const parseStatValue = (value: string): { numericValue: number; displaySuffix: string } => {
  const upperValue = value.toUpperCase().trim();
  if (upperValue.endsWith('K')) return { numericValue: parseFloat(upperValue.slice(0, -1)) * 1000, displaySuffix: 'K' };
  if (upperValue.endsWith('M')) return { numericValue: parseFloat(upperValue.slice(0, -1)) * 1000000, displaySuffix: 'M' };
  return { numericValue: parseFloat(value) || 0, displaySuffix: '' };
};

const AnimatedCounter = ({ value, suffix = "", displayAs }: { value: number; suffix?: string; displayAs?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [isInView, setIsInView] = useState(false);
  
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !isInView) setIsInView(true); }, { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [isInView]);
  
  useEffect(() => {
    if (!isInView || value === 0) return;
    const duration = 2000, steps = 60, increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) { setCount(value); clearInterval(timer); } else setCount(Math.floor(current));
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

const ClassicTemplate = ({
  company, partners, services, testimonials, galleryImages, heroSlides, stats,
  heroContent, aboutContent, ctaContent, currentSlide, setCurrentSlide, displayHeroSlides,
}: TemplateProps) => {
  const { t, i18n } = useTranslation();

  const renderStars = (count: number) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`w-4 h-4 ${star <= count ? "fill-warning text-warning" : "text-muted-foreground"}`} />
      ))}
    </div>
  );

  const getIcon = (iconName: string | null) => iconMap[iconName || ''] || Package;

  return (
    <>
      {/* Classic Hero - Split Layout */}
      <section className="min-h-screen pt-20 bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="container mx-auto px-4 py-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[70vh]">
            <div className="order-2 lg:order-1">
              <div className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                {company.tagline || t('publicSite.hero.defaultDescription')}
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                {getLocalizedContent(displayHeroSlides[0]?.title, i18n.language) || company.name}
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                {getLocalizedContent(heroContent?.content, i18n.language) || t('publicSite.hero.defaultDescription')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="gap-2 text-lg" asChild>
                  <a href={heroContent?.button_url || '#contact'}>
                    {getLocalizedContent(heroContent?.button_text, i18n.language) || t('publicSite.hero.getQuote')}
                    <ArrowRight className="w-5 h-5" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="text-lg" asChild>
                  <a href="#about">
                    {getLocalizedContent(heroContent?.extra_data?.secondary_button as string, i18n.language) || t('publicSite.hero.learnMore')}
                  </a>
                </Button>
              </div>
              
              {/* Stats in hero */}
              {stats.length > 0 && (
                <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t">
                  {stats.slice(0, 3).map((stat) => {
                    const { numericValue, displaySuffix } = parseStatValue(stat.value);
                    return (
                      <div key={stat.id}>
                        <p className="text-3xl font-bold text-primary">
                          <AnimatedCounter value={numericValue} suffix={getLocalizedContent(stat.suffix, i18n.language) || ""} displayAs={displaySuffix} />
                        </p>
                        <p className="text-sm text-muted-foreground">{getLocalizedContent(stat.label, i18n.language)}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="order-1 lg:order-2 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src={displayHeroSlides[0]?.image_url || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'} 
                  alt={company.name}
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Truck className="w-10 h-10 text-primary-foreground" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners - Simple Row */}
      {partners.length > 0 && (
        <section className="py-12 border-y bg-muted/30">
          <div className="container mx-auto px-4">
            <p className="text-center text-sm text-muted-foreground mb-6 uppercase tracking-wider">{t('publicSite.partners.trustedBy')}</p>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
              {partners.map((partner) => (
                <img key={partner.id} src={partner.logo_url} alt={partner.name} className="h-10 w-auto grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services - List Style */}
      {services.length > 0 && (
        <section id="services" className="py-20 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.services.title')}</h2>
              <p className="text-lg text-muted-foreground">{t('publicSite.services.subtitle')}</p>
            </div>
            <div className="space-y-4">
              {services.map((service, index) => {
                const IconComponent = getIcon(service.icon);
                return (
                  <div key={service.id} className="group flex items-center gap-6 p-6 rounded-xl border bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <IconComponent className="w-8 h-8" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="text-xl font-semibold text-foreground mb-1">{getLocalizedContent(service.title, i18n.language)}</h3>
                      <p className="text-muted-foreground">{getLocalizedContent(service.description, i18n.language)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* About Section - Traditional */}
      <section id="about" className="py-20 bg-muted/30 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <img 
                src={aboutContent?.image_url || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=80"} 
                alt="About us"
                className="rounded-2xl shadow-lg"
              />
            </div>
            <div>
              <p className="text-primary font-semibold mb-2 uppercase tracking-wider">{t('publicSite.about.titlePrefix')}</p>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                {getLocalizedContent(aboutContent?.title, i18n.language) || company.name}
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
                  {getLocalizedContent(aboutContent?.button_text, i18n.language) || t('publicSite.about.contactUs')}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery - Grid with borders */}
      {galleryImages.length > 0 && (
        <section id="gallery" className="py-20 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.gallery.title')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('publicSite.gallery.subtitle')}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {galleryImages.map((image) => (
                <Dialog key={image.id}>
                  <DialogTrigger asChild>
                    <div className="group relative aspect-square overflow-hidden cursor-pointer border">
                      <img src={image.image_url} alt={image.title || 'Gallery'} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl p-0 bg-transparent border-0">
                    <img src={image.image_url} alt={image.title || 'Gallery'} className="w-full rounded-lg" />
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials - Cards with border */}
      {testimonials.length > 0 && (
        <section id="testimonials" className="py-20 bg-muted/30 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('publicSite.testimonials.title')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('publicSite.testimonials.subtitle')}</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((testimonial) => {
                const clientName = getLocalizedContent(testimonial.client_name, i18n.language);
                const clientCompany = getLocalizedContent(testimonial.client_company, i18n.language);
                const comment = getLocalizedContent(testimonial.comment, i18n.language);
                return (
                  <Card key={testimonial.id} className="border-2">
                    <CardContent className="p-6">
                      <Quote className="w-10 h-10 text-primary/20 mb-4" />
                      <p className="text-foreground mb-6 leading-relaxed">"{comment}"</p>
                      <div className="flex items-center gap-4 pt-4 border-t">
                        {testimonial.client_image_url ? (
                          <img src={testimonial.client_image_url} alt={clientName} className="w-12 h-12 rounded-full object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-lg font-bold text-primary">{clientName.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-foreground">{clientName}</p>
                          <p className="text-sm text-muted-foreground">{clientCompany}</p>
                        </div>
                        <div className="ms-auto">{renderStars(testimonial.rating || 5)}</div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section - Simple Banner */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            {getLocalizedContent(ctaContent?.title, i18n.language) || t('publicSite.cta.defaultTitle')}
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            {getLocalizedContent(ctaContent?.content, i18n.language) || t('publicSite.cta.defaultDescription')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="gap-2 text-lg bg-white text-primary hover:bg-white/90" asChild>
              <a href={ctaContent?.button_url || '#contact'}>
                {getLocalizedContent(ctaContent?.button_text, i18n.language) || t('publicSite.cta.getFreeQuote')}
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
            {ctaContent?.extra_data?.show_secondary_button && (
              <Button size="lg" variant="outline" className="text-lg bg-transparent border-white text-white hover:bg-white/10" asChild>
                <a href={ctaContent?.extra_data?.secondary_button_url || `tel:${company.phone || ''}`}>
                  <Phone className="w-5 h-5 me-2" />
                  {getLocalizedContent(ctaContent?.extra_data?.secondary_button_text, i18n.language) || t('publicSite.cta.callUsNow')}
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{t('publicSite.contact.title')}</h2>
              <p className="text-lg text-muted-foreground mb-8">{t('publicSite.contact.subtitle')}</p>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Phone className="w-6 h-6 text-primary" />
                  <span className="text-foreground">{company.phone || t('publicSite.contact.notProvided')}</span>
                </div>
                <div className="flex items-center gap-4">
                  <Mail className="w-6 h-6 text-primary" />
                  <span className="text-foreground">{company.email || t('publicSite.contact.notProvided')}</span>
                </div>
                <div className="flex items-center gap-4">
                  <MapPin className="w-6 h-6 text-primary" />
                  <span className="text-foreground">{company.address || t('publicSite.contact.notProvided')}</span>
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                {company.facebook && <a href={company.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"><Facebook className="w-5 h-5" /></a>}
                {company.instagram && <a href={company.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"><Instagram className="w-5 h-5" /></a>}
                {company.linkedin && <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"><Linkedin className="w-5 h-5" /></a>}
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border h-[400px]">
              {company.map_embed_url ? (
                <iframe src={company.map_embed_url} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="Location" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <MapPin className="w-12 h-12 text-muted-foreground" />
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
            <div className="flex items-center gap-3">
              {company.logo_url ? (
                <img src={company.logo_url} alt={company.name} className="h-8" />
              ) : (
                <Truck className="w-8 h-8" />
              )}
              <span className="font-bold text-lg">{company.name}</span>
            </div>
            <p className="text-background/60 text-sm">© {new Date().getFullYear()} {company.name}. {t('publicSite.footer.rights')}</p>
          </div>
        </div>
      </footer>

      {/* WhatsApp */}
      {company.whatsapp && (
        <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer" className="fixed bottom-6 end-6 z-50 w-14 h-14 rounded-full bg-success text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
          <MessageCircle className="w-7 h-7" />
        </a>
      )}
    </>
  );
};

export default ClassicTemplate;
