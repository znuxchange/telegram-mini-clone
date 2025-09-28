import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Advertise = () => {
  const handleOpenSupport = () => {
    window.open('https://t.me/echoearn_support', '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      <TelegramHeader showClose />
      
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-foreground text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4">
        <h2 className="text-foreground text-2xl font-bold text-center mb-8">Advertise</h2>
        
        <Card className="bg-card p-8">
          <div className="text-center space-y-6">
            <h3 className="text-3xl font-bold text-foreground">Coming Soon!</h3>
            
            <p className="text-muted-foreground text-lg leading-relaxed">
              Advertise your channels and groups directly to active users!
            </p>
            
            <div className="space-y-4 mt-8">
              <h4 className="text-xl font-semibold text-foreground">
                Want to advertise your group or channel?
              </h4>
              
              <p className="text-muted-foreground">
                Open Support and contact us to discuss promotion.
              </p>
              
              <Button
                onClick={handleOpenSupport}
                className="w-full bg-background text-foreground border border-border py-3 text-lg font-medium hover:bg-accent mt-6"
              >
                Open Support
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};