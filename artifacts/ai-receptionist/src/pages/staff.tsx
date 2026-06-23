import { useListStaff } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, MoreHorizontal, Mail, Phone } from "lucide-react";

const BUSINESS_ID = 1;

export default function Staff() {
  const { data: staffMembers, isLoading } = useListStaff(BUSINESS_ID, { query: { enabled: true } });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Staff</h1>
          <p className="text-muted-foreground mt-1">Manage your team and their roles.</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Add Staff</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [1,2,3].map(i => <Card key={i} className="h-48 animate-pulse bg-muted" />)
        ) : staffMembers?.map((staff) => (
          <Card key={staff.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row justify-between items-start pb-2">
              <div className="space-y-1">
                <CardTitle className="text-lg">{staff.name}</CardTitle>
                <Badge variant={staff.role === 'owner' ? 'default' : 'secondary'} className="uppercase text-[10px]">
                  {staff.role}
                </Badge>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 -mt-2">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Mail className="h-4 w-4 mr-2" />
                {staff.email || "No email"}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Phone className="h-4 w-4 mr-2" />
                {staff.phone || "No phone"}
              </div>
              <div className="text-xs bg-secondary/50 p-2 rounded-md mt-4">
                <span className="font-semibold text-foreground">Hours:</span> {staff.workingHours || "Not set"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}