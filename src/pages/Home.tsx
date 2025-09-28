import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Home = () => {
  const navigate = useNavigate();

  const quickActions = [
    { label: "Withdraw", action: () => navigate("/withdraw") },
    { label: "Advertise", action: () => navigate("/advertise") },
    { label: "Wallet", action: () => {} },
    { label: "History", action: () => navigate("/history") },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-white text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4 space-y-6">
        <Card className="bg-card p-6 text-center">
          <h2 className="text-foreground text-lg font-medium mb-2">Total Balance</h2>
          <p className="text-4xl font-bold text-foreground mb-4">0</p>
          <div className="text-muted-foreground text-sm space-y-1">
            <p>0 friends invited • Rank #648</p>
            <p>Conversion rate: 1 point = 20 Ton</p>
          </div>
        </Card>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                onClick={action.action}
                variant="outline"
                className="h-16 text-foreground border-border hover:bg-accent"
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">AdHive Leaderboard Rank</h3>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};