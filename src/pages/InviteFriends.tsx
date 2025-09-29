import { useState, useEffect } from "react";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getUserDisplayName, getUserUsername, getTelegramUser } from "@/utils/telegramUser";

export const InviteFriends = () => {
  const [totalInvites, setTotalInvites] = useState(0);
  const [referralEarnings, setReferralEarnings] = useState(0);
  const [referralCode] = useState("7323271874");
  const [referralLink] = useState(`https://t.me/EchoEARN_robot?startapp=ref${referralCode}`);
  const { toast } = useToast();

  useEffect(() => {
    // TODO: Fetch data from Supabase
    // For now using static data
  }, []);

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast({ title: "Copied!", description: "Referral link copied to clipboard" });
  };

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
        <div className="text-center">
          <h2 className="text-6xl font-bold text-foreground mb-6">{totalInvites}</h2>
        </div>
        
        <Card className="bg-card p-6">
          <p className="text-center text-foreground leading-relaxed">
            Invite your friends using your referral link and get rewarded with users whenever they join!
          </p>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-center text-xl font-bold text-foreground mb-4">Your Referral Link</h3>
          <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
            <span className="flex-1 text-sm text-foreground break-all">{referralLink}</span>
            <Button
              size="sm"
              onClick={copyReferralLink}
              className="flex-shrink-0"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </Card>
        
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-card p-6 text-center">
            <h3 className="text-lg font-bold text-foreground mb-2">Total Invites</h3>
            <p className="text-2xl font-bold text-foreground">{totalInvites} Users</p>
          </Card>
          
          <Card className="bg-card p-6 text-center">
            <h3 className="text-lg font-bold text-foreground mb-2">Referral Earnings</h3>
            <p className="text-2xl font-bold text-foreground">₦{referralEarnings}</p>
          </Card>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};