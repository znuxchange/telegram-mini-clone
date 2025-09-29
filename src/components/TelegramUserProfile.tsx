import { UserProfile } from "@/components/UserProfile";
import { getTelegramUser, getUserDisplayName, getUserUsername } from "@/utils/telegramUser";

export const TelegramUserProfile = () => {
  return (
    <UserProfile 
      name={getUserDisplayName(getTelegramUser())} 
      username={getUserUsername(getTelegramUser())} 
    />
  );
};