"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { COMPANY } from "@/data/company";

export default function PosterGenerator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [badge, setBadge] = useState("FEATURED OFFER");
  const [headline, setHeadline] = useState("Securing Spaces. Powering Progress.");
  const [subtext, setSubtext] = useState(
    "Verified ICT, Solar, Biometric & Engineering Solutions across Kakamega & Kenya."
  );
  const [priceTag, setPriceTag] = useState("");
  const [cta, setCta] = useState("Call / WhatsApp Today");

  const drawPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#17152B");
    bg.addColorStop(0.55, "#23194B");
    bg.addColorStop(1, "#0B3A75");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle accent glows
    const g1 = ctx.createRadialGradient(880, 180, 40, 880, 180, 420);
    g1.addColorStop(0, "rgba(124, 58, 237, 0.45)");
    g1.addColorStop(1, "rgba(124, 58, 237, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(180, 900, 40, 180, 900, 380);
    g2.addColorStop(0, "rgba(16, 185, 129, 0.35)");
    g2.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Top bar accent
    const bar = ctx.createLinearGradient(0, 0, W, 0);
    bar.addColorStop(0, "#7C3AED");
    bar.addColorStop(0.5, "#087CFF");
    bar.addColorStop(1, "#10B981");
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, W, 16);

    // Brand name
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(COMPANY.name, 80, 125);
    ctx.fillStyle = "#6EE7B7";
    ctx.font = "600 20px sans-serif";
    ctx.fillText(COMPANY.tagline, 80, 160);

    // Badge
    ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, 260, Math.max(240, badge.length * 16 + 50), 54, 27);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6EE7B7";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(badge.toUpperCase(), 110, 295);

    // Word-wrap helper
    const wrapText = (text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(" ");
      let line = "";
      let curY = y;
      for (let i = 0; i < words.length; i++) {
        const test = line + words[i] + " ";
        if (ctx.measureText(test).width > maxWidth && i > 0) {
          ctx.fillText(line.trim(), x, curY);
          line = words[i] + " ";
          curY += lineHeight;
        } else {
          line = test;
        }
      }
      ctx.fillText(line.trim(), x, curY);
      return curY + lineHeight;
    };

    // Headline
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 74px sans-serif";
    const afterHeadline = wrapText(headline, 80, 420, 920, 88);

    // Subtext
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "400 32px sans-serif";
    let afterSub = wrapText(subtext, 80, afterHeadline + 20, 900, 46);

    // Optional price pill
    if (priceTag.trim()) {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(80, afterSub + 30, Math.max(280, priceTag.length * 26 + 80), 86, 20);
      ctx.fill();
      ctx.fillStyle = "#7C3AED";
      ctx.font = "bold 44px sans-serif";
      ctx.fillText(priceTag.trim(), 116, afterSub + 88);
      afterSub += 130;
    }

    // CTA button
    ctx.fillStyle = bar;
    ctx.beginPath();
    ctx.roundRect(80, 820, Math.max(360, cta.length * 20 + 100), 80, 18);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(cta, 120, 871);

    // Footer contact strip
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(0, 945, W, 135);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(`📞 ${COMPANY.contact.primaryPhone}  |  WhatsApp: ${COMPANY.contact.whatsappDisplay}`, 80, 1000);
    ctx.fillStyle = "#93C5FD";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("🌐 https://gelwohq.co.ke  •  Kakamega County, Kenya", 80, 1042);

    // Draw official logo if loaded
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(880, 72, 120, 120, 22);
      ctx.fill();
      ctx.drawImage(img, 892, 84, 96, 96);
      ctx.restore();
    };
    img.src = "/gelwo-logo.svg";
  };

  useEffect(() => {
    drawPoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badge, headline, subtext, priceTag, cta]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `gelwo-poster-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-3 text-xs">
        <h3 className="font-display font-bold text-base text-brand-navy">
          Free Built-In Branded Poster Studio (1080×1080 PNG)
        </h3>
        <input
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          placeholder="Badge (e.g. FEATURED OFFER)"
          className="w-full px-3 py-2 rounded-xl border border-slate-200"
        />
        <input
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Main Headline"
          className="w-full px-3 py-2 rounded-xl border border-slate-200"
        />
        <textarea
          rows={3}
          value={subtext}
          onChange={(e) => setSubtext(e.target.value)}
          placeholder="Description / Key Benefit"
          className="w-full px-3 py-2 rounded-xl border border-slate-200"
        />
        <input
          value={priceTag}
          onChange={(e) => setPriceTag(e.target.value)}
          placeholder="Optional Verified Price (e.g. KSh 24,500)"
          className="w-full px-3 py-2 rounded-xl border border-slate-200"
        />
        <input
          value={cta}
          onChange={(e) => setCta(e.target.value)}
          placeholder="Call to Action (e.g. Order Now)"
          className="w-full px-3 py-2 rounded-xl border border-slate-200"
        />
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={drawPoster}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-brand-navy font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Preview
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-brand-gradient text-white font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Download PNG Poster
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="w-full max-w-[380px] aspect-square rounded-2xl border border-slate-200 shadow-lg"
        />
      </div>
    </div>
  );
}
