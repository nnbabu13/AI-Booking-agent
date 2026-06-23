import { useGetAiConfig, useListFaqs, useUpsertAiConfig } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, Sparkles, MessageSquare, BookOpen, UserCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const BUSINESS_ID = 1;

export default function AiConfig() {
  const { data: config, isLoading: configLoading } = useGetAiConfig(BUSINESS_ID, { query: { enabled: true } });
  const { data: faqs, isLoading: faqsLoading } = useListFaqs(BUSINESS_ID, { query: { enabled: true } });
  const updateConfig = useUpsertAiConfig();

  const [form, setForm] = useState({
    businessDescription: "",
    openingHours: "",
    customInstructions: "",
    personality: "professional",
    greetingMessage: ""
  });

  useEffect(() => {
    if (config) {
      setForm({
        businessDescription: config.businessDescription || "",
        openingHours: config.openingHours || "",
        customInstructions: config.customInstructions || "",
        personality: config.personality || "professional",
        greetingMessage: config.greetingMessage || ""
      });
    }
  }, [config]);

  const handleSave = () => {
    updateConfig.mutate({ businessId: BUSINESS_ID, data: form }, {
      onSuccess: () => toast.success("AI Configuration saved successfully"),
      onError: () => toast.error("Failed to save configuration")
    });
  };

  if (configLoading || faqsLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Configuration</h1>
          <p className="text-muted-foreground mt-1">Train your AI receptionist on how to handle your business.</p>
        </div>
        <Button onClick={handleSave} disabled={updateConfig.isPending}>
          {updateConfig.isPending ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Changes</>}
        </Button>
      </div>

      <Tabs defaultValue="instructions" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-12">
          <TabsTrigger value="instructions" className="h-full"><Sparkles className="h-4 w-4 mr-2"/> Instructions</TabsTrigger>
          <TabsTrigger value="business" className="h-full"><BookOpen className="h-4 w-4 mr-2"/> Business Info</TabsTrigger>
          <TabsTrigger value="personality" className="h-full"><UserCircle className="h-4 w-4 mr-2"/> Personality</TabsTrigger>
          <TabsTrigger value="faqs" className="h-full"><MessageSquare className="h-4 w-4 mr-2"/> FAQs</TabsTrigger>
        </TabsList>

        <TabsContent value="instructions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Custom AI Instructions</CardTitle>
              <CardDescription>Give specific directions to the AI on how to behave and what to prioritize.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>System Prompt / Custom Instructions</Label>
                <Textarea 
                  className="min-h-[300px] font-mono text-sm leading-relaxed"
                  value={form.customInstructions}
                  onChange={e => setForm({...form, customInstructions: e.target.value})}
                  placeholder="You are an AI receptionist for... Always ensure to ask for their email..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Knowledge</CardTitle>
              <CardDescription>Core information the AI uses to answer general questions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Business Description</Label>
                <Textarea 
                  className="min-h-[150px]"
                  value={form.businessDescription}
                  onChange={e => setForm({...form, businessDescription: e.target.value})}
                  placeholder="Describe your business, services, and policies..."
                />
              </div>
              <div className="space-y-2">
                <Label>Opening Hours (Raw text for AI)</Label>
                <Textarea 
                  value={form.openingHours}
                  onChange={e => setForm({...form, openingHours: e.target.value})}
                  placeholder="Monday-Friday: 9am - 6pm..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personality" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Personality</CardTitle>
              <CardDescription>Select the tone of voice for the receptionist.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {['professional', 'friendly', 'luxury', 'casual'].map(type => (
                  <div 
                    key={type}
                    onClick={() => setForm({...form, personality: type})}
                    className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${form.personality === type ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                  >
                    <h3 className="capitalize font-semibold text-lg mb-2">{type}</h3>
                    <p className="text-sm text-muted-foreground">
                      {type === 'professional' && "Clear, concise, and formal. Ideal for medical or corporate."}
                      {type === 'friendly' && "Warm, welcoming, and enthusiastic. Great for salons and spas."}
                      {type === 'luxury' && "Refined, polite, and accommodating. Best for high-end services."}
                      {type === 'casual' && "Relaxed, conversational, and upbeat. Good for modern lifestyle brands."}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="faqs" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>FAQ Knowledge Base</CardTitle>
                <CardDescription>Common questions and the exact answers the AI should provide.</CardDescription>
              </div>
              <Button variant="outline" size="sm">Add FAQ</Button>
            </CardHeader>
            <CardContent>
              {faqs?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No FAQs defined yet.</div>
              ) : (
                <div className="space-y-4">
                  {faqs?.map(faq => (
                    <div key={faq.id} className="border p-4 rounded-lg bg-card">
                      <div className="font-medium text-foreground mb-1">{faq.question}</div>
                      <div className="text-sm text-muted-foreground">{faq.answer}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}