import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN')!;
    
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (req.method === 'POST') {
      const { telegram_id, task_id, channel_username } = await req.json();

      console.log('Verifying task:', { telegram_id, task_id, channel_username });

      // Get user
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('telegram_id', telegram_id)
        .maybeSingle();

      if (userError || !user) {
        console.error('User not found:', userError);
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'User not found' 
        }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Get task details
      const { data: task, error: taskError } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', task_id)
        .maybeSingle();

      if (taskError || !task) {
        console.error('Task not found:', taskError);
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Task not found' 
        }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // For Telegram tasks, verify channel membership
      if (task.task_type === 'TG') {
        try {
          const telegramApiUrl = `https://api.telegram.org/bot${botToken}/getChatMember`;
          const response = await fetch(`${telegramApiUrl}?chat_id=@${channel_username}&user_id=${telegram_id}`);
          const result = await response.json();

          console.log('Telegram API response:', result);

          if (!result.ok) {
            return new Response(JSON.stringify({ 
              success: false, 
              error: 'User is not a member of the channel' 
            }), {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
          }

          const memberStatus = result.result.status;
          if (memberStatus === 'left' || memberStatus === 'kicked') {
            return new Response(JSON.stringify({ 
              success: false, 
              error: 'User is not a member of the channel' 
            }), {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
          }
        } catch (error) {
          console.error('Telegram verification error:', error);
          return new Response(JSON.stringify({ 
            success: false, 
            error: 'Failed to verify channel membership' 
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
      }

      // Mark task as completed
      const { error: completionError } = await supabase
        .from('user_task_completions')
        .upsert({
          user_id: user.id,
          task_id: task_id,
          verified: true
        });

      if (completionError) {
        console.error('Completion error:', completionError);
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Failed to mark task as completed' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Update user balance
      const { error: balanceError } = await supabase.rpc('increment_user_balance', {
        user_id: user.id,
        amount: task.reward_amount
      });

      if (balanceError) {
        console.error('Balance error:', balanceError);
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Failed to update balance' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Record earning
      const { error: earningError } = await supabase
        .from('earnings')
        .insert({
          user_id: user.id,
          amount: task.reward_amount,
          source: 'task_completion',
          description: `Completed task: ${task.title}`
        });

      if (earningError) {
        console.error('Earning error:', earningError);
      }

      // Reward referrer (100 points per referral)
      const { data: userData, error: userFetchError } = await supabase
        .from('users')
        .select('referred_by')
        .eq('id', user.id)
        .maybeSingle();

      if (userData?.referred_by) {
        // Give referrer 100 points
        await supabase.rpc('increment_user_balance', {
          user_id: userData.referred_by,
          amount: 100
        });

        // Record referrer earning
        await supabase
          .from('earnings')
          .insert({
            user_id: userData.referred_by,
            amount: 100,
            source: 'referral_reward',
            description: 'Referral completed a task'
          });

        // Update referral record
        await supabase
          .from('referrals')
          .upsert({
            referrer_id: userData.referred_by,
            referred_id: user.id,
            reward_amount: 100
          });
      }

      console.log('Task verification successful:', { user_id: user.id, reward: task.reward_amount });

      return new Response(JSON.stringify({ 
        success: true, 
        reward: task.reward_amount 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Function error:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});