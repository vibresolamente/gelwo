"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, X, Send, Sparkles, MessageCircle, Volume2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { COMPANY, formatKES } from "@/data/company";
import { useStore } from "@/context/StoreContext";

type ChatMsg = {
  id: string;
  sender: "ai" | "user";
  text: string;
  needsEscalation?: boolean;
};

const VOICE_WELCOME_TEXT =
  "WELCOME TO GELWO TECHNOLOGIES, Securing Spaces. Powering Progress. Connecting Technology";

const WELCOME_MSG: ChatMsg = {
  id: "welcome-1",
  sender: "ai",
  text: `Welcome to ${COMPANY.name}! 👋 Securing Spaces. Powering Progress. Connecting Technology. I'm your GELWO AI Assistant. How can I help you today?`,
};

function speakWelcome() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(VOICE_WELCOME_TEXT);
    utterance.volume = 1;
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.lang = "en-US";
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en/i.test(v.lang) && /natural|google|microsoft|samantha/i.test(v.name)) ||
      voices.find((v) => /en/i.test(v.lang));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

function getAiReply(input: string): string {
  const q = input.toLowerCase().trim();
  if (/^(hi|hello|hey|habari|mambo|niaje|sasa|good\s*(morning|afternoon|evening)|greetings)[!.?,\s]*$/.test(q)) {
    return `Hi! Welcome to ${COMPANY.name}! 👋 Securing Spaces. Powering Progress. Connecting Technology. How can I help you today?`;
  }
  if (q.includes("product") || q.includes("store") || q.includes("buy") || q.includes("price")) {
    return "You can browse our verified ICT, biometric, solar, electrical, stationery, and branded products in the Products / Store page. Prices are listed in Kenyan Shillings (KES).";
  }
  if (q.includes("service") || q.includes("install") || q.includes("cctv") || q.includes("solar")) {
    return "We offer 10 specialized service divisions including ICT solutions, biometric security, electrical works, solar installations, software builds, and maintenance SLAs. Visit the Services page to request a service!";
  }
  if (q.includes("quote") || q.includes("quotation") || q.includes("lpo")) {
    return "For formal KES quotations or bulk institutional LPO orders, head over to Contact → Request Quotation, or message us on WhatsApp for a fast response.";
  }
  if (q.includes("contact") || q.includes("location") || q.includes("phone") || q.includes("where") || q.includes("hours")) {
    return `We are located at Old National Housing, Lwande Apartment, Door 52, along Kisumu–Kakamega Highway. Call us on ${COMPANY.contact.primaryPhone} / ${COMPANY.contact.secondaryPhone} or WhatsApp ${COMPANY.contact.whatsappDisplay}.`;
  }
  if (q.includes("portal") || q.includes("account") || q.includes("track") || q.includes("order")) {
    return "Log in to the Customer Portal to track your product orders, service requests, quotations, invoices, delivery notes, and return requests in real time.";
  }
  return "Thank you for reaching out to GELWO Technologies! You can explore our Products, Services, request a KES Quotation, or chat with our team directly on WhatsApp.";
}

