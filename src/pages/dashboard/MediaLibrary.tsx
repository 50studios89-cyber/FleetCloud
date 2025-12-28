import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, Upload, Image as ImageIcon, Trash2, Check, MoreVertical, Star, Loader2, Link as LinkIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import UsageIndicator from "@/components/UsageIndicator";
import { CONTENT_LIMITS } from "@/lib/contentLimits";

interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: string;
  mime_type: string | null;
  size: number | null;
  created_at: string;
  company_id: string;
}

const MediaLibrary = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<string>("gallery");
  const [urlInput, setUrlInput] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Fetch company ID and current logo
  useEffect(() => {
    const fetchCompanyData = async () => {
      if (!user) return;
      
      const { data: profile } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("id", user.id)
        .maybeSingle();
      
      if (profile?.company_id) {
        setCompanyId(profile.company_id);
        
        // Fetch current company logo
        const { data: company } = await supabase
          .from("companies")
          .select("logo_url")
          .eq("id", profile.company_id)
          .maybeSingle();
        
        if (company) {
          setCurrentLogoUrl(company.logo_url);
        }
      }
    };
    
    fetchCompanyData();
  }, [user]);

  // Fetch media items
  useEffect(() => {
    const fetchMedia = async () => {
      if (!companyId) return;
      
      setLoading(true);
      const { data, error } = await supabase
        .from("media")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });
      
      if (error) {
        toast({
          title: t('toast.error'),
          description: error.message,
          variant: "destructive",
        });
      } else {
        setMedia(data || []);
      }
      setLoading(false);
    };
    
    fetchMedia();
  }, [companyId, toast]);

  const isAtLimit = media.length >= CONTENT_LIMITS.media;

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !companyId) return;

    if (media.length + files.length > CONTENT_LIMITS.media) {
      toast({
        title: t('limits.limitReached'),
        description: t('limits.cannotAddMore'),
        variant: "destructive",
      });
      return;
    }
    
    setUploading(true);
    
    for (const file of Array.from(files)) {
      try {
        // Generate unique filename
        const timestamp = Date.now();
        const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filePath = `${companyId}/${timestamp}-${cleanFileName}`;
        
        // Upload to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("company-assets")
          .upload(filePath, file);
        
        if (uploadError) throw uploadError;
        
        // Get public URL
        const { data: urlData } = supabase.storage
          .from("company-assets")
          .getPublicUrl(filePath);
        
        // Create media record
        const { data: mediaData, error: mediaError } = await supabase
          .from("media")
          .insert({
            company_id: companyId,
            name: file.name,
            url: urlData.publicUrl,
            type: uploadType,
            mime_type: file.type,
            size: file.size,
          })
          .select()
          .single();
        
        if (mediaError) throw mediaError;
        
        setMedia(prev => [mediaData, ...prev]);
        
        toast({
          title: t('media.uploadComplete'),
          description: t('media.fileUploaded', { name: file.name }),
        });
      } catch (error: any) {
        toast({
          title: t('media.uploadFailed'),
          description: error.message,
          variant: "destructive",
        });
      }
    }
    
    setUploading(false);
    setIsUploadOpen(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUrlUpload = async () => {
    if (!urlInput.trim() || !companyId) return;
    
    setUploading(true);
    
    try {
      // Extract filename from URL
      const urlParts = urlInput.split('/');
      const fileName = urlParts[urlParts.length - 1].split('?')[0] || 'external-image';
      
      const { data: mediaData, error: mediaError } = await supabase
        .from("media")
        .insert({
          company_id: companyId,
          name: fileName,
          url: urlInput.trim(),
          type: uploadType,
          mime_type: null,
          size: null,
        })
        .select()
        .single();
      
      if (mediaError) throw mediaError;
      
      setMedia(prev => [mediaData, ...prev]);
      setUrlInput("");
      setIsUploadOpen(false);
      
      toast({
        title: t('media.imageAdded'),
        description: t('media.externalImageAdded'),
      });
    } catch (error: any) {
      toast({
        title: t('media.addFailed'),
        description: error.message,
        variant: "destructive",
      });
    }
    
    setUploading(false);
  };

  const toggleSelectItem = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedItems.length === 0) return;
    
    setDeleting(true);
    
    for (const id of selectedItems) {
      const item = media.find(m => m.id === id);
      if (!item) continue;
      
      try {
        // Try to delete from storage if it's a Supabase URL
        if (item.url.includes("company-assets")) {
          const pathMatch = item.url.match(/company-assets\/(.+)$/);
          if (pathMatch) {
            await supabase.storage.from("company-assets").remove([pathMatch[1]]);
          }
        }
        
        // Delete from database
        await supabase.from("media").delete().eq("id", id);
      } catch (error: any) {
        console.error("Delete error:", error);
      }
    }
    
    setMedia(media.filter(m => !selectedItems.includes(m.id)));
    toast({
      title: t('media.filesDeleted'),
      description: t('media.filesRemoved', { count: selectedItems.length }),
    });
    setSelectedItems([]);
    setIsSelecting(false);
    setDeleting(false);
  };

  const handleDeleteSingle = async (item: MediaItem) => {
    try {
      // Try to delete from storage if it's a Supabase URL
      if (item.url.includes("company-assets")) {
        const pathMatch = item.url.match(/company-assets\/(.+)$/);
        if (pathMatch) {
          await supabase.storage.from("company-assets").remove([pathMatch[1]]);
        }
      }
      
      await supabase.from("media").delete().eq("id", item.id);
      setMedia(prev => prev.filter(m => m.id !== item.id));
      
      toast({
        title: t('media.fileDeleted'),
        description: t('media.fileRemoved', { name: item.name }),
      });
    } catch (error: any) {
      toast({
        title: t('media.deleteFailed'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSetAsLogo = async (item: MediaItem) => {
    if (!companyId) return;
    
    try {
      const { error } = await supabase
        .from("companies")
        .update({ logo_url: item.url })
        .eq("id", companyId);
      
      if (error) throw error;
      
      // Update local type to logo if not already
      if (item.type !== "logo") {
        await supabase
          .from("media")
          .update({ type: "logo" })
          .eq("id", item.id);
        
        setMedia(prev => prev.map(m => 
          m.id === item.id ? { ...m, type: "logo" } : m
        ));
      }
      
      setCurrentLogoUrl(item.url);
      
      toast({
        title: t('media.logoUpdated'),
        description: t('media.logoSetSuccess'),
      });
    } catch (error: any) {
      toast({
        title: t('media.logoSetFailed'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const filterMedia = (type?: string) => {
    if (!type || type === "all") return media;
    return media.filter(m => m.type === type);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return "";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const MediaGrid = ({ items }: { items: MediaItem[] }) => (
    <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div 
          key={item.id}
          className={`group relative rounded-lg overflow-hidden border-2 transition-all ${
            selectedItems.includes(item.id) 
              ? "border-primary ring-2 ring-primary/20" 
              : "border-transparent hover:border-border"
          }`}
          onClick={() => isSelecting && toggleSelectItem(item.id)}
        >
          <div className="aspect-video bg-muted relative">
            <img 
              src={item.url} 
              alt={item.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder.svg";
              }}
            />
            {/* Current Logo Badge */}
            {currentLogoUrl === item.url && (
              <div className="absolute top-2 start-2 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <Star className="w-3 h-3" />
                {t('media.categories.logo')}
              </div>
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="absolute bottom-0 inset-x-0 p-3">
              <p className="text-sm text-white font-medium truncate">{item.name}</p>
              <p className="text-xs text-white/70">
                {formatDate(item.created_at)}
                {item.size && ` • ${formatSize(item.size)}`}
              </p>
            </div>
          </div>
          
          {/* Selection checkbox */}
          {isSelecting && (
            <div className={`absolute top-2 end-2 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
              selectedItems.includes(item.id)
                ? "bg-primary border-primary"
                : "bg-white/80 border-white"
            }`}>
              {selectedItems.includes(item.id) && (
                <Check className="w-4 h-4 text-primary-foreground" />
              )}
            </div>
          )}
          
          {/* Action menu */}
          {!isSelecting && (
            <div className="absolute top-2 end-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon" variant="secondary" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleSetAsLogo(item)}>
                    <Star className="w-4 h-4 me-2" />
                    {t('media.setAsLogo')}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDeleteSingle(item)}
                    className="text-destructive"
                  >
                    <Trash2 className="w-4 h-4 me-2" />
                    {t('common.delete')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in text-start">
      {/* Current Logo Preview */}
      {currentLogoUrl && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg bg-background border overflow-hidden flex-shrink-0">
                <img 
                  src={currentLogoUrl} 
                  alt="Current logo" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Star className="w-4 h-4 text-primary" />
                  {t('media.currentLogo')}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t('media.logoDisplayed')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">{t('media.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('media.subtitle')}</p>
          </div>
          <UsageIndicator current={media.length} max={CONTENT_LIMITS.media} />
        </div>
        <div className="flex flex-wrap gap-2">
          {isSelecting ? (
            <>
              <Button 
                variant="destructive" 
                onClick={handleDeleteSelected}
                disabled={selectedItems.length === 0 || deleting}
                className="gap-2 flex-1 sm:flex-none"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                {t('common.delete')} ({selectedItems.length})
              </Button>
              <Button variant="outline" onClick={() => { setIsSelecting(false); setSelectedItems([]); }} className="flex-1 sm:flex-none">
                {t('common.cancel')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setIsSelecting(true)} className="flex-1 sm:flex-none">
                {t('common.select')}
              </Button>
              <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 flex-1 sm:flex-none" disabled={isAtLimit}>
                    <Upload className="w-4 h-4" />
                    {t('media.upload')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('media.uploadMedia')}</DialogTitle>
                    <DialogDescription>
                      {t('media.uploadDescription')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>{t('media.category')}</Label>
                      <Select value={uploadType} onValueChange={setUploadType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="logo">{t('media.categories.logo')}</SelectItem>
                          <SelectItem value="banner">{t('media.categories.banner')}</SelectItem>
                          <SelectItem value="gallery">{t('media.categories.gallery')}</SelectItem>
                          <SelectItem value="services">{t('media.categories.services')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div 
                      className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploading ? (
                        <Loader2 className="w-10 h-10 text-primary mx-auto mb-4 animate-spin" />
                      ) : (
                        <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                      )}
                      <p className="text-sm text-muted-foreground mb-2">
                        {uploading ? t('media.uploading') : t('media.dragDrop')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t('media.allowedFormats')}
                      </p>
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        multiple
                        onChange={handleFileSelect}
                        disabled={uploading}
                      />
                    </div>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">{t('media.or')}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <LinkIcon className="w-4 h-4" />
                        {t('media.addFromUrl')}
                      </Label>
                      <div className="flex gap-2">
                        <Input 
                          placeholder="https://example.com/image.jpg" 
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          disabled={uploading}
                        />
                        <Button 
                          onClick={handleUrlUpload}
                          disabled={!urlInput.trim() || uploading}
                        >
                          {t('common.add')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:w-auto">
          <TabsTrigger value="all" className="flex-1 sm:flex-none text-xs sm:text-sm">{t('media.allFiles')} ({media.length})</TabsTrigger>
          <TabsTrigger value="logo" className="flex-1 sm:flex-none text-xs sm:text-sm">{t('media.categories.logo')} ({filterMedia("logo").length})</TabsTrigger>
          <TabsTrigger value="banner" className="flex-1 sm:flex-none text-xs sm:text-sm">{t('media.categories.banners')} ({filterMedia("banner").length})</TabsTrigger>
          <TabsTrigger value="gallery" className="flex-1 sm:flex-none text-xs sm:text-sm">{t('media.categories.gallery')} ({filterMedia("gallery").length})</TabsTrigger>
          <TabsTrigger value="services" className="flex-1 sm:flex-none text-xs sm:text-sm">{t('media.categories.services')} ({filterMedia("services").length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {media.length > 0 ? (
            <MediaGrid items={media} />
          ) : (
            <EmptyState onUpload={() => setIsUploadOpen(true)} message={t('media.noMediaYet')} uploadText={t('media.upload')} />
          )}
        </TabsContent>
        <TabsContent value="logo" className="mt-6">
          {filterMedia("logo").length > 0 ? (
            <MediaGrid items={filterMedia("logo")} />
          ) : (
            <EmptyState onUpload={() => { setUploadType("logo"); setIsUploadOpen(true); }} message={t('media.noLogosYet')} uploadText={t('media.upload')} />
          )}
        </TabsContent>
        <TabsContent value="banner" className="mt-6">
          {filterMedia("banner").length > 0 ? (
            <MediaGrid items={filterMedia("banner")} />
          ) : (
            <EmptyState onUpload={() => { setUploadType("banner"); setIsUploadOpen(true); }} message={t('media.noBannersYet')} uploadText={t('media.upload')} />
          )}
        </TabsContent>
        <TabsContent value="gallery" className="mt-6">
          {filterMedia("gallery").length > 0 ? (
            <MediaGrid items={filterMedia("gallery")} />
          ) : (
            <EmptyState onUpload={() => { setUploadType("gallery"); setIsUploadOpen(true); }} message={t('media.noGalleryYet')} uploadText={t('media.upload')} />
          )}
        </TabsContent>
        <TabsContent value="services" className="mt-6">
          {filterMedia("services").length > 0 ? (
            <MediaGrid items={filterMedia("services")} />
          ) : (
            <EmptyState onUpload={() => { setUploadType("services"); setIsUploadOpen(true); }} message={t('media.noServicesYet')} uploadText={t('media.upload')} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

const EmptyState = ({ onUpload, message, uploadText }: { onUpload: () => void; message: string; uploadText: string }) => (
  <Card className="border-dashed">
    <CardContent className="py-12 text-center">
      <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="font-semibold text-foreground mb-2">{message}</h3>
      <Button onClick={onUpload} className="gap-2">
        <Upload className="w-4 h-4" />
        {uploadText}
      </Button>
    </CardContent>
  </Card>
);

export default MediaLibrary;
