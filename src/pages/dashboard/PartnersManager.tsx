import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Building2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import UsageIndicator from "@/components/UsageIndicator";
import { CONTENT_LIMITS } from "@/lib/contentLimits";


interface Partner {
  id: string;
  name: string;
  logo_url: string;
  website: string | null;
  company_id: string;
  is_visible: boolean | null;
  sort_order: number | null;
}

const PartnersManager = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [website, setWebsite] = useState("");

  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      setLoading(true);
      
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
      
      const { data, error } = await supabase
        .from('partners')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('sort_order');
      
      if (error) {
        console.error('Error fetching partners:', error);
        toast({ title: t('toast.error'), description: t('toast.failedToLoad'), variant: "destructive" });
      } else {
        setPartners(data || []);
      }
      
      setLoading(false);
    };
    
    fetchData();
  }, [user, toast, t]);

  const resetForm = () => {
    setName("");
    setLogoUrl("");
    setWebsite("");
    setEditingPartner(null);
  };

  const isAtLimit = partners.length >= CONTENT_LIMITS.partners;

  const handleOpenDialog = (partner?: Partner) => {
    if (!partner && isAtLimit) {
      toast({
        title: t('limits.limitReached'),
        description: t('limits.cannotAddMore'),
        variant: "destructive",
      });
      return;
    }
    if (partner) {
      setEditingPartner(partner);
      setName(partner.name);
      setLogoUrl(partner.logo_url);
      setWebsite(partner.website || "");
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !logoUrl.trim() || !companyId) {
      toast({
        title: t('partners.missingFields'),
        description: t('partners.fillNameAndLogo'),
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    if (editingPartner) {
      const { error } = await supabase
        .from('partners')
        .update({
          name,
          logo_url: logoUrl,
          website: website || null,
        })
        .eq('id', editingPartner.id);

      if (error) {
        toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" });
      } else {
        setPartners(partners.map(p => 
          p.id === editingPartner.id 
            ? { ...p, name, logo_url: logoUrl, website: website || null }
            : p
        ));
        toast({ title: t('partners.partnerUpdated'), description: t('partners.partnerUpdatedDesc') });
      }
    } else {
      const { data, error } = await supabase
        .from('partners')
        .insert({
          name,
          logo_url: logoUrl,
          website: website || null,
          company_id: companyId,
          sort_order: partners.length,
        })
        .select()
        .single();

      if (error) {
        toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" });
      } else if (data) {
        setPartners([...partners, data]);
        toast({ title: t('partners.partnerAdded'), description: t('partners.partnerAddedDesc') });
      }
    }

    setSaving(false);
    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('partners')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" });
    } else {
      setPartners(partners.filter(p => p.id !== id));
      toast({ title: t('partners.partnerDeleted'), description: t('partners.partnerDeletedDesc') });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{t('partners.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('partners.subtitle')}</p>
          </div>
          <UsageIndicator current={partners.length} max={CONTENT_LIMITS.partners} />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2 w-full sm:w-auto" disabled={isAtLimit}>
              <Plus className="w-4 h-4" />
              {t('partners.addPartner')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingPartner ? t('partners.editPartner') : t('partners.addPartner')}</DialogTitle>
              <DialogDescription>
                {editingPartner ? t('partners.updateDetails') : t('partners.addNew')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('partners.partnerName')}</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('partners.namePlaceholder')}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="logoUrl">{t('partners.logoUrl')}</Label>
                <Input
                  id="logoUrl"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                />
                {logoUrl && (
                  <div className="mt-2 p-4 rounded-lg border bg-white flex items-center justify-center">
                    <img src={logoUrl} alt="Logo preview" className="max-h-16 object-contain" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">{t('partners.websiteUrl')}</Label>
                <Input
                  id="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://partner-website.com"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
                  {editingPartner ? t('common.saveChanges') : t('partners.addPartner')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4 flex items-center gap-3">
          <Building2 className="w-5 h-5 text-primary shrink-0" />
          <p className="text-sm text-muted-foreground">
            {t('partners.infoMessage')}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {partners.map((partner) => (
          <Card key={partner.id} className="group">
            <CardContent className="p-4">
              <div className="aspect-[3/2] bg-white rounded-lg flex items-center justify-center p-4 mb-3">
                <img 
                  src={partner.logo_url} 
                  alt={partner.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="truncate">
                  <p className="font-medium text-foreground text-sm truncate">{partner.name}</p>
                  {partner.website && (
                    <a 
                      href={partner.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline truncate block"
                    >
                      {t('common.visitWebsite')}
                    </a>
                  )}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7"
                    onClick={() => handleOpenDialog(partner)}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(partner.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {partners.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">{t('partners.noPartnersYet')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('partners.addFirstPartner')}</p>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              {t('partners.addPartner')}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PartnersManager;
