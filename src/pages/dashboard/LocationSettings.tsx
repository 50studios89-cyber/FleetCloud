import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MapPin, ExternalLink, Loader2 } from "lucide-react";

const LocationSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [mapEmbedUrl, setMapEmbedUrl] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).maybeSingle();
      if (profile?.company_id) {
        setCompanyId(profile.company_id);
        const { data: company } = await supabase.from('companies').select('map_embed_url').eq('id', profile.company_id).maybeSingle();
        if (company?.map_embed_url) { setMapEmbedUrl(company.map_embed_url); }
      }
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handleSave = async () => {
    if (!companyId) return;
    setSaving(true);
    const { error } = await supabase.from('companies').update({ map_embed_url: mapEmbedUrl }).eq('id', companyId);
    setSaving(false);
    if (error) { toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); }
    else { toast({ title: t('location.saved'), description: t('location.savedDesc') }); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 text-start">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold text-foreground">{t('location.title')}</h2><p className="text-muted-foreground">{t('location.subtitle')}</p></div>
        <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="w-4 h-4 me-2 animate-spin" />}{t('common.saveChanges')}</Button>
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" />{t('location.googleMapsEmbed')}</CardTitle><CardDescription>{t('location.embedDescription')}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2"><Label>{t('location.embedUrl')}</Label><Input placeholder={t('location.embedPlaceholder')} value={mapEmbedUrl} onChange={(e) => setMapEmbedUrl(e.target.value)} /><p className="text-sm text-muted-foreground">{t('location.instructions')}</p></div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><ExternalLink className="w-4 h-4" /><a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="hover:text-foreground underline">{t('common.openGoogleMaps')}</a></div>
          {mapEmbedUrl && !mapEmbedUrl.includes('/embed') && <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg"><p className="text-sm text-destructive">⚠️ {t('location.invalidUrl')} <code className="bg-muted px-1 rounded">https://www.google.com/maps/embed?pb=...</code></p><p className="text-xs text-muted-foreground mt-1">{t('location.invalidUrlInstructions')}</p></div>}
          {mapEmbedUrl && mapEmbedUrl.includes('/embed') && <div className="mt-6"><Label className="mb-2 block">{t('common.preview')}</Label><div className="rounded-lg overflow-hidden border bg-muted aspect-video"><iframe src={mapEmbedUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Company Location" /></div></div>}
        </CardContent>
      </Card>
    </div>
  );
};

export default LocationSettings;
