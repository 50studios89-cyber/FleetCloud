import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, RotateCcw, Loader2, Layout, Columns, Zap, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";


interface SiteStyles {
  id?: string;
  company_id: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  font_heading: string;
  font_body: string;
  border_radius: string;
  layout_template: string;
}

const layoutTemplates = [
  { id: 'modern', icon: Layout, name: 'Modern', description: 'Clean minimal design with full-screen hero and card-based services' },
  { id: 'classic', icon: Columns, name: 'Classic', description: 'Traditional corporate look with split hero and list-style services' },
  { id: 'bold', icon: Zap, name: 'Bold', description: 'High-impact visual-first design with large typography and magazine-style layout' },
];

const ThemeSettings = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  // Theme state
  const [primaryColor, setPrimaryColor] = useState("#3B82F6");
  const [secondaryColor, setSecondaryColor] = useState("#10B981");
  const [accentColor, setAccentColor] = useState("#F59E0B");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");
  const [textColor, setTextColor] = useState("#1F2937");
  const [fontHeading, setFontHeading] = useState("Inter");
  const [fontBody, setFontBody] = useState("Inter");
  const [borderRadius, setBorderRadius] = useState("md");
  const [layoutTemplate, setLayoutTemplate] = useState("modern");

  const presetColors = [
    { name: "Blue", primary: "#3B82F6", secondary: "#10B981", accent: "#F59E0B" },
    { name: "Green", primary: "#059669", secondary: "#6366F1", accent: "#10b981" },
    { name: "Purple", primary: "#7c3aed", secondary: "#EC4899", accent: "#8b5cf6" },
    { name: "Red", primary: "#dc2626", secondary: "#6b7280", accent: "#f43f5e" },
    { name: "Orange", primary: "#ea580c", secondary: "#0891B2", accent: "#f97316" },
    { name: "Teal", primary: "#0d9488", secondary: "#8B5CF6", accent: "#14b8a6" },
  ];

  const fonts = [
    "Inter",
    "Roboto",
    "Open Sans",
    "Poppins",
    "Montserrat",
    "Lato",
    "Playfair Display",
    "Merriweather",
  ];

  const radiusOptions = [
    { value: "none", label: "None (0px)" },
    { value: "sm", label: "Small (2px)" },
    { value: "md", label: "Medium (6px)" },
    { value: "lg", label: "Large (8px)" },
    { value: "xl", label: "Extra Large (12px)" },
    { value: "2xl", label: "2XL (16px)" },
    { value: "full", label: "Full (rounded)" },
  ];

  // Fetch company and styles
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      setLoading(true);
      
      // Get user's company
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
      
      // Get existing styles
      const { data: styles } = await supabase
        .from('site_styles')
        .select('*')
        .eq('company_id', profile.company_id)
        .maybeSingle();
      
      if (styles) {
        setPrimaryColor(styles.primary_color || "#3B82F6");
        setSecondaryColor(styles.secondary_color || "#10B981");
        setAccentColor(styles.accent_color || "#F59E0B");
        setBackgroundColor(styles.background_color || "#FFFFFF");
        setTextColor(styles.text_color || "#1F2937");
        setFontHeading(styles.font_heading || "Inter");
        setFontBody(styles.font_body || "Inter");
        setBorderRadius(styles.border_radius || "md");
        setLayoutTemplate(styles.layout_template || "modern");
      }
      
      setLoading(false);
    };
    
    fetchData();
  }, [user]);

  const handlePresetSelect = (preset: typeof presetColors[0]) => {
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
    setAccentColor(preset.accent);
  };

  const handleSave = async () => {
    if (!companyId) {
      toast({
        title: "Error",
        description: "No company found. Please create a company first.",
        variant: "destructive",
      });
      return;
    }
    
    setSaving(true);
    
    const styleData = {
      company_id: companyId,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      accent_color: accentColor,
      background_color: backgroundColor,
      text_color: textColor,
      font_heading: fontHeading,
      font_body: fontBody,
      border_radius: borderRadius,
      layout_template: layoutTemplate,
    };
    
    // Check if styles already exist
    const { data: existing } = await supabase
      .from('site_styles')
      .select('id')
      .eq('company_id', companyId)
      .maybeSingle();
    
    let error;
    if (existing) {
      // Update existing
      const result = await supabase
        .from('site_styles')
        .update(styleData)
        .eq('company_id', companyId);
      error = result.error;
    } else {
      // Insert new
      const result = await supabase
        .from('site_styles')
        .insert(styleData);
      error = result.error;
    }
    
    setSaving(false);
    
    if (error) {
      toast({
        title: "Error saving theme",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Theme saved",
        description: "Your theme settings have been updated and published.",
      });
    }
  };

  const handleReset = () => {
    setPrimaryColor("#3B82F6");
    setSecondaryColor("#10B981");
    setAccentColor("#F59E0B");
    setBackgroundColor("#FFFFFF");
    setTextColor("#1F2937");
    setFontHeading("Inter");
    setFontBody("Inter");
    setBorderRadius("md");
    setLayoutTemplate("modern");
    toast({
      title: "Theme reset",
      description: "Theme settings have been reset to defaults. Click Save to apply.",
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
          <h1 className="text-2xl font-bold text-foreground">{t('theme.title')}</h1>
          <p className="text-muted-foreground">{t('theme.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            {t('common.reset')}
          </Button>
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {t('theme.saveTheme')}
          </Button>
        </div>
      </div>

      {/* Layout Template Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('theme.layoutTemplate')}</CardTitle>
          <CardDescription>{t('theme.layoutTemplateDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {layoutTemplates.map((template) => {
              const IconComponent = template.icon;
              const isSelected = layoutTemplate === template.id;
              return (
                <button
                  key={template.id}
                  onClick={() => setLayoutTemplate(template.id)}
                  className={`relative p-6 rounded-xl border-2 text-start transition-all hover:border-primary/50 ${
                    isSelected ? "border-primary ring-2 ring-primary/20 bg-primary/5" : "border-border"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-3 end-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </div>
                  )}
                  <IconComponent className={`w-10 h-10 mb-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                  <h3 className="font-semibold text-foreground mb-1">{t(`theme.templates.${template.id}.name`)}</h3>
                  <p className="text-sm text-muted-foreground">{t(`theme.templates.${template.id}.description`)}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Color Presets */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('theme.colorPresets')}</CardTitle>
            <CardDescription>{t('theme.colorPresetsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {presetColors.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handlePresetSelect(preset)}
                  className={`p-4 rounded-lg border-2 text-center transition-all hover:scale-105 ${
                    primaryColor === preset.primary 
                      ? "border-primary ring-2 ring-primary/20" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex gap-1 justify-center mb-2">
                    <div 
                      className="w-6 h-6 rounded-full" 
                      style={{ backgroundColor: preset.primary }} 
                    />
                    <div 
                      className="w-6 h-6 rounded-full" 
                      style={{ backgroundColor: preset.accent }} 
                    />
                  </div>
                  <span className="text-sm font-medium text-foreground">{t(`theme.presets.${preset.name.toLowerCase()}`)}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Custom Colors */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('theme.customColors')}</CardTitle>
            <CardDescription>{t('theme.customColorsDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="primaryColor">{t('theme.primaryColor')}</Label>
              <div className="flex gap-2">
                <div 
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                />
                <Input
                  id="primaryColor"
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  placeholder="#3B82F6"
                />
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="secondaryColor">{t('theme.secondaryColor')}</Label>
              <div className="flex gap-2">
                <div 
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                  style={{ backgroundColor: secondaryColor }}
                />
                <Input
                  id="secondaryColor"
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  placeholder="#10B981"
                />
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accentColor">{t('theme.accentColor')}</Label>
              <div className="flex gap-2">
                <div 
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                />
                <Input
                  id="accentColor"
                  type="text"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  placeholder="#F59E0B"
                />
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('theme.typography')}</CardTitle>
            <CardDescription>{t('theme.typographyDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t('theme.headingFont')}</Label>
              <Select value={fontHeading} onValueChange={setFontHeading}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fonts.map((font) => (
                    <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                      {font}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('theme.bodyFont')}</Label>
              <Select value={fontBody} onValueChange={setFontBody}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fonts.map((font) => (
                    <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                      {font}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('theme.borderRadius')}</Label>
              <Select value={borderRadius} onValueChange={setBorderRadius}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {radiusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Background Colors */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('theme.backgroundText')}</CardTitle>
            <CardDescription>{t('theme.backgroundTextDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="backgroundColor">{t('theme.backgroundColor')}</Label>
              <div className="flex gap-2">
                <div 
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                  style={{ backgroundColor: backgroundColor }}
                />
                <Input
                  id="backgroundColor"
                  type="text"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  placeholder="#FFFFFF"
                />
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="textColor">{t('theme.textColor')}</Label>
              <div className="flex gap-2">
                <div 
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                  style={{ backgroundColor: textColor }}
                />
                <Input
                  id="textColor"
                  type="text"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  placeholder="#1F2937"
                />
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">{t('theme.preview')}</CardTitle>
            <CardDescription>{t('theme.previewDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div 
              className="rounded-lg border overflow-hidden"
              style={{ backgroundColor: backgroundColor }}
            >
              {/* Mock header */}
              <div 
                className="h-12 flex items-center justify-between px-4"
                style={{ backgroundColor: primaryColor }}
              >
                <div className="w-24 h-4 bg-white/30 rounded" />
                <div className="flex gap-2">
                  <div className="w-16 h-3 bg-white/30 rounded" />
                  <div className="w-16 h-3 bg-white/30 rounded" />
                </div>
              </div>
              {/* Mock hero */}
              <div className="p-6" style={{ backgroundColor: `${primaryColor}10` }}>
                <h2 
                  className="text-2xl font-bold mb-2"
                  style={{ color: textColor, fontFamily: fontHeading }}
                >
                  Welcome to Your Site
                </h2>
                <p 
                  className="mb-4 opacity-70"
                  style={{ color: textColor, fontFamily: fontBody }}
                >
                  This is how your text will look with the selected fonts.
                </p>
                <button
                  className="px-4 py-2 rounded text-white text-sm font-medium"
                  style={{ backgroundColor: accentColor }}
                >
                  Get Started
                </button>
              </div>
              {/* Mock cards */}
              <div className="p-6 grid grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div 
                    key={i} 
                    className="p-4 rounded border"
                    style={{ borderColor: `${primaryColor}30` }}
                  >
                    <div 
                      className="w-10 h-10 rounded mb-3 flex items-center justify-center"
                      style={{ backgroundColor: `${primaryColor}20` }}
                    >
                      <div 
                        className="w-5 h-5 rounded"
                        style={{ backgroundColor: primaryColor }}
                      />
                    </div>
                    <div 
                      className="h-4 rounded w-full mb-2"
                      style={{ backgroundColor: `${textColor}20` }}
                    />
                    <div 
                      className="h-3 rounded w-2/3"
                      style={{ backgroundColor: `${textColor}10` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ThemeSettings;