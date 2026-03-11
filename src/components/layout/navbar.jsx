import { Bell, Search } from "lucide-react";
import { useApp } from "../context/appcontext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

const VIEW_TITLES = {
  dashboard:   "Dashboard",
  cases:       "Cases",
  analytics:   "Analytics",
  file:        "File a Complaint",
  "case-detail": "Case Detail",
};

export default function Navbar() {
  const { user, activeView, cases } = useApp();
  const alerts = cases.filter((c) => c.status === "urgent" || c.status === "pending").length;

  return (
    <header className="h-[60px] border-b border-border bg-white/85 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
      <div>
        <h2 className="text-base font-display font-semibold text-foreground leading-none">
          {VIEW_TITLES[activeView] || "Dashboard"}
        </h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search cases…"
            className="pl-8 h-8 text-xs w-48 bg-stone-50 border-stone-200 focus-visible:ring-gold/30"
          />
        </div>

        {/* Bell */}
        <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-lg hover:bg-stone-100">
          <Bell className="w-4 h-4 text-muted-foreground" />
          {alerts > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-[9px] font-bold rounded-full flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg,#E87060,#C0432C)" }}>
              {alerts}
            </span>
          )}
        </Button>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Avatar */}
        <div className="flex items-center gap-2.5">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="text-[11px] font-bold text-[#1C1916]"
              style={{ background: "linear-gradient(135deg,#E8B84B,#C9922B)" }}>
              {user?.initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <div className="text-[12px] font-semibold text-foreground leading-none">{user?.name}</div>
            <div className="text-[10px] text-muted-foreground capitalize mt-0.5">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}