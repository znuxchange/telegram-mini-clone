import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { JoinChannels } from "./pages/JoinChannels";
import { Home } from "./pages/Home";
import { Tasks } from "./pages/Tasks";
import { Earn } from "./pages/Earn";
import { Ads } from "./pages/Ads";
import { Profile } from "./pages/Profile";
import { Withdraw } from "./pages/Withdraw";
import { Advertise } from "./pages/Advertise";
import { AdminLogin } from "./pages/AdminLogin";
import { AdminPanel } from "./pages/AdminPanel";
import { AdminWithdrawals } from "./pages/AdminWithdrawals";
import { AdminUsers } from "./pages/AdminUsers";
import { AdminTasks } from "./pages/AdminTasks";
import { AdminBroadcast } from "./pages/AdminBroadcast";
import { AdminSwap } from "./pages/AdminSwap";
import { AdminAdsSettings } from "./pages/AdminAdsSettings";
import { WalletSetup } from "./pages/WalletSetup";
import { Support } from "./pages/Support";
import { History } from "./pages/History";
import { Withdrawals } from "./pages/Withdrawals";
import { InviteFriends } from "./pages/InviteFriends";
import { MyTeam } from "./pages/MyTeam";
import { FAQs } from "./pages/FAQs";
import { PrivacyPolicy } from "./pages/PrivacyPolicy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<JoinChannels />} />
          <Route path="/home" element={<Home />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/earn" element={<Earn />} />
          <Route path="/ads" element={<Ads />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/withdraw" element={<Withdraw />} />
          <Route path="/advertise" element={<Advertise />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/admin/withdrawals" element={<AdminWithdrawals />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/tasks" element={<AdminTasks />} />
          <Route path="/admin/broadcast" element={<AdminBroadcast />} />
          <Route path="/admin/swap" element={<AdminSwap />} />
          <Route path="/admin/ads-settings" element={<AdminAdsSettings />} />
          <Route path="/history" element={<History />} />
          <Route path="/withdrawals" element={<Withdrawals />} />
          <Route path="/invite-friends" element={<InviteFriends />} />
          <Route path="/my-team" element={<MyTeam />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/wallet-setup" element={<WalletSetup />} />
          <Route path="/support" element={<Support />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
