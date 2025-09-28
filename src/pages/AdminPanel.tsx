import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, CheckSquare, Megaphone, ArrowRightLeft, Settings } from "lucide-react";

const adminSections = [
  { icon: DollarSign, label: "Withdrawal Requests", color: "bg-red-600", path: "/admin/withdrawals" },
  { icon: Users, label: "Users", color: "bg-blue-600", path: "/admin/users" },
  { icon: CheckSquare, label: "Tasks", color: "bg-green-600", path: "/admin/tasks" },
  { icon: Megaphone, label: "Broadcast", color: "bg-purple-600", path: "/admin/broadcast" },
  { icon: ArrowRightLeft, label: "Swap", color: "bg-orange-600", path: "/admin/swap" },
  { icon: Settings, label: "ADS Settings", color: "bg-yellow-600", path: "/admin/ads-settings" },
];

export const AdminPanel = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="bg-black text-white p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-white text-xl font-bold">EchoEARN</h1>
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="text-white hover:bg-white/20"
          >
            Logout
          </Button>
        </div>
        
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">AdHive Admin Panel</h2>
          <p className="text-gray-300">Manage your bot configuration and monitor activity</p>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          {adminSections.map((section, index) => {
            const IconComponent = section.icon;
            return (
              <Card
                key={index}
                className="p-6 bg-gray-800 hover:bg-gray-700 text-white cursor-pointer transition-colors border-gray-700"
                onClick={() => navigate(section.path)}
              >
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className={`p-3 rounded-lg ${section.color}`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <span className="font-medium">{section.label}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};