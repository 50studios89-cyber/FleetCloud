import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { companyId } = await req.json();

    if (!companyId) {
      console.error('Missing companyId parameter');
      return new Response(
        JSON.stringify({ error: 'companyId is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Generating site data for company: ${companyId}`);

    // Fetch all company data in parallel
    const [
      companyResult,
      servicesResult,
      partnersResult,
      testimonialsResult,
      galleryResult,
      heroSlidesResult,
      statsResult,
      siteStylesResult,
      pagesContentResult
    ] = await Promise.all([
      supabase.from('companies').select('*').eq('id', companyId).single(),
      supabase.from('services').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
      supabase.from('partners').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
      supabase.from('testimonials').select('*').eq('company_id', companyId).eq('is_visible', true),
      supabase.from('gallery').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
      supabase.from('hero_slides').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
      supabase.from('stats').select('*').eq('company_id', companyId).eq('is_visible', true).order('sort_order'),
      supabase.from('site_styles').select('*').eq('company_id', companyId).single(),
      supabase.from('pages_content').select('*').eq('company_id', companyId)
    ]);

    if (companyResult.error) {
      console.error('Error fetching company:', companyResult.error);
      return new Response(
        JSON.stringify({ error: 'Company not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const company = companyResult.data;
    const slug = company.slug;

    // Combine all data into a single JSON object
    const siteData = {
      company,
      services: servicesResult.data || [],
      partners: partnersResult.data || [],
      testimonials: testimonialsResult.data || [],
      gallery: galleryResult.data || [],
      heroSlides: heroSlidesResult.data || [],
      stats: statsResult.data || [],
      siteStyles: siteStylesResult.data || null,
      pagesContent: pagesContentResult.data || [],
      generatedAt: new Date().toISOString()
    };

    console.log(`Site data compiled for ${slug}, uploading to storage...`);

    // Upload to Supabase Storage
    const jsonContent = JSON.stringify(siteData);
    const { error: uploadError } = await supabase.storage
      .from('public-sites')
      .upload(`${slug}.json`, jsonContent, {
        contentType: 'application/json',
        upsert: true
      });

    if (uploadError) {
      console.error('Error uploading to storage:', uploadError);
      return new Response(
        JSON.stringify({ error: 'Failed to upload site data', details: uploadError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update last_published_at timestamp
    const { error: updateError } = await supabase
      .from('companies')
      .update({ last_published_at: new Date().toISOString() })
      .eq('id', companyId);

    if (updateError) {
      console.error('Error updating last_published_at:', updateError);
    }

    console.log(`Site data successfully published for ${slug}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        slug,
        url: `${supabaseUrl}/storage/v1/object/public/public-sites/${slug}.json`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error('Error in generate-site-data function:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
