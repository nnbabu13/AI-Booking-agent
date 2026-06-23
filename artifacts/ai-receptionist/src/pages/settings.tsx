import { useGetBusiness, useUpdateBusiness } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";

const BUSINESS_ID = 1;

export default function Settings() {
  const { data: business, isLoading } = useGetBusiness(BUSINESS_ID, { query: { enabled: true } });
  const updateBusiness = useUpdateBusiness();

  const [form, setForm] = useState({
    businessName: "",
    industry: "",
    email: "",
    phone: "",
    address: "",
    timezone: ""
  });

  useEffect(() => {
    if (business) {
      setForm({
        businessName: business.businessName,
        industry: business.industry,
        email: business.email,
        phone: business.phone || "",
        address: business.address || "",
        timezone: business.timezone
      });
    }
  }, [business]);

  const handleSave = () => {
    updateBusiness.mutate({ businessId: BUSINESS_ID, data: form }, {
      onSuccess: () => toast.success("Settings saved successfully"),
      onError: () => toast.error("Failed to save settings")
    });
  };

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your business profile.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Business Profile</CardTitle>
          <CardDescription>This information is used across your application and by the AI receptionist.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Business Name</Label>
              <Input 
                value={form.businessName} 
                onChange={e => setForm({...form, businessName: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <Label>Industry</Label>
              <Input 
                value={form.industry} 
                onChange={e => setForm({...form, industry: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input 
                type="email"
                value={form.email} 
                onChange={e => setForm({...form, email: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input 
                value={form.phone} 
                onChange={e => setForm({...form, phone: e.target.value})} 
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Address</Label>
              <Input 
                value={form.address} 
                onChange={e => setForm({...form, address: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <Label>Timezone</Label>
              <Input 
                value={form.timezone} 
                onChange={e => setForm({...form, timezone: e.target.value})} 
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button onClick={handleSave} disabled={updateBusiness.isPending}>
              {updateBusiness.isPending ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Settings</>}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}