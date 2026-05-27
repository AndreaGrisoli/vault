import { useState, useEffect, useRef } from "react";
import {
  Home, CreditCard, ArrowLeftRight, BarChart2, Settings,
  Plus, RefreshCw, ChevronRight, X, CheckCircle2, Wifi,
  TrendingUp, TrendingDown, ShoppingCart, Coffee, Utensils,
  Zap, Car, Globe, Shield, Eye, EyeOff, Bell, ChevronDown,
  ArrowUpRight, ArrowDownLeft, Loader2, Building2, Landmark,
  Wallet, AlertCircle, Lock, Sparkles, Activity
} from "lucide-react";

const BANKS = [
  {
    id: "revolut",
    name: "Revolut",
    logo: "R",
    color: "#191C1F",
    accent: "#0666EB",
    country: "EU",
    bic: "REVOLT21",
    type: "Neobank",
  },
  {
    id: "easybank",
    name: "easybank",
    logo: "E",
    color: "#FF6600",
    accent: "#FF6600",
    country: "AT",
    bic: "EASYATW1",
    type: "Online Bank",
  },
];

const categoryConfig = {
  SHOPPING: { icon: ShoppingCart, color: "text-violet-400", bg: "bg-violet-400/10" },
  FOOD: { icon: Utensils, color: "text-orange-400", bg: "bg-orange-400/10" },
  COFFEE: { icon: Coffee, color: "text-amber-400", bg: "bg-amber-400/10" },
  TRANSPORT: { icon: Car, color: "text-blue-400", bg: "bg-blue-400/10" },
  UTILITIES: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  TRAVEL: { icon: Globe, color: "text-cyan-400", bg: "bg-cyan-400/10" },
  TRANSFER: { icon: ArrowLeftRight, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  INCOME: { icon: TrendingUp, color: "text-green-400", bg: "bg-green-400/10" },
};

function generateIBAN(country) {
  const num = () => Math.floor(Math.random() * 9000 + 1000);
  if (country === "AT") return `AT${num()} ${num()} ${num()} ${num()} ${num()}`;
  return `GB${num()} REVL ${num()} ${num()} ${num()} ${num()}`;
}

function generateTransactions(bankId, count = 12) {
  const templates = [
    { merchant: "Amazon", remittance: "Online purchase", category: "SHOPPING", amount: -67.99 },
    { merchant: "Spotify", remittance: "SPOTIFY PREMIUM", category: "SHOPPING", amount: -9.99 },
    { merchant: "Lidl", remittance: "LIDL SUPERMARKET", category: "FOOD", amount: -34.50 },
    { merchant: "Starbucks", remittance: "STARBUCKS #1234", category: "COFFEE", amount: -5.80 },
    { merchant: "Uber", remittance: "UBER *TRIP", category: "TRANSPORT", amount: -12.40 },
    { merchant: "Netflix", remittance: "NETFLIX.COM", category: "SHOPPING", amount: -15.99 },
    { merchant: "Employer", remittance: "SALARY JUNE 2025", category: "INCOME", amount: 3200.00 },
    { merchant: "Rewe", remittance: "REWE MARKT GMBH", category: "FOOD", amount: -52.30 },
    { merchant: "ÖBB", remittance: "OBB TICKET 12345", category: "TRANSPORT", amount: -29.80 },
    { merchant: "A1 Telekom", remittance: "A1 MOBILE PLAN", category: "UTILITIES", amount: -24.99 },
    { merchant: "Ryanair", remittance: "RYANAIR FR5823", category: "TRAVEL", amount: -89.00 },
    { merchant: "Zara", remittance: "ZARA 0945", category: "SHOPPING", amount: -79.95 },
    { merchant: "Transfer", remittance: "Internal transfer", category: "TRANSFER", amount: -200.00 },
    { merchant: "Cafe Central", remittance: "CAFE CENTRAL WIEN", category: "COFFEE", amount: -8.50 },
    { merchant: "DM Drogerie", remittance: "DM DROGERIE 0312", category: "SHOPPING", amount: -41.20 },
  ];
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const t = templates[i % templates.length];
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const bookingDate = d.toISOString().split("T")[0];
    const valueDate = new Date(d.getTime() - 86400000).toISOString().split("T")[0];
    return {
      transactionId: `TXN-${bankId.toUpperCase()}-${Date.now()}-${i}`,
      bookingDate,
      valueDate,
      remittanceInformation: t.remittance,
      merchantName: t.merchant,
      category: t.category,
      transactionAmount: {
        amount: (t.amount + (Math.random() * 2 - 1)).toFixed(2),
        currency: bankId === "easybank" ? "EUR" : "GBP",
      },
      status: i < 2 ? "PENDING" : "BOOKED",
      creditorName: t.amount > 0 ? t.merchant : null,
      debtorName: t.amount < 0 ? t.merchant : null,
    };
  });
}

