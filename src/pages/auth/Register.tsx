import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, CheckCircle, ArrowLeft } from "lucide-react";
import fleetCloudLogo from "@/assets/fleet-cloud-logo.png";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { z } from "zod";
import { getHostname } from "@/lib/config";

const Register = () => {
  const { t } = useTranslation();
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [urlSlug, setUrlSlug] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signUp } = useAuth();

  const registerSchema = z.object({
    companyName: z.string()
      .min(2, t('auth.companyNameMinLength'))
      .regex(/^[a-zA-Z0-9\s\-&.,]+$/, t('auth.companyNameEnglishOnly')),
    email: z.string().email(t('auth.email')),
    password: z.string().min(8, t('auth.minCharacters')),
    urlSlug: z.string().min(3, t('auth.websiteUrl')).regex(/^[a-z0-9-]+$/, t('auth.websiteUrl')),
  });

  // Auto-generate slug from company name
  const handleCompanyNameChange = (value: string) => {
    setCompanyName(value);
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    setUrlSlug(slug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate form
    const result = registerSchema.safeParse({ companyName, email, password, urlSlug });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    const { error } = await signUp(email, password, companyName, urlSlug);

    setIsLoading(false);

    if (error) {
      let errorMessage = error.message;
      
      // Handle common Supabase errors
      if (error.message.includes('already registered')) {
        errorMessage = t('auth.emailAlreadyRegistered');
      }
      
      toast({
        title: t('auth.registrationFailed'),
        description: errorMessage,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: t('auth.accountCreated'),
      description: t('auth.welcomeToFleet'),
    });
    
    // Navigate to welcome page with account info
    navigate("/welcome", { 
      state: { 
        companyName, 
        slug: urlSlug, 
        email 
      } 
    });
  };

  const benefits = [
    t('auth.benefits.professional'),
    t('auth.benefits.branding'),
    t('auth.benefits.unlimited'),
    t('auth.benefits.responsive'),
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Back Button & Language Switcher */}
      <div className="absolute top-4 start-4 z-10">
        <Link to="/">
          <Button variant="ghost" size="sm" className="gap-2 text-foreground lg:text-white hover:bg-white/10">
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t('common.back')}
          </Button>
        </Link>
      </div>
      <div className="absolute top-4 end-4 z-10">
        <LanguageSwitcher />
      </div>

      {/* Left side - Benefits */}
      <div className="hidden lg:flex lg:w-1/2 gradient-dark p-12 flex-col justify-center">
        <div className="max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-12">
            <img src={fleetCloudLogo} alt="Fleet Cloud" className="h-12 w-auto" />
          </Link>
          
          <h2 className="text-3xl font-bold text-white mb-4">
            {t('auth.benefits.title')}
          </h2>
          <p className="text-white/70 mb-8">
            {t('auth.benefits.description')}
          </p>
          
          <ul className="space-y-4">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-center gap-3 text-white/90">
                <CheckCircle className="w-5 h-5 text-accent" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <img src={fleetCloudLogo} alt="Fleet Cloud" className="h-12 w-auto" />
          </Link>

          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl">{t('auth.createAccount')}</CardTitle>
              <CardDescription>{t('auth.startBuilding')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">{t('auth.companyName')}</Label>
                  <Input
                    id="companyName"
                    type="text"
                    placeholder={t('auth.companyNamePlaceholder')}
                    value={companyName}
                    onChange={(e) => handleCompanyNameChange(e.target.value)}
                    required
                    dir="ltr"
                  />
                  <p className="text-xs text-muted-foreground">{t('auth.companyNameHint')}</p>
                  {errors.companyName && (
                    <p className="text-sm text-destructive">{errors.companyName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="urlSlug">{t('auth.websiteUrl')}</Label>
                  <div className="flex items-center">
                    <span className="text-sm text-muted-foreground bg-muted px-3 py-2 rounded-s-md border border-e-0">
                      {getHostname()}/
                    </span>
                    <Input
                      id="urlSlug"
                      type="text"
                      placeholder={t('auth.urlPlaceholder')}
                      value={urlSlug}
                      onChange={(e) => setUrlSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      className="rounded-s-none"
                      required
                    />
                  </div>
                  {errors.urlSlug && (
                    <p className="text-sm text-destructive">{errors.urlSlug}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">{t('auth.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('auth.emailPlaceholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">{t('auth.password')}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={t('auth.passwordPlaceholder')}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('auth.minCharacters')}</p>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? t('auth.creatingAccount') : t('auth.createAccountBtn')}
                </Button>
              </form>

              <p className="mt-4 text-xs text-center text-muted-foreground">
                {t('auth.termsAgreement')}
              </p>

              <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">{t('auth.alreadyHaveAccount')} </span>
                <Link to="/login" className="text-primary font-medium hover:underline">
                  {t('auth.signInLink')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;