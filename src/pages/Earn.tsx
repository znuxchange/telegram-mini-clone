import { useState } from "react";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const claimHistory = [
  { type: "Daily Reward", date: "9/28/2025", points: "+20" },
  { type: "Daily Reward", date: "9/28/2025", points: "+68" },
];

export const Earn = () => {
  const [rewardsClaimed, setRewardsClaimed] = useState(0);
  const [todayClaimed, setTodayClaimed] = useState(true);

  const handleClaimReward = () => {
    if (!todayClaimed) {
      setRewardsClaimed(rewardsClaimed + 1);
      setTodayClaimed(true);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-foreground text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4 space-y-6">
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4">Daily Rewards</h3>
          
          <div className="bg-secondary rounded-xl p-6 text-center mb-6">
            <p className="text-muted-foreground mb-2">Rewards Remaining</p>
            <p className="text-3xl font-bold text-foreground">{rewardsClaimed}/2</p>
          </div>
          
          <p className="text-muted-foreground text-center">Grab your daily rewards</p>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4">Unlock Reward</h3>
          <p className="text-muted-foreground text-center mb-6">
            Click unlock to receive random rewards (10-100 points)
          </p>
          
          <Button
            onClick={handleClaimReward}
            disabled={todayClaimed}
            className={`w-full py-3 ${
              todayClaimed 
                ? "bg-muted text-muted-foreground cursor-not-allowed" 
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            }`}
          >
            {todayClaimed ? "Claimed Today" : "Claim Reward"}
          </Button>
        </Card>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">Claim History</h3>
          <div className="space-y-3">
            {claimHistory.map((claim, index) => (
              <Card key={index} className="bg-card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-foreground font-medium">{claim.type}</p>
                    <p className="text-muted-foreground text-sm">{claim.date}</p>
                  </div>
                  <span className="text-success font-bold text-lg">{claim.points}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};