import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";

export const Profile = () => {
  const navigate = useNavigate();

  const communityItems = [
    { label: "Invite Friends", action: () => navigate("/invite-friends") },
    { label: "My Team", action: () => navigate("/my-team") },
  ];

  const aboutItems = [
    { label: "Support", action: () => {} },
    { label: "FAQs", action: () => navigate("/faqs") },
    { label: "Privacy & Policy", action: () => navigate("/privacy-policy") },
  ];
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-white text-xl font-bold">EchoEARN</h1>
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