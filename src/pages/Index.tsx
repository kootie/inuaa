import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Flame,
  Heart,
  Home,
  Leaf,
  LockKeyhole,
  Plus,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";

type Tab = "Overview" | "Categories" | "Invest" | "Circles" | "Ledger";
type Tier = "Steady" | "Balanced" | "Growth";

type Category = {
  id: number;
  name: string;
  emoji: string;
  color: string;
  amount: number;
  target: number;
  streak: number;
  tier: Tier;
  autoInvest: boolean;
};

type Activity = {
  id: number;
  title: string;
  category: string;
  spent: number;
  roundup: number;
  time: string;
};

const initialCategories: Category[] = [
  { id: 1, name: "Matatu moments", emoji: "🚌", color: "lilac", amount: 6240, target: 10000, streak: 7, tier: "Balanced", autoInvest: false },
  { id: 2, name: "Chapati fund", emoji: "🫓", color: "peach", amount: 2480, target: 5000, streak: 4, tier: "Steady", autoInvest: false },
  { id: 3, name: "Airtime top-ups", emoji: "📱", color: "blue", amount: 1800, target: 3000, streak: 3, tier: "Steady", autoInvest: true },
  { id: 4, name: "Coast getaway", emoji: "🌊", color: "mint", amount: 2900, target: 15000, streak: 2, tier: "Growth", autoInvest: false },
  { id: 5, name: "Rainy day", emoji: "🌦️", color: "yellow", amount: 5220, target: 10000, streak: 9, tier: "Balanced", autoInvest: true },
];

const initialActivity: Activity[] = [
  { id: 1, title: "Java House", category: "Chapati fund", spent: 385, roundup: 5, time: "Today, 10:42 AM" },
  { id: 2, title: "Little Cab", category: "Matatu moments", spent: 247, roundup: 3, time: "Today, 9:18 AM" },
  { id: 3, title: "Safaricom", category: "Airtime top-ups", spent: 200, roundup: 0, time: "Today, 8:05 AM" },
  { id: 4, title: "Naivas", category: "Rainy day", spent: 764, roundup: 6, time: "Yesterday, 6:31 PM" },
];

const navItems: { label: Tab; icon: typeof Home }[] = [
  { label: "Overview", icon: Home },
  { label: "Categories", icon: Compass },
  { label: "Invest", icon: ArrowUpRight },
  { label: "Circles", icon: Users },
  { label: "Ledger", icon: BookOpen },
];

const currency = (amount: number) =>
  new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(amount);

