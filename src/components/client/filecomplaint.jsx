import { useState } from "react";
import { Upload, Send, CheckCircle, X, FileText, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useApp } from "../context/AppContext";

const CATEGORIES = ["Civil","Criminal","Family","Labour","Consumer","Corporate","Other"];
const PRIORITIES  = [
  { value: "low",    label: "Low — No urgency" },
  { value: "medium", label: "Medium — Moderate urgency" },
  { value: "high",   label: "High — Urgent attention needed" },
];

export default function FileComplaint({ onSuccess }) {
  const { fileComplaint } = useApp();
  const [form, setForm]   = useState({ title: "", category: "Civil", priority: "medium", description: "", documents: [] });
  const [docInput, setDocInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [newCase, setNewCase]   = useState(null);
  const [loading, setLoading]   = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const addDoc = () => {
    if (!docInput.trim()) return;
    set("documents", [...form.documents, docInput.trim()]);
    setDocInput("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.description) return;
    setLoading(true);
    setTimeout(() => {
      setNewCase(fileComplaint(form));
      setSubmitted(true);
      setLoading(false);
    }, 900);
  };

  /* ── Success screen ── */
  if (submitted && newCase) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] anim">
        <Card className="max-w-sm w-full shadow-deep border-stone-200">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
              style={{ background: "#F0F7EC", border: "2px solid #B4D4A0" }}>
              <CheckCircle className="w-8 h-8" style={{ color: "#3D6B2C" }} />
            </div>
            <h2 className="text-[20px] font-display font-semibold text-foreground mb-2">
              Complaint Submitted
            </h2>
            <p className="text-muted-foreground text-sm mb-5">
              Your case has been received. A lawyer will review it and get back to you.
            </p>

            <div className="rounded-xl p-4 mb-6 border"
              style={{ background: "var(--gold-pale)", borderColor: "rgba(201,146,43,0.22)" }}>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Case Number</div>
              <div className="text-[18px] font-mono font-bold" style={{ color: "#7A4F10" }}>{newCase.id}</div>
              <div className="text-xs text-muted-foreground mt-1">{form.title}</div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline"
                onClick={() => { setSubmitted(false); setForm({ title: "", category: "Civil", priority: "medium", description: "", documents: [] }); }}
                className="flex-1 h-9 border-stone-200 hover:bg-stone-50 text-sm">
                File Another
              </Button>
              <Button
                onClick={onSuccess}
                className="flex-1 h-9 bg-foreground hover:bg-stone-700 text-primary-foreground text-sm font-semibold">
                View Cases
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div className="max-w-[640px] anim">
      <div className="mb-6 anim anim-1">
        <h1 className="text-[24px] font-display font-semibold">File a Complaint</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Provide accurate details to help your lawyer understand your situation.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Case details */}
        <Card className="shadow-card anim anim-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">Case Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[12px] font-medium">Case Title <span className="text-red-400">*</span></Label>
              <Input
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Property dispute with neighbour over boundary wall"
                className="h-9 text-sm border-stone-200 focus-visible:ring-gold/30"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[12px] font-medium">Category <span className="text-red-400">*</span></Label>
                <Select value={form.category} onValueChange={(v) => set("category", v)}>
                  <SelectTrigger className="h-9 text-sm border-stone-200 focus:ring-gold/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="text-sm">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[12px] font-medium">Priority</Label>
                <Select value={form.priority} onValueChange={(v) => set("priority", v)}>
                  <SelectTrigger className="h-9 text-sm border-stone-200 focus:ring-gold/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value} className="text-sm">{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[12px] font-medium">
                Full Description <span className="text-red-400">*</span>
              </Label>
              <Textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Describe the issue in full detail — include dates, parties involved, prior attempts at resolution, and your desired outcome…"
                className="resize-none text-sm border-stone-200 focus-visible:ring-gold/30 min-h-[140px]"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Documents */}
        <Card className="shadow-card anim anim-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-2">
              <FileText className="w-3.5 h-3.5" /> Supporting Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="border-2 border-dashed border-stone-200 rounded-xl p-5 text-center text-muted-foreground hover:border-stone-300 transition-colors">
              <Upload className="w-7 h-7 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">Drop files here</p>
              <p className="text-xs text-muted-foreground mt-1">or type document names below</p>
            </div>

            <div className="flex gap-2">
              <Input
                value={docInput}
                onChange={(e) => setDocInput(e.target.value)}
                placeholder="e.g. Sale_Deed.pdf"
                className="h-9 text-sm border-stone-200 focus-visible:ring-gold/30"
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addDoc())}
              />
              <Button type="button" variant="outline" onClick={addDoc}
                className="h-9 px-4 border-stone-200 hover:bg-stone-50 text-sm shrink-0">
                Add
              </Button>
            </div>

            {form.documents.length > 0 && (
              <div className="space-y-1.5">
                {form.documents.map((doc, i) => (
                  <div key={i} className="flex items-center gap-2.5 px-3 py-2 bg-stone-50 rounded-lg border border-stone-200">
                    <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="flex-1 text-[13px] text-foreground">{doc}</span>
                    <button type="button" onClick={() => set("documents", form.documents.filter((_, j) => j !== i))}
                      className="text-stone-300 hover:text-red-400 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Confidentiality note */}
        <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl border border-stone-200 bg-stone-50/60 anim anim-4">
          <Shield className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <p className="text-[12px] text-muted-foreground leading-relaxed">
            All information is strictly confidential and protected under attorney–client privilege. Your details will only be shared with your assigned advocate.
          </p>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-foreground hover:bg-stone-700 text-primary-foreground font-semibold text-sm anim anim-5"
        >
          {loading
            ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <><Send className="w-4 h-4 mr-2" /> Submit Complaint</>}
        </Button>
      </form>
    </div>
  );
}