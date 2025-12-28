import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export async function publishSiteData(companyId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke('generate-site-data', {
      body: { companyId }
    });

    if (error) {
      console.error('Error publishing site:', error);
      toast.error('Failed to publish site changes');
      return false;
    }

    console.log('Site published successfully:', data);
    return true;
  } catch (error) {
    console.error('Error publishing site:', error);
    toast.error('Failed to publish site changes');
    return false;
  }
}

export async function getCompanyIdForUser(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', userId)
    .single();

  if (error || !data?.company_id) {
    console.error('Error fetching company ID:', error);
    return null;
  }

  return data.company_id;
}
