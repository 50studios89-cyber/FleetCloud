import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LayoutDashboard, FileText, Package, MessageSquare, Palette, Image, Settings, ExternalLink, LogOut, Cloud, Menu, X, Images, Building2, BarChart3, MapPin, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { publishSiteData, getCompanyIdForUser } from "@/lib/publishSite";
import { toast } from "sonner";
import { getHostname } from "@/lib/config";
interface CompanyData {
  name: string;
  slug: string;
}
const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    signOut
  } = useAuth();
  const {
    t
  } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  useEffect(() => {
    const fetchCompany = async () => {
      if (!user) return;
      const {
        data: profile
      } = await supabase.from('profiles').select('company_id').eq('id', user.id).maybeSingle();
      if (profile?.company_id) {
        setCompanyId(profile.company_id);
        const {
          data: companyData
        } = await supabase.from('companies').select('name, slug').eq('id', profile.company_id).maybeSingle();
        if (companyData) {
          setCompany(companyData);
        }
      }
    };
    fetchCompany();
  }, [user]);
  const handlePublish = async () => {
    if (!companyId) {
      toast.error(t('publish.noCompany'));
      return;
    }
    setIsPublishing(true);
    const success = await publishSiteData(companyId);
    setIsPublishing(false);
    if (success) {
      toast.success(t('publish.success'), {
        description: t('publish.successDesc')
      });
    }
  };
  const navItems = [{
    path: "/dashboard",
    icon: LayoutDashboard,
    labelKey: "nav.overview",
    exact: true
  }, {
    path: "/dashboard/content",
    icon: FileText,
    labelKey: "nav.content"
  }, {
    path: "/dashboard/services",
    icon: Package,
    labelKey: "nav.services"
  }, {
    path: "/dashboard/testimonials",
    icon: MessageSquare,
    labelKey: "nav.testimonials"
  }, {
    path: "/dashboard/gallery",
    icon: Images,
    labelKey: "nav.gallery"
  }, {
    path: "/dashboard/partners",
    icon: Building2,
    labelKey: "nav.partners"
  }, {
    path: "/dashboard/stats",
    icon: BarChart3,
    labelKey: "nav.statistics"
  }, {
    path: "/dashboard/location",
    icon: MapPin,
    labelKey: "nav.location"
  }, {
    path: "/dashboard/theme",
    icon: Palette,
    labelKey: "nav.theme"
  }, {
    path: "/dashboard/media",
    icon: Image,
    labelKey: "nav.media"
  }, {
    path: "/dashboard/settings",
    icon: Settings,
    labelKey: "nav.settings"
  }];
  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };
  const companySlug = company?.slug || "loading";
  const companyName = company?.name || t('common.loading');
  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };
  return <div className="min-h-screen flex w-full bg-muted/30">
      {/* Mobile menu overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-foreground/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={cn("fixed inset-y-0 z-50 w-64 bg-sidebar text-sidebar-foreground flex flex-col transition-transform", "left-0 rtl:left-auto rtl:right-0", sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0")}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Cloud className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
            <span className="font-semibold text-sidebar-foreground">{t('landing.brandName')}</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-sidebar-muted hover:text-sidebar-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors", isActive(item.path, item.exact) ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent")}>
              <item.icon className="w-5 h-5" />
              {t(item.labelKey)}
            </Link>)}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <div className="px-3 py-2">
            <LanguageSwitcher />
          </div>
          <Link to={`/${companySlug}`} target="_blank" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
            <ExternalLink className="w-5 h-5" />
            {t('nav.previewSite')}
          </Link>
          <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors w-full">
            <LogOut className="w-5 h-5" />
            {t('nav.signOut')}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ms-64">
        {/* Top bar */}
        <header className="h-16 bg-card border-b flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-foreground hover:text-foreground">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="font-semibold text-foreground">{companyName}</h1>
              <p className="text-sm text-muted-foreground">{getHostname()}/{companySlug}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" onClick={handlePublish} disabled={isPublishing || !companyId} className="gap-2 bg-secondary-foreground">
              {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {isPublishing ? t('publish.publishing') : t('publish.publishSite')}
              </span>
            </Button>
            <Link to={`/${companySlug}`} target="_blank">
              <Button variant="outline" size="sm" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">{t('common.preview')}</span>
              </Button>
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>;
};
export default DashboardLayout;