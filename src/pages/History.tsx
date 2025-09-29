import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentUserId, getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";

type Tab = "earnings" | "withdrawals";

export const History = () => {
  const [activeTab, setActiveTab] = useState<Tab>("earnings");
  const [earnings, setEarnings] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const userId = await getCurrentUserId();
    if (!userId) return;
    
    // Load earnings
    const { data: earningsData } = await supabase
      .from('earnings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    setEarnings(earningsData || []);

    // Load withdrawals
    const { data: withdrawalsData } = await supabase
      .from('withdrawal_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    setWithdrawals(withdrawalsData || []);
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
      
      <div className="p-4">
        <Card className="bg-card p-6">
          <h2 className="text-foreground text-2xl font-bold mb-6">History</h2>
          
          <div className="flex mb-6">
            <Button
              variant={activeTab === "withdrawals" ? "default" : "ghost"}
              onClick={() => setActiveTab("withdrawals")}
              className="flex-1 mr-2"
            >
              Withdrawals
            </Button>
            <Button
              variant={activeTab === "earnings" ? "default" : "ghost"}
              onClick={() => setActiveTab("earnings")}
              className="flex-1"
            >
              Earnings
            </Button>
          </div>
          
          <div className="space-y-4">
            {activeTab === "earnings" ? (
              earnings.length === 0 ? (
                <p className="text-center text-muted-foreground">No earnings yet</p>
              ) : (
                earnings.map((earning) => (
                  <div key={earning.id} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                    <div>
                      <h3 className="font-semibold text-foreground">{earning.description || earning.source}</h3>
                      <p className="text-muted-foreground text-sm">{new Date(earning.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className="text-success font-bold">+{earning.amount}</span>
                  </div>
                ))
              )
            ) : (
              withdrawals.length === 0 ? (
                <p className="text-center text-muted-foreground">No withdrawals yet</p>
              ) : (
                withdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                    <div>
                      <h3 className="font-semibold text-foreground">Withdrawal - {withdrawal.payment_method}</h3>
                      <p className="text-muted-foreground text-sm">{new Date(withdrawal.created_at).toLocaleDateString()}</p>
                      <p className="text-muted-foreground text-xs">Status: {withdrawal.status}</p>
                    </div>
                    <span className="font-bold text-foreground">-{withdrawal.amount}</span>
                  </div>
                ))
              )
            )}
          </div>
        </Card>
      </div>
      
      <BottomNavigation />
    </div>
  );
};