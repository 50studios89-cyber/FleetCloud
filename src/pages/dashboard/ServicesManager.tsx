import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Package, Truck, Warehouse, Globe, Clock, Shield, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import MediaPicker from "@/components/MediaPicker";
import MultilingualInput, { 
  MultilingualValue, 
  parseMultilingualValue, 
  stringifyMultilingualValue,
  getLocalizedContent
} from "@/components/MultilingualInput";
import UsageIndicator from "@/components/UsageIndicator";
import { CONTENT_LIMITS } from "@/lib/contentLimits";


interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  company_id: string;
  is_visible: boolean | null;
  sort_order: number | null;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Package,
  Truck,
  Warehouse,
  Globe,
  Clock,
  Shield,
};

const iconOptions = [
  { value: "Package", label: "Package" },
  { value: "Truck", label: "Truck" },
  { value: "Warehouse", label: "Warehouse" },
  { value: "Globe", label: "Global" },
  { value: "Clock", label: "Fast Delivery" },
  { value: "Shield", label: "Secure" },
];

const ServicesManager = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  const [title, setTitle] = useState<MultilingualValue>({ en: "", ar: "" });
  const [description, setDescription] = useState<MultilingualValue>({ en: "", ar: "" });
  const [icon, setIcon] = useState("Package");
  const [imageUrl, setImageUrl] = useState("");

  const [services, setServices] = useState<Service[]>([]);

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
      
      const { data: servicesData, error } = await supabase
        .from('services')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('sort_order');
      
      if (error) {
        console.error('Error fetching services:', error);
        toast({ title: t('toast.error'), description: t('toast.failedToLoad'), variant: "destructive" });
      } else {
        setServices(servicesData || []);
      }
      
      setLoading(false);
    };
    
    fetchData();
  }, [user, toast, t]);

  const resetForm = () => {
    setTitle({ en: "", ar: "" });
    setDescription({ en: "", ar: "" });
    setIcon("Package");
    setImageUrl("");
    setEditingService(null);
  };

  const isAtLimit = services.length >= CONTENT_LIMITS.services;

  const handleOpenDialog = (service?: Service) => {
    if (!service && isAtLimit) {
      toast({
        title: t('limits.limitReached'),
        description: t('limits.cannotAddMore'),
        variant: "destructive",
      });
      return;
    }
    if (service) {
      setEditingService(service);
      setTitle(parseMultilingualValue(service.title));
      setDescription(parseMultilingualValue(service.description));
      setIcon(service.icon || "Package");
      setImageUrl(service.image_url || "");
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!title.en.trim() || !companyId) {
      toast({
        title: t('services.missingFields'),
        description: t('services.fillTitle'),
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    const titleStr = stringifyMultilingualValue(title);
    const descStr = stringifyMultilingualValue(description);

    if (editingService) {
      const { error } = await supabase
        .from('services')
        .update({
          title: titleStr,
          description: descStr || null,
          icon,
          image_url: imageUrl || null,
        })
        .eq('id', editingService.id);

      if (error) {
        toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" });
      } else {
        setServices(services.map(s => 
          s.id === editingService.id 
            ? { ...s, title: titleStr, description: descStr || null, icon, image_url: imageUrl || null }
            : s
        ));
        toast({ title: t('services.serviceUpdated'), description: t('services.serviceUpdatedDesc') });
      }
    } else {
      const { data, error } = await supabase
        .from('services')
        .insert({
          title: titleStr,
          description: descStr || null,
          icon,
          image_url: imageUrl || null,
          company_id: companyId,
          sort_order: services.length,
        })
        .select()
        .single();

      if (error) {
        toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" });
      } else if (data) {
        setServices([...services, data]);
        toast({ title: t('services.serviceAdded'), description: t('services.serviceAddedDesc') });
      }
    }

    setSaving(false);
    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" });
    } else {
      setServices(services.filter(s => s.id !== id));
      toast({ title: t('services.serviceDeleted'), description: t('services.serviceDeletedDesc') });
    }
  };

  const currentLang = i18n.language;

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
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{t('services.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('services.subtitle')}</p>
          </div>
          <UsageIndicator current={services.length} max={CONTENT_LIMITS.services} />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2 w-full sm:w-auto" disabled={isAtLimit}>
              <Plus className="w-4 h-4" />
              {t('services.addService')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingService ? t('services.editService') : t('services.addNewService')}</DialogTitle>
              <DialogDescription>
                {editingService ? t('services.updateDetails') : t('services.createNew')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <MultilingualInput
                value={title}
                onChange={setTitle}
                label={t('services.serviceTitle')}
                placeholder={{ en: t('services.titlePlaceholder'), ar: "مثال: الشحن السريع" }}
              />
              
              <MultilingualInput
                value={description}
                onChange={setDescription}
                label={t('services.description')}
                placeholder={{ en: t('services.descriptionPlaceholder'), ar: "وصف هذه الخدمة..." }}
                multiline
                rows={3}
              />

              <div className="space-y-2">
                <Label>{t('services.icon')}</Label>
                <div className="grid grid-cols-6 gap-2">
                  {iconOptions.map((opt) => {
                    const IconComp = iconMap[opt.value];
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setIcon(opt.value)}
                        className={`p-3 rounded-lg border-2 flex items-center justify-center transition-colors ${
                          icon === opt.value 
                            ? "border-primary bg-primary/10" 
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <MediaPicker
                value={imageUrl}
                onChange={setImageUrl}
                label={t('services.coverImage')}
                category="services"
              />

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
                  {editingService ? t('common.saveChanges') : t('services.addService')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {services.map((service) => {
          const IconComp = iconMap[service.icon || "Package"] || Package;
          const displayTitle = getLocalizedContent(service.title, currentLang);
          const displayDesc = getLocalizedContent(service.description, currentLang);
          return (
            <Card key={service.id} className="group overflow-hidden">
              {service.image_url && (
                <div className="relative aspect-video overflow-hidden">
                  <img 
                    src={service.image_url} 
                    alt={displayTitle}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                  <div className="absolute bottom-3 start-3">
                    <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                      <IconComp className="w-5 h-5 text-primary-foreground" />
                    </div>
                  </div>
                </div>
              )}
              <CardContent className={service.image_url ? "p-4" : "p-5"}>
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    {!service.image_url && (
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <IconComp className="w-6 h-6 text-primary" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{displayTitle}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{displayDesc}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => handleOpenDialog(service)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(service.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {services.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">{t('services.noServicesYet')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('services.addFirstService')}</p>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              {t('services.addService')}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ServicesManager;
