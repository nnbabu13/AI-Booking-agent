import { useGetSubscription, useGetSubscriptionUsage } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Check, AlertTriangle, Zap } from "lucide-react";

const BUSINESS_ID = 1;

export default function Subscription() {
  const { data: sub, isLoading: subLoading } = useGetSubscription(BUSINESS_ID, { query: { enabled: true } });
  const { data: usage, isLoading: usageLoading } = useGetSubscriptionUsage(BUSINESS_ID, { query: { enabled: true } });

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: "$49",
      features: ["Up to 100 appointments/mo", "Basic AI Receptionist (Text only)", "1 Staff Member", "Email Support"]
    },
    {
      id: "growth",
      name: "Growth",
      price: "$99",
      features: ["Up to 500 appointments/mo", "AI Voice + Text Receptionist", "Up to 5 Staff Members", "Priority Support", "Custom Personality"]
    },
    {
      id: "professional",
      name: "Professional",
      price: "$199",
      features: ["Unlimited appointments", "Advanced AI Voice + Text", "Unlimited Staff", "24/7 Phone Support", "Custom Integrations"]
    }
  ];

  if (subLoading || usageLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subscription</h1>
        <p className="text-muted-foreground mt-1">Manage your plan and billing.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Usage this month</CardTitle>
            <CardDescription>Your cycle resets on Oct 1, 2023.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Appointments</span>
                <span className="text-muted-foreground">{usage?.appointmentsUsed} / {usage?.appointmentsLimit}</span>
              </div>
              <Progress value={(usage?.appointmentsUsed || 0) / (usage?.appointmentsLimit || 1) * 100} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">AI Conversations</span>
                <span className="text-muted-foreground">{usage?.conversationsUsed} / {usage?.conversationsLimit}</span>
              </div>
              <Progress value={(usage?.conversationsUsed || 0) / (usage?.conversationsLimit || 1) * 100} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Staff Members</span>
                <span className="text-muted-foreground">{usage?.staffUsed} / {usage?.staffLimit}</span>
              </div>
              <Progress value={(usage?.staffUsed || 0) / (usage?.staffLimit || 1) * 100} className="h-2" />
            </div>
          </CardContent>
          <CardFooter className="bg-muted/20 border-t border-border p-4">
            <div className="flex items-center text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4 mr-2 text-amber-500" />
              You are nearing your appointment limit. Upgrade to ensure no missed bookings.
            </div>
          </CardFooter>
        </Card>

        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="text-primary-foreground">Current Plan</CardTitle>
            <div className="text-3xl font-bold mt-2 capitalize">{sub?.plan || "Growth"}</div>
            <Badge variant="secondary" className="w-fit mt-2 bg-primary-foreground text-primary hover:bg-primary-foreground/90">Active</Badge>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-primary-foreground/80 mt-4">
              <li className="flex items-center"><Check className="h-4 w-4 mr-2"/> All core features</li>
              <li className="flex items-center"><Check className="h-4 w-4 mr-2"/> Email & Chat Support</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" className="w-full text-primary bg-primary-foreground hover:bg-primary-foreground/90">Manage Billing</Button>
          </CardFooter>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6 mt-12 text-center">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map(plan => (
            <Card key={plan.id} className={`flex flex-col ${sub?.plan === plan.id ? 'border-primary ring-2 ring-primary/20' : ''}`}>
              <CardHeader className="text-center pb-8">
                {sub?.plan === plan.id && <Badge className="mx-auto mb-4 w-fit">Current Plan</Badge>}
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="text-4xl font-bold mt-4">{plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3 text-sm">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start"><Check className="h-4 w-4 mr-3 text-primary shrink-0 mt-0.5"/> {feature}</li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant={sub?.plan === plan.id ? "outline" : "default"}>
                  {sub?.plan === plan.id ? "Current" : <><Zap className="h-4 w-4 mr-2"/> Upgrade</>}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}