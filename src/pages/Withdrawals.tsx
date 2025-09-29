import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { getUserDisplayName, getUserUsername, getTelegramUser } from "@/utils/telegramUser";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

type Tab = "earnings" | "withdrawals";

export const Withdrawals = () => {
  const [activeTab, setActiveTab] = useState<Tab>("withdrawals");
  const navigate = useNavigate();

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
              variant={activeTab === "earnings" ? "ghost" : "default"}
              onClick={() => {
                setActiveTab("earnings");
                navigate("/history");
              }}
              className="flex-1"
            >
              Earnings
            </Button>
          </div>
          
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="p-4 bg-muted rounded-full">
              <Wallet className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No withdrawals</h3>
            <p className="text-muted-foreground text-center">
              You haven't made any withdrawals yet.
            </p>
          </div>
        </Card>
      </div>
      
      <BottomNavigation />
    </div>
  );
};