import { useState, useEffect } from "react";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window {
    show_9894214: () => Promise<void>;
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
  const { toast } = useToast();

  useEffect(() => {
    loadAdsData();
    loadMontegScript();
    const interval = setInterval(checkAdStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadMontegScript = () => {
    if (document.getElementById("monteg-sdk")) return; // prevent duplicates

    const script = document.createElement("script");
    script.id = "monteg-sdk";
    script.src = "https://libtl.com/sdk.js"; // ✅ use https
    script.setAttribute("data-zone", "9894214");
    script.setAttribute("data-sdk", "show_9894214");
    document.head.appendChild(script);
  };

  const loadAdsData = async () => {
    const today = new Date().toISOString().split("T")[0];
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return;

    const userId = user.id;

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
      if (typeof window.show_9894214 === "function") {
        await window.show_9894214();
      } else {
        toast({
          title: "Ad not ready",
          description: "Please try again in a moment.",
          variant: "destructive"
        });
        return;
      }

      // Step 2: Reward user after ad finishes
      const rewardAmount = 15;
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error("User not authenticated:", userError);
        toast({
          title: "Error",
          description: "You must be logged in to earn rewards.",
          variant: "destructive"
        });
        return;
      }

      const userId = user.id;
      const today = new Date().toISOString().split("T")[0];

      // Update ads_watching
      const { error: adsError } = await supabase
        .from("ads_watching")
        .upsert({
          user_id: userId,
          watch_date: today,
          hourly_count: adsData.hourlyCompleted + 1,
          daily_count: adsData.dailyCompleted + 1,
          total_earnings: adsData.totalEarnings + rewardAmount,
          last_watch_at: new Date().toISOString()
        });

      if (adsError) throw adsError;

      // Update balance
      const { error: balanceError } = await supabase.rpc("increment_user_balance", {
        user_id: userId,
        amount: rewardAmount
      });
      if (balanceError) throw balanceError;

      // Record earning
      const { error: earningError } = await supabase.from("earnings").insert({
        user_id: userId,
        amount: rewardAmount,
        source: "ad_watching",
        description: "Watched advertisement"
      });
      if (earningError) throw earningError;

      // Notify success
      toast({
        title: "Ad Completed!",
        description: `You earned ${rewardAmount} points!`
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
        <UserProfile name="Dev Watkins" username="@devwatkin" />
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
            Click "Start Earning" to watch an ad and earn 10-30 points. You can
            watch up to 60 ads per day.
          </p>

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
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
};