function generateAccount(bank) {
  const isEuro = bank.id === "easybank";
  const balance = (Math.random() * 8000 + 500).toFixed(2);
  const booked = (parseFloat(balance) - Math.random() * 200).toFixed(2);
  return {
    accountId: `ACC-${bank.id.toUpperCase()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
    bankId: bank.id,
    bankName: bank.name,
    bankColor: bank.color,
    bankAccent: bank.accent,
    bankLogo: bank.logo,
    iban: generateIBAN(bank.country),
    bic: bank.bic,
    accountType: bank.id === "revolut" ? "CURRENT" : "SAVINGS",
    product: bank.id === "revolut" ? "Revolut Standard" : "easybank Current",
    currency: isEuro ? "EUR" : "GBP",
    balances: {
      available: { amount: balance, currency: isEuro ? "EUR" : "GBP" },
      booked: { amount: booked, currency: isEuro ? "EUR" : "GBP" },
    },
    status: "ACTIVE",
    lastSynced: new Date().toISOString(),
    transactions: generateTransactions(bank.id),
  };
}

const fmt = (amount, currency = "EUR") =>
  new Intl.NumberFormat("de-AT", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);

const maskIBAN = (iban) => {
  const clean = iban.replace(/\s/g, "");
  return clean.slice(0, 4) + " •••• •••• " + clean.slice(-4);
};

const relativeTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const CategoryIcon = ({ category }) => {
  const cfg = categoryConfig[category] || categoryConfig.TRANSFER;
  const Icon = cfg.icon;
  return (
    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${cfg.bg} flex-shrink-0`}>
      <Icon size={16} className={cfg.color} />
    </div>
  );
};

const CONNECT_STEPS = [
  { label: "Connecting to bank...", duration: 1400 },
  { label: "Authorizing via Open Banking...", duration: 1200 },
  { label: "Fetching account data...", duration: 1100 },
  { label: "Syncing transactions...", duration: 1000 },
  { label: "Finalizing...", duration: 600 },
];

