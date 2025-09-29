import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { getUserDisplayName, getUserUsername, getTelegramUser } from "@/utils/telegramUser";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqData = [
  {
    question: "How do I earn points?",
    answer: "By watching ads, inviting and completing tasks."
  },
  {
    question: "Can I advertise my groups or channels on AdHive?",
    answer: "Yes, you can."
  },
  {
    question: "Is AdHive free to use?",
    answer: "Yes, it's completely free for all users."
  }
];

export const FAQs = () => {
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
        <h2 className="text-3xl font-bold text-foreground text-center">FAQs</h2>
        
        <div className="space-y-4">
          <Accordion type="single" collapsible className="space-y-4">
            {faqData.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border border-border rounded-lg px-4">
                <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};