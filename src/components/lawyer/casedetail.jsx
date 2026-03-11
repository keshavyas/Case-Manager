import { useState } from "react";
import {
  ArrowLeft, Calendar, FileText, Paperclip,
  Send, CheckCircle, User, Scale
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useApp } from "../context/AppContext";
import { StatusPill, CategoryTag, PriorityTag } from "../ui/StatusPill";

export default function CaseDetail({ caseData, onBack }) {
  const { user, updateCaseStatus } = useApp();
  const [newStatus, setNewStatus]   = useState(caseData.status);
  const [note, setNote]             = useState("");
  const [saved, setSaved]           = useState(false);

  const handleUpdate = () => {
    if (!note.trim() && newStatus === caseData.status) return;
    updateCaseStatus(caseData.id, {
      status: newStatus,
      lawyerNote: note || caseData.lawyerNote,
      timelineEvent: note
        ? `Lawyer note: "${note.slice(0, 60)}${note.length > 60 ? "…" : ""}"`
        : `Status updated to ${newStatus}`,
    });
    setSaved(true);
    setNote("");
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-[1100px] space-y-6">
      {/* Back + header */}
      <div className="flex items-start gap-4 anim anim-1">
        <Button variant="outline" size="icon"
          onClick={onBack}
          className="mt-1 h-9 w-9 shrink-0 border-stone-200 hover:bg-stone-50 hover:border-stone-300">
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[10px] font-mono text-muted-foreground bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
              {caseData.id}
            </span>
            <StatusPill status={caseData.status} />
            <CategoryTag category={caseData.category} />
            <PriorityTag priority={caseData.priority} />
          </div>

          <h1 className="text-[22px] font-display font-semibold text-foreground leading-tight">
            {caseData.title}
          </h1>

          <div className="flex flex-wrap gap-4 mt-2 text-[12px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{caseData.clientName}</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Filed {caseData.filedDate}</span>
            {caseData.nextHearing && (
              <span className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--gold)" }}>
                <Calendar className="w-3.5 h-3.5" />Next Hearing: {caseData.nextHearing}
              </span>
            )}
          </div>
        </div>
      </div>

      <Separator />

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 anim anim-2">
        {/* Left column */}
        <div className="space-y-4">
          {/* Description */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground leading-relaxed">{caseData.description}</p>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-2">
                <Paperclip className="w-3.5 h-3.5" /> Documents ({caseData.documents?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {caseData.documents?.map((doc) => (
                  <div key={doc}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-100/70 transition-colors group">
                    <FileText className="w-4 h-4 text-stone-400 shrink-0" />
                    <span className="flex-1 text-sm text-foreground">{doc}</span>
                    <button className="text-[11px] text-muted-foreground group-hover:text-amber-700 transition-colors">
                      View →
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">Case Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-6">
                <div className="absolute left-2 top-2 bottom-2 w-px bg-stone-200" />
                <div className="space-y-5">
                  {caseData.timeline.map((item, i) => (
                    <div key={i} className="relative">
                      <div className={`absolute -left-4 top-0 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold border-2 ${
                        item.by === "lawyer"
                          ? "bg-foreground border-foreground text-white"
                          : "border-amber-400 text-amber-700"
                      }`}
                        style={item.by === "client" ? { background: "var(--gold-pale)" } : {}}>
                        {item.by === "lawyer" ? "L" : "C"}
                      </div>
                      <div className="ml-2">
                        <div className="text-[13px] text-foreground">{item.event}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{item.date}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Lawyer's note */}
          {caseData.lawyerNote && (
            <div className="rounded-xl p-4 border"
              style={{ background: "var(--gold-pale)", borderColor: "rgba(201,146,43,0.22)" }}>
              <div className="text-[10px] font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--gold-dark)" }}>
                Lawyer's Note
              </div>
              <p className="text-[13px] leading-relaxed" style={{ color: "#6B4A10" }}>
                {caseData.lawyerNote}
              </p>
            </div>
          )}

          {/* Lawyer update panel */}
          {user?.role === "lawyer" && (
            <Card className="shadow-card border-stone-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-[13px]">Update Case</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                <div>
                  <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest block mb-1.5">
                    Status
                  </label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="h-9 text-sm border-stone-200 focus:ring-gold/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["pending","active","urgent","resolved","closed"].map((s) => (
                        <SelectItem key={s} value={s} className="capitalize text-sm">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest block mb-1.5">
                    Add Note
                  </label>
                  <Textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note for the client…"
                    className="resize-none text-sm border-stone-200 focus-visible:ring-gold/30"
                    rows={4}
                  />
                </div>

                <Button
                  onClick={handleUpdate}
                  className={`w-full h-9 text-sm font-semibold transition-all ${
                    saved
                      ? "bg-green-600 hover:bg-green-600 text-white"
                      : "bg-foreground hover:bg-stone-700 text-primary-foreground"
                  }`}
                >
                  {saved
                    ? <><CheckCircle className="w-4 h-4" /> Saved!</>
                    : <><Send className="w-4 h-4" /> Send Update</>
                  }
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Info card */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[13px]">Case Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "Case ID",      value: caseData.id },
                { label: "Category",     value: caseData.category },
                { label: "Filed",        value: caseData.filedDate },
                { label: "Last Updated", value: caseData.lastUpdated },
                { label: "Client",       value: caseData.clientName },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2 text-[12px] py-1 border-b border-stone-100 last:border-0">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-foreground text-right">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}