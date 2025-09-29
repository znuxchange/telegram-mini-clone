import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { UserProfile } from "@/components/UserProfile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const Withdraw = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [availablePoints, setAvailablePoints] = useState(0);
  const [conversionRate, setConversionRate] = useState(20);
  const [userWallet, setUserWallet] = useState({ binanceId: "", email: "" });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadConversionRate();
    loadUserWallet();
  }, []);

  const loadConversionRate = async () => {
    const { data } = await supabase
      .from('swap_rates')
      .select('rate')
      .eq('from_currency', 'points')
      .eq('to_currency', 'ton')
      .eq('is_active', true)
      .single();

    if (data) {
      setConversionRate(data.rate);
    }
  };

  const loadUserWallet = async () => {
    // Get actual user ID from Telegram WebApp or use demo ID
    const telegramWebApp = window.Telegram?.WebApp;
    const telegramId = telegramWebApp?.initDataUnsafe?.user?.id;
    
    let userId = '00000000-0000-0000-0000-000000000000'; // Demo fallback
    
    if (telegramId) {
      // Try to get user by telegram_id
      const { data: userData } = await supabase
        .from('users')
        .select('id, binance_id, email, available_balance')
        .eq('telegram_id', telegramId)
        .maybeSingle();
        
      if (userData) {
        userId = userData.id;
        setUserWallet({
          binanceId: userData.binance_id || "",
          email: userData.email || ""
        });
        setAvailablePoints(userData.available_balance || 0);
        return;
      }
    }

    // Fallback to demo user
    const { data, error } = await supabase
      .from('users')
      .select('binance_id, email, available_balance')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading user wallet:', error);
      return;
    }

    if (data) {
      setUserWallet({
        binanceId: data.binance_id || "",
        email: data.email || ""
      });
      setAvailablePoints(data.available_balance || 0);
    }
  };

  const handleWithdraw = async () => {
    if (!userWallet.binanceId || !userWallet.email) {
      toast({
        title: "Wallet Details Required",
        description: "Please add your Binance details before withdrawal",
        variant: "destructive"
      });
      return;
    }
    
    const amount = parseFloat(withdrawAmount);
    if (amount < 1000) {
      toast({
        title: "Invalid Amount",
        description: "Minimum withdrawal is 1,000 points",
        variant: "destructive"
      });
      return;
    }

    if (amount > availablePoints) {
      toast({
        title: "Insufficient Balance",
        description: `You have ${availablePoints} points. Minimum withdrawal is 1,000 points. You need ${1000 - availablePoints} more points.`,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // Get actual user ID from Telegram WebApp or use demo ID
      const telegramWebApp = window.Telegram?.WebApp;
      const telegramId = telegramWebApp?.initDataUnsafe?.user?.id;
      
      let userId = '00000000-0000-0000-0000-000000000000'; // Demo fallback
      
      if (telegramId) {
        const { data: userData } = await supabase
          .from('users')
          .select('id')
          .eq('telegram_id', telegramId)
          .maybeSingle();
          
        if (userData) {
          userId = userData.id;
        }
      }

      // Create withdrawal request
      const { error } = await supabase
        .from('withdrawal_requests')
        .insert({
          user_id: userId,
          amount: amount,
          wallet_address: userWallet.binanceId,
          payment_method: 'binance'
        });

      if (error) {
        throw error;
      }

      // Deduct amount from user's available balance
      const { error: updateError } = await supabase
        .from('users')
        .update({ available_balance: availablePoints - amount })
        .eq('id', userId);

      if (updateError) {
        throw updateError;
      }

      toast({
        title: "Withdrawal Request Submitted",
        description: `Your withdrawal of ${amount} points has been submitted for processing`
      });

      // Reset form and reload data
      setWithdrawAmount("");
      loadUserWallet();

    } catch (error) {
      console.error('Withdrawal error:', error);
      toast({
        title: "Withdrawal Failed",
        description: "There was an error processing your withdrawal",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTon = () => {
    const amount = parseFloat(withdrawAmount) || 0;
    return (amount / conversionRate).toFixed(2);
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
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4 space-y-6">
        <Card className="bg-card p-6">
          <h3 className="text-foreground text-lg font-semibold mb-6">Withdraw</h3>
          
          <div className="bg-secondary rounded-xl p-6 text-center mb-6">
            <p className="text-muted-foreground mb-2">Available Points</p>
            <p className="text-3xl font-bold text-foreground">{availablePoints}</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-foreground font-medium mb-2 block">Amount to Withdraw</label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="bg-background border-border text-foreground"
              />
            </div>
            
            <div className="text-center py-4">
              <p className="text-2xl font-bold text-foreground">= {calculateTon()} Ton</p>
              <p className="text-muted-foreground text-sm">Amount to be received</p>
            </div>
            
            <Card className="bg-secondary p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground font-medium">Wallet</p>
                  <p className="text-muted-foreground text-sm">
                    {userWallet.binanceId ? `${userWallet.binanceId} | ${userWallet.email}` : "No binance details added"}
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  className="border-border text-foreground"
                  onClick={() => navigate("/wallet-setup")}
                >
                  {userWallet.binanceId ? "Edit" : "Add"}
                </Button>
              </div>
            </Card>
            
            <Button
              onClick={handleWithdraw}
              disabled={!withdrawAmount || parseFloat(withdrawAmount) < 1000 || isLoading}
              className="w-full bg-background text-foreground border border-border py-3 text-lg font-medium hover:bg-accent disabled:opacity-50"
            >
              {isLoading ? "Processing..." : "Place Withdrawal"}
            </Button>
            
            <div className="text-center text-muted-foreground text-sm space-y-1">
              <p>Minimum withdrawal: 1,000 points</p>
              <p>Processing time: 24-48 hours</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};