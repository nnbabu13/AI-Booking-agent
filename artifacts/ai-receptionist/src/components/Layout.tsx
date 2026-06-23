import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  Users, 
  Clock, 
  Briefcase, 
  Bot, 
  MessageSquare, 
  Settings2,
  BarChart3,
  CreditCard,
  Settings
} from "lucide-react";
import { useGetBusiness } from "@workspace/api-client-react";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";

const BUSINESS_ID = 1;

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { setTheme, theme } = useTheme();
  
  const { data: business } = useGetBusiness(BUSINESS_ID, {
    query: { enabled: true }
  });

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/calendar", label: "Calendar", icon: CalendarIcon },
    { href: "/appointments", label: "Appointments", icon: Clock },
    { href: "/customers", label: "Customers", icon: Users },
    { href: "/staff", label: "Staff", icon: Briefcase },
    { href: "/services", label: "Services", icon: Settings2 },
    { href: "/ai-config", label: "AI Config", icon: Bot },
    { href: "/call-simulation", label: "Simulation", icon: MessageSquare },
    { href: "/integrations", label: "Integrations", icon: Settings2 },
    { href: "/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/subscription", label: "Subscription", icon: CreditCard },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary p-2 rounded-lg">
              <Bot className="h-6 w-6" />
            </div>
            <span className="font-bold text-lg tracking-tight">AI Receptionist</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium ${
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-muted-foreground font-mono">Theme</span>
            <div className="flex bg-secondary rounded-full p-1">
              <button 
                onClick={() => setTheme("light")}
                className={`px-2 py-1 text-xs rounded-full ${theme === "light" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
              >
                Light
              </button>
              <button 
                onClick={() => setTheme("dark")}
                className={`px-2 py-1 text-xs rounded-full ${theme === "dark" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
              >
                Dark
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-secondary/50 p-3 rounded-lg">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {business?.businessName?.charAt(0) || "B"}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{business?.businessName || "Loading..."}</p>
              <p className="text-xs text-muted-foreground truncate">{business?.subscriptionPlan || "Pro"} Plan</p>
            </div>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-background/50">
        <div className="max-w-6xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}