import { useAuth } from "@workspace/replit-auth-web";
import { 
  useGetNotificationPreferences, 
  useUpdateNotificationPreferences,
  useGetUserPremiumStatus
} from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, Bell, CreditCard, User, Crown, LogOut, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { toast } = useToast();
  
  const [notifyTime, setNotifyTime] = useState("08:00");
  const [notifyEnabled, setNotifyEnabled] = useState(false);

  const { data: premiumStatus, isLoading: premiumLoading } = useGetUserPremiumStatus({
    query: { enabled: isAuthenticated, retry: false }
  });

  const { data: notifPrefs, isLoading: notifLoading } = useGetNotificationPreferences({
    query: { enabled: isAuthenticated, retry: false }
  });

  const updatePrefsMutation = useUpdateNotificationPreferences();

  // Sync state when data loads
  useEffect(() => {
    if (notifPrefs) {
      setNotifyEnabled(notifPrefs.enabled);
      setNotifyTime(notifPrefs.time);
    }
  }, [notifPrefs]);

  const handleSavePreferences = async () => {
    try {
      await updatePrefsMutation.mutateAsync({
        data: { enabled: notifyEnabled, time: notifyTime }
      });
      toast({ description: "Preferences saved successfully." });
    } catch (error) {
      toast({ variant: "destructive", description: "Failed to save preferences." });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Please sign in to view settings.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 max-w-3xl mx-auto px-4 sm:px-6 pt-12">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-foreground flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-muted-foreground" />
          Settings
        </h1>
      </div>

      <div className="space-y-8">
        {/* Profile Card */}
        <Card className="p-6 md:p-8 rounded-2xl border-border/50 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Profile</h2>
              <p className="text-muted-foreground">Manage your account details</p>
            </div>
          </div>
          
          <div className="bg-muted/30 p-4 rounded-xl border border-border/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Name</p>
                <p className="text-foreground font-medium">{user?.firstName || 'Not provided'} {user?.lastName || ''}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Email</p>
                <p className="text-foreground font-medium">{user?.email || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Subscription Card */}
        <Card className="p-6 md:p-8 rounded-2xl border-border/50 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${premiumStatus?.isPremium ? 'bg-amber-100 text-amber-600' : 'bg-muted text-muted-foreground'}`}>
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Subscription</h2>
              <p className="text-muted-foreground">Manage your Soothe plan</p>
            </div>
          </div>

          {premiumLoading ? (
            <Skeleton className="w-full h-24 rounded-xl" />
          ) : premiumStatus?.isPremium ? (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-200 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span className="font-bold text-amber-900 text-lg">Soothe Premium</span>
                </div>
                <p className="text-amber-700/80 text-sm">Thank you for supporting our mission.</p>
              </div>
              <Button variant="outline" className="border-amber-300 text-amber-800 bg-white hover:bg-amber-50 rounded-xl hover-elevate">
                Manage Billing
              </Button>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-purple-200">
              <div className="mb-4">
                <h3 className="font-bold text-purple-900 text-lg mb-2">Upgrade to Premium</h3>
                <ul className="space-y-2 text-sm text-purple-800/80 mb-6">
                  <li className="flex items-center gap-2"><span className="text-purple-500">✓</span> Unlimited saved prayers</li>
                  <li className="flex items-center gap-2"><span className="text-purple-500">✓</span> Ad-free experience</li>
                  <li className="flex items-center gap-2"><span className="text-purple-500">✓</span> Support our ministry</li>
                </ul>
              </div>
              <Button className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-200 hover-elevate">
                Upgrade Now - $5/mo
              </Button>
            </div>
          )}
        </Card>

        {/* Notifications Card */}
        <Card className="p-6 md:p-8 rounded-2xl border-border/50 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Daily Notifications</h2>
              <p className="text-muted-foreground">Receive a daily verse of comfort</p>
            </div>
          </div>

          {notifLoading ? (
            <Skeleton className="w-full h-32 rounded-xl" />
          ) : (
            <div className="space-y-6 bg-white p-2">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="notify-enable" className="text-base font-semibold">Enable Daily Verse</Label>
                  <p className="text-sm text-muted-foreground">We'll send a push notification to uplift you.</p>
                </div>
                <Switch 
                  id="notify-enable" 
                  checked={notifyEnabled} 
                  onCheckedChange={setNotifyEnabled} 
                />
              </div>
              
              <div className={`transition-opacity duration-300 ${notifyEnabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                <Label htmlFor="notify-time" className="mb-2 block font-medium">Delivery Time</Label>
                <div className="flex gap-4 items-end">
                  <Input 
                    id="notify-time"
                    type="time" 
                    value={notifyTime}
                    onChange={(e) => setNotifyTime(e.target.value)}
                    className="max-w-[150px] rounded-xl"
                    disabled={!notifyEnabled}
                  />
                  <Button 
                    onClick={handleSavePreferences} 
                    disabled={!notifyEnabled || updatePrefsMutation.isPending}
                    className="rounded-xl hover-elevate"
                  >
                    {updatePrefsMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save Settings
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>

        <div className="pt-8 flex justify-center">
          <Button variant="ghost" onClick={logout} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl hover-elevate">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
