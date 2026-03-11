import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useApp } from "../context/appcontext";
import { StatusPill, CategoryTag, PriorityTag } from "../ui/StatusPill";

const FILTERS = ["All", "pending", "active", "urgent", "resolved", "closed"];

export default function CaseList({ onSelectCase }) {
  const { cases, clientCases, user } = useApp();
  const [search, setSearch]           = useState("");
  const [filter, setFilter]           = useState("All");

  const source   = user?.role === "lawyer" ? cases : clientCases;
  const filtered = source.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = c.title.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.clientName.toLowerCase().includes(q);
    const matchStatus = filter === "All" || c.status === filter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5 max-w-[860px]">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 anim anim-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by title, ID, or client…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 bg-white border-stone-200 text-sm focus-visible:ring-gold/30"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap items-center">
          <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all capitalize border
                ${filter === f
                  ? "bg-foreground text-primary-foreground border-foreground shadow-sm"
                  : "bg-white border-stone-200 text-stone-500 hover:border-stone-300 hover:text-stone-700"
                }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-muted-foreground anim anim-2">
        {filtered.length} case{filtered.length !== 1 ? "s" : ""} found
      </p>

      {/* Empty */}
      {filtered.length === 0 && (
        <div className="text-center py-20 text-muted-foreground anim">
          <div className="text-5xl mb-3 opacity-30">📁</div>
          <div className="font-medium text-sm">No cases match your filters</div>
        </div>
      )}

      {/* List */}
      <div className="space-y-2.5">
        {filtered.map((c, i) => (
          <button
            key={c.id}
            onClick={() => onSelectCase(c)}
            className="w-full text-left anim"
            style={{ animationDelay: `${i * 0.04 + 0.1}s` }}
          >
            <Card className="shadow-card lift hover:border-stone-300 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Status stripe */}
                  <div className={`mt-1 w-[3px] h-12 rounded-full shrink-0 ${
                    c.status === "urgent"   ? "bg-red-400"    :
                    c.status === "active"   ? "bg-green-400"  :
                    c.status === "pending"  ? "bg-amber-400"  :
                    c.status === "resolved" ? "bg-stone-400"  : "bg-stone-200"
                  }`} />

                  <div className="flex-1 min-w-0">
                    {/* Tags row */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="text-[10px] font-mono text-muted-foreground bg-stone-100 px-2 py-0.5 rounded">
                        {c.id}
                      </span>
                      <StatusPill status={c.status} />
                      <CategoryTag category={c.category} />
                      <PriorityTag priority={c.priority} />
                    </div>

                    {/* Title */}
                    <h3 className="font-display font-semibold text-[15px] text-foreground truncate leading-snug">
                      {c.title}
                    </h3>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-3 mt-1.5 text-[11px] text-muted-foreground">
                      <span>{c.clientName}</span>
                      <span>·</span>
                      <span>Filed {c.filedDate}</span>
                      <span>·</span>
                      <span>Updated {c.lastUpdated}</span>
                    </div>

                    {/* Lawyer note preview */}
                    {c.lawyerNote && (
                      <p className="text-[11px] mt-2 text-amber-700/70 italic line-clamp-1">
                        "{c.lawyerNote}"
                      </p>
                    )}
                  </div>

                  <svg className="w-4 h-4 text-stone-300 shrink-0 mt-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}