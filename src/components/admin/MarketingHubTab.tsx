"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Trash2,
  Copy,
  PauseCircle,
  PlayCircle,
  Calendar,
  Share2,
  Palette,
  BarChart3,
  Loader2,
  Send,
  Image as ImageIcon,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { COMPANY } from "@/data/company";
import PosterGenerator from "@/components/admin/PosterGenerator";
import {
  CAMPAIGN_OBJECTIVES,
  MarketingContentItem,
  MarketingPlatform,
  MarketingStatus,
  PLATFORM_LABELS,
} from "@/data/marketing";

const STORAGE_KEY = "gelwo_marketing_content_v1";
const PAUSE_KEY = "gelwo_marketing_paused_v1";

const ALL_PLATFORMS: MarketingPlatform[] = [
  "instagram",
  "facebook",
  "tiktok",
  "whatsapp",
  "linkedin",
];

export default function MarketingHubTab() {
  const { catalogProducts, catalogServices } = useStore();
  const [subView, setSubView] = useState<
    "studio" | "poster" | "approvals" | "calendar" | "connections" | "analytics" | "brand"
  >("studio");
  const [publishNotice, setPublishNotice] = useState<Record<string, string>>({});
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const [paused, setPaused] = useState(false);
  const [items, setItems] = useState<MarketingContentItem[]>([]);
  const [objective, setObjective] = useState(CAMPAIGN_OBJECTIVES[0]);
  const [targetAudience, setTargetAudience] = useState(
    "Businesses, schools, NGOs & homeowners in Kakamega & Kenya"
  );
  const [selectedItem, setSelectedItem] = useState("");
  const [customDetails, setCustomDetails] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<MarketingPlatform[]>([
    "instagram",
    "facebook",
    "whatsapp",
    "linkedin",
    "tiktok",
  ]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
      const p = localStorage.getItem(PAUSE_KEY);
      if (p) setPaused(JSON.parse(p));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    try {
      localStorage.setItem(PAUSE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const togglePlatform = (p: MarketingPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPlatforms.length === 0) {
      setGenError("Select at least one social media platform.");
      return;
    }
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch("/api/marketing/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          objective,
          targetAudience,
          itemName: selectedItem || COMPANY.name,
          itemDetails: customDetails,
          platforms: selectedPlatforms,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setGenError(data?.error || "Could not generate content. Check GEMINI_API_KEY in Vercel.");
        return;
      }
      const created: MarketingContentItem[] = (data.items || []).map(
        (raw: Record<string, unknown>, idx: number) => ({
          id: `mkt-${Date.now()}-${idx}`,
          platform: (raw.platform as MarketingPlatform) || "instagram",
          contentType: (raw.contentType as MarketingContentItem["contentType"]) || "post",
          title: String(raw.title || "Campaign Post"),
          caption: String(raw.caption || ""),
          hashtags: String(raw.hashtags || ""),
          cta: String(raw.cta || ""),
          visualPrompt: raw.visualPrompt ? String(raw.visualPrompt) : undefined,
          scheduledFor: new Date(Date.now() + (idx + 1) * 3600 * 1000).toISOString().slice(0, 16),
          status: "Awaiting Approval",
          createdAt: new Date().toISOString(),
        })
      );
      setItems((prev) => [...created, ...prev]);
      setSubView("approvals");
    } catch {
      setGenError("Network error while reaching AI Marketing Engine.");
    } finally {
      setGenerating(false);
    }
  };

  const updateStatus = (id: string, status: MarketingStatus) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
  };

  const approveAll = () => {
    setItems((prev) =>
      prev.map((it) =>
        it.status === "Awaiting Approval" || it.status === "Generated"
          ? { ...it, status: "Approved" }
          : it
      )
    );
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const copyPost = (it: MarketingContentItem) => {
    const text = `${it.caption}\n\n${it.cta}\n\n${it.hashtags}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(it.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const publishNow = async (it: MarketingContentItem) => {
    setPublishingId(it.id);
    setPublishNotice((prev) => ({ ...prev, [it.id]: "" }));
    try {
      const res = await fetch("/api/marketing/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: it.platform,
          caption: it.caption,
          hashtags: it.hashtags,
          cta: it.cta,
          paused,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        updateStatus(it.id, "Published");
        setPublishNotice((prev) => ({
          ...prev,
          [it.id]: `Published successfully (Ref: ${data.externalId || "OK"}).`,
        }));
      } else {
        updateStatus(it.id, "Failed");
        setPublishNotice((prev) => ({
          ...prev,
          [it.id]: data?.error || "Publish failed. Check platform credentials.",
        }));
      }
    } catch {
      updateStatus(it.id, "Failed");
      setPublishNotice((prev) => ({
        ...prev,
        [it.id]: "Network error while publishing.",
      }));
    } finally {
      setPublishingId(null);
    }
  };

  const pendingCount = items.filter((i) => i.status === "Awaiting Approval").length;
  const approvedCount = items.filter((i) => i.status === "Approved" || i.status === "Scheduled").length;
  const publishedCount = items.filter((i) => i.status === "Published").length;
  const rejectedCount = items.filter((i) => i.status === "Rejected" || i.status === "Failed").length;

  return (
    <div className="space-y-5">
      {/* Top Bar + Emergency Pause */}
      <div className="bg-brand-navy text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-emerald">
            Centralised AI Marketing Department
          </span>
          <h2 className="font-display font-bold text-xl">
            GELWO Marketing Hub
          </h2>
        </div>
        <button
          type="button"
          onClick={togglePause}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            paused
              ? "bg-emerald-500 text-brand-navy"
              : "bg-red-500/90 text-white hover:bg-red-600"
          }`}
        >
          {paused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
          {paused ? "Resume All Publishing" : "Emergency Pause All"}
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "studio", label: "AI Content Studio", icon: Sparkles },
          { id: "poster", label: "Poster Studio (Free)", icon: ImageIcon },
          { id: "approvals", label: `Approval Centre (${pendingCount})`, icon: CheckCircle2 },
          { id: "calendar", label: "Content Calendar", icon: Calendar },
          { id: "connections", label: "Social Connections", icon: Share2 },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
          { id: "brand", label: "Brand Assets", icon: Palette },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id as typeof subView)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                subView === tab.id
                  ? "bg-brand-gradient text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-brand-violet"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* AI Content Studio */}
      {subView === "studio" && (
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4"
        >
          <h3 className="font-display font-bold text-base text-brand-navy">
            Generate Platform-Specific Campaign Drafts (Gemini AI + Live Database)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="">General GELWO Brand Awareness</option>
              <optgroup label="Products">
                {catalogProducts.map((p) => (
                  <option key={p.id} value={`Product: ${p.name}`}>
                    Product: {p.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Services">
                {catalogServices.map((s) => (
                  <option key={s.slug} value={`Service: ${s.title}`}>
                    Service: {s.title}
                  </option>
                ))}
              </optgroup>
            </select>
            <select
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {CAMPAIGN_OBJECTIVES.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <input
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="Target Audience"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
          />
          <textarea
            rows={2}
            value={customDetails}
            onChange={(e) => setCustomDetails(e.target.value)}
            placeholder="Optional verified notes, promo details, or seasonal angle..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            {ALL_PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => togglePlatform(p)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  selectedPlatforms.includes(p)
                    ? "bg-brand-navy text-white border-brand-navy"
                    : "bg-brand-cloud text-slate-600 border-slate-200"
                }`}
              >
                {PLATFORM_LABELS[p]}
              </button>
            ))}
          </div>
          {genError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-brand-red font-semibold">
              {genError}
            </div>
          )}
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? "Generating Campaign..." : "Generate AI Marketing Drafts"}
          </button>
        </form>
      )}

      {/* Free Built-in Poster Studio */}
      {subView === "poster" && <PosterGenerator />}

      {/* Approval Centre */}
      {subView === "approvals" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-base text-brand-navy">
              Approval Centre ({items.length} drafts)
            </h3>
            {pendingCount > 0 && (
              <button
                type="button"
                onClick={approveAll}
                className="px-3.5 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
              >
                Approve All Pending ({pendingCount})
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="text-xs text-slate-500">
              No drafts yet. Use the AI Content Studio tab to generate campaign posts.
            </p>
          ) : (
            <div className="space-y-3">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-brand-navy text-white text-[10px] font-bold">
                        {PLATFORM_LABELS[it.platform] || it.platform}
                      </span>
                      <strong className="text-brand-navy">{it.title}</strong>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold">
                      {it.status}
                    </span>
                  </div>
                  <p className="text-slate-700 whitespace-pre-line">{it.caption}</p>
                  {it.cta && (
                    <div className="text-brand-violet font-semibold">CTA: {it.cta}</div>
                  )}
                  {it.hashtags && (
                    <div className="text-[11px] text-slate-500">{it.hashtags}</div>
                  )}
                  {it.visualPrompt && (
                    <div className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600">
                      <strong>Poster / Visual Brief:</strong> {it.visualPrompt}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateStatus(it.id, "Approved")}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(it.id, "Rejected")}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-100 text-amber-900 font-semibold"
                    >
                      <XCircle className="w-3 h-3" /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => copyPost(it)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-slate-300 text-brand-navy font-semibold"
                    >
                      <Copy className="w-3 h-3" /> {copiedId === it.id ? "Copied!" : "Copy Post"}
                    </button>
                    {it.status === "Approved" && (
                      <button
                        type="button"
                        disabled={publishingId === it.id || paused}
                        onClick={() => publishNow(it)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-navy text-white font-semibold disabled:opacity-50"
                      >
                        <Send className="w-3 h-3" />
                        {publishingId === it.id ? "Publishing..." : "Publish Now"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteItem(it.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-red-200 text-brand-red font-semibold"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                  {publishNotice[it.id] && (
                    <div
                      className={`p-2 rounded-lg text-[11px] font-semibold ${
                        it.status === "Published"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-red-50 text-brand-red border border-red-200"
                      }`}
                    >
                      {publishNotice[it.id]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Calendar */}
      {subView === "calendar" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-3">
          <h3 className="font-display font-bold text-base text-brand-navy">
            Smart Content Calendar
          </h3>
          {items.length === 0 ? (
            <p className="text-xs text-slate-500">No scheduled posts yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="p-3 rounded-xl bg-brand-cloud border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <strong>{PLATFORM_LABELS[it.platform] || it.platform}</strong> — {it.title} ({it.status})
                  </div>
                  <input
                    type="datetime-local"
                    value={it.scheduledFor || ""}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x) =>
                          x.id === it.id ? { ...x, scheduledFor: e.target.value, status: "Scheduled" } : x
                        )
                      )
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Social Connections */}
      {subView === "connections" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-3">
          <h3 className="font-display font-bold text-base text-brand-navy">
            Social Media &amp; Communication Channels
          </h3>
          <p className="text-xs text-slate-600">
            Official OAuth publishing is disabled until you add authorised platform API keys. Until then, approve drafts in the Approval Centre and use <strong>Copy Post</strong> for safe manual publishing.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {[
              { name: "Instagram", req: "Meta Graph API OAuth" },
              { name: "Facebook", req: "Meta Graph API OAuth" },
              { name: "TikTok", req: "TikTok Content Posting API" },
              { name: "WhatsApp Business", req: "Manual status copy / approved templates" },
              { name: "LinkedIn", req: "LinkedIn Marketing API OAuth" },
            ].map((ch) => (
              <div key={ch.name} className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-1">
                <div className="font-bold text-brand-navy">{ch.name}</div>
                <div className="text-[11px] text-amber-700 font-semibold">Manual Workflow Active</div>
                <div className="text-[11px] text-slate-500">{ch.req}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics */}
      {subView === "analytics" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4">
          <h3 className="font-display font-bold text-base text-brand-navy">
            Marketing Analytics (Verified Counts Only)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total Drafts", val: items.length },
              { label: "Pending Approval", val: pendingCount },
              { label: "Approved / Scheduled", val: approvedCount },
              { label: "Published / Rejected", val: `${publishedCount} / ${rejectedCount}` },
            ].map((k) => (
              <div key={k.label} className="p-4 rounded-xl bg-brand-cloud border border-slate-200">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  {k.label}
                </div>
                <div className="font-display font-bold text-xl text-brand-navy mt-1">{k.val}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            External reach, impressions, likes, and attributed sales will populate here automatically once official social platform APIs are connected.
          </p>
        </div>
      )}

      {/* Brand Assets */}
      {subView === "brand" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4 text-xs">
          <h3 className="font-display font-bold text-base text-brand-navy">
            Official GELWO Brand Assets
          </h3>
          <div className="flex items-center gap-4">
            <img
              src="/gelwo-logo.svg"
              alt="GELWO Logo"
              className="w-16 h-16 p-2 rounded-xl border border-slate-200 bg-white object-contain"
            />
            <div>
              <div className="font-display font-bold text-base text-brand-navy">{COMPANY.name}</div>
              <div className="text-brand-violet font-semibold">{COMPANY.tagline}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { name: "Violet", hex: "#7C3AED" },
              { name: "Azure Blue", hex: "#087CFF" },
              { name: "Emerald Green", hex: "#10B981" },
              { name: "Navy", hex: "#17152B" },
              { name: "Red Accent", hex: "#EF4444" },
            ].map((c) => (
              <div key={c.name} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="w-4 h-4 rounded-full" style={{ background: c.hex }} />
                <span>{c.name} ({c.hex})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
