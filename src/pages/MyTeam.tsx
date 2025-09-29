import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { getUserDisplayName, getUserUsername, getTelegramUser } from "@/utils/telegramUser";
import { Card } from "@/components/ui/card";

export const MyTeam = () => {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-white text-xl font-bold">EchoEARN</h1>
        <UserProfile 
          name={getUserDisplayName(getTelegramUser())} 
          username={getUserUsername(getTelegramUser())} 
        />
      </div>
      
      <div className="p-4 space-y-6">
        <h2 className="text-3xl font-bold text-foreground text-center">My Team</h2>
        
        <Card className="bg-card p-6">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-foreground">My Team</h3>
            <p className="text-muted-foreground">Downlines you've referred to AdHive</p>
          </div>
        </Card>
        
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <h3 className="text-xl font-bold text-foreground">No team members yet</h3>
          <p className="text-muted-foreground text-center">
            Share your referral link to start building your team!
          </p>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};