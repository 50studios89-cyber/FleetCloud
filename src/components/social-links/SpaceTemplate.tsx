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
interface SpaceTemplateProps {
  company: Company;
}
const SpaceTemplate = ({
  company
}: SpaceTemplateProps) => {
  // Generate random stars
  const stars = Array.from({
    length: 100
  }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 3,
    duration: Math.random() * 2 + 2
  }));

  // Generate shooting stars
  const shootingStars = Array.from({
    length: 5
  }, (_, i) => ({
    id: i,
    delay: i * 3 + Math.random() * 2,
    duration: 1 + Math.random() * 0.5,
    top: Math.random() * 50,
    left: Math.random() * 30
  }));
  const socialLinks = [{
    icon: Globe,
    label: "Website",
    url: company.website
  }, {
    icon: Facebook,
    label: "Facebook",
    url: company.facebook
  }, {
    icon: Instagram,
    label: "Instagram",
    url: company.instagram
  }, {
    icon: Twitter,
    label: "Twitter / X",
    url: company.twitter
  }, {
    icon: Linkedin,
    label: "LinkedIn",
    url: company.linkedin
  }].filter(link => link.url);
  const contactLinks = [{
    icon: Mail,
    label: company.email,
    url: company.email ? `mailto:${company.email}` : null
  }, {
    icon: Phone,
    label: company.phone,
    url: company.phone ? `tel:${company.phone}` : null
  }].filter(link => link.url);
  return <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0d1f3c] to-[#0a1628] py-12 px-4 relative overflow-hidden">
      {/* Nebula/Galaxy Cloud Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-20 blur-[100px] animate-[nebula-drift-1_20s_ease-in-out_infinite]" style={{
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.8) 0%, rgba(99, 102, 241, 0) 70%)',
        top: '-10%',
        right: '-10%'
      }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-15 blur-[80px] animate-[nebula-drift-2_25s_ease-in-out_infinite]" style={{
        background: 'radial-gradient(circle, rgba(236, 72, 153, 0.8) 0%, rgba(236, 72, 153, 0) 70%)',
        bottom: '10%',
        left: '-15%'
      }} />
        <div className="absolute w-[300px] h-[300px] rounded-full opacity-10 blur-[60px] animate-[nebula-drift-3_18s_ease-in-out_infinite]" style={{
        background: 'radial-gradient(circle, rgba(34, 211, 238, 0.8) 0%, rgba(34, 211, 238, 0) 70%)',
        top: '40%',
        right: '20%'
      }} />
        <div className="absolute w-[350px] h-[350px] rounded-full opacity-10 blur-[70px] animate-[nebula-drift-4_22s_ease-in-out_infinite]" style={{
        background: 'radial-gradient(circle, rgba(168, 85, 247, 0.8) 0%, rgba(168, 85, 247, 0) 70%)',
        bottom: '30%',
        right: '-5%'
      }} />
      </div>
      <style>{`
        @keyframes nebula-drift-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(30px, 20px) scale(1.05); }
          50% { transform: translate(-20px, 40px) scale(0.95); }
          75% { transform: translate(40px, -10px) scale(1.02); }
        }
        @keyframes nebula-drift-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-40px, -30px) scale(1.08); }
          50% { transform: translate(30px, -20px) scale(0.92); }
          75% { transform: translate(-20px, 30px) scale(1.04); }
        }
        @keyframes nebula-drift-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -40px) scale(0.96); }
          50% { transform: translate(-30px, 20px) scale(1.06); }
          75% { transform: translate(10px, 30px) scale(0.98); }
        }
        @keyframes nebula-drift-4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-30px, 40px) scale(1.04); }
          50% { transform: translate(40px, -30px) scale(0.94); }
          75% { transform: translate(-10px, -20px) scale(1.02); }
        }
        @keyframes shooting {
          0% {
            transform: translateX(0) translateY(0) rotate(-45deg);
            opacity: 1;
          }
          70% {
            opacity: 1;
          }
          100% {
            transform: translateX(300px) translateY(300px) rotate(-45deg);
            opacity: 0;
          }
        }
        .shooting-star {
          position: absolute;
          width: 100px;
          height: 2px;
          background: linear-gradient(90deg, white, transparent);
          border-radius: 50%;
          animation: shooting linear infinite;
          box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.3);
        }
      `}</style>

      {/* Animated Stars Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {stars.map(star => <div key={star.id} className="absolute rounded-full bg-white animate-pulse" style={{
        left: `${star.left}%`,
        top: `${star.top}%`,
        width: `${star.size}px`,
        height: `${star.size}px`,
        animationDelay: `${star.delay}s`,
        animationDuration: `${star.duration}s`,
        boxShadow: `0 0 ${star.size * 2}px ${star.size}px rgba(255, 255, 255, 0.3)`
      }} />)}
        
        {/* Shooting Stars */}
        {shootingStars.map(star => <div key={`shooting-${star.id}`} className="shooting-star" style={{
        top: `${star.top}%`,
        left: `${star.left}%`,
        animationDelay: `${star.delay}s`,
        animationDuration: `${star.duration}s`
      }} />)}
      </div>

      <div className="max-w-md mx-auto relative z-10">
        {/* Profile Header */}
        <div className="text-center mb-8">
          {company.logo_url ? <img src={company.logo_url} alt={company.name} className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-white/20 shadow-xl" /> : <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center border-4 border-white/20 shadow-xl">
              <span className="text-3xl font-bold text-white">
                {company.name.charAt(0).toUpperCase()}
              </span>
            </div>}
          <h1 className="text-2xl font-bold text-white mb-1">{company.name}</h1>
          {company.tagline && <p className="text-slate-400 text-sm">{company.tagline}</p>}
        </div>

        {/* Social Links with Glassmorphism */}
        <div className="space-y-3 mb-6">
          {socialLinks.map((link, index) => <a key={index} href={link.url!} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white font-medium transition-all duration-300 hover:bg-white/20 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/20">
              <link.icon className="w-5 h-5" />
              <span>{link.label}</span>
            </a>)}

          {/* WhatsApp */}
          {company.whatsapp && <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white font-medium transition-all duration-300 hover:bg-white/20 hover:scale-[1.02] hover:shadow-lg hover:shadow-green-500/20">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>WhatsApp</span>
            </a>}
        </div>

        {/* Contact Info */}
        {contactLinks.length > 0 && <div className="border-t border-white/10 pt-6 space-y-2">
            {contactLinks.map((link, index) => <a key={index} href={link.url!} className="flex items-center justify-center gap-3 text-slate-400 hover:text-white transition-colors text-sm">
                <link.icon className="w-4 h-4" />
                <span>{link.label}</span>
              </a>)}
            {company.address && <div className="flex items-center justify-center gap-3 text-slate-400 text-sm">
                <MapPin className="w-4 h-4" />
                <span>{company.address}</span>
              </div>}
          </div>}

        {/* Footer */}
        <p className="text-center text-slate-600 text-xs mt-8">
          Powered by Fleet Cloud
        </p>
      </div>
    </div>;
};
export default SpaceTemplate;