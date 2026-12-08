import React, { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronDown, Dumbbell, Sparkles, UtensilsCrossed } from "lucide-react";
import jeffreyVideoUrl from "./assets/9994d9f686642bc6-image_20261207_142406.mp4";
import { generateQrModules } from "./qrcode";
import TermsPage from "./TermsPage";
import PrivacyPage from "./PrivacyPage";
import RefundPage from "./RefundPage";

const SIGNUP = "https://app.babefitapp.com/signup";
const APP_SIGNUP = "https://app.babefitapp.com/signup";
const MESSAGES = [
  "Hi, I'm Jeffrey. Nice to meet you. Now let's get to work",
  "Sign up now = no billing until Jan 1, 2027!",
  "Scan the QR code below to join!",
];

function QrCode({ value }: { value: string }) {
  const modules = generateQrModules(value, "H");
  const quiet = 4;
  const size = modules.length + quiet * 2;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < modules.length; y++) {
    for (let x = 0; x < modules.length; x++) {
      if (modules[y][x]) {
        cells.push(<rect key={`${x}-${y}`} x={x + quiet} y={y + quiet} width={1} height={1} />);
      }
    }
  }
  return (
    <svg
      role="img"
      aria-label={`QR code for ${value}`}
      viewBox={`0 0 ${size} ${size}`}
      className="block aspect-square w-full max-w-[230px] bg-white"
      shapeRendering="crispEdges"
    >
      <rect x={0} y={0} width={size} height={size} fill="#ffffff" />
      <g fill="#000000">{cells}</g>
    </svg>
  );
}

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a href="#top" className={`text-[clamp(1.5rem,4vw,2rem)] font-black leading-none tracking-tight ${dark ? "text-white" : "text-[var(--ink)]"}`}>
      <span className="text-[var(--orange)]">BABE</span>Fit<sup className="ml-0.5 align-super text-[0.42em] font-extrabold">TM</sup>
    </a>
  );
}

const PLANS = [
  {
    name: "Solo",
    price: "$10",
    tag: "MOST POPULAR",
    bullets: ["Personal workout plans", "Meal plans", "Progress tracking", "Train anywhere"],
  },
  {
    name: "Trainee",
    price: "$15",
    tag: "",
    bullets: ["Everything in Solo", "Coach check-ins", "Form feedback", "Guided progression"],
  },
  {
    name: "Trainer",
    price: "$30",
    tag: "",
    bullets: ["Everything in Trainee", "Train your own clients", "Client progress dashboard", "Your own exercise library"],
  },
  {
    name: "Owner",
    price: "$99",
    tag: "",
    bullets: ["Everything in Trainer", "Run your whole gym", "Head trainer + trainer seats", "Your gym's private library"],
  },
];

const FAQS = [
  {
    q: "When will I actually be billed?",
    a: "Not until January 1, 2027 — that's the New Year Special.",
  },
  {
    q: "Can I change levels later?",
    a: "Yes — upgrade or downgrade anytime from your account.",
  },
  {
    q: "Can I cancel?",
    a: "Yes, anytime. No contracts, no cancellation fees.",
  },
];

