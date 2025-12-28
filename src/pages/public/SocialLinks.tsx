import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import SpaceTemplate from "@/components/social-links/SpaceTemplate";
import MinimalTemplate from "@/components/social-links/MinimalTemplate";
import GradientTemplate from "@/components/social-links/GradientTemplate";
import BusinessCardTemplate from "@/components/social-links/BusinessCardTemplate";

interface Company {
  id: string;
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

interface SiteData {
  company: Company;
  siteStyles?: {
    social_links_template?: string;
  };
}

const SocialLinks = () => {
  const { slug } = useParams<{ slug: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [template, setTemplate] = useState<string>("space");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPublishedData = async () => {
      if (!slug) return;

      try {
        // Fetch from published JSON file in storage
        const { data: urlData } = supabase.storage
          .from('public-sites')
          .getPublicUrl(`${slug}.json`);

        const response = await fetch(`${urlData.publicUrl}?t=${Date.now()}`);
        
        if (response.ok) {
          const siteData: SiteData = await response.json();
          setCompany(siteData.company);
          
          if (siteData.siteStyles?.social_links_template) {
            setTemplate(siteData.siteStyles.social_links_template);
          }
        } else {
          // Fallback to database if no published file exists
          const { data, error } = await supabase
            .from("companies")
            .select("id, name, logo_url, tagline, website, email, phone, address, facebook, twitter, instagram, linkedin, whatsapp")
            .eq("slug", slug)
            .maybeSingle();

          if (!error && data) {
            setCompany(data);
          }
        }
      } catch (error) {
        console.error('Error fetching published data:', error);
      }
      
      setLoading(false);
    };

    fetchPublishedData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a1628]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a1628]">
        <p className="text-white text-lg">Company not found</p>
      </div>
    );
  }

  switch (template) {
    case "minimal":
      return <MinimalTemplate company={company} />;
    case "gradient":
      return <GradientTemplate company={company} />;
    case "business":
      return <BusinessCardTemplate company={company} />;
    default:
      return <SpaceTemplate company={company} />;
  }
};

export default SocialLinks;
