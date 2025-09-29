import { useState, useEffect } from "react";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { getCurrentUserId, getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const platforms = [
  { id: "TG", label: "TG", active: true },
  { id: "FB", label: "FB", active: false },
  { id: "TT", label: "TT", active: false },
  { id: "WEB", label: "WEB", active: false },
];

export const Tasks = () => {
  const [activeTab, setActiveTab] = useState("TG");
  const [tasks, setTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    loadTasks();
    loadCompletedTasks();
  }, [activeTab]);

  const loadTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .eq('task_type', activeTab)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    setTasks(data || []);
  };

  const loadCompletedTasks = async () => {
    const userId = await getCurrentUserId();
    if (!userId) return;
    
    const { data } = await supabase
      .from('user_task_completions')
      .select('task_id')
      .eq('user_id', userId)
      .eq('verified', true);

    setCompletedTasks(data?.map(c => c.task_id) || []);
  };

  const handleJoinTask = async (task) => {
    let link = '#';
    
    // Use the appropriate link based on task type and what's available
    switch (task.task_type) {
      case 'TG':
        link = task.channel_link || '#';
        break;
      case 'FB':
        link = task.facebook_link || '#';
        break;
      case 'WEB':
        link = task.website_link || '#';
        break;
      case 'TT':
        link = task.other_link || '#';
        break;
      default:
        link = task.channel_link || task.facebook_link || task.website_link || task.other_link || '#';
    }
    
    if (link !== '#') {
      window.open(link, '_blank');
    }
  };

  const handleClaimReward = async (task: any) => {
    try {
      // Get Telegram user ID from WebApp if available
      const telegramWebApp = window.Telegram?.WebApp;
      const telegramId = telegramWebApp?.initDataUnsafe?.user?.id || 7323271874;
      
      const response = await supabase.functions.invoke('verify-telegram-task', {
        body: {
          telegram_id: telegramId,
          task_id: task.id,
          channel_username: task.channel_username
        }
      });

      if (response.error) {
        console.error('Edge function error:', response.error);
        throw new Error('Failed to verify task. Please try again.');
      }

      if (response.data?.success) {
        toast({
          title: "Reward Claimed!",
          description: `You earned ${response.data.reward} points!`
        });
        loadCompletedTasks();
        loadTasks(); // Refresh tasks to update UI
      } else {
        toast({
          title: "Verification Failed", 
          description: response.data?.error || "Please make sure you completed the task correctly.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Claim error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to claim reward. Please try again.",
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
        <div className="flex space-x-2">
          {platforms.map((platform) => (
            <Button
              key={platform.id}
              onClick={() => setActiveTab(platform.id)}
              variant={activeTab === platform.id ? "default" : "outline"}
              className="flex-1"
            >
              {platform.label}
            </Button>
          ))}
        </div>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">Join Channels</h3>
          <div className="space-y-3">
            {tasks.length === 0 ? (
              <Card className="bg-card p-4">
                <p className="text-center text-muted-foreground">No tasks available for {activeTab}</p>
              </Card>
            ) : (
              tasks.map((task) => {
                const isCompleted = completedTasks.includes(task.id);
                return (
                  <Card key={task.id} className="bg-card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-foreground font-semibold">{task.title}</h4>
                      <span className="text-success font-bold">+{task.reward_amount}</span>
                    </div>
                    <p className="text-muted-foreground text-sm mb-4">{task.description}</p>
                    <div className="flex space-x-2">
                      {!isCompleted ? (
                        <>
                           <Button
                             onClick={() => handleJoinTask(task)}
                             className="bg-background text-foreground border border-border flex-1"
                           >
                             Join
                           </Button>
                          <Button
                            onClick={() => handleClaimReward(task)}
                            variant="outline"
                            className="flex-1 border-border text-foreground"
                          >
                            Claim
                          </Button>
                        </>
                      ) : (
                        <Button
                          disabled
                          className="bg-muted text-muted-foreground flex-1"
                        >
                          Completed
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};