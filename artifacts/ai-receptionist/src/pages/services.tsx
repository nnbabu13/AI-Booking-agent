import { useListServices } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, Clock, DollarSign } from "lucide-react";

const BUSINESS_ID = 1;

export default function Services() {
  const { data: services, isLoading } = useListServices(BUSINESS_ID, { query: { enabled: true } });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Services</h1>
          <p className="text-muted-foreground mt-1">Define what your business offers.</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Add Service</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [1,2,3].map(i => <Card key={i} className="h-40 animate-pulse bg-muted" />)
        ) : services?.map((service) => (
          <Card key={service.id} className="flex flex-col hover:border-primary/50 transition-all shadow-sm hover:shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">{service.serviceName}</CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{service.description || "No description provided."}</p>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center text-sm font-medium bg-secondary/50 px-2 py-1 rounded-md text-foreground">
                  <Clock className="h-3 w-3 mr-1.5 text-primary" />
                  {service.durationMinutes} min
                </div>
                <div className="flex items-center text-sm font-medium bg-secondary/50 px-2 py-1 rounded-md text-foreground">
                  <DollarSign className="h-3 w-3 mr-1 text-emerald-500" />
                  {service.price}
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 flex gap-2 border-t border-border mt-4 p-4 pb-4">
              <Button variant="outline" size="sm" className="flex-1"><Edit2 className="h-3 w-3 mr-2" /> Edit</Button>
              <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 className="h-3 w-3" /></Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}