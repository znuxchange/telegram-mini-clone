import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Ads = () => {
  const handleStartEarning = () => {
    console.log("Starting earning process...");
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TelegramHeader />
      
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-foreground text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4 space-y-6">
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-6">Ads Task Overview</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Daily Tasks Completed</span>
              <span className="text-foreground font-semibold">0 / 60</span>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Hourly Tasks Completed</span>
              <span className="text-foreground font-semibold">0 / 20</span>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Lifetime Completed Tasks</span>
              <span className="text-foreground font-semibold">0</span>
            </div>
            
            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">Total Earnings</span>
              <span className="text-foreground font-semibold">0</span>
            </div>
          </div>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4 text-center">Start Earning</h3>
          
          <p className="text-muted-foreground text-center text-sm mb-6 leading-relaxed">
            Click "Start Earning" and then tap "Continue" to open the ad page. 
            Keep it open for at least 15 seconds before closing to receive your reward.
          </p>
          
          <Button
            onClick={handleStartEarning}
            className="w-full bg-background text-foreground border border-border py-3 text-lg font-medium hover:bg-accent"
          >
            Start Earning
          </Button>
        </Card>
      </div>
      
      <BottomNavigation />
    </div>
  );
};