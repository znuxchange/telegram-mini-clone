import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserProfile } from "@/components/UserProfile";
import { getUserDisplayName, getUserUsername, getTelegramUser } from "@/utils/telegramUser";

export const Support = () => {
  const navigate = useNavigate();

  const handleOpenChat = () => {
    window.open('https://t.me/EGMONIE', '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/profile")}
            className="text-white hover:bg-white/10 mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-white text-xl font-bold">EchoEARN</h1>
        </div>
        <UserProfile 
          name={getUserDisplayName(getTelegramUser())} 
          username={getUserUsername(getTelegramUser())} 
        />
      </div>
      
      <div className="p-4">
        <Card className="bg-card p-8 max-w-md mx-auto">
          <h2 className="text-foreground text-2xl font-bold text-center mb-8">Support</h2>
          
          <div className="bg-secondary rounded-xl p-6 text-center">
            <h3 className="text-foreground text-xl font-bold mb-6">@EGMONIE</h3>
            
            <Button
              onClick={handleOpenChat}
              className="w-full bg-foreground text-background hover:bg-foreground/90 py-3 text-lg font-medium"
            >
              Open Chat
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};