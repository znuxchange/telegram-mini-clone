import { useState, useEffect } from "react";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { rewardReferrer } from "@/utils/referrals";
import { getCurrentUserId, getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";

declare global {
  interface Window {
    [key: string]: () => Promise<void>;
  }
}

export const Ads = () => {
  const [adsData, setAdsData] = useState({
    totalEarnings: 0,
    lifetimeCompleted: 0,
    hourlyCompleted: 0,
    dailyCompleted: 0,
    canWatchAd: true
  });
  const [timeUntilReset, setTimeUntilReset] = useState("");
  const [montegId, setMontegId] = useState<string>("");
  const [adRewardAmount, setAdRewardAmount] = useState(15);
  const [adsLoaded, setAdsLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadMontegId();
    loadAdRewardAmount();
    loadAdsData();
    const interval = setInterval(checkAdStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadAdRewardAmount = async () => {
    try {
      const { data, error } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "ad_reward_amount")
        .maybeSingle();

      if (error) throw error;

      const amount = data?.value ? parseInt(data.value) : 15;
      setAdRewardAmount(amount);
    } catch (error) {
      console.error("Error loading ad reward amount:", error);
      setAdRewardAmount(15); // Default fallback
    }
  };

  const loadMontegId = async () => {
    try {
      const { data, error } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "monteg_id")
        .maybeSingle();

      if (error) throw error;

      const id = data?.value;
      if (id) {
        setMontegId(id);
        loadMontegScript(id);
      } else {
        console.warn("No Monteg ID configured");
      }
    } catch (error) {
      console.error("Error loading Monteg ID:", error);
    }
  };

  const loadMontegScript = (id: string) => {
    if (document.getElementById("monteg-sdk")) return; // prevent duplicates

    const script = document.createElement("script");
    script.id = "monteg-sdk";
    script.src = "https://libtl.com/sdk.js";
    script.setAttribute("data-zone", id);
    script.setAttribute("data-sdk", `show_${id}`);
    
    script.onload = () => {
      // Check if the ad function is available
      setTimeout(() => {
        const showAdFunction = window[`show_${id}`];
        setAdsLoaded(typeof showAdFunction === "function");
      }, 1000);
    };
    
    script.onerror = () => {
      setAdsLoaded(false);
    };
    
    document.head.appendChild(script);
  };

  const loadAdsData = async () => {
    const today = new Date().toISOString().split("T")[0];
    const userId = await getCurrentUserId();
    if (!userId) return;

    // Get today's ad watching data
    const { data: todayData, error: adsError } = await supabase
      .from("ads_watching")
      .select("*")
      .eq("user_id", userId)
      .eq("watch_date", today)
      .maybeSingle();

    if (adsError) console.error("Error loading ads data:", adsError);

    // Get total earnings
    const { data: earningsData, error: earningsError } = await supabase
      .from("earnings")
      .select("amount")
      .eq("user_id", userId)
      .eq("source", "ad_watching");

    if (earningsError) console.error("Error loading earnings:", earningsError);

    const totalEarnings =
      earningsData?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

    setAdsData({
      totalEarnings,
      lifetimeCompleted: todayData?.daily_count || 0,
      hourlyCompleted: todayData?.hourly_count || 0,
      dailyCompleted: todayData?.daily_count || 0,
      canWatchAd: (todayData?.daily_count || 0) < 60
    });
  };

  const checkAdStatus = () => {
    if (adsData.dailyCompleted >= 60) {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const timeLeft = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(timeLeft / (1000 * 60 * 60));
      const minutes = Math.floor(
        (timeLeft % (1000 * 60 * 60)) / (1000 * 60)
      );

      setTimeUntilReset(`${hours}h ${minutes}m`);
    }
  };

  const handleStartEarning = async () => {
    const userId = await getCurrentUserId();
    if (!userId) {
      toast({
        title: "Error",
        description: "User not found. Please log in through Telegram.",
        variant: "destructive"
      });
      return;
    }

    if (!montegId) {
      toast({
        title: "Configuration Error", 
        description: "Monteg ID not configured. Please contact support.",
        variant: "destructive"
      });
      return;
    }

    if (!adsLoaded) {
      toast({
        title: "Ads not ready",
        description: "Please wait for ads to load or try again later.",
        variant: "destructive"
      });
      return;
    }

    if (!adsData.canWatchAd) {
      toast({
        title: "Daily limit reached",
        description: `You've watched all 60 ads for today. Reset in ${timeUntilReset}`,
        variant: "destructive"
      });
      return;
    }

    try {
      // Step 1: Show Monteg ad
      const showAdFunction = window[`show_${montegId}`];
      if (typeof showAdFunction === "function") {
        await showAdFunction();
      } else {
        toast({
          title: "Ad not ready",
          description: "Please try again in a moment.",
          variant: "destructive"
        });
        return;
      }

      // Step 2: Reward user after ad finishes
      const today = new Date().toISOString().split("T")[0];

      // Update ads_watching
      const { error: adsError } = await supabase
        .from("ads_watching")
        .upsert({
          user_id: userId,
          watch_date: today,
          hourly_count: adsData.hourlyCompleted + 1,
          daily_count: adsData.dailyCompleted + 1,
          total_earnings: adsData.totalEarnings + adRewardAmount,
          last_watch_at: new Date().toISOString()
        });

      if (adsError) throw adsError;

      // Update balance
      const { error: balanceError } = await supabase.rpc("increment_user_balance", {
        user_id: userId,
        amount: adRewardAmount
      });
      if (balanceError) throw balanceError;

      // Record earning
      const { error: earningError } = await supabase.from("earnings").insert({
        user_id: userId,
        amount: adRewardAmount,
        source: "ad_watching",
        description: "Watched advertisement"
      });
      if (earningError) throw earningError;

      // Reward referrer if applicable
      await rewardReferrer(userId, Math.floor(adRewardAmount * 0.1)); // 10% referral bonus

      // Notify success
      toast({
        title: "Ad Completed!",
        description: `You earned ${adRewardAmount} points!`
      });

      loadAdsData();
    } catch (error) {
      console.error("Ad watching error:", error);
      toast({
        title: "Error",
        description: "Failed to process ad reward. Please try again.",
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
          <h3 className="text-foreground text-lg font-semibold mb-6">
            Ads Task Overview
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Total Earnings</span>
              <span className="text-foreground font-semibold">
                {adsData.totalEarnings} points
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">
                Lifetime Completed Tasks
              </span>
              <span className="text-foreground font-semibold">
                {adsData.lifetimeCompleted}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Hourly Tasks Completed</span>
              <span className="text-foreground font-semibold">
                {adsData.hourlyCompleted} / 20
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">Daily Tasks Completed</span>
              <span className="text-foreground font-semibold">
                {adsData.dailyCompleted} / 60
              </span>
            </div>
          </div>
        </Card>

        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-4 text-center">
            Start Earning
          </h3>

          <p className="text-muted-foreground text-center text-sm mb-6 leading-relaxed">
            Click "Start Earning" to watch an ad and earn {adRewardAmount} points. You can
            watch up to 60 ads per day.
          </p>

          {adsLoaded && montegId ? (
            <Button
              onClick={handleStartEarning}
              disabled={!adsData.canWatchAd}
              className={`w-full py-3 text-lg font-medium ${
                !adsData.canWatchAd
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-primary hover:bg-primary/90 text-primary-foreground"
              }`}
            >
              {adsData.canWatchAd
                ? "Start Earning"
                : `Daily limit reached - Reset in ${timeUntilReset}`}
            </Button>
          ) : (
            <div className="text-center text-muted-foreground">
              {!montegId ? "Ads not configured" : "Loading ads..."}
            </div>
          )}
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
};