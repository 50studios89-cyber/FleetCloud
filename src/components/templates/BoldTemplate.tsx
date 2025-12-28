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
  ChevronLeft,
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

const BoldTemplate = ({
  company, partners, services, testimonials, galleryImages, heroSlides, stats,
  heroContent, aboutContent, ctaContent, currentSlide, setCurrentSlide, displayHeroSlides,
}: TemplateProps) => {
  const { t, i18n } = useTranslation();

  const renderStars = (count: number) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`w-5 h-5 ${star <= count ? "fill-warning text-warning" : "text-muted-foreground"}`} />
      ))}
    </div>
  );

  const getIcon = (iconName: string | null) => iconMap[iconName || ''] || Package;

  return (
    <>
      {/* Bold Hero - Full screen with large typography */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {displayHeroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? "opacity-100" : "opacity-0"}`}
          >
            <div className="absolute inset-0 bg-cover bg-center scale-105" style={{ backgroundImage: `url(${slide.image_url || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80'})` }} />
            <div 
              className="absolute inset-0 bg-foreground" 
              style={{ opacity: ((heroContent?.extra_data?.overlay_opacity as number) ?? 60) / 100 }}
            />
          </div>
        ))}
        
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-none tracking-tight">
            {getLocalizedContent(displayHeroSlides[currentSlide]?.title, i18n.language) || company.name}
          </h1>
          <p className="text-xl md:text-2xl text-white/70 mb-10 max-w-3xl mx-auto">
            {getLocalizedContent(heroContent?.content, i18n.language) || t('publicSite.hero.defaultDescription')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="gap-2 text-lg h-14 px-8 rounded-none" asChild>
              <a href={heroContent?.button_url || '#contact'}>
                {getLocalizedContent(heroContent?.button_text, i18n.language) || t('publicSite.hero.getQuote')}
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="text-lg h-14 px-8 rounded-none border-2 bg-transparent border-white text-white hover:bg-white hover:text-foreground" asChild>
              <a href="#about">
                {getLocalizedContent(heroContent?.extra_data?.secondary_button as string, i18n.language) || t('publicSite.hero.learnMore')}
              </a>
            </Button>
          </div>
        </div>

        {/* Large slide navigation */}
        {displayHeroSlides.length > 1 && (
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-3">
            {displayHeroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-1 transition-all rounded-full ${index === currentSlide ? "bg-white w-16" : "bg-white/30 w-8 hover:bg-white/50"}`}
              />
            ))}
          </div>
        )}

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/50 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats Banner - Full width with large numbers */}
      {stats.length > 0 && (
        <section className="py-16 bg-primary">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => {
                const { numericValue, displaySuffix } = parseStatValue(stat.value);
                return (
                  <div key={stat.id} className="text-center">
                    <p className="text-5xl md:text-6xl font-black text-primary-foreground mb-2">
                      <AnimatedCounter value={numericValue} suffix={getLocalizedContent(stat.suffix, i18n.language) || ""} displayAs={displaySuffix} />
                    </p>
                    <p className="text-primary-foreground/70 uppercase tracking-wider text-sm">{getLocalizedContent(stat.label, i18n.language)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Partners - Large logos */}
      {partners.length > 0 && (
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap justify-center items-center gap-12">
              {partners.map((partner) => (
                <img key={partner.id} src={partner.logo_url} alt={partner.name} className="h-16 w-auto grayscale hover:grayscale-0 transition-all" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services - Magazine style grid */}
      {services.length > 0 && (
        <section id="services" className="py-24 scroll-mt-20">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl md:text-5xl font-black text-foreground mb-16 text-center">{t('publicSite.services.title')}</h2>
            <div className="grid md:grid-cols-2 gap-0">
              {services.map((service, index) => {
                const IconComponent = getIcon(service.icon);
                const isEven = index % 2 === 0;
                return (
                  <div key={service.id} className={`group relative ${isEven ? 'md:border-e' : ''} border-b last:border-b-0 p-8 md:p-12 hover:bg-muted/50 transition-colors`}>
                    <div className="flex items-start gap-6">
                      <div className="w-16 h-16 bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                        <IconComponent className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-foreground mb-3">{getLocalizedContent(service.title, i18n.language)}</h3>
                        <p className="text-muted-foreground text-lg">{getLocalizedContent(service.description, i18n.language)}</p>
                      </div>
                    </div>
                    <div className="absolute top-4 end-4 text-6xl font-black text-muted/20">{String(index + 1).padStart(2, '0')}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* About - Full width image with overlay */}
      <section id="about" className="relative min-h-[80vh] flex items-center scroll-mt-20">
        <div className="absolute inset-0">
          <img 
            src={aboutContent?.image_url || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1920&q=80"} 
            alt="About"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-foreground/70" />
        </div>
        <div className="relative container mx-auto px-4 py-24">
          <div className="max-w-3xl">
            <p className="text-primary font-bold text-lg mb-4 uppercase tracking-widest">{t('publicSite.about.titlePrefix')}</p>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-8">
              {getLocalizedContent(aboutContent?.title, i18n.language) || company.name}
            </h2>
            <div className="text-white/80 text-xl leading-relaxed space-y-4">
              {aboutContent?.content ? (
                <p>{getLocalizedContent(aboutContent.content, i18n.language)}</p>
              ) : (
                <>
                  <p>{t('publicSite.about.defaultText1')}</p>
                  <p>{t('publicSite.about.defaultText2')}</p>
                </>
              )}
            </div>
            <Button size="lg" className="mt-10 gap-2 h-14 px-8 rounded-none" asChild>
              <a href={aboutContent?.button_url || '#contact'}>
                {getLocalizedContent(aboutContent?.button_text, i18n.language) || t('publicSite.about.contactUs')}
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Gallery - Masonry style */}
      {galleryImages.length > 0 && (
        <section id="gallery" className="py-24 scroll-mt-20">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl md:text-5xl font-black text-foreground mb-16 text-center">{t('publicSite.gallery.title')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {galleryImages.map((image, index) => (
                <Dialog key={image.id}>
                  <DialogTrigger asChild>
                    <div className={`group relative overflow-hidden cursor-pointer ${index === 0 || index === 3 ? 'md:row-span-2' : ''}`}>
                      <img 
                        src={image.image_url} 
                        alt={image.title || 'Gallery'} 
                        className={`w-full object-cover transition-transform duration-500 group-hover:scale-110 ${index === 0 || index === 3 ? 'h-full min-h-[400px]' : 'aspect-square'}`}
                      />
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/60 transition-colors flex items-center justify-center">
                        <p className="text-white font-bold text-xl opacity-0 group-hover:opacity-100 transition-opacity">{image.title}</p>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-5xl p-0 bg-transparent border-0">
                    <img src={image.image_url} alt={image.title || 'Gallery'} className="w-full rounded-lg" />
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials - Large quote cards */}
      {testimonials.length > 0 && (
        <section id="testimonials" className="py-24 bg-foreground scroll-mt-20">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl md:text-5xl font-black text-background mb-16 text-center">{t('publicSite.testimonials.title')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              {testimonials.map((testimonial) => {
                const clientName = getLocalizedContent(testimonial.client_name, i18n.language);
                const clientCompany = getLocalizedContent(testimonial.client_company, i18n.language);
                const comment = getLocalizedContent(testimonial.comment, i18n.language);
                return (
                  <div key={testimonial.id} className="bg-background p-8 md:p-12">
                    <Quote className="w-12 h-12 text-primary mb-6" />
                    <p className="text-xl md:text-2xl text-foreground mb-8 leading-relaxed">"{comment}"</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {testimonial.client_image_url ? (
                          <img src={testimonial.client_image_url} alt={clientName} className="w-14 h-14 rounded-full object-cover" />
                        ) : (
                          <div className="w-14 h-14 bg-primary text-primary-foreground flex items-center justify-center">
                            <span className="text-xl font-black">{clientName.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-foreground">{clientName}</p>
                          <p className="text-muted-foreground">{clientCompany}</p>
                        </div>
                      </div>
                      {renderStars(testimonial.rating || 5)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section - Bold diagonal */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.1)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.1)_75%)] bg-[length:100px_100px]" />
        </div>
        <div className="container mx-auto px-4 relative text-center">
          <h2 className="text-4xl md:text-6xl font-black text-primary-foreground mb-6">
            {getLocalizedContent(ctaContent?.title, i18n.language) || t('publicSite.cta.defaultTitle')}
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            {getLocalizedContent(ctaContent?.content, i18n.language) || t('publicSite.cta.defaultDescription')}
          </p>
          <Button size="lg" variant="secondary" className="gap-2 h-16 px-12 text-lg rounded-none" asChild>
            <a href={ctaContent?.button_url || '#contact'}>
              {getLocalizedContent(ctaContent?.button_text, i18n.language) || t('publicSite.cta.getFreeQuote')}
              <ArrowRight className="w-6 h-6" />
            </a>
          </Button>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-4xl md:text-5xl font-black text-foreground mb-8">{t('publicSite.contact.title')}</h2>
              <div className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-primary text-primary-foreground flex items-center justify-center">
                    <Phone className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">{t('publicSite.contact.phone')}</p>
                    <p className="text-xl font-bold text-foreground">{company.phone || t('publicSite.contact.notProvided')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-primary text-primary-foreground flex items-center justify-center">
                    <Mail className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">{t('publicSite.contact.email')}</p>
                    <p className="text-xl font-bold text-foreground">{company.email || t('publicSite.contact.notProvided')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-primary text-primary-foreground flex items-center justify-center">
                    <MapPin className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">{t('publicSite.contact.address')}</p>
                    <p className="text-xl font-bold text-foreground">{company.address || t('publicSite.contact.notProvided')}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 mt-10">
                {company.facebook && <a href={company.facebook} target="_blank" rel="noopener noreferrer" className="w-14 h-14 bg-foreground text-background flex items-center justify-center hover:bg-primary transition-colors"><Facebook className="w-6 h-6" /></a>}
                {company.instagram && <a href={company.instagram} target="_blank" rel="noopener noreferrer" className="w-14 h-14 bg-foreground text-background flex items-center justify-center hover:bg-primary transition-colors"><Instagram className="w-6 h-6" /></a>}
                {company.linkedin && <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="w-14 h-14 bg-foreground text-background flex items-center justify-center hover:bg-primary transition-colors"><Linkedin className="w-6 h-6" /></a>}
              </div>
            </div>
            <div className="h-[500px]">
              {company.map_embed_url ? (
                <iframe src={company.map_embed_url} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="Location" />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <MapPin className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              {company.logo_url ? (
                <img src={company.logo_url} alt={company.name} className="h-10" />
              ) : (
                <div className="w-12 h-12 bg-background/10 flex items-center justify-center">
                  <Truck className="w-6 h-6" />
                </div>
              )}
              <span className="font-black text-xl">{company.name}</span>
            </div>
            <p className="text-background/50 text-sm">© {new Date().getFullYear()} {company.name}. {t('publicSite.footer.rights')}</p>
          </div>
        </div>
      </footer>

      {/* WhatsApp */}
      {company.whatsapp && (
        <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer" className="fixed bottom-6 end-6 z-50 w-16 h-16 bg-success text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
          <MessageCircle className="w-8 h-8" />
        </a>
      )}
    </>
  );
};

export default BoldTemplate;
