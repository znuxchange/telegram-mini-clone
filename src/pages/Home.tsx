import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { getCurrentUserId, getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";

export const Home = () => {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(0);
  const [userRank, setUserRank] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [conversionRate, setConversionRate] = useState(20);

  const quickActions = [
    { label: "Withdraw", action: () => navigate("/withdraw") },
    { label: "Advertise", action: () => navigate("/advertise") },
    { label: "Wallet", action: () => navigate("/wallet-setup") },
    { label: "History", action: () => navigate("/history") },
  ];

  useEffect(() => {
    loadUserData();
    loadLeaderboard();
    loadConversionRate();
  }, []);

  const loadUserData = async () => {
    const userId = await getCurrentUserId();
    if (!userId) return;

    const { data: user, error } = await supabase
      .from('users')
      .select('available_balance, total_earnings')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading user data:', error);
      return;
    }

    if (user) {
      setBalance(user.available_balance || 0);
    }
  };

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

  const loadLeaderboard = async () => {
    const { data: users } = await supabase
      .from('users')
      .select('id, first_name, username, total_earnings, telegram_id')
      .order('total_earnings', { ascending: false })
      .limit(10);

    if (users) {
      setLeaderboard(users);
      
      // Find current user rank
      const currentUserId = await getCurrentUserId();
      if (currentUserId) {
        const { data: allUsers } = await supabase
          .from('users')
          .select('id, total_earnings')
          .order('total_earnings', { ascending: false });
        
        if (allUsers) {
          const currentUserIndex = allUsers.findIndex(u => u.id === currentUserId);
          setUserRank(currentUserIndex >= 0 ? currentUserIndex + 1 : 0);
        }
      }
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
        <Card className="bg-card p-6 text-center">
          <h2 className="text-foreground text-lg font-medium mb-2">Total Balance</h2>
          <p className="text-4xl font-bold text-foreground mb-4">{balance?.toLocaleString() || '0'}</p>
            <div className="text-muted-foreground text-sm space-y-1">
              <p>0 friends invited • Rank #{userRank}</p>
              <p>Conversion rate: 1 point = {conversionRate} Ton</p>
            </div>
        </Card>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                onClick={action.action}
                variant="outline"
                className="h-16 text-foreground border-border hover:bg-accent"
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">AdHive Leaderboard Rank</h3>
          <Card className="bg-card p-4">
            <div className="space-y-3">
              {leaderboard.map((user, index) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-primary">#{index + 1}</span>
                    <div>
                      <p className="font-medium text-foreground">
                        {user.first_name || user.username || 'Anonymous'}
                      </p>
                      <p className="text-xs text-muted-foreground">@{user.username || 'user'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-foreground">{user.total_earnings?.toLocaleString() || '0'}</p>
                    <p className="text-xs text-muted-foreground">points</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};