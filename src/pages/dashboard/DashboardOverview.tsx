import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Package, 
  MessageSquare, 
  Palette, 
  Image, 
  Settings,
  ArrowRight,
  Eye,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

interface CompanyData {
  slug: string;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
}

interface SetupTask {
  labelKey: string;
  completed: boolean;
}

const DashboardOverview = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [companySlug, setCompanySlug] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [setupTasks, setSetupTasks] = useState<SetupTask[]>([]);
  const [stats, setStats] = useState({ services: 0, testimonials: 0, media: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (!user) return;
      
      setIsLoading(true);
      
      // Get company ID from profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .maybeSingle();
      
      if (!profile?.company_id) {
        setIsLoading(false);
        return;
      }

      setCompanyId(profile.company_id);

      // Fetch all data in parallel
      const [
        companyResult,
        servicesResult,
        testimonialsResult,
        mediaResult,
        heroSlidesResult,
        siteStylesResult
      ] = await Promise.all([
        supabase.from('companies').select('slug, logo_url, phone, email').eq('id', profile.company_id).maybeSingle(),
        supabase.from('services').select('id').eq('company_id', profile.company_id),
        supabase.from('testimonials').select('id').eq('company_id', profile.company_id),
        supabase.from('media').select('id').eq('company_id', profile.company_id),
        supabase.from('hero_slides').select('id').eq('company_id', profile.company_id),
        supabase.from('site_styles').select('primary_color').eq('company_id', profile.company_id).maybeSingle()
      ]);

      const company = companyResult.data;
      if (company) {
        setCompanySlug(company.slug);
      }

      // Set stats
      setStats({
        services: servicesResult.data?.length || 0,
        testimonials: testimonialsResult.data?.length || 0,
        media: mediaResult.data?.length || 0
      });

      // Calculate setup tasks based on actual data
      const tasks: SetupTask[] = [
        { labelKey: "overview.tasks.addLogo", completed: !!company?.logo_url },
        { labelKey: "overview.tasks.setPrimaryColor", completed: !!siteStylesResult.data?.primary_color },
        { labelKey: "overview.tasks.addHeroBanner", completed: (heroSlidesResult.data?.length || 0) > 0 },
        { labelKey: "overview.tasks.createServices", completed: (servicesResult.data?.length || 0) > 0 },
        { labelKey: "overview.tasks.addContact", completed: !!(company?.phone || company?.email) },
      ];

      setSetupTasks(tasks);
      setIsLoading(false);
    };
    
    fetchCompanyData();
  }, [user]);

  const quickActions = [
    { 
      path: "/dashboard/content", 
      icon: FileText, 
      labelKey: "overview.actions.editContent", 
      descKey: "overview.actions.editContentDesc",
      color: "bg-primary/10 text-primary"
    },
    { 
      path: "/dashboard/services", 
      icon: Package, 
      labelKey: "overview.actions.manageServices", 
      descKey: "overview.actions.manageServicesDesc",
      color: "bg-accent/10 text-accent"
    },
    { 
      path: "/dashboard/testimonials", 
      icon: MessageSquare, 
      labelKey: "overview.actions.testimonials", 
      descKey: "overview.actions.testimonialsDesc",
      color: "bg-success/10 text-success"
    },
    { 
      path: "/dashboard/theme", 
      icon: Palette, 
      labelKey: "overview.actions.themeSettings", 
      descKey: "overview.actions.themeSettingsDesc",
      color: "bg-warning/10 text-warning"
    },
    { 
      path: "/dashboard/media", 
      icon: Image, 
      labelKey: "overview.actions.mediaLibrary", 
      descKey: "overview.actions.mediaLibraryDesc",
      color: "bg-destructive/10 text-destructive"
    },
    { 
      path: "/dashboard/settings", 
      icon: Settings, 
      labelKey: "overview.actions.generalSettings", 
      descKey: "overview.actions.generalSettingsDesc",
      color: "bg-muted-foreground/10 text-muted-foreground"
    },
  ];

  const completedTasks = setupTasks.filter(t => t.completed).length;
  const progress = setupTasks.length > 0 ? Math.round((completedTasks / setupTasks.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in text-start">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('overview.title')}</h1>
          <p className="text-muted-foreground">{t('overview.subtitle')}</p>
        </div>
        {companySlug && (
          <Link to={`/${companySlug}`} target="_blank">
            <Button className="gap-2">
              <Eye className="w-4 h-4" />
              {t('overview.viewLiveSite')}
            </Button>
          </Link>
        )}
      </div>

      {/* Setup Progress */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{t('overview.setupProgress')}</CardTitle>
            <span className="text-sm font-medium text-primary">{progress}% {t('overview.complete')}</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full bg-muted rounded-full h-2 mb-4">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {setupTasks.map((task, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                {task.completed ? (
                  <CheckCircle className="w-4 h-4 text-success" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-muted-foreground" />
                )}
                <span className={task.completed ? "text-muted-foreground line-through" : "text-foreground"}>
                  {t(task.labelKey)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions Grid */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">{t('overview.quickActions')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link key={action.path} to={action.path}>
              <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
                <CardContent className="p-5">
                  <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center mb-3`}>
                    <action.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                    {t(action.labelKey)}
                  </h3>
                  <p className="text-sm text-muted-foreground">{t(action.descKey)}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">{t('overview.servicesListed')}</p>
            <p className="text-3xl font-bold text-foreground">{stats.services}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">{t('overview.testimonials')}</p>
            <p className="text-3xl font-bold text-foreground">{stats.testimonials}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">{t('overview.mediaFiles')}</p>
            <p className="text-3xl font-bold text-foreground">{stats.media}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;
