import { useListIntegrations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Calendar, MessageCircle, PhoneCall, CalendarDays, Key, Settings } from "lucide-react";

const BUSINESS_ID = 1;

export default function Integrations() {
  const { data: integrations, isLoading } = useListIntegrations(BUSINESS_ID, { query: { enabled: true } });

  const categories = [
    {
      title: "Booking Systems",
      description: "Sync appointments automatically.",
      items: [
        { name: "Fresha", type: "fresha", icon: CalendarDays },
        { name: "Booksy", type: "booksy", icon: CalendarDays },
        { name: "Treatwell", type: "treatwell", icon: CalendarDays }
      ]
    },
    {
      title: "Calendars",
      description: "Connect your personal or team calendars.",
      items: [
        { name: "Google Calendar", type: "google_calendar", icon: Calendar },
        { name: "Outlook", type: "outlook", icon: Calendar }
      ]
    },
    {
      title: "Messaging",
      description: "Reply to customers where they are.",
      items: [
        { name: "WhatsApp", type: "whatsapp", icon: MessageCircle },
        { name: "SMS (Twilio)", type: "sms_twilio", icon: MessageCircle }
      ]
    },
    {
      title: "Voice Providers",
      description: "Power your AI voice receptionist.",
      items: [
        { name: "LiveKit", type: "livekit", icon: PhoneCall },
        { name: "Telnyx", type: "telnyx", icon: PhoneCall }
      ]
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
        <p className="text-muted-foreground mt-1">Connect the AI Receptionist to your existing tools.</p>
      </div>

      <div className="grid gap-8">
        {categories.map((cat, i) => (
          <div key={i}>
            <h2 className="text-xl font-semibold mb-1">{cat.title}</h2>
            <p className="text-muted-foreground text-sm mb-4">{cat.description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cat.items.map((item) => {
                const integration = integrations?.find(ind => ind.integrationType === item.type);
                const isEnabled = integration?.enabled || false;
                const Icon = item.icon;

                return (
                  <Card key={item.name} className={`transition-colors ${isEnabled ? 'border-primary/50 bg-primary/[0.02]' : ''}`}>
                    <CardHeader className="flex flex-row items-start justify-between pb-2">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md ${isEnabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <CardTitle className="text-base">{item.name}</CardTitle>
                      </div>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">Mock Connector</Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                          <Switch id={`${item.type}-toggle`} checked={isEnabled} />
                          <label htmlFor={`${item.type}-toggle`} className="text-sm font-medium leading-none cursor-pointer">
                            {isEnabled ? 'Active' : 'Disabled'}
                          </label>
                        </div>
                        <Button variant="ghost" size="sm" className="h-8"><Settings className="h-4 w-4 mr-2"/> Config</Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}