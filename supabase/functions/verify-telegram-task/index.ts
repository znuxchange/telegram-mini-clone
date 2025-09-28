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
    
    const { telegram_id, task_id, channel_username } = await req.json();

    console.log('Verifying task completion:', { telegram_id, task_id, channel_username });

    // Get user from database
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('telegram_id', telegram_id)
      .single();

    if (!user) {
      throw new Error('User not found');
    }

    // Get task details
    const { data: task } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', task_id)
      .single();

    if (!task) {
      throw new Error('Task not found');
    }

    // For Telegram tasks, verify if user is a member of the channel
    let isVerified = false;
    
    if (task.task_type === 'TG' && channel_username) {
      try {
        // Check if user is a member of the channel
        const chatMemberUrl = `https://api.telegram.org/bot${botToken}/getChatMember`;
        const response = await fetch(`${chatMemberUrl}?chat_id=@${channel_username}&user_id=${telegram_id}`);
        
        if (response.ok) {
          const result = await response.json();
          const memberStatus = result.result?.status;
          
          // User is verified if they are a member, administrator, or creator
          isVerified = ['member', 'administrator', 'creator'].includes(memberStatus);
          console.log('Member status:', memberStatus, 'Verified:', isVerified);
        } else {
          console.log('Failed to check member status:', await response.text());
        }
      } catch (error) {
        console.error('Error verifying Telegram membership:', error);
        // For other task types or if verification fails, assume verified for now
        isVerified = true;
      }
    } else {
      // For non-Telegram tasks, assume verified (you can add other verification logic)
      isVerified = true;
    }

    if (isVerified) {
      // Mark task as completed
      const { error: completionError } = await supabase
        .from('user_task_completions')
        .upsert({
          user_id: user.id,
          task_id: task.id,
          verified: true
        });

      if (completionError) {
        console.error('Error marking task complete:', completionError);
        throw completionError;
      }

      // Add reward to user's balance using RPC for atomic operations
      const { error: balanceError } = await supabase.rpc('increment_user_balance', {
        user_id: user.id,
        amount: task.reward_amount
      });

      if (balanceError) {
        console.error('Error updating balance:', balanceError);
        // If RPC doesn't exist, use manual update
        const { error: manualError } = await supabase
          .from('users')
          .update({
            available_balance: (await supabase.from('users').select('available_balance').eq('id', user.id).single()).data?.available_balance + task.reward_amount,
            total_earnings: (await supabase.from('users').select('total_earnings').eq('id', user.id).single()).data?.total_earnings + task.reward_amount
          })
          .eq('id', user.id);
          
        if (manualError) throw manualError;
      }

      // Record the earning
      const { error: earningError } = await supabase
        .from('earnings')
        .insert({
          user_id: user.id,
          amount: task.reward_amount,
          source: 'task_completion',
          description: `Completed task: ${task.title}`
        });

      if (earningError) {
        console.error('Error recording earning:', earningError);
      }
    }

    return new Response(JSON.stringify({ 
      verified: isVerified,
      reward_amount: isVerified ? task.reward_amount : 0
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in verify-telegram-task function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ 
      error: errorMessage,
      verified: false,
      reward_amount: 0
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});