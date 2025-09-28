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

        if (text === '/start') {
          // Register or update user in database
          const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('telegram_id', message.from.id)
            .single();

          if (!existingUser) {
            // Create new user
            const referralCode = await generateReferralCode();
            const { error } = await supabase
              .from('users')
              .insert({
                telegram_id: message.from.id,
                username: message.from.username,
                first_name: message.from.first_name,
                last_name: message.from.last_name,
                referral_code: referralCode,
                available_balance: 10000 // Starting balance
              });

            if (error) {
              console.error('Error creating user:', error);
            }
          }

          // Send welcome message
          const welcomeMessage = `🎉 Welcome to EchoEARN!\n\n✨ Your earning journey starts here!\n\n🎯 Earn by:\n• Watching ads\n• Completing tasks\n• Inviting friends\n\n💰 Starting balance: 10,000 points\n🔗 Conversion rate: 1 point = 20 TON\n\n🚀 Open the app to start earning!`;

          await sendTelegramMessage(botToken, chatId, welcomeMessage);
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