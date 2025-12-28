import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Star, MessageSquare, User, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import MultilingualInput, { 
  MultilingualValue, 
  parseMultilingualValue, 
  stringifyMultilingualValue,
  getLocalizedContent
} from "@/components/MultilingualInput";
import UsageIndicator from "@/components/UsageIndicator";
import { CONTENT_LIMITS } from "@/lib/contentLimits";


interface Testimonial {
  id: string;
  client_name: string;
  client_company: string | null;
  comment: string;
  rating: number | null;
  client_image_url: string | null;
  client_logo_url: string | null;
  company_id: string;
  is_visible: boolean | null;
}

const TestimonialsManager = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  const [clientName, setClientName] = useState<MultilingualValue>({ en: "", ar: "" });
  const [company, setCompany] = useState<MultilingualValue>({ en: "", ar: "" });
  const [comment, setComment] = useState<MultilingualValue>({ en: "", ar: "" });
  const [rating, setRating] = useState(5);
  const [photoUrl, setPhotoUrl] = useState("");
  const [companyLogoUrl, setCompanyLogoUrl] = useState("");

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).maybeSingle();
      if (!profile?.company_id) { setLoading(false); return; }
      setCompanyId(profile.company_id);
      const { data, error } = await supabase.from('testimonials').select('*').eq('company_id', profile.company_id);
      if (error) { toast({ title: t('toast.error'), description: t('toast.failedToLoad'), variant: "destructive" }); }
      else { setTestimonials(data || []); }
      setLoading(false);
    };
    fetchData();
  }, [user, toast, t]);

  const resetForm = () => { 
    setClientName({ en: "", ar: "" }); 
    setCompany({ en: "", ar: "" }); 
    setComment({ en: "", ar: "" }); 
    setRating(5); 
    setPhotoUrl(""); 
    setCompanyLogoUrl(""); 
    setEditingTestimonial(null); 
  };

  const isAtLimit = testimonials.length >= CONTENT_LIMITS.testimonials;

  const handleOpenDialog = (testimonial?: Testimonial) => {
    if (!testimonial && isAtLimit) {
      toast({
        title: t('limits.limitReached'),
        description: t('limits.cannotAddMore'),
        variant: "destructive",
      });
      return;
    }
    if (testimonial) { 
      setEditingTestimonial(testimonial); 
      setClientName(parseMultilingualValue(testimonial.client_name)); 
      setCompany(parseMultilingualValue(testimonial.client_company)); 
      setComment(parseMultilingualValue(testimonial.comment)); 
      setRating(testimonial.rating || 5); 
      setPhotoUrl(testimonial.client_image_url || ""); 
      setCompanyLogoUrl(testimonial.client_logo_url || ""); 
    }
    else { resetForm(); }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!clientName.en.trim() || !comment.en.trim() || !companyId) { 
      toast({ title: t('testimonials.missingFields'), description: t('testimonials.fillNameAndComment'), variant: "destructive" }); 
      return; 
    }
    setSaving(true);
    
    const clientNameStr = stringifyMultilingualValue(clientName);
    const companyStr = stringifyMultilingualValue(company);
    const commentStr = stringifyMultilingualValue(comment);

    if (editingTestimonial) {
      const { error } = await supabase.from('testimonials').update({ 
        client_name: clientNameStr, 
        client_company: companyStr || null, 
        comment: commentStr, 
        rating, 
        client_image_url: photoUrl || null, 
        client_logo_url: companyLogoUrl || null 
      }).eq('id', editingTestimonial.id);
      if (error) { 
        toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); 
      }
      else { 
        setTestimonials(testimonials.map(t => t.id === editingTestimonial.id ? { 
          ...t, 
          client_name: clientNameStr, 
          client_company: companyStr || null, 
          comment: commentStr, 
          rating, 
          client_image_url: photoUrl || null, 
          client_logo_url: companyLogoUrl || null 
        } : t)); 
        toast({ title: t('testimonials.testimonialUpdated'), description: t('testimonials.testimonialUpdatedDesc') }); 
      }
    } else {
      const { data, error } = await supabase.from('testimonials').insert({ 
        client_name: clientNameStr, 
        client_company: companyStr || null, 
        comment: commentStr, 
        rating, 
        client_image_url: photoUrl || null, 
        client_logo_url: companyLogoUrl || null, 
        company_id: companyId 
      }).select().single();
      if (error) { 
        toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); 
      }
      else if (data) { 
        setTestimonials([...testimonials, data]); 
        toast({ title: t('testimonials.testimonialAdded'), description: t('testimonials.testimonialAddedDesc') }); 
      }
    }
    setSaving(false); 
    setIsDialogOpen(false); 
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) { toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); }
    else { setTestimonials(testimonials.filter(t => t.id !== id)); toast({ title: t('testimonials.testimonialDeleted'), description: t('testimonials.testimonialDeletedDesc') }); }
  };

  const renderStars = (count: number, interactive = false, onSelect?: (rating: number) => void) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" disabled={!interactive} onClick={() => onSelect?.(star)} className={interactive ? "cursor-pointer" : "cursor-default"}>
          <Star className={`w-5 h-5 ${star <= count ? "fill-warning text-warning" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );

  const currentLang = i18n.language;

  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 animate-fade-in text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{t('testimonials.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('testimonials.subtitle')}</p>
          </div>
          <UsageIndicator current={testimonials.length} max={CONTENT_LIMITS.testimonials} />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2 w-full sm:w-auto" disabled={isAtLimit}>
              <Plus className="w-4 h-4" />{t('testimonials.addTestimonial')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingTestimonial ? t('testimonials.editTestimonial') : t('testimonials.addTestimonial')}</DialogTitle>
              <DialogDescription>{editingTestimonial ? t('testimonials.updateDetails') : t('testimonials.addNew')}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <MultilingualInput
                  value={clientName}
                  onChange={setClientName}
                  label={t('testimonials.clientName')}
                  placeholder={{ en: "John Smith", ar: "محمد أحمد" }}
                />
                <MultilingualInput
                  value={company}
                  onChange={setCompany}
                  label={t('testimonials.company')}
                  placeholder={{ en: "Acme Corp", ar: "شركة أكمي" }}
                />
              </div>
              <MultilingualInput
                value={comment}
                onChange={setComment}
                label={t('testimonials.testimonial')}
                placeholder={{ en: t('testimonials.testimonialPlaceholder'), ar: "ماذا قال العميل عن خدماتك؟" }}
                multiline
                rows={4}
              />
              <div className="space-y-2">
                <Label>{t('testimonials.rating')}</Label>
                {renderStars(rating, true, setRating)}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('testimonials.clientPhotoUrl')}</Label>
                  <Input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://example.com/photo.jpg" />
                  {photoUrl && <div className="flex justify-center"><img src={photoUrl} alt="Client" className="w-16 h-16 rounded-full object-cover" /></div>}
                </div>
                <div className="space-y-2">
                  <Label>{t('testimonials.companyLogoUrl')}</Label>
                  <Input value={companyLogoUrl} onChange={(e) => setCompanyLogoUrl(e.target.value)} placeholder="https://example.com/logo.png" />
                  {companyLogoUrl && <div className="flex justify-center"><img src={companyLogoUrl} alt="Company" className="h-8 object-contain" /></div>}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t('common.cancel')}</Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
                  {editingTestimonial ? t('common.saveChanges') : t('testimonials.addTestimonial')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-4">
        {testimonials.map((testimonial) => {
          const displayName = getLocalizedContent(testimonial.client_name, currentLang);
          const displayCompany = getLocalizedContent(testimonial.client_company, currentLang);
          const displayComment = getLocalizedContent(testimonial.comment, currentLang);
          return (
            <Card key={testimonial.id} className="group">
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex gap-3 sm:gap-4 flex-1 w-full">
                    {testimonial.client_image_url ? (
                      <img src={testimonial.client_image_url} alt={displayName} className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shrink-0 ring-2 ring-primary/20" />
                    ) : (
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <User className="w-7 h-7 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1 sm:gap-2 mb-1">
                        <h3 className="font-semibold text-foreground text-sm sm:text-base">{displayName}</h3>
                        {displayCompany && <span className="text-xs sm:text-sm text-muted-foreground">• {displayCompany}</span>}
                      </div>
                      <div className="mb-2">{renderStars(testimonial.rating || 5)}</div>
                      <p className="text-muted-foreground text-sm sm:text-base">"{displayComment}"</p>
                      {testimonial.client_logo_url && (
                        <div className="mt-3">
                          <img src={testimonial.client_logo_url} alt="Company logo" className="h-6 object-contain opacity-60" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity self-end sm:self-start">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenDialog(testimonial)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(testimonial.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {testimonials.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">{t('testimonials.noTestimonialsYet')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('testimonials.addFirstTestimonial')}</p>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />{t('testimonials.addTestimonial')}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TestimonialsManager;
