import { useState, useEffect } from "react";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { rewardReferrer } from "@/utils/referrals";
import { getCurrentUserId, getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";

export const Earn = () => {
  const [claimsToday, setClaimsToday] = useState(0);
  const [canClaim, setCanClaim] = useState(true);
  const [claimHistory, setClaimHistory] = useState([]);
  const [timeUntilNextClaim, setTimeUntilNextClaim] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    loadClaimData();
    const interval = setInterval(checkClaimStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadClaimData = async () => {
    const today = new Date().toISOString().split('T')[0];
    const userId = await getCurrentUserId();
    if (!userId) return;
    
    // Get today's claims
    const { data: todayData, error: claimError } = await supabase
      .from('daily_claims')
      .select('*')
      .eq('user_id', userId)
      .eq('claim_date', today)
      .maybeSingle();

    if (claimError) {
      console.error('Error loading claims:', claimError);
    }

    if (todayData) {
      setClaimsToday(todayData.claims_count || 0);
      setCanClaim((todayData.claims_count || 0) < 2);
    } else {
      // No claims today, so user can claim
      setClaimsToday(0);
      setCanClaim(true);
    }

    // Load claim history from earnings
    const { data: historyData, error: historyError } = await supabase
      .from('earnings')
      .select('*')
      .eq('user_id', userId)
      .eq('source', 'daily_reward')
      .order('created_at', { ascending: false })
      .limit(10);

    if (historyError) {
      console.error('Error loading history:', historyError);
    }

    setClaimHistory(historyData || []);
  };

  const checkClaimStatus = () => {
    if (claimsToday >= 2) {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const timeLeft = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(timeLeft / (1000 * 60 * 60));
      const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
      
      setTimeUntilNextClaim(`${hours}h ${minutes}m`);
      setCanClaim(false);
    } else {
      setCanClaim(true);
      setTimeUntilNextClaim("");
    }
  };

  const handleClaimReward = async () => {
    if (!canClaim) return;

    const userId = await getCurrentUserId();
    if (!userId) {
      toast({
        title: "Error",
        description: "User not found. Please log in through Telegram.",
        variant: "destructive"
      });
      return;
    }

    try {
      const rewardAmount = 20; // Fixed 20 points reward
      const today = new Date().toISOString().split('T')[0];
      
      // Update or insert daily claims
      const { error: claimError } = await supabase
        .from('daily_claims')
        .upsert({
          user_id: userId,
          claim_date: today,
          claims_count: claimsToday + 1,
          last_claim_at: new Date().toISOString()
        });

      if (claimError) {
        console.error('Claim upsert error:', claimError);
        throw new Error('Failed to update daily claims');
      }

      // Add reward to user balance
      const { error: balanceError } = await supabase.rpc('increment_user_balance', {
        user_id: userId,
        amount: rewardAmount
      });

      if (balanceError) {
        console.error('Balance update error:', balanceError);
        throw new Error('Failed to update balance');
      }

      // Record earning
      const { error: earningError } = await supabase
        .from('earnings')
        .insert({
          user_id: userId,
          amount: rewardAmount,
          source: 'daily_reward',
          description: 'Daily reward claim'
        });

      if (earningError) {
        console.error('Earning insert error:', earningError);
        throw new Error('Failed to record earning');
      }

      // Reward referrer if applicable
      await rewardReferrer(userId, Math.floor(rewardAmount * 0.1)); // 10% referral bonus

      toast({
        title: "Reward Claimed!",
        description: `You earned ${rewardAmount} points!`
      });

      setClaimsToday(claimsToday + 1);
      loadClaimData();
    } catch (error) {
      console.error('Claim error:', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast({
        title: "Error",
        description: `Failed to claim reward: ${message}`,
        variant: "destructive"
      });
    }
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
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4">Daily Rewards</h3>
          
          <div className="bg-secondary rounded-xl p-6 text-center mb-6">
            <p className="text-muted-foreground mb-2">Rewards Remaining</p>
            <p className="text-3xl font-bold text-foreground">{claimsToday}/2</p>
          </div>
          
          <p className="text-muted-foreground text-center">Grab your daily rewards (up to 2 times per day)</p>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4">Unlock Reward</h3>
          <p className="text-muted-foreground text-center mb-6">
            Click unlock to receive 20 points reward
          </p>
          
          <Button
            onClick={handleClaimReward}
            disabled={!canClaim}
            className={`w-full py-3 ${
              !canClaim 
                ? "bg-muted text-muted-foreground cursor-not-allowed" 
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            }`}
          >
            {canClaim ? "Claim Reward" : claimsToday >= 2 ? `Claimed for today - ${timeUntilNextClaim}` : "Claim Reward"}
          </Button>
        </Card>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">Claim History</h3>
          <div className="space-y-3">
            {claimHistory.length === 0 ? (
              <Card className="bg-card p-4">
                <p className="text-center text-muted-foreground">No claims yet</p>
              </Card>
            ) : (
              claimHistory.map((claim: any, index) => (
                <Card key={index} className="bg-card p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-foreground font-medium">Daily Reward</p>
                      <p className="text-muted-foreground text-sm">{new Date(claim.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className="text-green-500 font-bold text-lg">+{claim.amount}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};