import { useListAppointments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

const BUSINESS_ID = 1;

export default function Appointments() {
  const { data: appointments, isLoading } = useListAppointments(BUSINESS_ID, { query: { enabled: true } });
  const [search, setSearch] = useState("");

  const filtered = appointments?.filter(a => 
    a.customerName.toLowerCase().includes(search.toLowerCase()) || 
    a.serviceName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage all upcoming and past bookings.</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> New Appointment</Button>
      </div>

      <Card>
        <CardHeader className="py-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search customers or services..." 
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filtered?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No appointments found.</TableCell></TableRow>
              ) : (
                filtered?.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell className="font-medium">{apt.customerName}</TableCell>
                    <TableCell>{apt.serviceName}</TableCell>
                    <TableCell>
                      {format(new Date(apt.appointmentDate), "MMM d, yyyy")} <span className="text-muted-foreground ml-1">{apt.appointmentTime}</span>
                    </TableCell>
                    <TableCell>{apt.staffName || "Unassigned"}</TableCell>
                    <TableCell>
                      <Badge variant={
                        apt.status === 'confirmed' ? 'default' : 
                        apt.status === 'completed' ? 'secondary' : 
                        apt.status === 'cancelled' ? 'destructive' : 'outline'
                      }>
                        {apt.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}