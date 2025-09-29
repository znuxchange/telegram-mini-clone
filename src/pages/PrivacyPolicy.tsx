import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { getUserDisplayName, getUserUsername, getTelegramUser } from "@/utils/telegramUser";
import { Card } from "@/components/ui/card";

export const PrivacyPolicy = () => {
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
        <h2 className="text-3xl font-bold text-foreground text-center">Privacy & Policy</h2>
        
        <Card className="bg-card p-6">
          <h3 className="text-xl font-bold text-foreground mb-4">Usage Guidelines</h3>
          <div className="space-y-4 text-muted-foreground">
            <p>
              - Creating multiple accounts or using self-referrals is not allowed. Accounts found sharing 
              the same IP across several users (5+) may face suspension.
            </p>
            <p>
              - Admins reserve the right to suspend or restore accounts that break the rules.
            </p>
            <p>
              - Always complete tasks genuinely. Any attempt at cheating, spamming, or leaving 
              tasks unfinished may result in account restrictions.
            </p>
          </div>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-xl font-bold text-foreground mb-4">Withdrawal Policy</h3>
          <div className="space-y-4 text-muted-foreground">
            <p>
              - Double-check your bank/payment details before submitting. Incorrect info can cause 
              delays or failed payments.
            </p>
            <p>
              - Each user is limited to one withdrawal request per day.
            </p>
          </div>
        </Card>
        
        <Card className="bg-card p-6">
          <h3 className="text-xl font-bold text-foreground mb-4">Data & Privacy</h3>
          <div className="space-y-4 text-muted-foreground">
            <p>
              - We only collect the essential details required to run the bot (Telegram ID, username, earned 
              points, task records, and withdrawal details).
            </p>
            <p>
              - Your information is safe with us, we never sell your data. If you'd like your account removed, 
              simply contact an admin.
            </p>
          </div>
        </Card>
      </div>
      
      <BottomNavigation />
    </div>
  );
};