export default function App() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [legalPage, setLegalPage] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setMessageIndex((v) => (v + 1) % MESSAGES.length), 4000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div data-safe-area-inset-root className="min-h-screen bg-[var(--surface)] text-[var(--ink)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      <header data-safe-area-sticky-top className="sticky top-[var(--safe-area-inset-top)] z-40 border-b border-[var(--line)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
          <Logo />
          <nav aria-label="Primary" className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem] font-semibold sm:order-2 sm:w-auto">
            <a className="hover:text-[var(--orange)]" href="#how">How it works</a>
            <a className="hover:text-[var(--orange)]" href="#pricing">Pricing</a>
            <a className="hover:text-[var(--orange)]" href="#join">Scan to join</a>
          </nav>
          <a href={SIGNUP} target="_blank" rel="noopener" className="order-2 inline-flex items-center gap-2 rounded-full bg-[var(--orange)] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[var(--orange-deep)] sm:order-3 sm:px-5">
            Create your account <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="overflow-x-clip bg-[var(--surface-warm)]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-20">
            <div className="min-w-0">
              <h1 className="max-w-[12ch] text-[clamp(2.75rem,8vw,5.25rem)] font-black leading-[0.92] tracking-tight">
                One App. <span className="text-[var(--orange)]">Every Level.</span>
              </h1>
              <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-[var(--ink-soft)] sm:text-xl">
                Workouts, meals, and coaching for every level — Solo, Trainee, Trainer, and Owner. Train on your own, with a coach, or run your whole gym from one app.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={SIGNUP} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[var(--orange)] px-6 py-3.5 font-bold text-white shadow-lg shadow-orange-200 hover:bg-[var(--orange-deep)]">
                  Create your account <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
                <a href="#pricing" className="inline-flex items-center rounded-full border-2 border-[var(--ink)] bg-white px-6 py-3 font-bold hover:border-[var(--orange)] hover:text-[var(--orange)]">
                  See pricing
                </a>
              </div>
              <div className="mt-9 rounded-2xl border-2 border-[var(--orange)] bg-white p-4 sm:p-5">
                <p className="flex flex-wrap items-center gap-2 font-black">
                  <Sparkles className="h-5 w-5 text-[var(--orange)]" aria-hidden="true" />
                  <span>New Year Special</span>
                  <span className="text-[var(--orange)]">— sign up now and pay nothing until January 1, 2027.</span>
                </p>
                <p className="mt-2 text-[var(--ink-soft)]">Your card is not charged until 1/1/2027.</p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[560px] min-w-0">
              <div className="rounded-[2.5rem] bg-white px-6 pb-12 pt-8 text-center shadow-xl shadow-orange-100 sm:px-12 sm:pb-16 sm:pt-10">
                <div className="speech-bubble relative mx-auto mb-8 inline-flex max-w-full items-center rounded-2xl rounded-br-md bg-white px-4 py-3 text-left font-bold shadow-md ring-1 ring-orange-100" key={messageIndex} aria-live="polite">
                  <span className="invisible [overflow-wrap:anywhere]" aria-hidden="true">{MESSAGES[0]}</span>
                  <span className="absolute inset-0 flex items-center px-4 py-3 [overflow-wrap:anywhere]">{MESSAGES[messageIndex]}</span>
                </div>
                <div className="mx-auto flex w-full justify-center">
                  <video
                    src={jeffreyVideoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="Jeffrey flexing his biceps and triceps in the gym, friendly smile"
                    className="block h-auto w-full max-w-[260px] rounded-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(2rem,5vw,3.25rem)] font-black leading-none tracking-tight">How it works</h2>
              <p className="mt-3 max-w-[58ch] text-lg text-[var(--ink-soft)]">Start in about two minutes. Then train, eat, and track with a plan made for your level.</p>
            </div>
            <div className="flex items-center gap-3 text-sm font-bold text-[var(--ink-soft)]">
              <span className="flex items-center gap-2"><Dumbbell className="h-5 w-5 text-[var(--orange)]" aria-hidden="true" /> Workouts</span>
              <span className="flex items-center gap-2"><UtensilsCrossed className="h-5 w-5 text-[var(--orange)]" aria-hidden="true" /> Meals</span>
              <span className="hidden items-center gap-2 sm:flex"><BadgeCheck className="h-5 w-5 text-[var(--orange)]" aria-hidden="true" /> Coaching</span>
            </div>
          </div>
          <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { n: "1", title: "Create your account", text: "Pick your level, sign up in about two minutes." },
              { n: "2", title: "Get your plan", text: "Workouts and meals built for your level, your goals, and your gym." },
              { n: "3", title: "Train & track", text: "Log workouts, watch your progress, and level up." },
            ].map((step) => (
              <li key={step.n} className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--orange)] text-xl font-black text-white">{step.n}</span>
                <h3 className="mt-5 text-2xl font-extrabold tracking-tight">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-[var(--ink-soft)]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* PRICING */}
        <section id="pricing" className="scroll-mt-24 bg-[var(--surface-warm)] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 className="text-[clamp(2rem,5vw,3.25rem)] font-black leading-none tracking-tight">Pricing</h2>
                <p className="mt-3 text-lg text-[var(--ink-soft)]">Pick the level that fits how you train, coach, or run your gym.</p>
              </div>
              <p className="max-w-[16ch] rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-sm ring-1 ring-orange-100">Jeffrey's pick? Start where you are.</p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {PLANS.map((plan) => (
                <article key={plan.name} className={`relative flex flex-col rounded-3xl bg-white p-6 shadow-sm ${plan.tag ? "border-[3px] border-[var(--orange)] shadow-lg shadow-orange-100" : "border border-[var(--line)]"}`}>
                  {plan.tag && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--orange)] px-3 py-1 text-xs font-black tracking-wide text-white">{plan.tag}</span>}
                  <h3 className="text-xl font-extrabold">{plan.name}</h3>
                  <p className="mt-4 flex items-baseline gap-1"><span className="text-5xl font-black tracking-tight">{plan.price}</span><span className="font-semibold text-[var(--ink-soft)]">/month</span></p>
                  <p className="mt-3 rounded-xl bg-[var(--orange-soft)] px-3 py-2 text-sm font-bold text-[var(--orange-deep)]">New Year Special: $0 until 1/1/2027</p>
                  <ul className="mt-5 flex-1 space-y-3">
                    {plan.bullets.map((b) => (
                      <li key={b} className="flex gap-2 leading-snug"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--orange)]" aria-hidden="true" /><span className="[overflow-wrap:anywhere]">{b}</span></li>
                    ))}
                  </ul>
                  <a href={SIGNUP} target="_blank" rel="noopener" className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-bold text-white ${plan.tag ? "bg-[var(--orange)] hover:bg-[var(--orange-deep)]" : "bg-[var(--ink)] hover:bg-[var(--orange)]"}`}>
                    Start {plan.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
            <p className="mt-5 text-center text-sm text-[var(--ink-soft)]">All levels include the New Year Special.</p>
          </div>
        </section>

        {/* QR / JOIN */}
        <section id="join" className="scroll-mt-24 bg-[var(--ink)] text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
            <div>
              <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-black leading-[0.95] tracking-tight">On your phone? <span className="text-[var(--orange)]">Scan to join.</span></h2>
              <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-white/80">Point your phone camera at the code — it opens the signup page so you can create your account in about two minutes.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={SIGNUP} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[var(--orange)] px-6 py-3.5 font-bold text-white hover:bg-[var(--orange-deep)]">Create your account <ArrowRight className="h-5 w-5" aria-hidden="true" /></a>
                <a href="#pricing" className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 font-bold hover:border-white">Compare levels</a>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 text-center text-[var(--ink)] shadow-2xl">
                <div className="mx-auto flex aspect-square w-full max-w-[230px] items-center justify-center rounded-xl bg-white">
                  <QrCode value={APP_SIGNUP} />
                </div>
                <p className="mt-4 text-center text-lg font-extrabold">Create your BABEFit Account.</p>
                <p className="mt-1 text-center text-[var(--ink-soft)]"><a href={APP_SIGNUP} target="_blank" rel="noopener" className="font-bold text-[var(--orange)] underline [overflow-wrap:anywhere]">https://app.babefitapp.com/signup</a></p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <h2 className="text-[clamp(2rem,5vw,3.25rem)] font-black leading-none tracking-tight">Questions, answered</h2>
          <div className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.q}>
                  <button type="button" onClick={() => setOpenFaq(open ? -1 : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-5 text-left">
                    <span className="text-lg font-extrabold sm:text-xl">{faq.q}</span>
                    <ChevronDown className={`h-6 w-6 shrink-0 text-[var(--orange)] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {open && <p className="pb-6 pr-8 leading-relaxed text-[var(--ink-soft)]">{faq.a}</p>}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="bg-[var(--ink)] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Logo dark />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold text-white/80">
            <button className="hover:text-white" onClick={()=>setLegalPage("terms")}>Terms</button>
            <button className="hover:text-white" onClick={()=>setLegalPage("privacy")}>Privacy Policy</button>
            <button className="hover:text-white" onClick={()=>setLegalPage("refund")}>Refund Policy</button>
          </nav>
        </div>
        <div className="border-t border-white/15">
          <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-white/70 sm:px-6 lg:px-8">© 2026 BABEFit™. All rights reserved.</p>
        </div>
      </footer>
      {legalPage && (
        <div style={{position:"fixed",inset:0,background:"#fff",zIndex:9999,overflow:"auto"}}>
          <div style={{textAlign:"right",padding:"12px 16px"}}>
            <button onClick={()=>setLegalPage(null)} style={{padding:"8px 16px",borderRadius:20,border:"none",background:"#1a3c2a",color:"#fff",fontWeight:700,cursor:"pointer"}}>Close</button>
          </div>
          {legalPage==="terms" && <TermsPage />}
          {legalPage==="privacy" && <PrivacyPage />}
          {legalPage==="refund" && <RefundPage />}
        </div>
      )}
    </div>
  );
}