const apiRequest = async (path: string, options?: RequestInit) => {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Request failed");
  return payload;
};

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [categories, setCategories] = useState(initialCategories);
  const [activity, setActivity] = useState(initialActivity);
  const [modal, setModal] = useState<"spend" | "category" | "category-detail" | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [spendCategoryId, setSpendCategoryId] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [joinedCircles, setJoinedCircles] = useState<string[]>([]);
  const [selectedTier, setSelectedTier] = useState<Tier>("Balanced");

  useEffect(() => {
    apiRequest("/api/state")
      .then((state) => {
        setCategories(state.categories);
        setActivity(state.activity);
        setJoinedCircles(state.joinedCircles);
      })
      .catch(() => showToast("Could not load your saved state"));
  }, []);

  const totalSaved = useMemo(
    () => categories.reduce((total, category) => total + category.amount, 0),
    [categories],
  );
  const todayActivity = activity.filter((item) => item.time.startsWith("Today") || item.time === "Just now");
  const roundupsToday = todayActivity.reduce((total, item) => total + item.roundup, 0);
  const selectedCategoryAmount = selectedCategory
    ? categories.find((item) => item.id === selectedCategory.id)?.amount ?? selectedCategory.amount
    : 0;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  const openSpendForm = (categoryId: number | null = null) => {
    setSpendCategoryId(categoryId);
    setModal("spend");
  };

  const addSpend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title")).trim();
    const spent = Number(formData.get("amount"));
    const categoryId = Number(formData.get("category"));
    if (!title || !Number.isFinite(spent) || spent <= 0) return;

    try {
      const result = await apiRequest("/api/spends", {
        method: "POST",
        body: JSON.stringify({ title, spent, categoryId }),
      });
      setCategories((current) =>
        current.map((item) => item.id === categoryId ? result.category : item),
      );
      setActivity((current) => [result.activity, ...current]);
      setSpendCategoryId(null);
      setModal(null);
      showToast(result.activity.roundup
        ? `KES ${currency(result.activity.roundup)} tucked into ${result.category.name}`
        : "Spend added — no spare change this time");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not add the spend");
    }
  };

  const addCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name")).trim();
    const target = Number(formData.get("target")) || 5000;
    const emoji = String(formData.get("emoji"));
    if (!name) return;

    try {
      const category = await apiRequest("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name, target, emoji }),
      });
      setCategories((current) => [...current, category]);
      setModal(null);
      showToast(`${name} is ready for its first round-up`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not create the category");
    }
  };

  const openCategory = (category: Category) => {
    setSelectedCategory(category);
    setModal("category-detail");
  };

  const toggleAutoInvest = async (id: number) => {
    const category = categories.find((item) => item.id === id);
    if (!category) return;
    try {
      const updated = await apiRequest(`/api/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ autoInvest: !category.autoInvest }),
      });
      setCategories((current) => current.map((item) => item.id === id ? updated : item));
      setSelectedCategory(updated);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not update the category");
    }
  };

  const setCategoryTier = async (id: number, tier: Tier) => {
    try {
      const updated = await apiRequest(`/api/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ tier }),
      });
      setCategories((current) => current.map((item) => item.id === id ? updated : item));
      setSelectedCategory(updated);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not update the category");
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setActiveTab("Overview")} aria-label="Roundup home">
          <span className="brand-mark"><span /></span>
          <span>roundup<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">YOUR MONEY, YOUR WAY</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              className={`nav-link ${activeTab === label ? "active" : ""}`}
              key={label}
              onClick={() => setActiveTab(label)}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {label === "Circles" && <span className="nav-new">NEW</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-top"><span className="streak-icon"><Flame size={16} /></span><span>YOUR LITTLE STREAK</span></div>
            <div className="streak-count">7 days <span>🔥</span></div>
            <p>You’re showing up for future you.</p>
            <div className="week-dots" aria-label="Savings streak this week">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                <span className={index < 5 ? "done" : ""} key={`${day}-${index}`}>{index < 5 ? <Check size={10} /> : day}</span>
              ))}
            </div>
          </div>
          <button className="nav-link settings-link" onClick={() => showToast("Settings are coming soon")}>
            <Settings2 size={18} /><span>Settings</span>
          </button>
          <div className="profile">
            <div className="avatar">W</div>
            <div className="profile-copy"><strong>Wanjiku N.</strong><span>My little corner</span></div>
            <button className="icon-button profile-menu" aria-label="Profile menu" onClick={() => showToast("You’re all set, Wanjiku")}><ChevronDown size={16} /></button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><span /></span><span>roundup<span className="brand-period">.</span></span></div>
          <div className="breadcrumb"><span>My space</span><ChevronRight size={14} /><strong>{activeTab}</strong></div>
          <div className="topbar-actions">
            <span className="sync-status"><span /> All synced</span>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => showToast("You’re all caught up")}><Bell size={18} /><i /></button>
            <div className="topbar-avatar">W</div>
          </div>
        </header>

        <main className="page-content">
          {activeTab === "Overview" && (
            <Overview
              categories={categories}
              activity={activity}
              totalSaved={totalSaved}
              roundupsToday={roundupsToday}
              todaySpendCount={todayActivity.length}
              onAddSpend={() => openSpendForm()}
              onAddCategory={() => setModal("category")}
              onOpenCategory={openCategory}
              onSetTab={setActiveTab}
            />
          )}
          {activeTab === "Categories" && (
            <CategoriesPage
              categories={categories}
              onAddCategory={() => setModal("category")}
              onOpenCategory={openCategory}
            />
          )}
          {activeTab === "Invest" && (
            <InvestPage
              categories={categories}
              selectedTier={selectedTier}
              onSelectTier={setSelectedTier}
              onPreview={() => showToast("Preview only — no money will move in this demo")}
            />
          )}
          {activeTab === "Circles" && (
            <CirclesPage
              joinedCircles={joinedCircles}
              onToggle={(name) => setJoinedCircles((current) =>
                current.includes(name) ? current.filter((circle) => circle !== name) : [...current, name],
              )}
              onCreate={() => showToast("Circle setup is coming soon — you can join a demo circle below")}
            />
          )}
          {activeTab === "Ledger" && <LedgerPage activity={activity} />}
          <footer className="page-footer">
            <span><LockKeyhole size={13} /> Your spending stays private.</span>
            <span>Made for little wins <Heart size={12} fill="currentColor" /></span>
          </footer>
        </main>
      </div>

      <div className="mobile-nav">
        {navItems.map(({ label, icon: Icon }) => (
          <button className={activeTab === label ? "selected" : ""} key={label} onClick={() => setActiveTab(label)}>
            <Icon size={19} /><span>{label === "Overview" ? "Home" : label}</span>
          </button>
        ))}
      </div>

      {modal && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setModal(null);
        }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="modal-close icon-button" aria-label="Close" onClick={() => setModal(null)}><X size={19} /></button>
            {modal === "spend" && (
              <>
                <span className="modal-emoji">🧾</span>
                <p className="eyebrow">A LITTLE SPEND, A LITTLE SAVE</p>
                <h2 id="modal-title">Add a spend</h2>
                <p className="modal-intro">We’ll round it up to the nearest KES 10 and tuck the difference away.</p>
                <form className="modal-form" onSubmit={addSpend}>
                  <label>What was it for?<input name="title" placeholder="e.g. Morning chai" required autoFocus /></label>
                  <label>How much did you spend?<span className="input-prefix"><span>KES</span><input name="amount" type="number" min="1" step="1" placeholder="0" required /></span></label>
                  <label>Put the round-up in<select name="category" defaultValue={spendCategoryId ?? categories[0]?.id}>{categories.map((category) => <option value={category.id} key={category.id}>{category.emoji} {category.name}</option>)}</select></label>
                  <button className="button-primary modal-submit" type="submit">Add to my day <ArrowRight size={17} /></button>
                </form>
                <p className="demo-caption"><ShieldCheck size={13} /> Demo only. No real money is moved.</p>
              </>
            )}
            {modal === "category" && (
              <>
                <span className="modal-emoji">✨</span>
                <p className="eyebrow">MAKE IT YOURS</p>
                <h2 id="modal-title">A new little goal</h2>
                <p className="modal-intro">The best savings categories have a name that makes you smile.</p>
                <form className="modal-form" onSubmit={addCategory}>
                  <label>Pick a little mascot<select name="emoji" defaultValue="🎧">{["🎧", "🫓", "🌴", "🐚", "☕", "🌱", "🎒", "✨"].map((emoji) => <option value={emoji} key={emoji}>{emoji}</option>)}</select></label>
                  <label>Give it a name<input name="name" placeholder="e.g. New headphones" required autoFocus /></label>
                  <label>What are you aiming for?<span className="input-prefix"><span>KES</span><input name="target" type="number" min="0" step="100" placeholder="5,000" /></span></label>
                  <button className="button-primary modal-submit" type="submit">Create my category <ArrowRight size={17} /></button>
                </form>
              </>
            )}
            {modal === "category-detail" && selectedCategory && (
              <>
                <span className={`modal-emoji ${selectedCategory.color}`}>{selectedCategory.emoji}</span>
                <p className="eyebrow">YOUR CATEGORY</p>
                <h2 id="modal-title">{selectedCategory.name}</h2>
                <p className="modal-intro">A little at a time adds up. You’ve got this.</p>
                <div className="detail-balance"><span>Saved so far</span><strong>KES {currency(selectedCategoryAmount)}</strong></div>
                <ProgressBar value={selectedCategoryAmount} target={selectedCategory.target} />
                <div className="detail-meta"><span>KES {currency(selectedCategory.target)} goal</span><span>{Math.min(100, Math.round((selectedCategoryAmount / selectedCategory.target) * 100))}% there</span></div>
                <div className="detail-streak"><Flame size={17} /> {selectedCategory.streak}-day streak <span>Keep the good thing going</span></div>
                <div className="auto-invest-row"><div><strong>Invest this category</strong><span>Move savings into your {selectedCategory.tier} basket</span></div><button className={`switch ${selectedCategory.autoInvest ? "on" : ""}`} role="switch" aria-checked={selectedCategory.autoInvest} aria-label="Invest this category" onClick={() => toggleAutoInvest(selectedCategory.id)}><span /></button></div>
                <label className="tier-select-row">Investment feel
                  <select value={selectedCategory.tier} onChange={(event) => {
                    const tier = event.currentTarget.value;
                    if (tier === "Steady" || tier === "Balanced" || tier === "Growth") setCategoryTier(selectedCategory.id, tier);
                  }}>
                    <option>Steady</option><option>Balanced</option><option>Growth</option>
                  </select>
                </label>
                <button className="button-secondary modal-submit" onClick={() => openSpendForm(selectedCategory.id)}>Add a spend here <Plus size={16} /></button>
              </>
            )}
          </section>
        </div>
      )}
      {toast && <div className="toast-message"><Check size={16} />{toast}</div>}
    </div>
  );
}

