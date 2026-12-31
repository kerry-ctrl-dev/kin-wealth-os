import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  BarChart3,
  PieChart,
  Target,
  ArrowRight,
  Wallet,
  Sparkles,
  ReceiptText,
  Activity,
  Check,
  TrendingUp,
  Lock,
  Zap,
} from "lucide-react";
import logo from "@/assets/logo.png";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wealth OS — Your personal financial operating system" },
      {
        name: "description",
        content:
          "Investments, expenses, goals, an AI advisor and a private vault — one unified wealth OS for disciplined investors.",
      },
      { property: "og:title", content: "Personal Wealth OS" },
      {
        property: "og:description",
        content:
          "Investments, expenses, goals, an AI advisor and a private vault — one unified wealth OS.",
      },
    ],
  }),
  component: Landing,
});

const NAV = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "FAQ", href: "#faq" },
];

function Landing() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* Header */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-border/70 bg-background/80 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
              <img src={logo} alt="Wealth OS" className="h-5 w-5" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">
              Wealth<span className="text-primary">OS</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                Sign in
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="sm" className="font-semibold">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(900px 500px at 15% -10%, oklch(0.79 0.17 150 / 0.18), transparent 60%), radial-gradient(760px 460px at 85% 0%, oklch(0.65 0.18 250 / 0.16), transparent 60%)",
          }}
        />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              AI-powered wealth, built for Kenya
            </span>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Your money, finally
              <br />
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                in one calm place.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Track investments, expenses, budgets and goals across M-Pesa, bank apps, CDS and MMFs.
              Get an AI advisor that knows your portfolio — and answers in seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/auth">
                <Button size="lg" className="font-semibold">
                  Get started — it's free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline">
                  Explore features
                </Button>
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["No credit card required", "Bank-grade security", "Free to start"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview */}
          <div className="relative">
            <div className="fintech-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    Total net worth
                  </div>
                  <div className="metric-value mt-1 text-3xl font-semibold">KES 4,820,500</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                  <TrendingUp className="h-3.5 w-3.5" /> +6.4%
                </span>
              </div>

              <div className="mt-5 flex h-28 items-end gap-2">
                {[42, 58, 50, 72, 64, 88, 76, 96].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-primary/30 to-primary"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { k: "Investments", v: "62%" },
                  { k: "Cash", v: "23%" },
                  { k: "Property", v: "15%" },
                ].map((s) => (
                  <div
                    key={s.k}
                    className="rounded-xl border border-border/70 bg-background/40 p-3"
                  >
                    <div className="text-[11px] text-muted-foreground">{s.k}</div>
                    <div className="metric-value mt-1 text-sm font-semibold">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fintech-card absolute -bottom-6 -left-4 hidden w-56 p-4 sm:block">
              <div className="flex items-center gap-2 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Aria AI
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                "You're 12% ahead of your emergency-fund goal. Route KES 20k to your MMF this
                month."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border/70 bg-card/30 py-8">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 sm:px-8 md:grid-cols-4">
          {[
            { icon: Lock, label: "Row-level data isolation" },
            { icon: Zap, label: "Real-time portfolio math" },
            { icon: BarChart3, label: "Live analytics & reports" },
            { icon: ShieldCheck, label: "Secure by default" },
          ].map((t) => (
            <div key={t.label} className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-card">
                <t.icon className="h-4 w-4 text-primary" />
              </span>
              {t.label}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything you need to grow wealth
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            One operating system for income, investments, spending, goals and AI advice — designed
            to keep you in flow, not in spreadsheets.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group fintech-card p-6 transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-border bg-background/50">
                <f.icon className="h-5 w-5 text-primary" />
              </span>
              <h3 className="mt-5 text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border/70 bg-card/30 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Set up in three calm steps
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              No spreadsheets. No manual reconciliation. Just clarity.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="fintech-card p-7">
                <div className="metric-value text-sm font-semibold text-primary">0{i + 1}</div>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="fintech-card relative overflow-hidden px-8 py-14 text-center sm:px-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(600px 300px at 50% -20%, oklch(0.79 0.17 150 / 0.2), transparent 60%)",
            }}
          />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">
            Built for disciplined investors.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            A unified view of income, investments, spending and goals — with an AI advisor that
            keeps you accountable.
          </p>
          <div className="relative mt-8">
            <Link to="/auth">
              <Button size="lg" className="font-semibold">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-24 sm:px-8">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="mt-10 space-y-3">
          {FAQ.map((f, i) => (
            <AccordionItem
              key={i}
              value={`f${i}`}
              className="fintech-card border-0 px-5 data-[state=open]:border-primary/30"
            >
              <AccordionTrigger className="text-left text-base font-medium hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/70 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-8">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="h-5 w-5" />
            <span className="font-semibold text-foreground">Wealth OS</span>
          </div>
          <p>© {new Date().getFullYear()} Personal Wealth OS. Built for disciplined investors.</p>
        </div>
      </footer>
    </div>
  );
}

type Icon = React.ComponentType<{ className?: string }>;

const FEATURES: { icon: Icon; title: string; body: string }[] = [
  {
    icon: PieChart,
    title: "Smart investments",
    body: "Track NSE stocks, MMFs, REITs and crypto with real ROI and true liquidity.",
  },
  {
    icon: ReceiptText,
    title: "Expense tracking",
    body: "Know where every shilling goes and see your net cash flow at a glance.",
  },
  {
    icon: Wallet,
    title: "Budgets that hold",
    body: "Set monthly caps and get warned the moment you drift off course.",
  },
  {
    icon: Target,
    title: "Goal engine",
    body: "Define targets and get the monthly contribution math done for you.",
  },
  {
    icon: Activity,
    title: "Projections",
    body: "A compound-growth simulator that shows your future net worth.",
  },
  {
    icon: Sparkles,
    title: "Aria AI advisor",
    body: "Ask anything. Aria reads your live portfolio and answers in seconds.",
  },
];

const STEPS: { title: string; body: string }[] = [
  {
    title: "Connect your accounts",
    body: "Add income, investments, loans and assets in minutes with guided onboarding.",
  },
  {
    title: "Watch it come alive",
    body: "Allocation, liquidity, budgets and goals recompute automatically on every change.",
  },
  {
    title: "Let Aria guide you",
    body: "Get personalized, portfolio-aware advice and stay accountable every month.",
  },
];

const FAQ = [
  {
    q: "Is Wealth OS free?",
    a: "Yes — sign up and use the full app at no cost. Premium tiers may arrive later.",
  },
  {
    q: "How is my data protected?",
    a: "Every record is isolated by row-level security. Only you can see your data — not even other users of the app.",
  },
  {
    q: "Does the AI advisor see my numbers?",
    a: "Aria reads a summary of your portfolio when you ask a question, so its advice is personal. Your raw documents in the Vault are private.",
  },
  {
    q: "What currencies are supported?",
    a: "Built for KES first, with global asset tracking. Multi-currency support is on the roadmap.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Of course. Delete your account from Settings and your data is removed.",
  },
];
