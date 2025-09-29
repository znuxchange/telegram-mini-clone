import { supabase } from "@/integrations/supabase/client";

export interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

export const getTelegramUser = (): TelegramUser | null => {
  const telegramWebApp = window.Telegram?.WebApp;
  return telegramWebApp?.initDataUnsafe?.user || null;
};

export const getCurrentUserId = async (): Promise<string | null> => {
  const telegramUser = getTelegramUser();
  if (!telegramUser) return null;

  // Try to get user by telegram_id
  const { data: userData } = await supabase
    .from('users')
    .select('id')
    .eq('telegram_id', telegramUser.id)
    .maybeSingle();

  return userData?.id || null;
};

export const getCurrentUserData = async () => {
  const telegramUser = getTelegramUser();
  if (!telegramUser) return null;

  // Try to get user by telegram_id
  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('telegram_id', telegramUser.id)
    .maybeSingle();

  return userData;
};

export const getUserDisplayName = (telegramUser?: TelegramUser | null): string => {
  if (!telegramUser) return "User";
  
  if (telegramUser.first_name && telegramUser.last_name) {
    return `${telegramUser.first_name} ${telegramUser.last_name}`;
  }
  if (telegramUser.first_name) {
    return telegramUser.first_name;
  }
  if (telegramUser.username) {
    return telegramUser.username;
  }
  return "User";
};

export const getUserUsername = (telegramUser?: TelegramUser | null): string => {
  if (!telegramUser) return "";
  return telegramUser.username ? `@${telegramUser.username}` : "";
};