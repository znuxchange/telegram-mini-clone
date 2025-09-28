import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Tab = "earnings" | "withdrawals";

const earningsData = [
  { id: 1, type: "Daily Reward", date: "9/2/2025", amount: "+30" },
  { id: 2, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
  { id: 3, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
  { id: 4, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
  { id: 5, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
  { id: 6, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
  { id: 7, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
  { id: 8, type: "Daily Reward", date: "9/1/2025", amount: "+15" },
];

export const History = () => {
  const [activeTab, setActiveTab] = useState<Tab>("earnings");
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-white text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4">
        <Card className="bg-card p-6">
          <h2 className="text-foreground text-2xl font-bold mb-6">History</h2>
          
          <div className="flex mb-6">
            <Button
              variant={activeTab === "withdrawals" ? "default" : "ghost"}
              onClick={() => {
                setActiveTab("withdrawals");
                navigate("/withdrawals");
              }}
              className="flex-1 mr-2"
            >
              Withdrawals
            </Button>
            <Button
              variant={activeTab === "earnings" ? "default" : "ghost"}
              onClick={() => setActiveTab("earnings")}
              className="flex-1"
            >
              Earnings
            </Button>
          </div>
          
          <div className="space-y-4">
            {earningsData.map((earning) => (
              <div key={earning.id} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                <div>
                  <h3 className="font-semibold text-foreground">{earning.type}</h3>
                  <p className="text-muted-foreground text-sm">{earning.date}</p>
                </div>
                <span className="text-success font-bold">{earning.amount}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      
      <BottomNavigation />
    </div>
  );
};