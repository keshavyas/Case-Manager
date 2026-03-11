import {
  Scale, LayoutDashboard, FolderOpen, FilePlus,
  ClipboardList, BarChart3, LogOut, ChevronRight
} from "lucide-react";
import { useApp } from "../context/appcontext";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const LAWYER_NAV = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "cases",     icon: FolderOpen,      label: "All Cases" },
  { id: "analytics", icon: BarChart3,       label: "Analytics" },
];

const CLIENT_NAV = [
  { id: "dashboard", icon: LayoutDashboard, label: "My Dashboard" },
  { id: "file",      icon: FilePlus,        label: "File Complaint" },
  { id: "cases",     icon: ClipboardList,   label: "My Cases" },
];

export default function Sidebar() {
  const { user, logout, activeView, setActiveView, cases } = useApp();
  const nav = user?.role === "lawyer" ? LAWYER_NAV : CLIENT_NAV;
  const pendingCount = cases.filter((c) => c.status === "pending").length;

  return (
    <aside className="sidebar w-[228px] min-h-screen flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-5 pt-7 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gold/12 border border-gold/25 flex items-center justify-center">
            <Scale className="w-4 h-4 text-gold-light" />
          </div>
          <div>
            <div className="text-white font-display text-[17px] font-semibold leading-none tracking-wide">Demo-Case</div>
            <div className="text-white/25 text-[9px] uppercase tracking-[0.18em] mt-1">
              {user?.role === "lawyer" ? "Advocate Portal" : "Client Portal"}
            </div>
          </div>
        </div>
      </div>

      <div className="gold-rule mx-5 mb-4" />

      {/* User card */}
      <div className="mx-3 mb-5 px-3 py-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm font-bold text-[#1C1916]"
            style={{ background: "linear-gradient(135deg, #E8B84B, #C9922B)" }}>
            {user?.initials}
          </div>
          <div className="min-w-0">
            <div className="text-white/85 text-[13px] font-medium truncate leading-tight">{user?.name}</div>
            <div className="text-white/30 text-[11px] truncate mt-0.5 capitalize">{user?.role}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        <div className="text-white/20 text-[9px] uppercase tracking-[0.2em] px-3 mb-2">Menu</div>
        {/* eslint-disable no-unused-vars */}
        {nav.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            className={`nav-item ${activeView === id ? "active" : ""}`}
          >
            <Icon className={`nav-icon w-[15px] h-[15px] shrink-0 transition-colors ${activeView === id ? "text-gold-light" : "text-white/35"}`} />
            <span className="flex-1">{label}</span>
            {id === "cases" && user?.role === "lawyer" && pendingCount > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-[#1C1916]"
                style={{ background: "linear-gradient(135deg,#E8B84B,#C9922B)" }}>
                {pendingCount}
              </span>
            )}
            {activeView === id && <ChevronRight className="w-3 h-3 text-gold/50" />}
          </button>
        ))}
        {/* eslint-enable no-unused-vars */}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-6 space-y-2">
        <div className="gold-rule mb-4" />
        {user?.role === "lawyer" && (
          <div className="px-3 py-2 mb-2">
            <div className="text-white/20 text-[9px] uppercase tracking-[0.18em] mb-1">Bar Registration</div>
            <div className="text-white/35 text-[11px] font-mono">{user?.bar}</div>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={logout}
          className="nav-item hover:text-red-400 hover:bg-red-500/8 w-full justify-start font-medium text-[13px] h-auto px-3 py-2.5 text-white/48"
        >
          <LogOut className="w-[15px] h-[15px]" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}