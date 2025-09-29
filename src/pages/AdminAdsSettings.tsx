import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Settings } from "lucide-react";

export const AdminAdsSettings = () => {
  const [montegId, setMontegId] = useState("");
  const [adRewardAmount, setAdRewardAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    loadSettings();
  }, [navigate]);

  const loadSettings = async () => {
    try {
      // Load Monteg ID
      const { data: montegData, error: montegError } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "monteg_id")
        .maybeSingle();

      if (montegError) throw montegError;
      setMontegId(montegData?.value || "");

      // Load Ad Reward Amount
      const { data: rewardData, error: rewardError } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "ad_reward_amount")
        .maybeSingle();

      if (rewardError) throw rewardError;
      setAdRewardAmount(rewardData?.value || "15");

    } catch (error) {
      console.error("Error loading settings:", error);
      toast({
        title: "Error",
        description: "Failed to load ads settings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!montegId.trim()) {
      toast({
        title: "Validation Error",
        description: "Monteg ID cannot be empty",
        variant: "destructive"
      });
      return;
    }

    if (!adRewardAmount.trim() || isNaN(Number(adRewardAmount)) || Number(adRewardAmount) <= 0) {
      toast({
        title: "Validation Error",
        description: "Ad reward amount must be a positive number",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      // Update Monteg ID
      const { error: montegError } = await supabase
        .from("settings")
        .upsert({
          key: "monteg_id",
          value: montegId.trim(),
          description: "Monteg Ads ID for displaying advertisements"
        });

      if (montegError) throw montegError;

      // Update Ad Reward Amount
      const { error: rewardError } = await supabase
        .from("settings")
        .upsert({
          key: "ad_reward_amount",
          value: adRewardAmount.trim(),
          description: "Points reward amount for watching ads"
        });

      if (rewardError) throw rewardError;

      toast({
        title: "Success",
        description: "Ads settings saved successfully"
      });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        title: "Error",
        description: "Failed to save ads settings",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="bg-black text-white p-6">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/admin")}
            className="text-white hover:bg-white/20 mr-4"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-white text-xl font-bold">ADS Settings</h1>
        </div>
      </div>

      <div className="p-6">
        <Card className="bg-gray-800 border-gray-700 p-6">
          <div className="flex items-center mb-6">
            <div className="p-3 rounded-lg bg-yellow-600 mr-4">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Monteg Ads Configuration</h2>
              <p className="text-gray-400">Configure the Monteg Ads ID for advertisement display</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="monteg-id" className="text-white">
                Monteg Ads ID
              </Label>
              <Input
                id="monteg-id"
                value={montegId}
                onChange={(e) => setMontegId(e.target.value)}
                placeholder="Enter Monteg Ads ID (e.g., 9894214)"
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
              <p className="text-sm text-gray-400 mt-1">
                This ID is used to load the Monteg ads SDK and display advertisements to users.
              </p>
            </div>

            <div>
              <Label htmlFor="ad-reward" className="text-white">
                Ad Reward Amount (Points)
              </Label>
              <Input
                id="ad-reward"
                value={adRewardAmount}
                onChange={(e) => setAdRewardAmount(e.target.value)}
                placeholder="Enter reward amount (e.g., 15)"
                type="number"
                min="1"
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
              <p className="text-sm text-gray-400 mt-1">
                Points awarded to users for watching each advertisement.
              </p>
            </div>

            <Button
              onClick={saveSettings}
              disabled={saving}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </Card>

        <Card className="bg-gray-800 border-gray-700 p-6 mt-6">
          <h3 className="text-lg font-semibold text-white mb-4">How it works</h3>
          <div className="text-gray-300 space-y-2 text-sm">
            <p>• The Monteg ID is dynamically loaded in the Ads component</p>
            <p>• Users can watch ads and earn the configured reward amount</p>
            <p>• The SDK script is injected with the ID: window.show_{montegId || "ID"}</p>
            <p>• If no ID is set, users will see an error message</p>
            <p>• Reward amount is fetched dynamically from the database</p>
            <p>• Default reward is 15 points if no amount is configured</p>
          </div>
        </Card>
      </div>
    </div>
  );
};