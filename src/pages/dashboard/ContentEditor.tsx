import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Save, Plus, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import MediaPicker from "@/components/MediaPicker";
import MultilingualInput, { MultilingualValue, parseMultilingualValue, stringifyMultilingualValue } from "@/components/MultilingualInput";
import UsageIndicator from "@/components/UsageIndicator";
import { CONTENT_LIMITS } from "@/lib/contentLimits";

interface HeroSlide {
  id: string;
  imageUrl: string;
  title: MultilingualValue;
  subtitle: MultilingualValue;
  buttonText: string;
  buttonUrl: string;
  sortOrder: number;
  isVisible: boolean;
}
const ContentEditor = () => {
  const {
    toast
  } = useToast();
  const {
    user
  } = useAuth();
  const {
    t
  } = useTranslation();
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Hero section state
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [heroContent, setHeroContent] = useState({
    description: {
      en: "",
      ar: ""
    } as MultilingualValue,
    primaryButton: {
      en: "Get a Quote",
      ar: "احصل على عرض سعر"
    } as MultilingualValue,
    primaryButtonUrl: "#contact",
    secondaryButton: {
      en: "Learn More",
      ar: "اعرف المزيد"
    } as MultilingualValue,
    secondaryButtonUrl: "#about",
    overlayOpacity: 60,
    backgroundType: "slideshow" as "image" | "slideshow"
  });

  // About section state
  const [aboutContent, setAboutContent] = useState({
    title: {
      en: "About Our Company",
      ar: "عن شركتنا"
    } as MultilingualValue,
    description: {
      en: "",
      ar: ""
    } as MultilingualValue,
    imageUrl: "",
    buttonText: {
      en: "Contact Us",
      ar: "تواصل معنا"
    } as MultilingualValue,
    buttonUrl: "#contact"
  });

  // CTA section state
  const [ctaContent, setCtaContent] = useState({
    title: {
      en: "Ready to Get Started?",
      ar: "هل أنت مستعد للبدء؟"
    } as MultilingualValue,
    description: {
      en: "Contact us today for a free consultation and quote.",
      ar: "تواصل معنا اليوم للحصول على استشارة وعرض أسعار مجاني."
    } as MultilingualValue,
    primaryButton: {
      en: "Get Free Quote",
      ar: "احصل على عرض مجاني"
    } as MultilingualValue,
    primaryButtonUrl: "#contact",
    secondaryButton: {
      en: "Call Us Now",
      ar: "اتصل بنا الآن"
    } as MultilingualValue,
    secondaryButtonUrl: "",
    backgroundImage: "",
    showSecondaryButton: true
  });

  // Fetch companyId first
  useEffect(() => {
    const fetchCompanyId = async () => {
      if (!user) return;
      const {
        data
      } = await supabase.from("profiles").select("company_id").eq("id", user.id).maybeSingle();
      if (data?.company_id) {
        setCompanyId(data.company_id);
      }
    };
    fetchCompanyId();
  }, [user]);

  // Fetch data when companyId is available
  useEffect(() => {
    if (companyId) {
      fetchData();
    }
  }, [companyId]);
  const fetchData = async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      const [slidesRes, heroRes, aboutRes, ctaRes] = await Promise.all([supabase.from("hero_slides").select("*").eq("company_id", companyId).order("sort_order"), supabase.from("pages_content").select("*").eq("company_id", companyId).eq("section_type", "hero").maybeSingle(), supabase.from("pages_content").select("*").eq("company_id", companyId).eq("section_type", "about").maybeSingle(), supabase.from("pages_content").select("*").eq("company_id", companyId).eq("section_type", "cta").maybeSingle()]);

      // Set hero slides - only if data exists, otherwise keep empty array
      if (slidesRes.data && slidesRes.data.length > 0) {
        setHeroSlides(slidesRes.data.map(s => ({
          id: s.id,
          imageUrl: s.image_url || "",
          title: parseMultilingualValue(s.title),
          subtitle: parseMultilingualValue(s.subtitle),
          buttonText: s.button_text || "",
          buttonUrl: s.button_url || "",
          sortOrder: s.sort_order || 0,
          isVisible: s.is_visible ?? true
        })));
      } else {
        // Start with empty slides for new accounts
        setHeroSlides([]);
      }

      // Set hero content
      if (heroRes.data) {
        const extra = heroRes.data.extra_data as Record<string, unknown> || {};
        setHeroContent({
          description: parseMultilingualValue(heroRes.data.content),
          primaryButton: parseMultilingualValue(heroRes.data.button_text) || {
            en: "Get a Quote",
            ar: "احصل على عرض سعر"
          },
          primaryButtonUrl: heroRes.data.button_url || "#contact",
          secondaryButton: parseMultilingualValue(extra.secondary_button as string) || {
            en: "Learn More",
            ar: "اعرف المزيد"
          },
          secondaryButtonUrl: extra.secondary_button_url as string || "#about",
          overlayOpacity: extra.overlay_opacity as number || 60,
          backgroundType: extra.background_type as "image" | "slideshow" || "slideshow"
        });
      }

      // Set about content
      if (aboutRes.data) {
        setAboutContent({
          title: parseMultilingualValue(aboutRes.data.title) || {
            en: "About Our Company",
            ar: "عن شركتنا"
          },
          description: parseMultilingualValue(aboutRes.data.content),
          imageUrl: aboutRes.data.image_url || "",
          buttonText: parseMultilingualValue(aboutRes.data.button_text) || {
            en: "Contact Us",
            ar: "تواصل معنا"
          },
          buttonUrl: aboutRes.data.button_url || "#contact"
        });
      }

      // Set CTA content
      if (ctaRes.data) {
        const extra = ctaRes.data.extra_data as Record<string, unknown> || {};
        setCtaContent({
          title: parseMultilingualValue(ctaRes.data.title) || {
            en: "Ready to Get Started?",
            ar: "هل أنت مستعد للبدء؟"
          },
          description: parseMultilingualValue(ctaRes.data.content) || {
            en: "Contact us today for a free consultation and quote.",
            ar: "تواصل معنا اليوم للحصول على استشارة وعرض أسعار مجاني."
          },
          primaryButton: parseMultilingualValue(ctaRes.data.button_text) || {
            en: "Get Free Quote",
            ar: "احصل على عرض مجاني"
          },
          primaryButtonUrl: ctaRes.data.button_url || "#contact",
          secondaryButton: parseMultilingualValue(extra.secondary_button as string) || {
            en: "Call Us Now",
            ar: "اتصل بنا الآن"
          },
          secondaryButtonUrl: extra.secondary_button_url as string || "",
          backgroundImage: ctaRes.data.image_url || "",
          showSecondaryButton: extra.show_secondary_button as boolean ?? true
        });
      }
    } catch (error) {
      console.error("Error fetching content:", error);
      toast({
        title: "Error",
        description: "Failed to load content",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  const saveHeroSection = async () => {
    if (!companyId) return;
    setSaving(true);
    try {
      // Delete existing slides and insert new ones
      await supabase.from("hero_slides").delete().eq("company_id", companyId);
      const slidesToInsert = heroSlides.map((slide, index) => ({
        company_id: companyId,
        image_url: slide.imageUrl,
        title: stringifyMultilingualValue(slide.title),
        subtitle: stringifyMultilingualValue(slide.subtitle),
        button_text: slide.buttonText,
        button_url: slide.buttonUrl,
        sort_order: index,
        is_visible: slide.isVisible
      }));
      await supabase.from("hero_slides").insert(slidesToInsert);

      // Upsert hero page content
      const {
        data: existing
      } = await supabase.from("pages_content").select("id").eq("company_id", companyId).eq("section_type", "hero").maybeSingle();
      const heroData = {
        company_id: companyId,
        section_type: "hero",
        content: stringifyMultilingualValue(heroContent.description),
        button_text: stringifyMultilingualValue(heroContent.primaryButton),
        button_url: heroContent.primaryButtonUrl,
        extra_data: {
          secondary_button: stringifyMultilingualValue(heroContent.secondaryButton),
          secondary_button_url: heroContent.secondaryButtonUrl,
          overlay_opacity: heroContent.overlayOpacity,
          background_type: heroContent.backgroundType
        }
      };
      if (existing) {
        await supabase.from("pages_content").update(heroData).eq("id", existing.id);
      } else {
        await supabase.from("pages_content").insert(heroData);
      }
      toast({
        title: "Saved!",
        description: "Hero section updated. Click 'Publish' to make changes live."
      });
    } catch (error) {
      console.error("Error saving hero:", error);
      toast({
        title: "Error",
        description: "Failed to save hero section",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };
  const saveAboutSection = async () => {
    if (!companyId) return;
    setSaving(true);
    try {
      const {
        data: existing
      } = await supabase.from("pages_content").select("id").eq("company_id", companyId).eq("section_type", "about").maybeSingle();
      const aboutData = {
        company_id: companyId,
        section_type: "about",
        title: stringifyMultilingualValue(aboutContent.title),
        content: stringifyMultilingualValue(aboutContent.description),
        image_url: aboutContent.imageUrl,
        button_text: stringifyMultilingualValue(aboutContent.buttonText),
        button_url: aboutContent.buttonUrl
      };
      if (existing) {
        await supabase.from("pages_content").update(aboutData).eq("id", existing.id);
      } else {
        await supabase.from("pages_content").insert(aboutData);
      }
      toast({
        title: "Saved!",
        description: "About section updated. Click 'Publish' to make changes live."
      });
    } catch (error) {
      console.error("Error saving about:", error);
      toast({
        title: "Error",
        description: "Failed to save about section",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };
  const saveCtaSection = async () => {
    if (!companyId) return;
    setSaving(true);
    try {
      const {
        data: existing
      } = await supabase.from("pages_content").select("id").eq("company_id", companyId).eq("section_type", "cta").maybeSingle();
      const ctaData = {
        company_id: companyId,
        section_type: "cta",
        title: stringifyMultilingualValue(ctaContent.title),
        content: stringifyMultilingualValue(ctaContent.description),
        button_text: stringifyMultilingualValue(ctaContent.primaryButton),
        button_url: ctaContent.primaryButtonUrl,
        image_url: ctaContent.backgroundImage,
        extra_data: {
          secondary_button: stringifyMultilingualValue(ctaContent.secondaryButton),
          secondary_button_url: ctaContent.secondaryButtonUrl,
          show_secondary_button: ctaContent.showSecondaryButton
        }
      };
      if (existing) {
        await supabase.from("pages_content").update(ctaData).eq("id", existing.id);
      } else {
        await supabase.from("pages_content").insert(ctaData);
      }
      toast({
        title: "Saved!",
        description: "CTA section updated. Click 'Publish' to make changes live."
      });
    } catch (error) {
      console.error("Error saving CTA:", error);
      toast({
        title: "Error",
        description: "Failed to save CTA section",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };
  const isAtBannerLimit = heroSlides.length >= CONTENT_LIMITS.banners;

  const addHeroSlide = () => {
    if (isAtBannerLimit) {
      toast({
        title: t('limits.limitReached'),
        description: t('limits.cannotAddMore'),
        variant: "destructive"
      });
      return;
    }
    const newSlide: HeroSlide = {
      id: `new-${Date.now()}`,
      imageUrl: "",
      title: {
        en: "New Slide Title",
        ar: "عنوان الشريحة الجديدة"
      },
      subtitle: {
        en: "New Slide Subtitle",
        ar: "العنوان الفرعي للشريحة الجديدة"
      },
      buttonText: "",
      buttonUrl: "",
      sortOrder: heroSlides.length,
      isVisible: true
    };
    setHeroSlides([...heroSlides, newSlide]);
  };
  const removeHeroSlide = (id: string) => {
    setHeroSlides(heroSlides.filter(slide => slide.id !== id));
  };
  const updateHeroSlide = (id: string, field: keyof HeroSlide, value: string | boolean | number | MultilingualValue) => {
    setHeroSlides(heroSlides.map(slide => slide.id === id ? {
      ...slide,
      [field]: value
    } : slide));
  };
  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>;
  }
  return <div className="space-y-6 animate-fade-in text-start">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('content.title')}</h1>
          <p className="text-muted-foreground">{t('content.subtitle')}</p>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-6 text-start">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid rtl:direction-rtl">
          <TabsTrigger value="hero" className="rtl:order-3">{t('content.heroSection')}</TabsTrigger>
          <TabsTrigger value="about" className="rtl:order-2">{t('content.about')}</TabsTrigger>
          <TabsTrigger value="cta" className="rtl:order-1">{t('content.callToAction')}</TabsTrigger>
        </TabsList>

        {/* Hero Section */}
        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle>{t('content.hero.title')}</CardTitle>
              <CardDescription>{t('content.hero.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-start">
              {/* Background Type */}
              <div className="space-y-2 text-start">
                <Label>{t('content.hero.backgroundType')}</Label>
                <Select value={heroContent.backgroundType} onValueChange={(v: "image" | "slideshow") => setHeroContent({
                ...heroContent,
                backgroundType: v
              })}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">{t('content.hero.singleImage')}</SelectItem>
                    <SelectItem value="slideshow">{t('content.hero.imageSlideshow')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Overlay Opacity */}
              <div className="space-y-2 text-start">
                <Label>{t('content.hero.overlayOpacity')}: {heroContent.overlayOpacity}%</Label>
                <Slider value={[heroContent.overlayOpacity]} onValueChange={([v]) => setHeroContent({
                ...heroContent,
                overlayOpacity: v
              })} max={100} step={5} className="max-w-sm" />
              </div>


              {/* Slideshow Images */}
              {(heroContent.backgroundType === "slideshow" || heroContent.backgroundType === "image") && <div className="space-y-4 text-start">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <Label className="text-base font-medium">
                          {heroContent.backgroundType === "slideshow" ? t('content.hero.slideshowImages') : t('content.hero.backgroundImage')}
                        </Label>
                        {heroContent.backgroundType === "slideshow" && <UsageIndicator current={heroSlides.length} max={CONTENT_LIMITS.banners} />}
                      </div>
                      {heroContent.backgroundType === "slideshow" && <Button variant="outline" size="sm" onClick={addHeroSlide} className="gap-1 w-full sm:w-auto" disabled={isAtBannerLimit}>
                          <Plus className="w-4 h-4" />
                          {t('content.hero.addSlide')}
                        </Button>}
                    </div>

                  {heroSlides.slice(0, heroContent.backgroundType === "image" ? 1 : undefined).map((slide, index) => <div key={slide.id} className="p-4 rounded-lg border bg-muted/30 space-y-4 text-start">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">{t('content.hero.slide')} {index + 1}</span>
                        {heroContent.backgroundType === "slideshow" && heroSlides.length > 1 && <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => removeHeroSlide(slide.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>}
                      </div>
                      
                      <MediaPicker value={slide.imageUrl} onChange={url => updateHeroSlide(slide.id, "imageUrl", url)} label={t('content.hero.slideImage')} category="banner" />

                      <div className="grid sm:grid-cols-2 gap-4">
                        <MultilingualInput value={slide.title} onChange={val => updateHeroSlide(slide.id, "title", val)} label={t('content.hero.slideTitle')} placeholder={{
                    en: t('content.hero.mainHeadline'),
                    ar: "العنوان الرئيسي"
                  }} />
                        <MultilingualInput value={slide.subtitle} onChange={val => updateHeroSlide(slide.id, "subtitle", val)} label={t('content.hero.slideSubtitle')} placeholder={{
                    en: t('content.hero.slideSubtitle'),
                    ar: "العنوان الفرعي"
                  }} />
                      </div>
                    </div>)}
                </div>}
              
              <MultilingualInput value={heroContent.description} onChange={val => setHeroContent({
              ...heroContent,
              description: val
            })} label={t('content.aboutSection.descriptionLabel')} placeholder={{
              en: t('content.aboutSection.descriptionPlaceholder'),
              ar: "أخبر زوارك عن شركتك..."
            }} multiline rows={3} />

              <div className="space-y-4 text-start">
                <Label className="text-base font-medium">{t('content.hero.primaryButtonText')}</Label>
                <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
                  <MultilingualInput value={heroContent.primaryButton} onChange={val => setHeroContent({
                  ...heroContent,
                  primaryButton: val
                })} label={t('content.aboutSection.buttonText')} placeholder={{
                  en: "e.g., Get a Quote",
                  ar: "مثال: احصل على عرض سعر"
                }} />
                  <div className="space-y-2 text-start">
                    <Label className="text-xs text-muted-foreground">{t('content.hero.primaryButtonUrl')}</Label>
                    <Input value={heroContent.primaryButtonUrl} onChange={e => setHeroContent({
                    ...heroContent,
                    primaryButtonUrl: e.target.value
                  })} placeholder="#contact or https://example.com" />
                    <p className="text-xs text-muted-foreground">Use # for sections (e.g., #services, #about, #contact) or full URL</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-start">
                <Label className="text-base font-medium">{t('content.hero.secondaryButtonText')}</Label>
                <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
                  <MultilingualInput value={heroContent.secondaryButton} onChange={val => setHeroContent({
                  ...heroContent,
                  secondaryButton: val
                })} label={t('content.aboutSection.buttonText')} placeholder={{
                  en: "e.g., Learn More",
                  ar: "مثال: اعرف المزيد"
                }} />
                  <div className="space-y-2 text-start">
                    <Label className="text-xs text-muted-foreground">{t('content.hero.secondaryButtonUrl')}</Label>
                    <Input value={heroContent.secondaryButtonUrl} onChange={e => setHeroContent({
                    ...heroContent,
                    secondaryButtonUrl: e.target.value
                  })} placeholder="#about or https://example.com" />
                    <p className="text-xs text-muted-foreground">Use # for sections (e.g., #services, #about, #contact) or full URL</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={saveHeroSection} disabled={saving} className="gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {t('common.saveChanges')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Section */}
        <TabsContent value="about">
          <Card>
            <CardHeader>
              <CardTitle>{t('content.aboutSection.title')}</CardTitle>
              <CardDescription>{t('content.aboutSection.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-start">
              <MultilingualInput value={aboutContent.title} onChange={val => setAboutContent({
              ...aboutContent,
              title: val
            })} label={t('content.aboutSection.sectionTitle')} placeholder={{
              en: t('content.aboutSection.aboutCompany'),
              ar: "عن شركتنا"
            }} />
              
              <MultilingualInput value={aboutContent.description} onChange={val => setAboutContent({
              ...aboutContent,
              description: val
            })} label={t('content.aboutSection.descriptionLabel')} placeholder={{
              en: t('content.aboutSection.descriptionPlaceholder'),
              ar: "أخبر زوارك عن شركتك ورسالتك وقيمك..."
            }} multiline rows={6} />

              <div className="max-w-md text-start">
                <MediaPicker value={aboutContent.imageUrl} onChange={url => setAboutContent({
                ...aboutContent,
                imageUrl: url
              })} label={t('content.aboutSection.image')} category="banner" />
              </div>

              <div className="space-y-4 text-start">
                <Label className="text-base font-medium">{t('content.aboutSection.buttonText')}</Label>
                <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
                  <MultilingualInput value={aboutContent.buttonText} onChange={val => setAboutContent({
                  ...aboutContent,
                  buttonText: val
                })} label={t('content.aboutSection.buttonText')} placeholder={{
                  en: "e.g., Contact Us",
                  ar: "مثال: تواصل معنا"
                }} />
                  <div className="space-y-2 text-start">
                    <Label className="text-xs text-muted-foreground">{t('content.aboutSection.buttonUrl')}</Label>
                    <Input value={aboutContent.buttonUrl} onChange={e => setAboutContent({
                    ...aboutContent,
                    buttonUrl: e.target.value
                  })} placeholder="#contact or https://example.com" />
                    <p className="text-xs text-muted-foreground">Use # for sections or full URL for external links</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={saveAboutSection} disabled={saving} className="gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {t('common.saveChanges')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CTA Section */}
        <TabsContent value="cta">
          <Card>
            <CardHeader>
              <CardTitle>{t('content.cta.title')}</CardTitle>
              <CardDescription>{t('content.cta.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-start">
              <MultilingualInput value={ctaContent.title} onChange={val => setCtaContent({
              ...ctaContent,
              title: val
            })} label={t('content.cta.sectionTitle')} placeholder={{
              en: t('content.cta.readyToStart'),
              ar: "هل أنت مستعد للبدء؟"
            }} />
              
              <MultilingualInput value={ctaContent.description} onChange={val => setCtaContent({
              ...ctaContent,
              description: val
            })} label={t('content.cta.descriptionLabel')} placeholder={{
              en: t('content.cta.descriptionPlaceholder'),
              ar: "تواصل معنا اليوم للحصول على استشارة وعرض أسعار مجاني."
            }} multiline rows={3} />

              <div className="text-start">
                <MediaPicker value={ctaContent.backgroundImage} onChange={url => setCtaContent({
                ...ctaContent,
                backgroundImage: url
              })} label={t('content.cta.backgroundImage')} category="banner" aspectRatio="wide" />
              </div>

              <div className="space-y-4 text-start">
                <Label className="text-base font-medium">{t('content.cta.primaryButtonText')}</Label>
                <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
                  <MultilingualInput value={ctaContent.primaryButton} onChange={val => setCtaContent({
                  ...ctaContent,
                  primaryButton: val
                })} label={t('content.aboutSection.buttonText')} placeholder={{
                  en: "e.g., Get Free Quote",
                  ar: "مثال: احصل على عرض مجاني"
                }} />
                  <div className="space-y-2 text-start">
                    <Label className="text-xs text-muted-foreground">{t('content.cta.primaryButtonUrl')}</Label>
                    <Input value={ctaContent.primaryButtonUrl} onChange={e => setCtaContent({
                    ...ctaContent,
                    primaryButtonUrl: e.target.value
                  })} placeholder="#contact or https://example.com" />
                    <p className="text-xs text-muted-foreground">Use # for sections or full URL for external links</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-start">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">{t('content.cta.secondaryButtonText')}</Label>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">{t('content.cta.showSecondaryButton')}</Label>
                    <Switch checked={ctaContent.showSecondaryButton} onCheckedChange={v => setCtaContent({
                    ...ctaContent,
                    showSecondaryButton: v
                  })} />
                  </div>
                </div>
                <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
                  <MultilingualInput value={ctaContent.secondaryButton} onChange={val => setCtaContent({
                  ...ctaContent,
                  secondaryButton: val
                })} label={t('content.aboutSection.buttonText')} placeholder={{
                  en: "e.g., Call Us Now",
                  ar: "مثال: اتصل بنا الآن"
                }} />
                  <div className="space-y-2 text-start">
                    <Label className="text-xs text-muted-foreground">{t('content.cta.secondaryButtonUrl')}</Label>
                    <Input value={ctaContent.secondaryButtonUrl} onChange={e => setCtaContent({
                    ...ctaContent,
                    secondaryButtonUrl: e.target.value
                  })} placeholder="tel:+1234567890 or https://example.com" disabled={!ctaContent.showSecondaryButton} />
                    <p className="text-xs text-muted-foreground">Use tel: for phone, # for sections, or full URL</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={saveCtaSection} disabled={saving} className="gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {t('common.saveChanges')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>;
};
export default ContentEditor;