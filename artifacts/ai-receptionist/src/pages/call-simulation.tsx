import { useSimulateCall } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Play, Bot, User, CheckCircle2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const BUSINESS_ID = 1;

export default function CallSimulation() {
  const [message, setMessage] = useState("Hi, I'd like to book a haircut for tomorrow around 2 PM.");
  const [mode, setMode] = useState<"text" | "voice_transcript">("text");
  
  const simulateCall = useSimulateCall();

  const handleSimulate = () => {
    if (!message.trim()) return toast.error("Please enter a message");
    
    simulateCall.mutate({
      businessId: BUSINESS_ID,
      data: {
        customerMessage: message,
        mode
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Call Simulation</h1>
        <p className="text-muted-foreground mt-1">Test how the AI Receptionist responds to customer inquiries.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Test Input</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Input Mode</Label>
              <RadioGroup defaultValue={mode} onValueChange={(v: any) => setMode(v)} className="flex gap-4">
                <div className="flex items-center space-x-2 border p-3 rounded-md flex-1 cursor-pointer hover:border-primary">
                  <RadioGroupItem value="text" id="r1" />
                  <Label htmlFor="r1" className="cursor-pointer">Text Chat</Label>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-md flex-1 cursor-pointer hover:border-primary">
                  <RadioGroupItem value="voice_transcript" id="r2" />
                  <Label htmlFor="r2" className="cursor-pointer">Voice Transcript</Label>
                </div>
              </RadioGroup>
            </div>
            
            <div className="space-y-3">
              <Label>Customer Message</Label>
              <Textarea 
                className="min-h-[150px] resize-none"
                placeholder="Type what a customer would say..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSimulate} disabled={simulateCall.isPending} className="w-full">
              {simulateCall.isPending ? "Simulating..." : <><Play className="mr-2 h-4 w-4" /> Run Simulation</>}
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          {simulateCall.data ? (
            <>
              <Card className="border-primary/20 shadow-md">
                <CardHeader className="bg-primary/5 pb-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center"><Bot className="mr-2 h-5 w-5 text-primary"/> AI Response</CardTitle>
                    <Badge variant="outline" className="bg-background">{simulateCall.data.intent}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-lg leading-relaxed">{simulateCall.data.aiResponse}</p>
                </CardContent>
                <CardFooter className="bg-muted/20 border-t border-border py-3 flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Outcome:</span>
                  <Badge variant={simulateCall.data.appointmentCreated ? "default" : "secondary"}>
                    {simulateCall.data.outcome}
                  </Badge>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Processing Steps</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {simulateCall.data.processingSteps?.map((step, i) => (
                      <div key={i} className="flex gap-3 text-sm">
                        <div className="mt-0.5 text-primary"><CheckCircle2 className="h-4 w-4" /></div>
                        <div>
                          <div className="font-medium">{step.step}</div>
                          <div className="text-muted-foreground font-mono text-xs mt-1 bg-secondary/50 p-2 rounded">{step.result}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="h-full border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 text-muted-foreground text-center">
              <Bot className="h-12 w-12 mb-4 opacity-20" />
              <p>Run a simulation to see how the AI processes<br/>and responds to customer requests.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}