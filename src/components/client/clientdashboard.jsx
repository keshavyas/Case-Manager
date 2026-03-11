import { FilePlus, FolderOpen, Clock, CheckCircle, ArrowRight, Scale } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useApp } from "../context/appcontext";
import { StatusPill } from "../ui/StatusPill";

export default function ClientDashboard({ onFileComplaint, onSelectCase, onViewCases }) {
  const { clientCases, user } = useApp();

  const stats = {
    total:    clientCases.length,
    active:   clientCases.filter((c) => c.status === "active" || c.status === "urgent").length,
    pending:  clientCases.filter((c) => c.status === "pending").length,
    resolved: clientCases.filter((c) => c.status === "resolved" || c.status === "closed").length,
  };

  const recent = [...clientCases]
    .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
    .slice(0, 4);

  return (
    <div className="space-y-7 max-w-[900px]">
      {/* Greeting */}
      <div className="anim anim-1">
        <h1 className="text-[26px] font-display font-semibold text-foreground">
          Welcome, <span style={{ color: "var(--gold)" }}>{user?.name.split(" ")[0]}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {stats.total === 0
            ? "You have no cases yet. File a complaint to get started."
            : `${stats.active} case${stats.active !== 1 ? "s" : ""} in progress · ${stats.pending} pending review`}
        </p>
      </div>

      {/* CTA banner */}
      <div className="anim anim-2 rounded-xl p-5 border flex items-center gap-5"
        style={{ background: "linear-gradient(135deg, var(--gold-pale) 0%, #FFF9F0 100%)", borderColor: "rgba(201,146,43,0.2)" }}>
        <div className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
          style={{ background: "rgba(201,146,43,0.12)", borderColor: "rgba(201,146,43,0.25)" }}>
          <FilePlus className="w-6 h-6" style={{ color: "var(--gold)" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[15px]" style={{ color: "#7A4F10" }}>File a New Complaint</div>
          <div className="text-xs mt-0.5" style={{ color: "#9A6820" }}>
            Submit your case with documents. Our lawyers will review and respond promptly.
          </div>
        </div>
        <Button
          onClick={onFileComplaint}
          className="shrink-0 bg-foreground hover:bg-stone-700 text-primary-foreground h-9 text-sm font-semibold">
          Get Started <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 anim anim-3">
        {/* eslint-disable no-unused-vars */}
        {[
          { label: "Total Cases",  value: stats.total,    cls: "stat-gold",  icon: FolderOpen  },
          { label: "In Progress",  value: stats.active,   cls: "stat-green", icon: Clock       },
          { label: "Resolved",     value: stats.resolved, cls: "stat-stone", icon: CheckCircle },
        ].map(({ label, value, cls, icon: Icon }) => (
          <div key={label} className={`stat-card ${cls} relative bg-card rounded-xl shadow-card p-5 lift overflow-hidden`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[30px] font-display font-bold text-foreground leading-none">{value}</div>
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

      {/* Recent cases */}
      {recent.length > 0 && (
        <div className="anim anim-4">
          <Card className="shadow-card">
            <CardHeader className="pb-0 flex flex-row items-center justify-between">
              <CardTitle className="text-[15px]">My Recent Cases</CardTitle>
              <Button variant="ghost" size="sm" onClick={onViewCases}
                className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1 px-2">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="space-y-px">
                {recent.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectCase(c)}
                    className="w-full flex items-start gap-3 px-3 py-3.5 rounded-lg hover:bg-stone-50 transition-colors text-left group"
                  >
                    <div className={`mt-1 w-[3px] h-10 rounded-full shrink-0 ${
                      c.status === "urgent"  ? "bg-red-400"   :
                      c.status === "active"  ? "bg-green-400" :
                      c.status === "pending" ? "bg-amber-400" : "bg-stone-300"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono text-muted-foreground">{c.id}</span>
                        <StatusPill status={c.status} />
                      </div>
                      <div className="text-[13px] font-medium text-foreground truncate group-hover:text-amber-700 transition-colors">
                        {c.title}
                      </div>
                      {c.lawyerNote && (
                        <div className="mt-1.5 text-[11px] italic px-2 py-1 rounded"
                          style={{ color: "#7A5010", background: "var(--gold-pale)" }}>
                          Lawyer: "{c.lawyerNote.slice(0, 80)}{c.lawyerNote.length > 80 ? "…" : ""}"
                        </div>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground shrink-0 mt-1">{c.lastUpdated}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty state */}
      {stats.total === 0 && (
        <div className="text-center py-16 anim">
          <Scale className="w-10 h-10 mx-auto mb-3 text-stone-300" />
          <h3 className="font-display font-semibold text-lg mb-2">No Cases Yet</h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
            File your first complaint and our advocates will begin working on your case.
          </p>
          <Button
            onClick={onFileComplaint}
            className="bg-foreground hover:bg-stone-700 text-primary-foreground h-10 px-6 font-semibold">
            <FilePlus className="w-4 h-4 mr-2" /> File Complaint
          </Button>
        </div>
      )}
    </div>
  );
}