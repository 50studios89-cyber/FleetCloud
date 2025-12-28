import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, CheckCircle, Copy, ExternalLink, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import fleetCloudLogo from "@/assets/fleet-cloud-logo.png";

interface WelcomeState {
  companyName: string;
  slug: string;
  email: string;
}

const Welcome = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [copied, setCopied] = useState<string | null>(null);

  // Get data from navigation state
  const state = location.state as WelcomeState | null;

  useEffect(() => {
    // Redirect to dashboard if no state (user navigated directly)
    if (!state) {
      navigate("/dashboard");
    }
  }, [state, navigate]);

  if (!state) {
    return null;
  }

  const siteUrl = `${window.location.origin}/${state.slug}`;
  const dashboardUrl = `${window.location.origin}/dashboard`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast({
      title: t('welcome.copied'),
      description: `${label} ${t('welcome.copiedToClipboard')}`,
    });
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-3">
            <img src={fleetCloudLogo} alt="Fleet Cloud" className="w-12 h-12 rounded-lg" />
            <span className="text-2xl font-bold text-foreground">{t('landing.brandName')}</span>
          </Link>
        </div>

        <Card className="border-0 shadow-xl">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">{t('welcome.accountCreated')}</CardTitle>
            <CardDescription>{t('welcome.accountCreatedDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Account Info */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">{t('welcome.companyName')}</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 bg-muted rounded-md font-medium">
                    {state.companyName}
                  </div>
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => copyToClipboard(state.companyName, t('welcome.companyName'))}
                  >
                    <Copy className={`w-4 h-4 ${copied === t('welcome.companyName') ? 'text-primary' : ''}`} />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">{t('welcome.email')}</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 bg-muted rounded-md font-medium">
                    {state.email}
                  </div>
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => copyToClipboard(state.email, t('welcome.email'))}
                  >
                    <Copy className={`w-4 h-4 ${copied === t('welcome.email') ? 'text-primary' : ''}`} />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">{t('welcome.websiteUrl')}</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 bg-muted rounded-md font-medium text-primary truncate">
                    {siteUrl}
                  </div>
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => copyToClipboard(siteUrl, t('welcome.websiteUrl'))}
                  >
                    <Copy className={`w-4 h-4 ${copied === t('welcome.websiteUrl') ? 'text-primary' : ''}`} />
                  </Button>
                  <Link to={`/${state.slug}`} target="_blank">
                    <Button variant="outline" size="icon">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-2">{t('welcome.nextSteps')}</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs shrink-0 mt-0.5">1</span>
                  {t('welcome.step1')}
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs shrink-0 mt-0.5">2</span>
                  {t('welcome.step2')}
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs shrink-0 mt-0.5">3</span>
                  {t('welcome.step3')}
                </li>
              </ul>
            </div>

            {/* CTA */}
            <Link to="/dashboard" className="block">
              <Button className="w-full gap-2" size="lg">
                {t('welcome.goToDashboard')}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Welcome;
