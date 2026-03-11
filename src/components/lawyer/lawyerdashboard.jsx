import { FolderOpen, Clock, AlertTriangle, CheckCircle, TrendingUp, ArrowRight, Scale } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useApp } from "../context/appcontext";
import CaseCharts from "./CaseCharts";
import { StatusPill } from "../ui/StatusPill";

export default function LawyerDashboard({ onSelectCase }) {
  const { cases, user } = useApp();

  const stats = {
    total:    cases.length,
    active:   cases.filter((c) => c.status === "active").length,
    urgent:   cases.filter((c) => c.status === "urgent").length,
    pending:  cases.filter((c) => c.status === "pending").length,
    resolved: cases.filter((c) => c.status === "resolved").length,
  };

  const recentCases = [...cases]
    .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
    .slice(0, 5);

  const upcomingHearings = cases
    .filter((c) => c.nextHearing)
    .sort((a, b) => new Date(a.nextHearing) - new Date(b.nextHearing));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8 max-w-[1200px]">
      {/* Header */}
      <div className="anim anim-1">
        <h1 className="text-[28px] font-display font-semibold text-foreground">
          {greeting}, <span style={{ color: "var(--gold)" }}>{user?.name.replace("Adv. ", "")}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {stats.urgent > 0
            ? `${stats.urgent} urgent case${stats.urgent > 1 ? "s" : ""} require your immediate attention.`
            : `You have ${stats.active} active cases in progress today.`}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 anim anim-2">
        {/* eslint-disable no-unused-vars */}
        {[
          { label: "Total Cases",  value: stats.total,    cls: "stat-gold",   icon: FolderOpen   },
          { label: "Active",       value: stats.active,   cls: "stat-green",  icon: TrendingUp   },
          { label: "Urgent",       value: stats.urgent,   cls: "stat-red",    icon: AlertTriangle },
          { label: "Resolved",     value: stats.resolved, cls: "stat-stone",  icon: CheckCircle  },
        ].map(({ label, value, cls, icon: Icon }) => (
          <div key={label} className={`stat-card ${cls} relative bg-card rounded-xl shadow-card p-5 lift overflow-hidden`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[32px] font-display font-bold text-foreground leading-none">{value}</div>
                <div className="text-xs text-muted-foreground mt-1.5 font-medium">{label}</div>
              </div>
              <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center">
                <Icon className="w-4 h-4 text-stone-500" />
              </div>
            </div>
          </div>
        ))}
        {/* eslint-enable no-unused-vars */}
      </div>

      {/* Pending alert */}
      {stats.pending > 0 && (
        <div className="anim anim-3 rounded-xl p-4 border flex items-center gap-4"
          style={{ background: "var(--gold-pale)", borderColor: "rgba(201,146,43,0.25)" }}>
          <div className="w-10 h-10 rounded-full border flex items-center justify-center shrink-0"
            style={{ background: "rgba(201,146,43,0.12)", borderColor: "rgba(201,146,43,0.3)" }}>
            <Clock className="w-5 h-5" style={{ color: "var(--gold)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm" style={{ color: "#7A4F10" }}>
              {stats.pending} new complaint{stats.pending > 1 ? "s" : ""} awaiting review
            </div>
            <div className="text-xs mt-0.5" style={{ color: "#9A6820" }}>
              Review and accept to begin client representation.
            </div>
          </div>
          <Button variant="outline" size="sm"
            className="shrink-0 border-amber-300 text-amber-800 hover:bg-amber-100 h-8 text-xs">
            Review Now
          </Button>
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 anim anim-4">
        {/* Recent cases */}
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader className="pb-0 flex flex-row items-center justify-between">
            <CardTitle className="text-[15px]">Recent Cases</CardTitle>
            <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1 px-2">
              View all <ArrowRight className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent className="pt-3">
            <div className="space-y-px">
              {recentCases.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectCase(c)}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-stone-50 transition-colors text-left group"
                >
                  {/* Priority stripe */}
                  <div className={`w-1 h-8 rounded-full shrink-0 ${
                    c.status === "urgent"   ? "bg-red-400"    :
                    c.status === "active"   ? "bg-green-400"  :
                    c.status === "pending"  ? "bg-amber-400"  : "bg-stone-300"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-foreground truncate group-hover:text-amber-700 transition-colors">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {c.clientName} · {c.lastUpdated}
                    </div>
                  </div>
                  <StatusPill status={c.status} />
                  <ChevronRightMini />
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming hearings */}
        <Card className="shadow-card">
          <CardHeader className="pb-0">
            <CardTitle className="text-[15px]">Upcoming Hearings</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {upcomingHearings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <Scale className="w-8 h-8 mx-auto mb-2 opacity-20" />
                No hearings scheduled
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingHearings.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectCase(c)}
                    className="w-full text-left group"
                  >
                    <div className="flex gap-3 p-3 rounded-xl border border-border hover:border-amber-200 hover:bg-amber-50/50 transition-all">
                      <div className="w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 border"
                        style={{ background: "var(--gold-pale)", borderColor: "rgba(201,146,43,0.2)" }}>
                        <div className="text-[9px] font-semibold uppercase" style={{ color: "var(--gold)" }}>
                          {new Date(c.nextHearing).toLocaleString("en", { month: "short" })}
                        </div>
                        <div className="text-[18px] font-display font-bold leading-none" style={{ color: "#7A4F10" }}>
                          {new Date(c.nextHearing).getDate()}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0 py-0.5">
                        <div className="text-[12px] font-medium text-foreground truncate group-hover:text-amber-700 transition-colors">
                          {c.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{c.clientName}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Analytics */}
      <div className="anim anim-5">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-[18px] font-display font-semibold">Analytics Overview</h2>
          <div className="flex-1"><Separator /></div>
        </div>
        <CaseCharts />
      </div>
    </div>
  );
}

function ChevronRightMini() {
  return (
    <svg className="w-3.5 h-3.5 text-stone-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}