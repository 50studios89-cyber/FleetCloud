import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import '@/i18n';

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Welcome from "./pages/auth/Welcome";
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import DashboardOverview from "./pages/dashboard/DashboardOverview";
import ContentEditor from "./pages/dashboard/ContentEditor";
import ServicesManager from "./pages/dashboard/ServicesManager";
import TestimonialsManager from "./pages/dashboard/TestimonialsManager";
import ThemeSettings from "./pages/dashboard/ThemeSettings";
import MediaLibrary from "./pages/dashboard/MediaLibrary";
import GeneralSettings from "./pages/dashboard/GeneralSettings";
import GalleryManager from "./pages/dashboard/GalleryManager";
import PartnersManager from "./pages/dashboard/PartnersManager";
import StatsManager from "./pages/dashboard/StatsManager";
import LocationSettings from "./pages/dashboard/LocationSettings";
import PublicSite from "./pages/public/PublicSite";
import SocialLinks from "./pages/public/SocialLinks";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/welcome" element={<Welcome />} />
            
            {/* Protected Dashboard routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route index element={<DashboardOverview />} />
              <Route path="content" element={<ContentEditor />} />
              <Route path="services" element={<ServicesManager />} />
              <Route path="testimonials" element={<TestimonialsManager />} />
              <Route path="gallery" element={<GalleryManager />} />
              <Route path="partners" element={<PartnersManager />} />
              <Route path="stats" element={<StatsManager />} />
              <Route path="location" element={<LocationSettings />} />
              <Route path="theme" element={<ThemeSettings />} />
              <Route path="media" element={<MediaLibrary />} />
              <Route path="settings" element={<GeneralSettings />} />
            </Route>
            
            {/* Public company sites - must be after all other routes */}
            <Route path="/links/:slug" element={<SocialLinks />} />
            <Route path="/:slug" element={<PublicSite />} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