export default function AiWelcomeWidget() {
  const {
    catalogProducts,
    catalogServices,
    deliveryTariffs,
    orders,
    serviceRequests,
    quotes,
    customer,
    submitEnquiry,
  } = useStore();
  const [open, setOpen] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([WELCOME_MSG]);
  const [escalatedRef, setEscalatedRef] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const spokenRef = useRef(false);

  const solveRealtime = (raw: string): { text: string; needsEscalation?: boolean } => {
    const q = raw.toLowerCase().trim();

    // 1. Live Order / Service / Quote Reference Lookup
    const refMatch = raw.toUpperCase().match(/GLW-(?:ORD|SRV|QT|ENQ|RET)-[A-Z0-9]+/);
    if (refMatch) {
      const ref = refMatch[0];
      const ord = orders.find((o) => o.orderRef.toUpperCase() === ref);
      if (ord) {
        return {
          text: `Order ${ord.orderRef} status: "${ord.status}". Total: ${formatKES(ord.totalKES)} (Delivery: ${formatKES(ord.deliveryFeeKES)}). Track full progress in your Customer Portal.`,
        };
      }
      const srv = serviceRequests.find((s) => s.requestRef.toUpperCase() === ref);
      if (srv) {
        return {
          text: `Service Request ${srv.requestRef} (${srv.serviceTitle}) status: "${srv.status}". Preferred date: ${srv.preferredDate}.`,
        };
      }
      const qt = quotes.find((x) => x.quoteRef.toUpperCase() === ref);
      if (qt) {
        return {
          text: `Quotation ${qt.quoteRef} status: "${qt.status}"${qt.quotedAmountKES ? ` — Quoted: ${formatKES(qt.quotedAmountKES)}` : ""}.`,
        };
      }
      return {
        text: `I couldn't find reference ${ref} in the live system yet. If you're sure it was submitted, click "Send to Admin" below so our team checks it immediately.`,
        needsEscalation: true,
      };
    }

    // 2. Live Delivery Tariff Lookup
    if (q.includes("deliver") || q.includes("ship") || q.includes("transport") || q.includes("boda") || q.includes("matatu") || q.includes("km")) {
      const summary = [...deliveryTariffs]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((t) => `${t.label}: ${t.feeKES === null ? "Manual quote" : t.feeKES === 0 ? "FREE" : formatKES(t.feeKES)}`)
        .join(" • ");
      return {
        text: `Our live road-distance delivery tariffs from HQ: ${summary}. Checkout calculates actual road distance automatically.`,
      };
    }

    // 3. Live Product Search
    const matchedProducts = catalogProducts.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.categoryName} ${p.sku}`.toLowerCase();
      return q.split(/\s+/).some((w) => w.length >= 3 && hay.includes(w));
    });
    if (matchedProducts.length > 0 && (q.includes("price") || q.includes("stock") || q.includes("buy") || q.includes("product") || q.includes("have") || q.includes("cost") || matchedProducts.length <= 3)) {
      const list = matchedProducts
        .slice(0, 3)
        .map(
          (p) =>
            `${p.name} — ${p.priceKES !== null ? formatKES(p.priceKES) : "Quote on request"} (${p.stockQuantity ?? 0} in stock)`
        )
        .join(" | ");
      return {
        text: `Live store match (${matchedProducts.length}): ${list}. Visit Products / Store to add to cart or request a quote.`,
      };
    }

    // 4. Live Service Search
    const matchedServices = catalogServices.filter((s) => {
      const hay = `${s.title} ${s.categoryName || ""} ${s.overview}`.toLowerCase();
      return q.split(/\s+/).some((w) => w.length >= 3 && hay.includes(w));
    });
    if (matchedServices.length > 0 && (q.includes("service") || q.includes("install") || q.includes("repair") || matchedServices.length <= 3)) {
      const list = matchedServices
        .slice(0, 3)
        .map((s) => `${s.title} (${s.engagementModel})`)
        .join(" | ");
      return {
        text: `Live service divisions matching your request: ${list}. Open Services to submit a request.`,
      };
    }

    // 5. Problem / Complaint / Escalation Detection
    const isIssue = /(problem|issue|fail|error|broken|wrong|delay|missing|refund|cancel|urgent|stuck|complaint|can'?t|cannot|not working)/.test(q);
    if (isIssue) {
      return {
        text: "I'm sorry you're experiencing this issue. Click \"Send to Admin\" below and I'll notify the GELWO Admin backend immediately with your message so a technician/agent resolves it.",
        needsEscalation: true,
      };
    }

    // 6. Standard real-time fallback + escalation option
    const base = getAiReply(raw);
    const isGeneral =
      base.startsWith("Thank you for reaching out");
    return { text: base, needsEscalation: isGeneral };
  };

  const handleEscalateToAdmin = (issueText: string) => {
    const enq = submitEnquiry({
      type: "General Enquiry",
      fullName: customer?.fullName || "Website Visitor (AI Escalation)",
      email: customer?.email || "visitor@gelwohq.co.ke",
      phone: customer?.phone || "Not provided",
      subject: "AI Escalation — Customer Needs Assistance",
      details: issueText,
    });
    setEscalatedRef(enq.enquiryRef);
    setMessages((prev) => [
      ...prev,
      {
        id: `esc-${Date.now()}`,
        sender: "ai",
        text: `Done! I've sent this directly to the GELWO Admin backend as ${enq.enquiryRef}. Our team will review and respond promptly.`,
      },
    ]);
  };

  useEffect(() => {
    const triggerVoice = () => {
      if (spokenRef.current) return;
      spokenRef.current = true;
      speakWelcome();
    };

    try {
      const seen = sessionStorage.getItem("gelwo_ai_welcomed");
      if (!seen) {
        const timer = setTimeout(() => {
          setOpen(true);
          sessionStorage.setItem("gelwo_ai_welcomed", "1");
          triggerVoice();
        }, 700);

        const onFirstInteraction = () => {
          speakWelcome();
          window.removeEventListener("click", onFirstInteraction);
          window.removeEventListener("touchstart", onFirstInteraction);
        };
        window.addEventListener("click", onFirstInteraction, { once: true });
        window.addEventListener("touchstart", onFirstInteraction, { once: true });

        return () => {
          clearTimeout(timer);
          window.removeEventListener("click", onFirstInteraction);
          window.removeEventListener("touchstart", onFirstInteraction);
        };
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || thinking) return;
    const userText = input.trim();
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, sender: "user", text: userText };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setThinking(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: messages.slice(-8).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      const data = await res.json();
      if (res.ok && data?.ok && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now() + 1}`,
            sender: "ai",
            text: String(data.reply),
            needsEscalation: Boolean(data.escalate),
          },
        ]);
        return;
      }
    } catch {
      // fallback to local real-time engine below
    } finally {
      setThinking(false);
    }

    const reply = solveRealtime(userText);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now() + 1}`,
        sender: "ai",
        text: reply.text,
        needsEscalation: reply.needsEscalation,
      },
    ]);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]">
      {open && (
        <div className="w-[330px] sm:w-[360px] max-w-full rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-brand-navy text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-gradient flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="font-display font-bold text-sm leading-tight flex items-center gap-1">
                  GELWO AI Assistant
                  <Sparkles className="w-3 h-3 text-brand-emerald" />
                </div>
                <div className="text-[10px] text-emerald-300">Online • Here to welcome &amp; assist</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={speakWelcome}
                aria-label="Play AI Voice Welcome"
                title="Play AI Voice Welcome"
                className="p-1.5 rounded-lg hover:bg-white/10 text-emerald-300 hover:text-white"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-2.5 max-h-64 overflow-y-auto bg-brand-cloud text-xs">
            {messages.map((m, idx) => (
              <div key={m.id} className="space-y-1.5">
                <div
                  className={`p-2.5 rounded-xl leading-relaxed ${
                    m.sender === "ai"
                      ? "bg-white border border-slate-200 text-brand-navy mr-6"
                      : "bg-brand-gradient text-white ml-6"
                  }`}
                >
                  {m.text}
                </div>
                {m.needsEscalation && (
                  <button
                    type="button"
                    onClick={() => {
                      const prevUser = [...messages.slice(0, idx)]
                        .reverse()
                        .find((x) => x.sender === "user");
                      handleEscalateToAdmin(prevUser?.text || m.text);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-brand-red text-[11px] font-bold hover:bg-red-100"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Send to Admin Backend
                  </button>
                )}
              </div>
            ))}
            {thinking && (
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 mr-10 animate-pulse">
                GELWO AI is thinking...
              </div>
            )}
            {escalatedRef && (
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Escalated Ref: {escalatedRef}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            <Link
              href="/products"
              onClick={() => setOpen(false)}
              className="px-2.5 py-1 rounded-full bg-brand-cloud border border-slate-200 text-[10px] font-semibold text-brand-navy hover:border-brand-violet"
            >
              Products
            </Link>
            <Link
              href="/services"
              onClick={() => setOpen(false)}
              className="px-2.5 py-1 rounded-full bg-brand-cloud border border-slate-200 text-[10px] font-semibold text-brand-navy hover:border-brand-violet"
            >
              Services
            </Link>
            <Link
              href="/contact#quote"
              onClick={() => setOpen(false)}
              className="px-2.5 py-1 rounded-full bg-brand-cloud border border-slate-200 text-[10px] font-semibold text-brand-navy hover:border-brand-violet"
            >
              Get Quote
            </Link>
            <a
              href={`https://wa.me/${COMPANY.contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700"
            >
              <MessageCircle className="w-3 h-3" />
              WhatsApp
            </a>
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, services, quotes..."
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-brand-violet"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 rounded-xl bg-brand-gradient text-white hover:opacity-95 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {!open && !dismissedBanner && (
        <div className="flex items-center gap-2 bg-white border border-slate-200 shadow-lg rounded-full pl-3.5 pr-2 py-1.5 text-xs text-brand-navy">
          <button type="button" onClick={() => setOpen(true)} className="font-semibold hover:text-brand-violet">
            Need help? Chat with GELWO AI
          </button>
          <button
            type="button"
            onClick={() => setDismissedBanner(true)}
            aria-label="Dismiss hint"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open GELWO AI Assistant"
        className="w-12 h-12 rounded-full bg-brand-gradient text-white shadow-glow flex items-center justify-center hover:scale-105 transition-transform"
      >
        {open ? <X className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </button>
    </div>
  );
}
