import { useListAppointments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";

const BUSINESS_ID = 1;

export default function CalendarPage() {
  const { data: appointments, isLoading } = useListAppointments(BUSINESS_ID, { query: { enabled: true } });
  
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from({ length: 11 }, (_, i) => i + 8); // 8 AM to 6 PM

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground mt-1">Manage your schedule.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-secondary rounded-md p-1">
            <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-sm font-medium px-4">{format(weekStart, "MMMM yyyy")}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
          </div>
          <Button><Plus className="mr-2 h-4 w-4" /> New Booking</Button>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="grid grid-cols-8 border-b border-border bg-muted/20">
          <div className="p-4 border-r border-border text-center text-xs font-medium text-muted-foreground">GMT</div>
          {weekDays.map((day, i) => (
            <div key={i} className={`p-4 text-center border-r border-border ${format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd') ? 'bg-primary/5' : ''}`}>
              <div className="text-sm font-semibold">{format(day, "EEE")}</div>
              <div className={`text-2xl mt-1 ${format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd') ? 'text-primary' : ''}`}>{format(day, "d")}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-8 border-b border-border/50 group">
              <div className="p-4 border-r border-border text-center text-xs font-medium text-muted-foreground bg-muted/10">
                {hour}:00
              </div>
              {weekDays.map((day, i) => {
                const dayApts = appointments?.filter(a => 
                  a.appointmentDate === format(day, "yyyy-MM-dd") && 
                  parseInt(a.appointmentTime.split(':')[0]) === hour
                );
                
                return (
                  <div key={i} className="p-2 border-r border-border min-h-[100px] hover:bg-secondary/30 transition-colors relative">
                    {dayApts?.map(apt => (
                      <div key={apt.id} className="absolute inset-x-2 top-2 bg-primary text-primary-foreground p-2 rounded-md text-xs shadow-sm shadow-primary/20 z-10 hover:z-20 hover:scale-[1.02] transition-transform cursor-pointer">
                        <div className="font-semibold truncate">{apt.customerName}</div>
                        <div className="truncate opacity-90">{apt.serviceName}</div>
                        <div className="mt-1 text-[10px] opacity-75">{apt.appointmentTime}</div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}