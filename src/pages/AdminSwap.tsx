import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const AdminSwap = () => {
  const navigate = useNavigate();
  const [swapRate, setSwapRate] = useState("");
  const [currentRate, setCurrentRate] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadCurrentRate();
  }, []);

  const loadCurrentRate = async () => {
    const { data } = await supabase
      .from('swap_rates')
      .select('*')
      .eq('from_currency', 'points')
      .eq('to_currency', 'ton')
      .eq('is_active', true)
      .single();

    if (data) {
      setCurrentRate(data);
      setSwapRate(data.rate.toString());
    }
  };

  const handleUpdateRate = async () => {
    if (!swapRate || parseFloat(swapRate) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid rate",
        variant: "destructive"
      });
      return;
    }

    try {
      if (currentRate) {
        // Update existing rate
        const { error } = await supabase
          .from('swap_rates')
          .update({
            rate: parseFloat(swapRate),
            updated_at: new Date().toISOString()
          })
          .eq('id', currentRate.id);

        if (error) throw error;
      } else {
        // Create new rate
        const { error } = await supabase
          .from('swap_rates')
          .insert({
            from_currency: 'points',
            to_currency: 'ton',
            rate: parseFloat(swapRate),
            is_active: true
          });

        if (error) throw error;
      }

      toast({
        title: "Rate Updated",
        description: `Conversion rate updated to 1 point = ${swapRate} TON`
      });

      loadCurrentRate();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update conversion rate",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="bg-black border-b border-gray-700 p-4">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/admin")}
            className="text-white hover:bg-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Swap Rate Management</h1>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Card className="bg-gray-800 border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Current Conversion Rate</h3>
          {currentRate && (
            <div className="mb-4 p-4 bg-gray-700 rounded">
              <p className="text-xl font-bold text-center">
                1 Point = {currentRate.rate} TON
              </p>
              <p className="text-sm text-gray-400 text-center mt-2">
                Last updated: {new Date(currentRate.updated_at).toLocaleString()}
              </p>
            </div>
          )}
        </Card>

        <Card className="bg-gray-800 border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Update Conversion Rate</h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rate">Rate (1 Point = ? TON)</Label>
              <Input
                id="rate"
                type="number"
                step="0.01"
                value={swapRate}
                onChange={(e) => setSwapRate(e.target.value)}
                placeholder="Enter conversion rate"
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            
            <Button
              onClick={handleUpdateRate}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Update Rate
            </Button>
          </div>
        </Card>

        <Card className="bg-gray-800 border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Rate History</h3>
          <p className="text-gray-400">Rate change history will be displayed here for users to see conversion updates.</p>
        </Card>
      </div>
    </div>
  );
};