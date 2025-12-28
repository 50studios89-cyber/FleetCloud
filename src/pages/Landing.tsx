import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Cloud, Globe, Palette, Image, MessageSquare, Settings, ArrowRight, Zap } from "lucide-react";
const Landing = () => {
  const {
    t
  } = useTranslation();
  const features = [{
    icon: Globe,
    title: t('landing.features.instantWebsite'),
    description: t('landing.features.instantWebsiteDesc')
  }, {
    icon: Palette,
    title: t('landing.features.customBranding'),
    description: t('landing.features.customBrandingDesc')
  }, {
    icon: Image,
    title: t('landing.features.mediaManagement'),
    description: t('landing.features.mediaManagementDesc')
  }, {
    icon: MessageSquare,
    title: t('landing.features.testimonials'),
    description: t('landing.features.testimonialsDesc')
  }, {
    icon: Settings,
    title: t('landing.features.easyDashboard'),
    description: t('landing.features.easyDashboardDesc')
  }, {
    icon: Zap,
    title: t('landing.features.lightningFast'),
    description: t('landing.features.lightningFastDesc')
  }];
  const steps = [{
    step: "1",
    title: t('landing.steps.signUp'),
    description: t('landing.steps.signUpDesc')
  }, {
    step: "2",
    title: t('landing.steps.customize'),
    description: t('landing.steps.customizeDesc')
  }, {
    step: "3",
    title: t('landing.steps.goLive'),
    description: t('landing.steps.goLiveDesc')
  }];
  return <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <Cloud className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">{t('landing.brandName')}</span>
          </Link>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Link to="/login">
              <Button variant="ghost" className="text-primary-foreground bg-primary">{t('landing.signIn')}</Button>
            </Link>
            <Link to="/register">
              
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            {t('landing.launchToday')}
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 max-w-4xl mx-auto leading-tight text-center">
            {t('landing.heroTitle')}
            <span className="text-primary">{t('landing.heroTitleHighlight')}</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-center">
            {t('landing.heroDescription')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="gap-2 text-lg px-8">
                {t('landing.startFreeTrial')}
                <ArrowRight className="w-5 h-5 rtl:rotate-180" />
              </Button>
            </Link>
            <Link to="/demo-logistics">
              
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-center">
              {t('landing.everythingYouNeed')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-center">
              {t('landing.everythingDescription')}
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6 text-center rtl:text-center">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2 text-center">{feature.title}</h3>
                  <p className="text-muted-foreground text-center">{feature.description}</p>
                </CardContent>
              </Card>)}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-center mx-auto">
              {t('landing.howItWorks')}
            </h2>
            <p className="text-lg text-muted-foreground text-center mx-auto">
              {t('landing.threeSteps')}
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((item, index) => <div key={index} className="text-center">
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-foreground">{item.step}</span>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2 text-center">{item.title}</h3>
                <p className="text-muted-foreground text-center">{item.description}</p>
              </div>)}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-dark">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-center">
            {t('landing.readyToBuild')}
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto text-center">
            {t('landing.joinCompanies')}
          </p>
          <Link to="/register">
            <Button size="lg" variant="secondary" className="gap-2 text-lg px-8">
              {t('landing.getStartedFree')}
              <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Cloud className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">{t('landing.brandName')}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {t('landing.copyright')}
            </p>
          </div>
        </div>
      </footer>
    </div>;
};
export default Landing;