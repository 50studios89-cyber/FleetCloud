import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Save, Building, Phone, Mail, MapPin, Globe, Facebook, Instagram, Linkedin, Twitter, Loader2, MessageCircle, Link, Copy, Check as CheckIcon, QrCode, Download, Eye, Sparkles, Layout, Palette, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { QRCodeSVG } from "qrcode.react";
import SpaceTemplate from "@/components/social-links/SpaceTemplate";
import MinimalTemplate from "@/components/social-links/MinimalTemplate";
import GradientTemplate from "@/components/social-links/GradientTemplate";
import BusinessCardTemplate from "@/components/social-links/BusinessCardTemplate";
import { getBaseUrl, getHostname, getCompanyUrl } from "@/lib/config";

const GeneralSettings = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  // Company info
  const [companyName, setCompanyName] = useState("");
  const [tagline, setTagline] = useState("");
  const [urlSlug, setUrlSlug] = useState("");
  
  // Contact info
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [website, setWebsite] = useState("");
  
  // Social links
  const [facebook, setFacebook] = useState("");
  const [instagram, setInstagram] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [twitter, setTwitter] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [copied, setCopied] = useState(false);
  const [socialLinksTemplate, setSocialLinksTemplate] = useState("space");
  const [pendingTemplate, setPendingTemplate] = useState<string | null>(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const socialLinksUrl = urlSlug ? `${window.location.origin}/links/${urlSlug}` : "";

  const copyLinkToClipboard = async () => {
    if (!socialLinksUrl) return;
    await navigator.clipboard.writeText(socialLinksUrl);
    setCopied(true);
    toast({ title: "Link copied!", description: "Your social links page URL has been copied." });
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQRCode = () => {
    const svg = document.getElementById("qr-code-svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    
    img.onload = () => {
      canvas.width = 300;
      canvas.height = 300;
      ctx?.fillRect(0, 0, canvas.width, canvas.height);
      ctx!.fillStyle = "white";
      ctx?.fillRect(0, 0, canvas.width, canvas.height);
      ctx?.drawImage(img, 0, 0, 300, 300);
      
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `${urlSlug}-qrcode.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (!user) return;
      
      try {
        // Get user's company_id from profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('id', user.id)
          .maybeSingle();
        
        if (!profile?.company_id) {
          setLoading(false);
          return;
        }
        
        setCompanyId(profile.company_id);
        
        // Fetch company data
        const { data: company } = await supabase
          .from('companies')
          .select('*')
          .eq('id', profile.company_id)
          .maybeSingle();
        
        if (company) {
          setCompanyName(company.name || "");
          setTagline(company.tagline || "");
          setUrlSlug(company.slug || "");
          setPhone(company.phone || "");
          setEmail(company.email || "");
          setAddress(company.address || "");
          setWebsite(company.website || "");
          setFacebook(company.facebook || "");
          setInstagram(company.instagram || "");
          setLinkedin(company.linkedin || "");
          setTwitter(company.twitter || "");
          setWhatsapp(company.whatsapp || "");
          setLogoUrl(company.logo_url || null);
          
          // Fetch site styles for social links template
          const { data: styles } = await supabase
            .from('site_styles')
            .select('*')
            .eq('company_id', profile.company_id)
            .maybeSingle();
          
          if (styles) {
            const extraData = styles as any;
            if (extraData.social_links_template) {
              setSocialLinksTemplate(extraData.social_links_template);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching company data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [user]);

  const handleSave = async () => {
    if (!companyId) return;
    
    setSaving(true);
    try {
      // Save company data
      const { error: companyError } = await supabase
        .from('companies')
        .update({
          name: companyName,
          tagline,
          slug: urlSlug,
          phone,
          email,
          address,
          website,
          facebook,
          instagram,
          linkedin,
          twitter,
          whatsapp,
        })
        .eq('id', companyId);
      
      if (companyError) throw companyError;

      // Save social links template to site_styles
      const { data: existingStyles } = await supabase
        .from('site_styles')
        .select('id')
        .eq('company_id', companyId)
        .maybeSingle();

      if (existingStyles) {
        const { error: stylesError } = await supabase
          .from('site_styles')
          .update({ social_links_template: socialLinksTemplate } as any)
          .eq('company_id', companyId);
        if (stylesError) throw stylesError;
      } else {
        const { error: stylesError } = await supabase
          .from('site_styles')
          .insert({ company_id: companyId, social_links_template: socialLinksTemplate } as any);
        if (stylesError) throw stylesError;
      }
      
      toast({
        title: "Settings saved",
        description: "Your company settings have been updated and published.",
      });
    } catch (error) {
      console.error('Error saving company data:', error);
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleApplyTemplate = () => {
    if (!pendingTemplate) return;
    
    // Only update local state - will be saved when user clicks "Save All"
    setSocialLinksTemplate(pendingTemplate);
    setPendingTemplate(null);
    
    toast({
      title: t('common.success'),
      description: "Template selected. Click 'Save All' to publish changes.",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in text-start">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('settings.title')}</h1>
          <p className="text-muted-foreground">{t('settings.subtitle')}</p>
        </div>
        <Button onClick={handleSave} className="gap-2" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? t('common.saving') : t('common.saveAll')}
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">{t('settings.companyInfo')}</CardTitle>
            </div>
            <CardDescription>{t('settings.companyInfoDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">{t('settings.companyName')}</Label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={t('settings.companyNamePlaceholder')}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="tagline">{t('settings.tagline')}</Label>
              <Input
                id="tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={t('settings.taglinePlaceholder')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="urlSlug">{t('settings.websiteUrl')}</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center bg-muted border rounded-md">
                  <Input
                    id="urlSlug"
                    value={`${getHostname()}/${urlSlug}`}
                    readOnly
                    className="border-0 bg-transparent text-muted-foreground"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    navigator.clipboard.writeText(getCompanyUrl(urlSlug));
                    toast({
                      title: t('common.copied'),
                      description: t('settings.urlCopied'),
                    });
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">{t('settings.contactInfo')}</CardTitle>
            </div>
            <CardDescription>{t('settings.contactInfoDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">{t('settings.phone')}</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('settings.phonePlaceholder')}
                    className="ps-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">{t('settings.email')}</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('settings.emailPlaceholder')}
                    className="ps-10"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">{t('settings.address')}</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Textarea
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('settings.addressPlaceholder')}
                  className="ps-10"
                  rows={3}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">{t('settings.website')}</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder={t('settings.websitePlaceholder')}
                  className="ps-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Social Media Links */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg">{t('settings.socialMedia')}</CardTitle>
                <CardDescription>{t('settings.socialMediaDesc')}</CardDescription>
              </div>
              {urlSlug && (
                <div className="flex flex-wrap items-center gap-2">
                  <Link className="w-4 h-4 text-muted-foreground hidden sm:block" />
                  <code className="text-xs bg-muted px-2 py-1 rounded max-w-[180px] truncate">
                    {socialLinksUrl}
                  </code>
                  <Button variant="outline" size="sm" onClick={copyLinkToClipboard}>
                    {copied ? <CheckIcon className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <QrCode className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>{t('settings.qrCodeTitle')}</DialogTitle>
                      </DialogHeader>
                      <div className="flex flex-col items-center gap-4 py-4">
                        <div className="bg-white p-4 rounded-lg">
                          <QRCodeSVG
                            id="qr-code-svg"
                            value={socialLinksUrl}
                            size={200}
                            level="H"
                            includeMargin
                          />
                        </div>
                        <p className="text-sm text-muted-foreground text-center">
                          {t('settings.qrCodeDesc')}
                        </p>
                        <Button onClick={downloadQRCode} className="gap-2">
                          <Download className="w-4 h-4" />
                          {t('settings.downloadQrCode')}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  {/* Preview Button */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden p-0">
                      <DialogHeader className="p-4 border-b">
                        <DialogTitle className="flex items-center gap-2">
                          <Eye className="w-5 h-5" />
                          {t('settings.previewLinksPage')}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="flex flex-col lg:flex-row h-[70vh]">
                        {/* Template Selector */}
                        <div className="lg:w-64 p-4 border-b lg:border-b-0 lg:border-e bg-muted/30 space-y-4">
                          <div>
                            <Label className="text-sm font-medium mb-3 block">{t('settings.selectTemplate')}</Label>
                            <div className="space-y-2">
                              <button
                                onClick={() => setPendingTemplate("space")}
                                className={`w-full p-3 rounded-lg border-2 text-start transition-all ${
                                  (pendingTemplate ?? socialLinksTemplate) === "space"
                                    ? "border-primary bg-primary/10"
                                    : "border-border hover:border-primary/50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <Sparkles className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{t('settings.templateSpace')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{t('settings.templateSpaceDesc')}</p>
                              </button>
                              <button
                                onClick={() => setPendingTemplate("minimal")}
                                className={`w-full p-3 rounded-lg border-2 text-start transition-all ${
                                  (pendingTemplate ?? socialLinksTemplate) === "minimal"
                                    ? "border-primary bg-primary/10"
                                    : "border-border hover:border-primary/50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <Layout className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{t('settings.templateMinimal')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{t('settings.templateMinimalDesc')}</p>
                              </button>
                              <button
                                onClick={() => setPendingTemplate("gradient")}
                                className={`w-full p-3 rounded-lg border-2 text-start transition-all ${
                                  (pendingTemplate ?? socialLinksTemplate) === "gradient"
                                    ? "border-primary bg-primary/10"
                                    : "border-border hover:border-primary/50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <Palette className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{t('settings.templateGradient')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{t('settings.templateGradientDesc')}</p>
                              </button>
                              <button
                                onClick={() => setPendingTemplate("business")}
                                className={`w-full p-3 rounded-lg border-2 text-start transition-all ${
                                  (pendingTemplate ?? socialLinksTemplate) === "business"
                                    ? "border-primary bg-primary/10"
                                    : "border-border hover:border-primary/50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <CreditCard className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{t('settings.templateBusiness')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{t('settings.templateBusinessDesc')}</p>
                              </button>
                            </div>
                            {pendingTemplate && pendingTemplate !== socialLinksTemplate && (
                              <Button 
                                onClick={handleApplyTemplate} 
                                className="w-full mt-4 gap-2"
                                disabled={savingTemplate}
                              >
                                {savingTemplate ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckIcon className="w-4 h-4" />}
                                {savingTemplate ? t('common.saving') : t('common.apply')}
                              </Button>
                            )}
                          </div>
                        </div>
                        {/* Preview Area */}
                        <div className="flex-1 overflow-auto">
                          {(() => {
                            const currentTemplate = pendingTemplate ?? socialLinksTemplate;
                            const companyData = {
                              name: companyName,
                              logo_url: logoUrl,
                              tagline,
                              website,
                              email,
                              phone,
                              address,
                              facebook,
                              twitter,
                              instagram,
                              linkedin,
                              whatsapp,
                            };
                            
                            switch (currentTemplate) {
                              case "minimal":
                                return <MinimalTemplate company={companyData} />;
                              case "gradient":
                                return <GradientTemplate company={companyData} />;
                              case "business":
                                return <BusinessCardTemplate company={companyData} />;
                              default:
                                return <SpaceTemplate company={companyData} />;
                            }
                          })()}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="facebook">{t('settings.facebook')}</Label>
                <div className="relative">
                  <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="facebook"
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                    className="ps-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="instagram">{t('settings.instagram')}</Label>
                <div className="relative">
                  <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="instagram"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="https://instagram.com/yourprofile"
                    className="ps-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="linkedin">{t('settings.linkedin')}</Label>
                <div className="relative">
                  <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="linkedin"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/company/yourcompany"
                    className="ps-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="twitter">{t('settings.twitter')}</Label>
                <div className="relative">
                  <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="twitter"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    placeholder="https://twitter.com/yourhandle"
                    className="ps-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="whatsapp">{t('settings.whatsapp')}</Label>
                <div className="relative">
                  <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="whatsapp"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="96566944811"
                    className="ps-10"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('settings.whatsappHelp')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GeneralSettings;