function ConnectBankModal({ onClose, onConnected, connectedBankIds }) {
  const [phase, setPhase] = useState("select");
  const [selectedBank, setSelectedBank] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);

  const availableBanks = BANKS.filter((b) => !connectedBankIds.includes(b.id));

  useEffect(() => {
    if (phase !== "loading") return;
    let step = 0;
    let elapsed = 0;
    const totalDuration = CONNECT_STEPS.reduce((a, s) => a + s.duration, 0);

    const tick = () => {
      if (step >= CONNECT_STEPS.length) { setPhase("done"); return; }
      setStepIndex(step);
      const stepDur = CONNECT_STEPS[step].duration;
      let stepElapsed = 0;
      const stepInterval = setInterval(() => {
        stepElapsed += 50; elapsed += 50;
        setProgress(Math.min(Math.round((elapsed / totalDuration) * 100), 100));
        if (stepElapsed >= stepDur) { clearInterval(stepInterval); step++; tick(); }
      }, 50);
      intervalRef.current = stepInterval;
    };
    tick();
    return () => clearInterval(intervalRef.current);
  }, [phase]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ backdropFilter: "blur(12px)", background: "rgba(0,0,0,0.7)" }}>
      <div className="w-full max-w-md rounded-t-3xl overflow-hidden"
        style={{ background: "linear-gradient(180deg, #0f1117 0%, #080a0f 100%)", border: "1px solid rgba(255,255,255,0.07)", borderBottom: "none" }}>
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h2 className="text-white font-semibold text-lg tracking-tight">
              {phase === "select" && "Connect Bank"}
              {phase === "auth" && selectedBank?.name}
              {phase === "loading" && "Connecting…"}
              {phase === "done" && "Connected!"}
            </h2>
            <p className="text-white/40 text-xs mt-0.5">
              {phase === "select" && "PSD2 / Open Banking"}
              {phase === "auth" && "Secure OAuth 2.0 authorization"}
              {phase === "loading" && "Do not close this window"}
              {phase === "done" && "Account added successfully"}
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/8 flex items-center justify-center text-white/50 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 pb-8">
          {phase === "select" && (
            <div>
              {availableBanks.length === 0 ? (
                <div className="text-center py-8 text-white/40 text-sm">All supported banks are connected.</div>
              ) : (
                <div className="space-y-3">
                  <p className="text-white/40 text-xs uppercase tracking-widest mb-4">Supported institutions</p>
                  {availableBanks.map((bank) => (
                    <button key={bank.id} onClick={() => { setSelectedBank(bank); setPhase("auth"); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all duration-200 hover:scale-[1.01]"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg text-white flex-shrink-0" style={{ background: bank.accent }}>
                        {bank.logo}
                      </div>
                      <div className="flex-1">
                        <div className="text-white font-medium">{bank.name}</div>
                        <div className="text-white/40 text-xs mt-0.5">{bank.type} · {bank.country}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Lock size={12} className="text-emerald-400" />
                        <span className="text-emerald-400 text-xs">PSD2</span>
                        <ChevronRight size={14} className="text-white/20 ml-1" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <p className="text-center text-white/25 text-xs mt-6">Bank-grade encryption · Read-only access · GDPR compliant</p>
            </div>
          )}

          {phase === "auth" && selectedBank && (
            <div>
              <div className="rounded-2xl p-5 mb-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white" style={{ background: selectedBank.accent }}>
                    {selectedBank.logo}
                  </div>
                  <div>
                    <div className="text-white font-medium text-sm">{selectedBank.name}</div>
                    <div className="text-white/40 text-xs">{selectedBank.bic}</div>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {["View account balances", "Read transaction history (90 days)", "Account metadata"].map((perm) => (
                    <div key={perm} className="flex items-center gap-2.5">
                      <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                      <span className="text-white/70 text-xs">{perm}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2.5 mt-1">
                    <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                    <span className="text-white/40 text-xs line-through">Make payments or transfers</span>
                  </div>
                </div>
              </div>
              <button onClick={() => { setPhase("loading"); setProgress(0); setStepIndex(0); }}
                className="w-full py-4 rounded-2xl text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
                style={{ background: `linear-gradient(135deg, ${selectedBank.accent}, ${selectedBank.accent}cc)` }}>
                Authorize with {selectedBank.name}
              </button>
              <p className="text-center text-white/25 text-xs mt-3">You'll be redirected to {selectedBank.name}'s secure login</p>
            </div>
          )}

          {phase === "loading" && (
            <div className="py-4">
              <div className="flex justify-center mb-8">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-2 border-white/10" />
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="38" fill="none" stroke={selectedBank?.accent || "#0666EB"} strokeWidth="2"
                      strokeDasharray={`${2 * Math.PI * 38}`}
                      strokeDashoffset={`${2 * Math.PI * 38 * (1 - progress / 100)}`}
                      className="transition-all duration-100" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">{progress}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {CONNECT_STEPS.map((s, i) => (
                  <div key={i} className={`flex items-center gap-3 transition-all duration-300 ${i <= stepIndex ? "opacity-100" : "opacity-20"}`}>
                    <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                      {i < stepIndex ? <CheckCircle2 size={16} className="text-emerald-400" /> :
                       i === stepIndex ? <Loader2 size={16} className="text-white/60 animate-spin" /> :
                       <div className="w-4 h-4 rounded-full border border-white/20" />}
                    </div>
                    <span className={`text-sm ${i === stepIndex ? "text-white" : i < stepIndex ? "text-white/50" : "text-white/20"}`}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === "done" && (
            <div className="py-4 text-center">
              <div className="flex justify-center mb-5">
                <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "rgba(52,211,153,0.1)", border: "2px solid rgba(52,211,153,0.3)" }}>
                  <CheckCircle2 size={36} className="text-emerald-400" />
                </div>
              </div>
              <h3 className="text-white font-semibold text-lg mb-1">{selectedBank?.name} Connected</h3>
              <p className="text-white/40 text-sm mb-6">Your account has been synced successfully.</p>
              <button onClick={() => { onConnected(generateAccount(selectedBank)); onClose(); }}
                className="w-full py-4 rounded-2xl text-white font-semibold text-sm bg-emerald-500 hover:bg-emerald-400 transition-colors">
                View Account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AccountCard({ account, compact = false }) {
  const [hidden, setHidden] = useState(false);
  return (
    <div className="rounded-3xl p-5 relative overflow-hidden flex-shrink-0"
      style={{ background: "linear-gradient(135deg, #141720 0%, #0d0f14 100%)", border: "1px solid rgba(255,255,255,0.08)", width: compact ? "280px" : "100%" }}>
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 pointer-events-none"
        style={{ background: account.bankAccent, filter: "blur(40px)", transform: "translate(30%, -30%)" }} />
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm text-white flex-shrink-0" style={{ background: account.bankAccent }}>
            {account.bankLogo}
          </div>
          <div>
            <div className="text-white font-medium text-sm">{account.bankName}</div>
            <div className="text-white/40 text-xs">{account.product}</div>
          </div>
        </div>
        <button onClick={() => setHidden(!hidden)} className="text-white/30 hover:text-white/60 transition-colors">
          {hidden ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      <div className="mb-4">
        <div className="text-white/30 text-xs mb-1">Available balance</div>
        <div className="text-white font-semibold text-2xl tracking-tight">
          {hidden ? "•••••" : fmt(account.balances.available.amount, account.currency)}
        </div>
        <div className="text-white/30 text-xs mt-1">Booked: {hidden ? "•••" : fmt(account.balances.booked.amount, account.currency)}</div>
      </div>
      <div className="text-white/25 text-xs font-mono mb-3">{maskIBAN(account.iban)}</div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white/40 text-xs">Synced {relativeTime(account.lastSynced)}</span>
        </div>
        <span className="text-white/25 text-xs">{account.currency}</span>
      </div>
    </div>
  );
}

function TxRow({ tx }) {
  const amount = parseFloat(tx.transactionAmount.amount);
  const isPositive = amount > 0;
  return (
    <div className="flex items-center gap-3 py-3">
      <CategoryIcon category={tx.category} />
      <div className="flex-1 min-w-0">
        <div className="text-white text-sm font-medium truncate">{tx.merchantName}</div>
        <div className="text-white/35 text-xs truncate">{tx.bookingDate}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className={`text-sm font-semibold ${isPositive ? "text-emerald-400" : "text-white"}`}>
          {isPositive ? "+" : ""}{fmt(amount, tx.transactionAmount.currency)}
        </div>
        {tx.status === "PENDING" && <span className="text-amber-400/80 text-xs">Pending</span>}
      </div>
    </div>
  );
}

function SpendingChart({ transactions }) {
  const categories = {};
  transactions.forEach((tx) => {
    const amount = parseFloat(tx.transactionAmount.amount);
    if (amount < 0 && tx.category !== "TRANSFER") {
      categories[tx.category] = (categories[tx.category] || 0) + Math.abs(amount);
    }
  });
  const total = Object.values(categories).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const colors = ["#6366f1", "#f97316", "#facc15", "#22d3ee", "#a78bfa"];
  return (
    <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-white/60 text-sm font-medium">Monthly Spending</span>
        <span className="text-white text-sm font-semibold">{fmt(total)}</span>
      </div>
      <div className="flex items-end gap-2 h-20 mb-4">
        {sorted.map(([cat, val], i) => (
          <div key={cat} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full rounded-t-lg" style={{ height: `${(val / sorted[0][1]) * 64}px`, background: colors[i] }} />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {sorted.map(([cat, val], i) => (
          <div key={cat} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: colors[i] }} />
              <span className="text-white/50 text-xs capitalize">{cat.toLowerCase()}</span>
            </div>
            <span className="text-white/70 text-xs">{fmt(val)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ onConnect }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
        style={{ background: "linear-gradient(135deg, #1a1f2e, #0f1117)", border: "1px solid rgba(255,255,255,0.08)" }}>
        <Building2 size={32} className="text-white/20" />
      </div>
      <h3 className="text-white font-semibold text-lg mb-2">No accounts yet</h3>
      <p className="text-white/40 text-sm mb-6 max-w-xs leading-relaxed">
        Connect your bank accounts via PSD2 Open Banking to see your finances in one place.
      </p>
      <button onClick={onConnect}
        className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-white text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-95"
        style={{ background: "linear-gradient(135deg, #4f46e5, #6366f1)" }}>
        <Plus size={16} />
        Connect your first bank
      </button>
    </div>
  );
}

const NAV = [
  { id: "home", label: "Home", icon: Home },
  { id: "accounts", label: "Accounts", icon: Wallet },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings },
];

function BottomNav({ active, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center">
      <div className="w-full max-w-md flex items-center justify-around px-2 pb-6 pt-3"
        style={{ background: "linear-gradient(180deg, rgba(8,10,15,0) 0%, rgba(8,10,15,0.98) 30%)" }}>
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => onChange(id)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all duration-200 ${active === id ? "text-white" : "text-white/30"}`}>
            <Icon size={22} strokeWidth={active === id ? 2.5 : 1.8} />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function HomePage({ accounts, onConnect, onRefresh, refreshing }) {
  const allTx = accounts.flatMap((a) => a.transactions);
  const totalBalance = accounts.reduce((s, a) => s + parseFloat(a.balances.available.amount), 0);
  const totalBooked = accounts.reduce((s, a) => s + parseFloat(a.balances.booked.amount), 0);
  const monthSpend = allTx.filter((tx) => parseFloat(tx.transactionAmount.amount) < 0 && tx.category !== "TRANSFER")
    .reduce((s, tx) => s + Math.abs(parseFloat(tx.transactionAmount.amount)), 0);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl p-6 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #13162a 0%, #0d0f1c 100%)", border: "1px solid rgba(99,102,241,0.2)" }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 70% 30%, rgba(99,102,241,0.12) 0%, transparent 60%)" }} />
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-white/40 text-xs uppercase tracking-widest mb-1">Total Balance</div>
            <div className="text-white font-bold text-3xl tracking-tight">{accounts.length > 0 ? fmt(totalBalance) : "–"}</div>
            <div className="text-white/30 text-xs mt-1">Booked: {accounts.length > 0 ? fmt(totalBooked) : "–"}</div>
          </div>
          <button onClick={onRefresh} className={`w-9 h-9 rounded-full flex items-center justify-center bg-white/5 text-white/50 hover:text-white transition-all ${refreshing ? "animate-spin" : ""}`}>
            <RefreshCw size={15} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingDown size={12} className="text-red-400" />
              <span className="text-white/40 text-xs">Monthly spend</span>
            </div>
            <div className="text-white font-semibold text-base">{accounts.length > 0 ? fmt(monthSpend) : "–"}</div>
          </div>
          <div className="rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="flex items-center gap-1.5 mb-1">
              <Landmark size={12} className="text-indigo-400" />
              <span className="text-white/40 text-xs">Accounts</span>
            </div>
            <div className="text-white font-semibold text-base">{accounts.length}</div>
          </div>
        </div>
      </div>

      <button onClick={onConnect}
        className="w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all duration-200 hover:opacity-80 active:scale-[0.98]"
        style={{ background: "linear-gradient(90deg, rgba(99,102,241,0.15), rgba(99,102,241,0.05))", border: "1px solid rgba(99,102,241,0.2)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center">
            <Plus size={16} className="text-indigo-400" />
          </div>
          <div>
            <div className="text-white text-sm font-medium">Connect Bank</div>
            <div className="text-white/40 text-xs">PSD2 · Open Banking</div>
          </div>
        </div>
        <ChevronRight size={16} className="text-white/30" />
      </button>

      {accounts.length === 0 ? <EmptyState onConnect={onConnect} /> : (
        <>
          <div>
            <div className="text-white/40 text-xs uppercase tracking-widest mb-3">Your Accounts</div>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
              {accounts.map((acc) => <AccountCard key={acc.accountId} account={acc} compact />)}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/40 text-xs uppercase tracking-widest">Recent</span>
              <span className="text-white/30 text-xs">{allTx.length} transactions</span>
            </div>
            <div className="rounded-2xl px-4 divide-y divide-white/5"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              {allTx.slice(0, 6).map((tx) => <TxRow key={tx.transactionId} tx={tx} />)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function AccountsPage({ accounts, onConnect }) {
  if (accounts.length === 0) return <EmptyState onConnect={onConnect} />;
  return (
    <div className="space-y-4">
      <div className="text-white/40 text-xs uppercase tracking-widest mb-2">Connected Accounts</div>
      {accounts.map((acc) => <AccountCard key={acc.accountId} account={acc} />)}
      <button onClick={onConnect}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-white/50 text-sm font-medium transition-colors hover:text-white"
        style={{ border: "1px dashed rgba(255,255,255,0.1)" }}>
        <Plus size={16} />Add another account
      </button>
    </div>
  );
}

function TransactionsPage({ accounts }) {
  const [filter, setFilter] = useState("ALL");
  const cats = ["ALL", ...Object.keys(categoryConfig)];
  const allTx = accounts.flatMap((a) => a.transactions);
  const filtered = filter === "ALL" ? allTx : allTx.filter((tx) => tx.category === filter);
  if (accounts.length === 0) return <div className="text-center py-16 text-white/30 text-sm">Connect a bank to see transactions.</div>;
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4" style={{ scrollbarWidth: "none" }}>
        {cats.map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${filter === c ? "bg-indigo-500 text-white" : "text-white/40 bg-white/5"}`}>
            {c === "ALL" ? "All" : c.charAt(0) + c.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
      <div className="rounded-2xl px-4 divide-y divide-white/5"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
        {filtered.length === 0
          ? <div className="py-8 text-center text-white/30 text-sm">No transactions in this category.</div>
          : filtered.map((tx) => <TxRow key={tx.transactionId} tx={tx} />)}
      </div>
    </div>
  );
}

function AnalyticsPage({ accounts }) {
  const allTx = accounts.flatMap((a) => a.transactions);
  if (accounts.length === 0) return <div className="text-center py-16 text-white/30 text-sm">Connect a bank to see analytics.</div>;
  return (
    <div className="space-y-5">
      <SpendingChart transactions={allTx} />
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Income", value: allTx.filter(tx => parseFloat(tx.transactionAmount.amount) > 0).reduce((s, tx) => s + parseFloat(tx.transactionAmount.amount), 0), color: "text-emerald-400", icon: TrendingUp },
          { label: "Expenses", value: allTx.filter(tx => parseFloat(tx.transactionAmount.amount) < 0).reduce((s, tx) => s + Math.abs(parseFloat(tx.transactionAmount.amount)), 0), color: "text-red-400", icon: TrendingDown },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <Icon size={16} className={`${color} mb-2`} />
            <div className="text-white/40 text-xs mb-1">{label}</div>
            <div className={`font-semibold ${color} text-base`}>{fmt(value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsPage() {
  const items = [
    { icon: Bell, label: "Notifications", desc: "Balance alerts, new transactions" },
    { icon: Shield, label: "Security", desc: "Face ID, PIN, 2FA" },
    { icon: Lock, label: "Privacy", desc: "Data access & permissions" },
    { icon: Sparkles, label: "Vault Premium", desc: "Upgrade for more features" },
    { icon: Globe, label: "Region & Currency", desc: "EUR, USD, GBP" },
  ];
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 p-4 rounded-2xl mb-2"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg">V</div>
        <div>
          <div className="text-white font-medium">Vault Account</div>
          <div className="text-white/40 text-xs">vault@example.com</div>
        </div>
      </div>
      {items.map(({ icon: Icon, label, desc }) => (
        <button key={label} className="w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-colors hover:bg-white/5"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-white/50 flex-shrink-0">
            <Icon size={16} />
          </div>
          <div className="flex-1">
            <div className="text-white text-sm font-medium">{label}</div>
            <div className="text-white/35 text-xs">{desc}</div>
          </div>
          <ChevronRight size={14} className="text-white/20" />
        </button>
      ))}
      <div className="text-center text-white/15 text-xs mt-4 pb-2">Vault v1.0.0-mvp · PSD2 Compliant</div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("home");
  const [accounts, setAccounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setAccounts((prev) => prev.map((a) => ({ ...a, lastSynced: new Date().toISOString() })));
      setRefreshing(false);
    }, 1400);
  };

  const pageTitle = { home: "Vault", accounts: "Accounts", transactions: "Transactions", analytics: "Analytics", settings: "Settings" };

  return (
    <div className="min-h-screen" style={{ background: "#080a0f", fontFamily: "'DM Sans', 'Inter', system-ui, sans-serif" }}>
      <div className="max-w-md mx-auto px-4 pt-12 pb-32">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">V</span>
            </div>
            <h1 className="text-white font-bold text-xl tracking-tight">{pageTitle[tab]}</h1>
          </div>
          <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white transition-colors">
            <Bell size={16} />
          </button>
        </div>

        {tab === "home" && <HomePage accounts={accounts} onConnect={() => setShowModal(true)} onRefresh={handleRefresh} refreshing={refreshing} />}
        {tab === "accounts" && <AccountsPage accounts={accounts} onConnect={() => setShowModal(true)} />}
        {tab === "transactions" && <TransactionsPage accounts={accounts} />}
        {tab === "analytics" && <AnalyticsPage accounts={accounts} />}
        {tab === "settings" && <SettingsPage />}
      </div>

      <BottomNav active={tab} onChange={setTab} />

      {showModal && (
        <ConnectBankModal
          onClose={() => setShowModal(false)}
          onConnected={(account) => setAccounts((prev) => [...prev, account])}
          connectedBankIds={accounts.map((a) => a.bankId)}
        />
      )}
    </div>
  );
}