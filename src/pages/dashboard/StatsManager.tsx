import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Plus, Trash2, Loader2 } from "lucide-react";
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


interface Stat { 
  id: string; 
  value: string; 
  label: string; 
  suffix: string | null; 
  company_id: string; 
  is_visible: boolean | null; 
  sort_order: number | null; 
}

interface StatFormData {
  id: string;
  value: string;
  label: MultilingualValue;
  suffix: MultilingualValue;
  company_id: string;
  is_visible: boolean | null;
  sort_order: number | null;
}

const StatsManager = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [stats, setStats] = useState<StatFormData[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).maybeSingle();
      if (!profile?.company_id) { setLoading(false); return; }
      setCompanyId(profile.company_id);
      const { data, error } = await supabase.from('stats').select('*').eq('company_id', profile.company_id).order('sort_order');
      if (error) { toast({ title: t('toast.error'), description: t('toast.failedToLoad'), variant: "destructive" }); }
      else { 
        setStats((data || []).map(stat => ({
          ...stat,
          label: parseMultilingualValue(stat.label),
          suffix: parseMultilingualValue(stat.suffix)
        }))); 
      }
      setLoading(false);
    };
    fetchData();
  }, [user, toast, t]);

  const handleStatChange = (id: string, field: 'value' | 'label' | 'suffix', value: string | MultilingualValue) => { 
    setStats(stats.map(stat => stat.id === id ? { ...stat, [field]: value } : stat)); 
  };

  const isAtLimit = stats.length >= CONTENT_LIMITS.stats;

  const addStat = async () => {
    if (!companyId) return;
    if (isAtLimit) { toast({ title: t('stats.maximumReached'), description: t('stats.maxStats'), variant: "destructive" }); return; }
    const newStatData = { 
      value: "100", 
      label: stringifyMultilingualValue({ en: "New Stat", ar: "إحصائية جديدة" }), 
      suffix: stringifyMultilingualValue({ en: "+", ar: "+" }), 
      company_id: companyId, 
      sort_order: stats.length 
    };
    const { data, error } = await supabase.from('stats').insert(newStatData).select().single();
    if (error) { toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); }
    else if (data) { 
      setStats([...stats, {
        ...data,
        label: parseMultilingualValue(data.label),
        suffix: parseMultilingualValue(data.suffix)
      }]); 
      toast({ title: t('stats.statAdded'), description: t('stats.statAddedDesc') }); 
    }
  };

  const removeStat = async (id: string) => {
    if (stats.length <= 2) { toast({ title: t('stats.minimumRequired'), description: t('stats.minStats'), variant: "destructive" }); return; }
    const { error } = await supabase.from('stats').delete().eq('id', id);
    if (error) { toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); }
    else { setStats(stats.filter(stat => stat.id !== id)); toast({ title: t('stats.statRemoved'), description: t('stats.statRemovedDesc') }); }
  };

  const handleSave = async () => {
    setSaving(true);
    const updates = stats.map((stat, index) => supabase.from('stats').update({ 
      value: stat.value, 
      label: stringifyMultilingualValue(stat.label), 
      suffix: stringifyMultilingualValue(stat.suffix), 
      sort_order: index 
    }).eq('id', stat.id));
    const results = await Promise.all(updates);
    const hasError = results.some(r => r.error);
    if (hasError) { toast({ title: t('toast.error'), description: t('toast.failedToSave'), variant: "destructive" }); }
    else { 
      toast({ title: t('stats.statsSaved'), description: t('stats.statsSavedDesc') }); 
    }
    setSaving(false);
  };

  const currentLang = i18n.language;

  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 animate-fade-in text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{t('stats.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('stats.subtitle')}</p>
          </div>
          <UsageIndicator current={stats.length} max={CONTENT_LIMITS.stats} />
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2 w-full sm:w-auto">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {t('common.saveChanges')}
        </Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">{t('stats.sectionTitle')}</CardTitle>
              <CardDescription>{t('stats.sectionDescription')}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">{t('stats.title')}</Label>
              <Button variant="outline" size="sm" onClick={addStat} className="gap-1" disabled={isAtLimit}>
                <Plus className="w-4 h-4" />{t('stats.addStat')}
              </Button>
            </div>
            <div className="grid gap-4">
              {stats.map((stat) => (
                <div key={stat.id} className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-lg border bg-muted/30">
                  <div className="flex-1 grid gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">{t('stats.value')}</Label>
                        <Input value={stat.value} onChange={(e) => handleStatChange(stat.id, "value", e.target.value)} placeholder="100" />
                      </div>
                      <div className="sm:col-span-2">
                        <MultilingualInput
                          value={stat.label}
                          onChange={(val) => handleStatChange(stat.id, "label", val)}
                          label={t('stats.label')}
                          placeholder={{ en: t('stats.labelPlaceholder'), ar: "عملاء سعداء" }}
                        />
                      </div>
                    </div>
                    <MultilingualInput
                      value={stat.suffix}
                      onChange={(val) => handleStatChange(stat.id, "suffix", val)}
                      label={t('stats.suffix')}
                      placeholder={{ en: t('stats.suffixPlaceholder'), ar: "+، %، ك" }}
                    />
                  </div>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive shrink-0 sm:mt-6 self-end sm:self-start" onClick={() => removeStat(stat.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            {stats.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>{t('stats.noStatsYet')}</p>
                <Button variant="outline" className="mt-4 gap-2" onClick={addStat}>
                  <Plus className="w-4 h-4" />{t('stats.addFirstStat')}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      {stats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('stats.preview')}</CardTitle>
            <CardDescription>{t('stats.previewDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative rounded-xl overflow-hidden p-8" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1920&q=80)`, backgroundSize: "cover", backgroundPosition: "center" }}>
              <h3 className="text-xl font-bold text-white text-center mb-8">{t('stats.impactInNumbers')}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {stats.map((stat) => {
                  const displayLabel = getLocalizedContent(stringifyMultilingualValue(stat.label), currentLang);
                  const displaySuffix = getLocalizedContent(stringifyMultilingualValue(stat.suffix), currentLang);
                  return (
                    <div key={stat.id} className="text-center">
                      <p className="text-3xl font-bold text-white mb-1">{stat.value}{displaySuffix}</p>
                      <p className="text-sm text-white/80">{displayLabel}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StatsManager;
