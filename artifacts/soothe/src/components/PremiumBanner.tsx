import { Link } from 'wouter';
import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useGetUserPremiumStatus } from '@workspace/api-client-react';
import { useAuth } from '@workspace/replit-auth-web';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function PremiumBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Don't fail if not logged in
  const { data: premiumStatus, isLoading: premiumLoading } = useGetUserPremiumStatus({
    query: {
      enabled: isAuthenticated,
      retry: false
    }
  });

  if (authLoading || premiumLoading) {
    return <Skeleton className="w-full h-16 rounded-2xl opacity-50" />;
  }

  // Hide if already premium, not authenticated, or manually dismissed
  if (!isAuthenticated || premiumStatus?.isPremium || !isVisible) {
    return null;
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-100 via-purple-100 to-pink-100 p-6 border border-white/50 shadow-sm mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/30 blur-2xl rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-primary/10 blur-2xl rounded-full pointer-events-none" />
      
      <div className="flex items-center gap-4 relative z-10 w-full sm:w-auto">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm text-primary">
          <Sparkles className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-foreground">Unlock Soothe Premium</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Save unlimited prayers, ad-free experience, and custom voices.</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3 w-full sm:w-auto relative z-10 shrink-0">
        <Link href="/settings" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold hover-elevate">
            Upgrade - $5/mo
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full h-9 w-9 text-muted-foreground hover:bg-black/5 hover-elevate"
          onClick={() => setIsVisible(false)}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
