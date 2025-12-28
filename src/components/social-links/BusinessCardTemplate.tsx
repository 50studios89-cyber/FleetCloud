import { Facebook, Twitter, Instagram, Linkedin, Globe, Mail, Phone, MapPin, ExternalLink } from "lucide-react";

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

interface BusinessCardTemplateProps {
  company: Company;
}

const BusinessCardTemplate = ({ company }: BusinessCardTemplateProps) => {
  const socialLinks = [
    { icon: Globe, label: "Website", url: company.website, brandColor: "#374151" },
    { icon: Facebook, label: "Facebook", url: company.facebook, brandColor: "#1877F2" },
    { icon: Instagram, label: "Instagram", url: company.instagram, brandColor: "#E4405F" },
    { icon: Twitter, label: "X (Twitter)", url: company.twitter, brandColor: "#000000" },
    { icon: Linkedin, label: "LinkedIn", url: company.linkedin, brandColor: "#0A66C2" },
  ].filter(link => link.url);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-8 px-4 flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Business Card Container */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header with accent bar */}
          <div className="h-2 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800" />
          
          {/* Profile Section */}
          <div className="px-8 pt-8 pb-6 text-center border-b border-slate-100">
            {company.logo_url ? (
              <img
                src={company.logo_url}
                alt={company.name}
                className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border border-slate-200"
              />
            ) : (
              <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-slate-800 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {company.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{company.name}</h1>
            {company.tagline && (
              <p className="text-slate-500 text-sm mt-2 max-w-xs mx-auto leading-relaxed">{company.tagline}</p>
            )}
          </div>

          {/* Contact Information */}
          <div className="px-8 py-6 space-y-4">
            {company.email && (
              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-4 group"
              >
                <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-800 transition-colors">
                  <Mail className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Email</p>
                  <p className="text-slate-700 truncate group-hover:text-slate-900 transition-colors">{company.email}</p>
                </div>
              </a>
            )}

            {company.phone && (
              <a
                href={`tel:${company.phone}`}
                className="flex items-center gap-4 group"
              >
                <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-800 transition-colors">
                  <Phone className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Phone</p>
                  <p className="text-slate-700 group-hover:text-slate-900 transition-colors">{company.phone}</p>
                </div>
              </a>
            )}

            {company.address && (
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-slate-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Address</p>
                  <p className="text-slate-700">{company.address}</p>
                </div>
              </div>
            )}

            {/* WhatsApp */}
            {company.whatsapp && (
              <a
                href={`https://wa.me/${company.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group"
              >
                <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center group-hover:bg-green-500 transition-colors">
                  <svg className="w-5 h-5 text-green-600 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">WhatsApp</p>
                  <p className="text-slate-700 group-hover:text-slate-900 transition-colors">+{company.whatsapp}</p>
                </div>
              </a>
            )}
          </div>

          {/* Social Links Grid */}
          {socialLinks.length > 0 && (
            <div className="px-8 py-6 border-t border-slate-100">
              <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-4 text-center">Connect With Us</p>
              <div className="flex justify-center gap-3">
                {socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-800 transition-all duration-300 hover:scale-110 group"
                    title={link.label}
                  >
                    <link.icon className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Website CTA */}
          {company.website && (
            <div className="px-8 pb-8">
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full p-4 rounded-2xl bg-slate-900 text-white font-medium transition-all duration-300 hover:bg-slate-800 hover:scale-[1.02]"
              >
                <span>Visit Our Website</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-slate-400 text-xs mt-6">
          Powered by Fleet Cloud
        </p>
      </div>
    </div>
  );
};

export default BusinessCardTemplate;