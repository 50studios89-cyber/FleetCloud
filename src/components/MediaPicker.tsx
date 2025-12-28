import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Image as ImageIcon, Loader2, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: string;
}

interface MediaPickerProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  category?: "logo" | "banner" | "gallery" | "services" | "all";
  aspectRatio?: "video" | "square" | "wide";
}

const MediaPicker = ({ 
  value, 
  onChange, 
  label = "Image", 
  category = "all",
  aspectRatio = "video" 
}: MediaPickerProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);

  // Fetch company ID
  useEffect(() => {
    const fetchCompanyId = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("id", user.id)
        .maybeSingle();
      if (data?.company_id) {
        setCompanyId(data.company_id);
      }
    };
    fetchCompanyId();
  }, [user]);

  // Fetch media when dialog opens
  useEffect(() => {
    if (open && companyId) {
      fetchMedia();
    }
  }, [open, companyId]);

  const fetchMedia = async () => {
    if (!companyId) return;
    setLoading(true);
    
    const { data, error } = await supabase
      .from("media")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });
    
    if (error) {
      console.error("Error fetching media:", error);
    } else {
      setMediaItems(data || []);
    }
    setLoading(false);
  };

  const handleSelect = (url: string) => {
    onChange(url);
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
  };

  const aspectClass = {
    video: "aspect-video",
    square: "aspect-square",
    wide: "aspect-[21/9]",
  }[aspectRatio];

  const categoryLabel = category === "all" ? "Media Library" : `${category.charAt(0).toUpperCase() + category.slice(1)} Library`;

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      
      <div 
        onClick={() => setOpen(true)}
        className={`${aspectClass} rounded-lg border-2 border-dashed border-border hover:border-primary/50 cursor-pointer overflow-hidden transition-colors bg-muted/30 flex items-center justify-center group`}
      >
        {value ? (
          <img src={value} alt="Selected" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center p-4">
            <ImageIcon className="w-8 h-8 mx-auto text-muted-foreground mb-2 group-hover:text-primary transition-colors" />
            <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              Select from {categoryLabel}
            </p>
          </div>
        )}
      </div>

      {value && (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="flex-1">
            Change Image
          </Button>
          <Button variant="outline" size="sm" onClick={handleClear}>
            Clear
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Select from {categoryLabel}</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-auto mt-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : mediaItems.length === 0 ? (
              <div className="text-center py-12">
                <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-2">No images in {categoryLabel}</p>
                <p className="text-sm text-muted-foreground">
                  Go to Media Library to upload images first
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {mediaItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item.url)}
                    className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all hover:ring-2 hover:ring-primary ${
                      value === item.url ? "border-primary ring-2 ring-primary" : "border-transparent"
                    }`}
                  >
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    {value === item.url && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <Check className="w-6 h-6 text-primary" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MediaPicker;
