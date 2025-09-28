import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, Building2, Megaphone } from "lucide-react";

const adminSections = [
  { icon: BarChart3, label: "Dashboard", color: "bg-blue-600", path: "/admin/dashboard" },
  { icon: Users, label: "Users", color: "bg-blue-600", path: "/admin/users" },
  { icon: Building2, label: "Withdrawals", color: "bg-yellow-600", path: "/admin/withdrawals" },
  { icon: Megaphone, label: "Broadcast", color: "bg-red-600", path: "/admin/broadcast" },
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
    <div className="min-h-screen bg-background">
      <div className="bg-success text-success-foreground p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-foreground text-xl font-bold">EchoEARN</h1>
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="text-foreground hover:bg-white/20"
          >
            Logout
          </Button>
        </div>
        
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">AdHive Admin Panel</h2>
          <p className="text-muted-foreground">Manage your bot configuration and monitor activity</p>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          {adminSections.map((section, index) => {
            const IconComponent = section.icon;
            return (
              <Card
                key={index}
                className="p-6 bg-admin-card hover:bg-admin-card-hover text-white cursor-pointer transition-colors"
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