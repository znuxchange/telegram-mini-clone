import { ChevronRight } from "lucide-react";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";

const communityItems = [
  { label: "Invite Friends", action: () => {} },
  { label: "My Team", action: () => {} },
];

const aboutItems = [
  { label: "Support", action: () => {} },
  { label: "FAQs", action: () => {} },
  { label: "Privacy & Policy", action: () => {} },
];

export const Profile = () => {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-foreground text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4 space-y-6">
        <Card className="bg-card p-6 text-center">
          <h3 className="text-foreground text-lg font-semibold mb-2">Your Balance</h3>
          <p className="text-4xl font-bold text-foreground">88</p>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4">Community</h3>
          <div className="space-y-2">
            {communityItems.map((item, index) => (
              <button
                key={index}
                onClick={item.action}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <span className="text-foreground">{item.label}</span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </button>
            ))}
          </div>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4">About Us</h3>
          <div className="space-y-2">
            {aboutItems.map((item, index) => (
              <button
                key={index}
                onClick={item.action}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <span className="text-foreground">{item.label}</span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </button>
            ))}
          </div>
        </Card>
      </div>
      
      <BottomNavigation />
    </div>
  );
};