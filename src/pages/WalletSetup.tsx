import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserProfile } from "@/components/UserProfile";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getCurrentUserId, getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";

export const WalletSetup = () => {
  const navigate = useNavigate();
  const [binanceId, setBinanceId] = useState("");
  const [email, setEmail] = useState("");
  const [hasWallet, setHasWallet] = useState(false);
  const [userBalance, setUserBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const userId = await getCurrentUserId();
    if (!userId) return;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading user data:', error);
      return;
    }

    if (user) {
      setUserBalance(user.available_balance || 0);
      setBinanceId(user.binance_id || "");
      setEmail(user.email || "");
      setHasWallet(!!(user.binance_id && user.email));
    }
  };

  const handleSaveWallet = async () => {
    if (!binanceId.trim() || !email.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    const userId = await getCurrentUserId();
    if (!userId) {
      toast({
        title: "Error",
        description: "User not found. Please log in through Telegram.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // If modifying existing wallet, charge 100 points
      if (hasWallet) {
        if (userBalance < 100) {
          toast({
            title: "Insufficient Funds",
            description: "Insufficient funds can't modify must have 100 points",
            variant: "destructive"
          });
          setIsLoading(false);
          return;
        }
        
        // Deduct 100 points for modification
        await supabase.rpc('increment_user_balance', {
          user_id: userId,
          amount: -100
        });
      }

      // Save wallet details to database
      const { error: updateError } = await supabase
        .from('users')
        .update({ 
          binance_id: binanceId.trim(),
          email: email.trim(),
          wallet_setup_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (updateError) throw updateError;
      
      toast({
        title: "Wallet Saved",
        description: hasWallet ? "Wallet details updated (100 points deducted)" : "Binance details saved successfully"
      });

      setHasWallet(true);
      loadUserData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save wallet details",
        variant: "destructive"
      });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/home")}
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
        <Card className="bg-card p-6 max-w-md mx-auto">
          <h2 className="text-foreground text-2xl font-bold text-center mb-8">Wallet Setup</h2>
          
          <div className="bg-secondary rounded-xl p-6 mb-6">
            <h3 className="text-foreground text-lg font-semibold mb-2">Binance Account Setup</h3>
            <p className="text-muted-foreground text-sm mb-6">Add your binance details to receive withdrawals</p>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="binanceId" className="text-foreground font-medium">Binance ID</Label>
                <Input
                  id="binanceId"
                  type="text"
                  placeholder="Enter binance id"
                  value={binanceId}
                  onChange={(e) => setBinanceId(e.target.value)}
                  className="bg-background border-border text-foreground mt-2"
                />
              </div>
              
              <div>
                <Label htmlFor="email" className="text-foreground font-medium">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background border-border text-foreground mt-2"
                />
              </div>
            </div>
            
            <Button
              onClick={handleSaveWallet}
              disabled={isLoading}
              className="w-full bg-foreground text-background hover:bg-foreground/90 mt-6 py-3"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Binance Details
            </Button>
            
            <div className="bg-background rounded-xl p-4 mt-6">
              <p className="text-muted-foreground text-center text-sm">
                {hasWallet 
                  ? "Binance details can only be added once.\nTo modify: 100 points fee" 
                  : "Binance details can only be added once.\nTo modify: 2,000 points fee"
                }
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};