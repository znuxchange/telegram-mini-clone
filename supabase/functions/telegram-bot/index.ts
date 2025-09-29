import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TelegramMessage {
  message_id: number;
  from: {
    id: number;
    is_bot: boolean;
    first_name: string;
    last_name?: string;
    username?: string;
    language_code?: string;
  };
  chat: {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    type: string;
  };
  date: number;
  text: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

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
      // Handle Telegram webhook
      const update: TelegramUpdate = await req.json();
      console.log('Received update:', update);

      if (update.message && update.message.text) {
        const message = update.message;
        const chatId = message.chat.id;
        const text = message.text.trim();

        if (text.startsWith('/start')) {
          const parts = text.split(' ');
          const referralCode = parts.length > 1 ? parts[1] : null;
          
          // Register or update user in database
          const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('telegram_id', message.from.id)
            .maybeSingle();

          if (!existingUser) {
            // Create new user
            const newReferralCode = await generateReferralCode();
            let referrerId = null;
            
            // Check if referral code exists
            if (referralCode) {
              const { data: referrer } = await supabase
                .from('users')
                .select('id')
                .eq('referral_code', referralCode)
                .maybeSingle();
              
              if (referrer) {
                referrerId = referrer.id;
              }
            }
            
            const { data: newUser, error } = await supabase
              .from('users')
              .insert({
                telegram_id: message.from.id,
                username: message.from.username,
                first_name: message.from.first_name,
                last_name: message.from.last_name,
                referral_code: newReferralCode,
                referred_by: referrerId,
                available_balance: 10000 // Starting balance
              })
              .select()
              .single();

            if (error) {
              console.error('Error creating user:', error);
            } else if (referrerId && newUser) {
              // Reward referrer with 100 points
              await rewardReferrer(supabase, newUser.id, 100);
            }
          }
          
          // Don't send welcome message to avoid spam
        }
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Handle manual message sending
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const chatId = url.searchParams.get('chat_id');
      const message = url.searchParams.get('message');

      if (chatId && message) {
        await sendTelegramMessage(botToken, parseInt(chatId), message);
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in telegram-bot function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function sendTelegramMessage(botToken: string, chatId: number, text: string) {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: text,
      parse_mode: 'HTML',
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Telegram API error:', error);
    throw new Error(`Telegram API error: ${error}`);
  }

  return response.json();
}

async function generateReferralCode(): Promise<string> {
  return 'REF' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
}

async function rewardReferrer(supabase: any, referredUserId: string, earningAmount: number) {
  try {
    // Get the referred user to find their referrer
    const { data: referredUser } = await supabase
      .from('users')
      .select('referred_by')
      .eq('id', referredUserId)
      .maybeSingle();
    
    if (!referredUser?.referred_by) return;
    
    const referrerId = referredUser.referred_by;
    
    // Update referrer's balance
    const { error: balanceError } = await supabase.rpc('increment_user_balance', {
      user_id: referrerId,
      amount: earningAmount
    });
    
    if (balanceError) {
      console.error('Error updating referrer balance:', balanceError);
      return;
    }
    
    // Create or update referral record
    const { error: referralError } = await supabase
      .from('referrals')
      .upsert({
        referrer_id: referrerId,
        referred_id: referredUserId,
        reward_amount: earningAmount
      });
    
    if (referralError) {
      console.error('Error creating referral record:', referralError);
      return;
    }
    
    // Record earning
    const { error: earningError } = await supabase
      .from('earnings')
      .insert({
        user_id: referrerId,
        amount: earningAmount,
        source: 'referral',
        description: 'Referral bonus'
      });
      
    if (earningError) {
      console.error('Error recording referral earning:', earningError);
    }
    
    console.log(`Rewarded referrer ${referrerId} with ${earningAmount} points`);
  } catch (error) {
    console.error('Error in rewardReferrer:', error);
  }
}