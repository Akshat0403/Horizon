import Link from "next/link";
import { cookies } from "next/headers";
import { 
  TrendingUp, 
  ShieldCheck, 
  CreditCard as CardIcon, 
  BarChart3, 
  ArrowRight
} from "lucide-react";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const features = [
    {
      icon: CardIcon,
      title: "Multi-Card Management",
      description: "Add and organize multiple credit/debit cards with custom gradient designs and real-time balances.",
      color: "from-blue-500/20 to-indigo-500/20 text-indigo-400"
    },
    {
      icon: TrendingUp,
      title: "Income & Expense Tracking",
      description: "Log detailed transactions linked to specific cards. Automatically calculate net worth and savings rates.",
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-400"
    },
    {
      icon: BarChart3,
      title: "Interactive Analytics",
      description: "Visualize expenditures by category and monthly comparison graphs using custom interactive SVG charts.",
      color: "from-purple-500/20 to-pink-500/20 text-purple-400"
    },
    {
      icon: ShieldCheck,
      title: "Secure Authentication",
      description: "Your session is fully secured with cryptographically signed JSON Web Tokens stored in HttpOnly cookies.",
      color: "from-amber-500/20 to-orange-500/20 text-amber-400"
    }
  ];

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-zinc-950 px-6 py-12 md:px-12 md:py-16 lg:px-24">
      {/* Background glowing decorations */}
      <div className="absolute top-[-10%] left-[-10%] h-[50rem] w-[50rem] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[50rem] w-[50rem] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/20">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">Horizon</h1>
            <p className="text-[9px] tracking-wider text-zinc-400">FINANCE SYSTEM</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {token ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link 
                href="/login" 
                className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-zinc-900 border border-zinc-800 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-850 hover:text-white hover:border-zinc-700 transition-all cursor-pointer"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 my-auto py-12 md:py-20 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/5 px-4 py-1.5 text-xs text-indigo-400 font-medium mb-6 animate-fade-in">
          <span>✨ Discover Smarter Wealth Management</span>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight animate-slide-up">
          Take control of your <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
            financial horizon
          </span>
        </h1>

        <p className="mt-6 text-base md:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed animate-slide-up delay-100">
          A premium personal finance tracker built to manage your banking cards, visualize expenditures, and secure your budgets with ease.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up delay-200">
          {token ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 text-base font-semibold text-white hover:bg-indigo-500 shadow-xl shadow-indigo-600/25 transition-all cursor-pointer"
            >
              Open Dashboard Panel
              <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 text-base font-semibold text-white hover:bg-indigo-500 shadow-xl shadow-indigo-600/25 transition-all cursor-pointer"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="rounded-xl bg-zinc-900/60 backdrop-blur-md border border-zinc-800 px-8 py-4 text-base font-semibold text-zinc-300 hover:bg-zinc-900 hover:text-white hover:border-zinc-700 transition-all cursor-pointer"
              >
                Sign In to Account
              </Link>
            </>
          )}
        </div>

        {/* Features Grid */}
        <section className="mt-24 md:mt-32 grid grid-cols-1 md:grid-cols-2 gap-6 text-left animate-slide-up delay-300">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div 
                key={idx}
                className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col gap-4"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-100">{feature.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between border-t border-zinc-900 pt-8 text-xs text-zinc-500 gap-4">
        <p>© 2026 Horizon Finance System. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
          <a href="https://github.com" className="flex items-center gap-1.5 hover:text-zinc-300 transition-colors">
            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
