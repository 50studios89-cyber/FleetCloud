import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2, Image as ImageIcon, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import MediaPicker from "@/components/MediaPicker";
import UsageIndicator from "@/components/UsageIndicator";
import { CONTENT_LIMITS } from "@/lib/contentLimits";

interface GalleryItem {
  id: string;
  title: string | null;
  image_url: string;
  category: string | null;
  is_visible: boolean | null;
  company_id: string;
  sort_order: number | null;
}

const categoryLabels: Record<string, string> = {
  fleet: "Fleet",
  warehouse: "Warehouse",
  team: "Team",
  operations: "Operations",
  general: "General",
};

const GalleryManager = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  // Form state
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("general");

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      setLoading(true);
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .maybeSingle();
      
      if (!profile?.company_id) {
        setLoading(false);
        return;
      }
      
      setCompanyId(profile.company_id);
      
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('sort_order');
      
      if (error) {
        console.error('Error fetching gallery:', error);
        toast({ title: "Error", description: "Failed to load gallery", variant: "destructive" });
      } else {
        setGalleryItems(data || []);
      }
      
      setLoading(false);
    };
    
    fetchData();
  }, [user, toast]);

  const resetForm = () => {
    setTitle("");
    setImageUrl("");
    setCategory("general");
    setEditingItem(null);
  };

  const isAtLimit = galleryItems.length >= CONTENT_LIMITS.gallery;

  const handleOpenDialog = (item?: GalleryItem) => {
    if (!item && isAtLimit) {
      toast({
        title: t('limits.limitReached'),
        description: t('limits.cannotAddMore'),
        variant: "destructive",
      });
      return;
    }
    if (item) {
      setEditingItem(item);
      setTitle(item.title || "");
      setImageUrl(item.image_url);
      setCategory(item.category || "general");
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!imageUrl.trim() || !companyId) {
      toast({
        title: "Missing fields",
        description: "Please provide an image URL.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    if (editingItem) {
      const { error } = await supabase
        .from('gallery')
        .update({
          title: title || null,
          image_url: imageUrl,
          category,
        })
        .eq('id', editingItem.id);

      if (error) {
        toast({ title: "Error", description: "Failed to update image", variant: "destructive" });
      } else {
        setGalleryItems(galleryItems.map(item => 
          item.id === editingItem.id 
            ? { ...item, title: title || null, image_url: imageUrl, category }
            : item
        ));
        toast({ title: "Image updated", description: "Gallery image has been updated." });
      }
    } else {
      const { data, error } = await supabase
        .from('gallery')
        .insert({
          title: title || null,
          image_url: imageUrl,
          category,
          company_id: companyId,
          sort_order: galleryItems.length,
        })
        .select()
        .single();

      if (error) {
        toast({ title: "Error", description: "Failed to add image", variant: "destructive" });
      } else if (data) {
        setGalleryItems([...galleryItems, data]);
        toast({ title: "Image added", description: "New image has been added to the gallery." });
      }
    }

    setSaving(false);
    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('gallery')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: "Error", description: "Failed to delete image", variant: "destructive" });
    } else {
      setGalleryItems(galleryItems.filter(item => item.id !== id));
      toast({ title: "Image deleted", description: "The image has been removed from the gallery." });
    }
  };

  const toggleVisibility = async (id: string) => {
    const item = galleryItems.find(i => i.id === id);
    if (!item) return;

    const { error } = await supabase
      .from('gallery')
      .update({ is_visible: !item.is_visible })
      .eq('id', id);

    if (error) {
      toast({ title: "Error", description: "Failed to update visibility", variant: "destructive" });
    } else {
      setGalleryItems(galleryItems.map(i => 
        i.id === id ? { ...i, is_visible: !i.is_visible } : i
      ));
    }
  };

  const filteredItems = filterCategory === "all" 
    ? galleryItems 
    : galleryItems.filter(item => item.category === filterCategory);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{t('gallery.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('gallery.subtitle')}</p>
          </div>
          <UsageIndicator current={galleryItems.length} max={CONTENT_LIMITS.gallery} />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2 w-full sm:w-auto" disabled={isAtLimit}>
              <Plus className="w-4 h-4" />
              {t('gallery.addImage')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingItem ? t('gallery.editImage') : t('gallery.addNewImage')}</DialogTitle>
              <DialogDescription>
                {editingItem ? t('gallery.updateDetails') : t('gallery.addToGallery')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t('gallery.imageTitle')}</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('gallery.titlePlaceholder')}
                />
              </div>
              
              <MediaPicker
                value={imageUrl}
                onChange={setImageUrl}
                label={t('gallery.image')}
                category="gallery"
              />

              <div className="space-y-2">
                <Label>{t('gallery.category')}</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">{t('gallery.categories.general')}</SelectItem>
                    <SelectItem value="fleet">{t('gallery.categories.fleet')}</SelectItem>
                    <SelectItem value="warehouse">{t('gallery.categories.warehouse')}</SelectItem>
                    <SelectItem value="team">{t('gallery.categories.team')}</SelectItem>
                    <SelectItem value="operations">{t('gallery.categories.operations')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
                  {editingItem ? t('common.saveChanges') : t('gallery.addImage')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filterCategory === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterCategory("all")}
        >
          {t('common.all')} ({galleryItems.length})
        </Button>
        {Object.entries({
          fleet: t('gallery.categories.fleet'),
          warehouse: t('gallery.categories.warehouse'),
          team: t('gallery.categories.team'),
          operations: t('gallery.categories.operations'),
          general: t('gallery.categories.general'),
        }).map(([key, label]) => (
          <Button
            key={key}
            variant={filterCategory === key ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterCategory(key)}
          >
            {label} ({galleryItems.filter(i => i.category === key).length})
          </Button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id} className={`group overflow-hidden ${!item.is_visible ? "opacity-60" : ""}`}>
            <div className="relative aspect-video">
              <img 
                src={item.image_url} 
                alt={item.title || "Gallery image"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-sm text-white font-medium">{item.title || "Untitled"}</p>
                <span className="text-xs text-white/70 px-2 py-0.5 bg-white/20 rounded-full">
                  {categoryLabels[item.category || "general"]}
                </span>
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => toggleVisibility(item.id)}
                >
                  {item.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </Button>
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => handleOpenDialog(item)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button 
                  variant="destructive" 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">{t('gallery.noImagesYet')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('gallery.addFirstImage')}</p>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              {t('gallery.addImage')}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GalleryManager;