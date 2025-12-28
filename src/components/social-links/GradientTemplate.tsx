import { Facebook, Twitter, Instagram, Linkedin, Globe, Mail, Phone, MapPin } from "lucide-react";

interface Company {
  name: string;
  logo_url: string | null;
  tagline: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  facebook: string | null;
  twitter: string | null;
  instagram: string | null;
  linkedin: string | null;
  whatsapp: string | null;
}

interface GradientTemplateProps {
  company: Company;
}

const GradientTemplate = ({ company }: GradientTemplateProps) => {
  const socialLinks = [
    { icon: Globe, label: "Website", url: company.website },
    { icon: Facebook, label: "Facebook", url: company.facebook },
    { icon: Instagram, label: "Instagram", url: company.instagram },
    { icon: Twitter, label: "Twitter / X", url: company.twitter },
    { icon: Linkedin, label: "LinkedIn", url: company.linkedin },
  ].filter(link => link.url);

  const contactLinks = [
    { icon: Mail, label: company.email, url: company.email ? `mailto:${company.email}` : null },
    { icon: Phone, label: company.phone, url: company.phone ? `tel:${company.phone}` : null },
  ].filter(link => link.url);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-pink-500 py-12 px-4 relative overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-3xl opacity-20 animate-pulse" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full blur-3xl opacity-15 animate-pulse" style={{ animationDelay: '2s' }} />
      
      <div className="max-w-md mx-auto relative z-10">
        {/* Profile Header */}
        <div className="text-center mb-10">
          {company.logo_url ? (
            <div className="relative inline-block mb-5">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 rounded-full blur-lg opacity-75 animate-pulse" />
              <img
                src={company.logo_url}
                alt={company.name}
                className="relative w-28 h-28 rounded-full mx-auto object-cover border-2 border-white/30"
              />
            </div>
          ) : (
            <div className="relative inline-block mb-5">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 rounded-full blur-lg opacity-75 animate-pulse" />
              <div className="relative w-28 h-28 rounded-full mx-auto bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/30">
                <span className="text-4xl font-bold text-white">
                  {company.name.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          )}
          <h1 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">{company.name}</h1>
          {company.tagline && (
            <p className="text-white/80 text-sm max-w-xs mx-auto">{company.tagline}</p>
          )}
        </div>

        {/* Social Links */}
        <div className="space-y-3 mb-8">
          {socialLinks.map((link, index) => (
            <a
              key={index}
              href={link.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-3 w-full p-4 rounded-2xl bg-white/10 backdrop-blur-md text-white font-medium transition-all duration-300 hover:bg-white/25 hover:scale-[1.02] border border-white/20 hover:border-white/40 shadow-lg"
            >
              <link.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>{link.label}</span>
            </a>
          ))}

          {/* WhatsApp */}
          {company.whatsapp && (
            <a
              href={`https://wa.me/${company.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-3 w-full p-4 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-500 text-white font-medium transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-green-500/30"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <span>WhatsApp</span>
            </a>
          )}
        </div>

        {/* Contact Info */}
        {(contactLinks.length > 0 || company.address) && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wide mb-4">Contact</h3>
            <div className="space-y-3">
              {contactLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.url!}
                  className="flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <link.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{link.label}</span>
                </a>
              ))}
              {company.address && (
                <div className="flex items-center gap-3 text-white/80">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{company.address}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-white/40 text-xs mt-8">
          Powered by Fleet Cloud
        </p>
      </div>
    </div>
  );
};

export default GradientTemplate;