function Overview({
  categories,
  activity,
  totalSaved,
  roundupsToday,
  todaySpendCount,
  onAddSpend,
  onAddCategory,
  onOpenCategory,
  onSetTab,
}: {
  categories: Category[];
  activity: Activity[];
  totalSaved: number;
  roundupsToday: number;
  todaySpendCount: number;
  onAddSpend: () => void;
  onAddCategory: () => void;
  onOpenCategory: (category: Category) => void;
  onSetTab: (tab: Tab) => void;
}) {
  const questProgress = Math.min(categories.length, 5);
  return (
    <>
      <div className="welcome-row">
        <div><p className="eyebrow">{new Intl.DateTimeFormat("en-KE", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toUpperCase()}</p><h1>Habari, Wanjiku <span>✦</span></h1><p className="welcome-subtitle">Every little bit is getting you somewhere lovely.</p></div>
        <button className="button-primary" onClick={onAddSpend}><Plus size={17} /> Add a spend</button>
      </div>
      <div className="overview-grid">
        <section className="left-stack">
          <div className="balance-card">
            <div className="balance-decor decor-one" /><div className="balance-decor decor-two" />
            <div className="balance-card-top"><span><span className="tiny-sparkle">✳</span> YOUR LITTLE WINS, ADDED UP</span><button aria-label="Balance information" onClick={() => onSetTab("Ledger")}><CircleHelp size={17} /></button></div>
            <div className="balance-label">You’ve tucked away</div>
            <div className="balance-amount"><span>KES</span> {currency(totalSaved)}<span className="balance-cents">.00</span></div>
            <div className="balance-bottom">
              <span className="balance-change"><ArrowUpRight size={14} /> 12% <span>this month</span></span>
              <button onClick={() => onSetTab("Ledger")}>See your story <ArrowRight size={15} /></button>
            </div>
            <div className="balance-card-footer"><span><span className="online-dot" /> M-Pesa simulation</span><span>Not connected to real money</span></div>
          </div>

          <div className="section-heading">
            <div><p className="eyebrow">SAVING, BUT MAKE IT YOURS</p><h2>Your little goals <span>✦</span></h2></div>
            <button className="text-button" onClick={() => onSetTab("Categories")}>All categories <ArrowRight size={15} /></button>
          </div>
          <div className="category-grid">
            {categories.slice(0, 4).map((category) => (
              <CategoryCard key={category.id} category={category} onClick={() => onOpenCategory(category)} />
            ))}
            <button className="new-category-card" onClick={onAddCategory}>
              <span className="new-category-icon"><Plus size={20} /></span><strong>Dream up a new goal</strong><span>Start a category of your own</span>
            </button>
          </div>
          <div className="activity-card">
            <div className="card-heading"><div><p className="eyebrow">THE LATEST LITTLE MOVES</p><h3>Recent activity</h3></div><button className="text-button" onClick={() => onSetTab("Ledger")}>Full ledger <ArrowRight size={15} /></button></div>
            <ActivityList activity={activity.slice(0, 3)} categories={categories} />
          </div>
        </section>

        <aside className="right-stack">
          <section className="today-card">
            <div className="today-top"><span className="today-icon"><Sparkles size={17} /></span><span className="live-tag"><i /> TODAY</span></div>
            <p className="eyebrow">YOUR SPARE CHANGE IS BUSY</p>
            <div className="today-amount">KES {currency(roundupsToday)}</div>
            <p className="today-caption">from {todaySpendCount} little {todaySpendCount === 1 ? "spend" : "spends"} today</p>
            <div className="ticker-track"><div className="ticker-fill" style={{ width: `${Math.min(100, (roundupsToday / 500) * 100)}%` }} /></div>
            <div className="ticker-footer"><span>Today’s tiny total</span><span>Next little goal: KES 500</span></div>
            <button className="today-add" onClick={onAddSpend}><Plus size={16} /> Log another spend</button>
          </section>

          <section className="quest-card">
            <div className="quest-art"><span>🏆</span><i>✦</i><b>✳</b></div>
            <div className="quest-copy"><p className="eyebrow">{questProgress === 5 ? "BADGE UNLOCKED" : "YOUR NEXT LITTLE QUEST"}</p><h3>Category collector</h3><p>{questProgress === 5 ? "Five little goals, one lovely badge. What’s next?" : "Create 5 categories to earn your first badge."}</p></div>
            <div className="quest-progress"><span>{questProgress} of 5 categories</span><span>{Math.round(questProgress / 5 * 100)}%</span></div>
            <ProgressBar value={questProgress} target={5} />
            <button className="quest-link" onClick={onAddCategory}>Dream up another goal <ArrowRight size={15} /></button>
          </section>

          <section className="tip-card">
            <div className="tip-icon"><Leaf size={17} /></div><div><p className="eyebrow">A GENTLE REMINDER</p><p>Small steps count. Your <strong>Rainy day</strong> goal is already <strong>52%</strong> there.</p></div>
          </section>
        </aside>
      </div>
    </>
  );
}

function CategoryCard({ category, onClick }: { category: Category; onClick: () => void }) {
  const progress = Math.min(100, Math.round((category.amount / category.target) * 100));
  return (
    <button className="category-card" onClick={onClick}>
      <div className="category-card-top"><span className={`category-emoji ${category.color}`}>{category.emoji}</span><span className="category-streak"><Flame size={12} /> {category.streak}</span></div>
      <strong className="category-name">{category.name}</strong>
      <span className="category-balance">KES {currency(category.amount)} <span>of {currency(category.target)}</span></span>
      <ProgressBar value={category.amount} target={category.target} />
      <span className="category-card-bottom"><span>{progress}% there</span><ChevronRight size={15} /></span>
    </button>
  );
}

function ProgressBar({ value, target }: { value: number; target: number }) {
  return <div className="progress-track"><span style={{ width: `${Math.min(100, Math.round((value / Math.max(target, 1)) * 100))}%` }} /></div>;
}

function ActivityList({ activity, categories }: { activity: Activity[]; categories: Category[] }) {
  return (
    <div className="activity-list">
      {activity.map((item) => {
        const category = categories.find((entry) => entry.name === item.category);
        return (
          <div className="activity-row" key={item.id}>
            <span className={`activity-icon ${category?.color ?? "lilac"}`}>{category?.emoji ?? "✨"}</span>
            <div className="activity-name"><strong>{item.title}</strong><span>{item.time}</span></div>
            <span className="activity-category">{item.category}</span>
            <div className="activity-values"><strong>−KES {currency(item.spent)}</strong><span>+KES {currency(item.roundup)} round-up</span></div>
          </div>
        );
      })}
    </div>
  );
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-title-row"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="welcome-subtitle">{description}</p></div>{action}</div>;
}

function CategoriesPage({ categories, onAddCategory, onOpenCategory }: { categories: Category[]; onAddCategory: () => void; onOpenCategory: (category: Category) => void }) {
  const total = categories.reduce((sum, item) => sum + item.amount, 0);
  return (
    <>
      <PageTitle eyebrow="ALL YOUR LITTLE WINS" title="Your categories" description="Every goal has a story. Pick one and see how it’s growing." action={<button className="button-primary" onClick={onAddCategory}><Plus size={17} /> New category</button>} />
      <div className="category-summary">
        <div><span className="summary-icon"><Target size={19} /></span><div><span>Goals in progress</span><strong>{categories.length} little goals</strong></div></div>
        <div><span className="summary-icon mint-icon"><Wallet size={19} /></span><div><span>Tucked away across all goals</span><strong>KES {currency(total)}</strong></div></div>
        <div><span className="summary-icon peach-icon"><Flame size={19} /></span><div><span>Your longest streak</span><strong>{Math.max(...categories.map((item) => item.streak))} days and counting</strong></div></div>
      </div>
      <div className="all-category-grid">{categories.map((category) => <CategoryCard key={category.id} category={category} onClick={() => onOpenCategory(category)} />)}
        <button className="new-category-card large-new" onClick={onAddCategory}><span className="new-category-icon"><Plus size={20} /></span><strong>Make a new little goal</strong><span>Beach trip? New shoes? You name it.</span></button>
      </div>
      <div className="privacy-note"><LockKeyhole size={17} /><div><strong>Your spending is yours.</strong><span>Categories are just for you. Your personal spend history is never shared with circles.</span></div><BadgeCheck size={19} /></div>
    </>
  );
}

function InvestPage({ categories, selectedTier, onSelectTier, onPreview }: { categories: Category[]; selectedTier: Tier; onSelectTier: (tier: Tier) => void; onPreview: () => void }) {
  const tiers: { name: Tier; vibe: string; detail: string; color: string; mix: [string, number][] }[] = [
    { name: "Steady", vibe: "Easy does it", detail: "For goals that like a gentler ride.", color: "tier-green", mix: [["Stable value", 70], ["Broad market", 20], ["Growth", 10]] },
    { name: "Balanced", vibe: "A little of both", detail: "A thoughtful mix for the middle path.", color: "tier-lilac", mix: [["Stable value", 40], ["Broad market", 40], ["Growth", 20]] },
    { name: "Growth", vibe: "Long game energy", detail: "More ups and downs, with a longer view.", color: "tier-peach", mix: [["Stable value", 20], ["Broad market", 35], ["Growth", 45]] },
  ];
  const invested = categories.filter((item) => item.autoInvest);
  return (
    <>
      <PageTitle eyebrow="GROW AT YOUR OWN PACE" title="A little investing" description="Choose a feel for your goals. You’re always in control." />
      <div className="invest-banner"><span className="invest-banner-icon"><Sparkles size={19} /></span><div><strong>Investing is optional, always.</strong><span>Your round-ups stay in savings unless you choose a tier. This demo doesn’t connect to a wallet or move funds.</span></div><ShieldCheck size={20} /></div>
      <div className="section-heading invest-heading"><div><p className="eyebrow">PICK THE VIBE THAT FEELS RIGHT</p><h2>Your investing style</h2></div><span className="simulated-pill"><i /> SIMULATED</span></div>
      <div className="tier-grid">{tiers.map((tier) => (
        <button className={`tier-card ${tier.color} ${selectedTier === tier.name ? "chosen" : ""}`} key={tier.name} onClick={() => onSelectTier(tier.name)}>
          <span className="tier-selection">{selectedTier === tier.name ? <Check size={14} /> : <span />}</span>
          <span className="tier-art">{tier.name === "Steady" ? "🌱" : tier.name === "Balanced" ? "🌿" : "🌳"}</span>
          <span className="tier-name">{tier.name}</span><span className="tier-vibe">{tier.vibe}</span><span className="tier-detail">{tier.detail}</span>
          <div className="tier-mix">{tier.mix.map(([name, value]) => <span key={name}><i style={{ width: `${value}%` }} />{name}<b>{value}%</b></span>)}</div>
        </button>
      ))}</div>
      <div className="invest-bottom">
        <section className="invest-categories card-panel"><div className="card-heading"><div><p className="eyebrow">YOUR INVESTING GOALS</p><h3>Categories with auto-invest</h3></div><span className="count-pill">{invested.length}</span></div>
          {invested.length ? invested.map((category) => <div className="invest-category-row" key={category.id}><span className={`activity-icon ${category.color}`}>{category.emoji}</span><div><strong>{category.name}</strong><span>{category.tier} basket · KES {currency(category.amount)}</span></div><BadgeCheck size={17} /></div>) : <div className="empty-state">No categories have auto-invest switched on yet. Open a category to turn it on when you’re ready.</div>}
        </section>
        <section className="preview-card"><span className="preview-icon"><ArrowUpRight size={19} /></span><p className="eyebrow">A QUICK LOOK</p><h3>Your {selectedTier.toLowerCase()} basket</h3><p>See how your selected style could spread a KES 100 round-up.</p><div className="preview-value"><span>Example allocation</span><strong>KES 100</strong></div><button className="button-secondary" onClick={onPreview}>Preview my basket <ArrowRight size={16} /></button><small>Illustrative only. Not financial advice.</small></section>
      </div>
      <div className="soft-note"><CircleHelp size={17} /><span>Crypto and investments can go down as well as up. Take your time, and only invest what feels right for you.</span></div>
    </>
  );
}

function CirclesPage({ joinedCircles, onToggle, onCreate }: { joinedCircles: string[]; onToggle: (name: string) => void; onCreate: () => void }) {
  const circles = [
    { name: "Naivasha weekend", emoji: "🛶", people: "4 friends", saved: 12400, goal: 30000, tint: "circle-lilac", avatars: ["J", "M", "A"] },
    { name: "December coast trip", emoji: "🏖️", people: "2 friends", saved: 8600, goal: 25000, tint: "circle-peach", avatars: ["K", "S"] },
    { name: "New year, new skills", emoji: "📚", people: "3 friends", saved: 5100, goal: 12000, tint: "circle-mint", avatars: ["N", "W", "T"] },
  ];
  return (
    <>
      <PageTitle eyebrow="GOOD THINGS GROW TOGETHER" title="Savings circles" description="Save towards something lovely, with your people by your side." action={<button className="button-primary" onClick={onCreate}><Plus size={17} /> Start a circle</button>} />
      <div className="circle-privacy"><span><LockKeyhole size={18} /></span><div><strong>Private by nature, together by choice.</strong><p>Sample figures for this demo. Circle members can see shared-goal contributions, never each other’s personal spending.</p></div><ShieldCheck size={21} /></div>
      <div className="section-heading"><div><p className="eyebrow">MADE OF LITTLE CONTRIBUTIONS</p><h2>Your circles <span>✦</span></h2></div><span className="soft-count">{joinedCircles.length} joined</span></div>
      <div className="circle-grid">{circles.map((circle) => {
        const joined = joinedCircles.includes(circle.name);
        return <article className={`circle-card ${circle.tint}`} key={circle.name}><div className="circle-card-top"><span>{circle.emoji}</span><span className="circle-members">{circle.people} <Users size={13} /></span></div><h3>{circle.name}</h3><div className="circle-avatar-row">{circle.avatars.map((avatar, index) => <span key={`${avatar}-${index}`}>{avatar}</span>)}</div><div className="circle-money"><strong>KES {currency(circle.saved)}</strong><span>of KES {currency(circle.goal)}</span></div><ProgressBar value={circle.saved} target={circle.goal} /><div className="circle-progress-copy">{Math.round(circle.saved / circle.goal * 100)}% of the shared goal</div><button className={joined ? "joined-button" : "button-secondary"} onClick={() => onToggle(circle.name)}>{joined ? <><Check size={15} /> You’re in</> : <>View this circle <ArrowRight size={15} /></>}</button></article>;
      })}</div>
      <div className="circle-footnote"><Heart size={16} /> Good friends, good goals. No pressure, no public leaderboards.</div>
    </>
  );
}

function LedgerPage({ activity }: { activity: Activity[] }) {
  const totalRoundups = activity.reduce((sum, item) => sum + item.roundup, 0);
  const currentMonth = new Intl.DateTimeFormat("en-KE", { month: "long", year: "numeric" }).format(new Date()).toUpperCase();
  return (
    <>
      <PageTitle eyebrow="EVERY LITTLE MOVE, ACCOUNTED FOR" title="Your money story" description="A clear look at where your round-ups have been going." action={<button className="date-filter" onClick={() => window.print()}><BookOpen size={15} /> Print ledger</button>} />
      <div className="ledger-stats"><div><span>Round-ups added</span><strong>KES {currency(totalRoundups)}</strong><small>From {activity.length} demo spends</small></div><div><span>Categories fed</span><strong>{new Set(activity.map((item) => item.category)).size} goals</strong><small>All making progress</small></div><div><span>Invested so far</span><strong>KES 0</strong><small>Only when you say so</small></div></div>
      <section className="ledger-card"><div className="card-heading"><div><p className="eyebrow">{currentMonth}</p><h3>Your round-up ledger</h3></div><span className="simulated-pill"><i /> DEMO DATA</span></div>
        <div className="ledger-table"><div className="ledger-table-head"><span>SPEND</span><span>CATEGORY</span><span>DATE</span><span>ROUND-UP</span></div>
          {activity.map((item) => <div className="ledger-row" key={item.id}><div className="ledger-spend"><span className="ledger-emoji">🧾</span><strong>{item.title}<small>KES {currency(item.spent)} spent</small></strong></div><span className="ledger-category"><i />{item.category}</span><span className="ledger-date">{item.time}</span><strong className="ledger-roundup">+ KES {currency(item.roundup)}</strong></div>)}
        </div>
        <div className="ledger-total"><span>Total round-ups in this demo</span><strong>KES {currency(totalRoundups)}</strong></div>
      </section>
      <div className="soft-note"><ShieldCheck size={17} /><span>Spending records are simulated for this preview. Nothing here is connected to your bank, M-Pesa, or a blockchain wallet.</span></div>
    </>
  );
}

export default App;
