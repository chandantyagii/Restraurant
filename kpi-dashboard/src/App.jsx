import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, DollarSign, Clock, Utensils, Users, Smile,
  Package, TrendingUp, TrendingDown, Bell, CheckCircle, AlertTriangle,
  Moon, Sun, Menu, X, Info, Settings, Activity, ShieldAlert
} from 'lucide-react';

// --- MOCK DATA LAYER ---

// 1. KPI Definitions and Base Data
const kpiLibrary = [
  // REVENUE
  {
    id: 'rev', domain: 'Revenue', name: 'Daily Revenue', formula: 'Actual Revenue vs Target', type: 'currency', better: 'higher', target: 5000,
    values: { Today: 4850, Week: 36400, Month: 152000 }, trend: -2.5, tier: 'Operational'
  },
  {
    id: 'revpash', domain: 'Revenue', name: 'RevPASH', formula: 'Total Rev ÷ (Seats × Op Hours)', type: 'currency', better: 'higher', target: 20,
    values: { Today: 18.2, Week: 21.5, Month: 20.8 }, trend: -12.0, tier: 'Smart Alert'
  },
  {
    id: 'avg_check', domain: 'Revenue', name: 'Avg Check', formula: 'Total Rev ÷ Total Covers', type: 'currency', better: 'higher', target: 25,
    values: { Today: 28.5, Week: 27.8, Month: 28.1 }, trend: 1.2, tier: 'Strategic'
  },
  {
    id: 'peak_cap', domain: 'Revenue', name: 'Peak Hr Capture', formula: 'Peak 2hr Rev ÷ Daily Rev', type: 'percent', better: 'higher', target: 35,
    values: { Today: 32, Week: 36, Month: 35 }, trend: -4.0, tier: 'Smart Alert'
  },

  // OPERATIONS
  {
    id: 'table_turn', domain: 'Operations', name: 'Table Turnover', formula: 'Covers ÷ Seats', type: 'number', better: 'higher', target: 3.0,
    values: { Today: 2.8, Week: 3.2, Month: 3.1 }, trend: -0.2, tier: 'Operational'
  },
  {
    id: 'ktt', domain: 'Operations', name: 'Kitchen Ticket Time', formula: 'Order placed → Food on pass (avg min)', type: 'time', better: 'lower', target: 16,
    values: { Today: 14.5, Week: 12.2, Month: 12.8 }, trend: 2.3, tier: 'Operational'
  },
  {
    id: 'delivery_time', domain: 'Operations', name: 'Order to Delivery', formula: 'Order confirmed → Delivered (avg min)', type: 'time', better: 'lower', target: 35,
    values: { Today: 34, Week: 31, Month: 32 }, trend: 3.0, tier: 'Smart Alert'
  },
  {
    id: 'seat_util', domain: 'Operations', name: 'Seat Utilisation', formula: 'Occupied Seat Hrs ÷ Available Seat Hrs', type: 'percent', better: 'higher', target: 70,
    values: { Today: 68, Week: 74, Month: 72 }, trend: -4.0, tier: 'Operational'
  },

  // MENU & ORDERS
  {
    id: 'order_error', domain: 'Menu', name: 'Order Error Rate', formula: 'Wrong Orders ÷ Total Orders', type: 'percent', better: 'lower', target: 1.5,
    values: { Today: 1.2, Week: 0.8, Month: 0.9 }, trend: 0.4, tier: 'Smart Alert'
  },
  {
    id: 'upsell', domain: 'Menu', name: 'Upsell Conversion', formula: 'Orders with Upsell ÷ Total Orders', type: 'percent', better: 'higher', target: 40,
    values: { Today: 38, Week: 42, Month: 41 }, trend: -4.0, tier: 'Operational'
  },
  {
    id: 'stockout', domain: 'Menu', name: 'Item 86 Frequency', formula: 'Times 86d ÷ Total Service Periods', type: 'number', better: 'lower', target: 2,
    values: { Today: 3, Week: 1, Month: 1.5 }, trend: 1.0, tier: 'Strategic'
  },
  {
    id: 'cancellation', domain: 'Menu', name: 'Cancellation Rate', formula: 'Cancelled ÷ Total Orders', type: 'percent', better: 'lower', target: 3,
    values: { Today: 2.1, Week: 1.5, Month: 1.6 }, trend: 0.6, tier: 'Smart Alert'
  },

  // STAFF
  {
    id: 'labour_cost', domain: 'Staff', name: 'Labour Cost %', formula: 'Labour Cost ÷ Revenue', type: 'percent', better: 'lower', target: 30,
    values: { Today: 32.5, Week: 29.5, Month: 29.8 }, trend: 3.0, tier: 'Operational'
  },
  {
    id: 'rev_per_labour', domain: 'Staff', name: 'Rev per Labour Hr', formula: 'Total Revenue ÷ Total Staff Hours', type: 'currency', better: 'higher', target: 50,
    values: { Today: 48, Week: 54, Month: 55 }, trend: -6.0, tier: 'Smart Alert'
  },
  {
    id: 'covers_per_server', domain: 'Staff', name: 'Covers / Server', formula: 'Total Covers ÷ FOH Staff on Shift', type: 'number', better: 'higher', target: 30,
    values: { Today: 28, Week: 32, Month: 31 }, trend: -2.0, tier: 'Operational'
  },

  // CUSTOMER
  {
    id: 'nps', domain: 'Customer', name: 'NPS Score', formula: '% Promoters (9-10) - % Detractors (0-6)', type: 'number', better: 'higher', target: 60,
    values: { Today: 58, Week: 62, Month: 64 }, trend: -4.0, tier: 'Operational'
  },
  {
    id: 'return_rate', domain: 'Customer', name: 'Guest Return Rate', formula: 'Returning Customers ÷ Unique Customers', type: 'percent', better: 'higher', target: 40,
    values: { Today: 42, Week: 44, Month: 45 }, trend: -1.0, tier: 'Strategic'
  },
  {
    id: 'complaint_res', domain: 'Customer', name: 'Complaint Res Time', formula: 'Complaint raised → Resolved (min)', type: 'time', better: 'lower', target: 15,
    values: { Today: 18, Week: 12, Month: 14 }, trend: 4.0, tier: 'Smart Alert'
  },

  // INVENTORY
  {
    id: 'food_cost', domain: 'Inventory', name: 'Food Cost %', formula: 'COGS ÷ Food Revenue', type: 'percent', better: 'lower', target: 32,
    values: { Today: 31.5, Week: 30.5, Month: 29.8 }, trend: 1.0, tier: 'Operational'
  },
  {
    id: 'food_waste', domain: 'Inventory', name: 'Food Waste %', formula: 'Waste Value ÷ Total Purchased', type: 'percent', better: 'lower', target: 3,
    values: { Today: 4.2, Week: 2.8, Month: 2.5 }, trend: 1.4, tier: 'Smart Alert'
  },
  {
    id: 'shrinkage', domain: 'Inventory', name: 'Variance Rate', formula: '(Expected - Actual) ÷ Expected', type: 'percent', better: 'lower', target: 1.5,
    values: { Today: 1.8, Week: 1.1, Month: 1.2 }, trend: 0.7, tier: 'Smart Alert'
  },

  // ROI & GROWTH
  {
    id: 'prime_cost', domain: 'ROI', name: 'Prime Cost %', formula: '(Labour + COGS) ÷ Revenue', type: 'percent', better: 'lower', target: 60,
    values: { Today: 64.0, Week: 60.0, Month: 59.6 }, trend: 4.0, tier: 'Strategic'
  },
  {
    id: 'ebitda', domain: 'ROI', name: 'EBITDA Margin', formula: '(Rev - COGS - Labour - OpEx) ÷ Rev', type: 'percent', better: 'higher', target: 12,
    values: { Today: 10.5, Week: 14.2, Month: 14.8 }, trend: -2.0, tier: 'Strategic'
  },
  {
    id: 'breakeven', domain: 'ROI', name: 'Break-Even Covers', formula: 'Fixed Daily Costs ÷ Avg Contribution Margin', type: 'number', better: 'lower', target: 140,
    values: { Today: 145, Week: 138, Month: 135 }, trend: 2.0, tier: 'Operational'
  }
];

const defaultAlerts = [
  { id: 1, domain: 'Inventory', severity: 'amber', message: 'Food Waste tracking at 4.2% today (Target <3%).', action: 'Review prep levels for evening service.', time: '2 hrs ago' },
  { id: 2, domain: 'Customer', severity: 'red', message: '1-Star Review logged on Google (Delivery).', action: 'Respond immediately and log complaint ticket.', time: '4 hrs ago' },
];

const menuData = [
  { name: 'Truffle Burger', pop: 145, profit: 9.50, category: 'Star' },
  { name: 'Spicy Rigatoni', pop: 120, profit: 8.20, category: 'Star' },
  { name: 'House Salad', pop: 45, profit: 7.80, category: 'Puzzle' },
  { name: 'Steak Frites', pop: 30, profit: 14.50, category: 'Puzzle' },
  { name: 'Classic Burger', pop: 160, profit: 4.50, category: 'Plowhorse' },
  { name: 'Fries', pop: 210, profit: 2.50, category: 'Plowhorse' },
  { name: 'Fish Sandwich', pop: 25, profit: 3.50, category: 'Dog' },
  { name: 'Veggie Wrap', pop: 15, profit: 4.00, category: 'Dog' },
];

const domains = [
  { id: 'Home', icon: LayoutDashboard },
  { id: 'Revenue', icon: DollarSign },
  { id: 'Operations', icon: Activity },
  { id: 'Menu', icon: Utensils },
  { id: 'Staff', icon: Users },
  { id: 'Customer', icon: Smile },
  { id: 'Inventory', icon: Package },
  { id: 'ROI', icon: TrendingUp, ownerOnly: true },
];

// --- HELPER COMPONENTS ---

const formatValue = (val, type) => {
  if (val == null) return '-';
  if (type === 'currency') return `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}`;
  if (type === 'percent') return `${val.toFixed(1)}%`;
  if (type === 'time') return `${val.toFixed(1)}m`;
  return val.toFixed(1);
};

const getBenchmarkStatus = (val, target, better) => {
  const diff = (val - target) / target;
  if (better === 'higher') {
    if (val >= target) return 'green';
    if (diff >= -0.1) return 'amber';
    return 'red';
  } else {
    if (val <= target) return 'green';
    if (diff <= 0.1) return 'amber';
    return 'red';
  }
};

const Sparkline = ({ trend, colorClass }) => {
  const isUp = trend > 0;
  const points = isUp ? "0,20 10,18 20,22 30,12 40,5" : "0,5 10,12 20,8 30,18 40,20";
  return (
    <svg width="40" height="25" className={`overflow-visible ${colorClass}`}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// --- CHART COMPONENTS ---

const BarChart = ({ data, ySuffix = '' }) => {
  const max = Math.max(...data.map(d => d.value)) * 1.1; // Add 10% headroom
  return (
    <div className="h-48 w-full flex items-end gap-2 text-xs pt-4">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
          <div className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-800 text-white p-1 px-2 rounded z-10 whitespace-nowrap shadow-lg">
            {d.label}: {ySuffix}{d.value.toLocaleString()}
          </div>
          <div
            className="w-full bg-indigo-500 hover:bg-indigo-400 dark:bg-indigo-600 dark:hover:bg-indigo-500 rounded-t-sm transition-all duration-300"
            style={{ height: `${Math.max(5, (d.value / max) * 100)}%` }}
          />
          <span className="text-slate-500 dark:text-slate-400 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  );
};

const DonutChart = ({ data }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  let accPercent = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-4">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          {data.map((d, i) => {
            const percent = (d.value / total) * 100;
            const dasharray = `${percent} ${100 - percent}`;
            const dashoffset = -accPercent;
            accPercent += percent;
            return (
              <circle
                key={i} cx="18" cy="18" r="15.915" fill="transparent" stroke="currentColor" strokeWidth="6"
                strokeDasharray={dasharray} strokeDashoffset={dashoffset}
                className={`${d.color} transition-all duration-1000 ease-out hover:opacity-80 cursor-pointer`}
              />
            );
          })}
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        {data.map((d, i) => (
          <div key={i} className="flex items-center text-sm">
            <span className={`w-3 h-3 rounded-full mr-2 bg-current ${d.color}`} />
            <span className="text-slate-700 dark:text-slate-300 w-20">{d.label}</span>
            <span className="font-semibold text-slate-900 dark:text-white">{(d.value / total * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const QuadrantChart = ({ data }) => {
  const maxPop = Math.max(...data.map(d => d.pop)) * 1.1;
  const maxProf = Math.max(...data.map(d => d.profit)) * 1.1;

  return (
    <div className="relative w-full aspect-square sm:aspect-video bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs">
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 opacity-50">
        <div className="border-b border-r border-slate-200 dark:border-slate-700 flex p-2 bg-slate-50 dark:bg-slate-800/50"><span className="text-slate-500 font-semibold uppercase">Puzzles</span></div>
        <div className="border-b border-slate-200 dark:border-slate-700 flex justify-end p-2 bg-amber-50 dark:bg-amber-900/10"><span className="text-amber-600 font-semibold uppercase">Stars</span></div>
        <div className="border-r border-slate-200 dark:border-slate-700 flex items-end p-2 bg-red-50 dark:bg-red-900/10"><span className="text-red-600 font-semibold uppercase">Dogs</span></div>
        <div className="flex items-end justify-end p-2 bg-emerald-50 dark:bg-emerald-900/10"><span className="text-emerald-600 font-semibold uppercase">Plowhorses</span></div>
      </div>

      {/* Axis Labels */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-slate-400 font-medium">Popularity (Volume) &rarr;</div>
      <div className="absolute left-1 top-1/2 -translate-y-1/2 -rotate-90 origin-left text-slate-400 font-medium">&larr; Profitability ($)</div>

      {data.map((item, i) => {
        const left = `${(item.pop / maxPop) * 100}%`;
        const bottom = `${(item.profit / maxProf) * 100}%`;
        return (
          <div key={i} className="absolute w-3 h-3 rounded-full bg-indigo-500 border border-white shadow transform -translate-x-1.5 translate-y-1.5 group cursor-pointer hover:scale-150 transition-transform z-10" style={{ left, bottom }}>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap z-50 pointer-events-none">
              <span className="font-bold">{item.name}</span> <br />
              <span className="text-slate-300 text-[10px]">Pop: {item.pop} | Prof: ${item.profit.toFixed(2)}</span>
            </div>
          </div>
        )
      })}
    </div>
  );
};

const Heatmap = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = ['11a', '1p', '3p', '5p', '7p', '9p'];

  const generateIntensity = (day, hour) => {
    let base = 30;
    if (['Fri', 'Sat'].includes(day)) base += 40;
    if (['7p', '1p'].includes(hour)) base += 30;
    if (['3p', '5p'].includes(hour)) base -= 20;
    if (day === 'Mon' || day === 'Tue') base -= 15;
    return Math.max(0, Math.min(100, base + (Math.random() * 20 - 10)));
  };

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[500px]">
        <div className="grid grid-cols-[auto_repeat(6,1fr)] gap-1 mb-1 text-xs text-slate-500 text-center">
          <div className="w-10"></div>
          {hours.map(h => <div key={h}>{h}</div>)}
        </div>
        {days.map(day => (
          <div key={day} className="grid grid-cols-[auto_repeat(6,1fr)] gap-1 mb-1">
            <div className="w-10 text-xs text-slate-500 font-medium self-center text-right pr-2">{day}</div>
            {hours.map(h => {
              const val = generateIntensity(day, h);
              return (
                <div key={`${day}-${h}`} className="relative group h-8 rounded-sm bg-emerald-500" style={{ opacity: val / 100 }}>
                  <div className="absolute inset-0 hidden group-hover:flex items-center justify-center bg-slate-900 text-white text-[10px] rounded-sm opacity-100 z-10">
                    {val.toFixed(0)}%
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};


// --- MAIN APP COMPONENT ---

export default function App() {
  const [activeDomain, setActiveDomain] = useState('Home');
  const [timeframe, setTimeframe] = useState('Today');
  const [role, setRole] = useState('Manager');
  const [darkMode, setDarkMode] = useState(false);
  const [alerts, setAlerts] = useState(defaultAlerts);
  const [simulationActive, setSimulationActive] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  // Auto-apply dark mode to body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const visibleDomains = useMemo(() => {
    return domains.filter(d => role === 'Owner' || !d.ownerOnly);
  }, [role]);

  // Handle Role change logic
  useEffect(() => {
    if (role === 'Manager' && activeDomain === 'ROI') {
      setActiveDomain('Home');
    }
  }, [role, activeDomain]);

  const toggleSimulation = () => {
    if (simulationActive) {
      setSimulationActive(false);
      setAlerts(alerts.filter(a => !a.isSimulated));
    } else {
      setSimulationActive(true);
      const simAlerts = [
        { id: Date.now(), domain: 'Operations', severity: 'red', message: 'Kitchen Ticket Time exceeded 25 mins.', action: 'Deploy prep staff to grill station immediately.', time: 'Just now', isSimulated: true },
        { id: Date.now() + 1, domain: 'Operations', severity: 'red', message: 'Order to Delivery > 45 mins.', action: 'Pause external delivery platforms for 30 mins.', time: 'Just now', isSimulated: true },
        { id: Date.now() + 2, domain: 'Menu', severity: 'amber', message: 'Order Error Rate spiking.', action: 'Check expo station for missing modifiers.', time: '1 min ago', isSimulated: true }
      ];
      setAlerts(prev => [...simAlerts, ...prev]);
      setAlertsOpen(true); // Auto-open panel to show alerts
    }
  };

  const removeAlert = (id) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  // Build current KPIs with simulation overrides
  const getKpisForCurrentView = () => {
    return kpiLibrary.map(kpi => {
      let val = kpi.values[timeframe];
      let t = kpi.trend;

      // Simulation overrides (only affects 'Today')
      if (simulationActive && timeframe === 'Today') {
        if (kpi.id === 'ktt') { val = 28.5; t = 12.0; }
        if (kpi.id === 'delivery_time') { val = 55; t = 15.0; }
        if (kpi.id === 'order_error') { val = 4.5; t = 3.5; }
        if (kpi.id === 'rev') { val = 6200; t = 5.0; } // Rush hour = more revenue
        if (kpi.id === 'seat_util') { val = 95; t = 12.0; }
      }

      const status = getBenchmarkStatus(val, kpi.target, kpi.better);
      const hasActiveAlert = alerts.some(a => a.domain === kpi.domain && a.message.toLowerCase().includes(kpi.name.toLowerCase().split(' ')[0]));

      return { ...kpi, currentValue: val, currentTrend: t, status, hasActiveAlert };
    });
  };

  const kpis = getKpisForCurrentView();

  // --- SUB-COMPONENTS ---

  const KPICard = ({ kpi }) => {
    const isUp = kpi.currentTrend > 0;
    const trendColor = isUp ? 'text-emerald-500' : 'text-red-500';
    const TrendIcon = isUp ? TrendingUp : TrendingDown;

    const statusColors = {
      green: 'bg-emerald-500',
      amber: 'bg-amber-500',
      red: 'bg-red-500'
    };

    // Filter Strategic KPIs for Manager (if we want to hide or dim them, but brief says Manager has operational focus. I will render them but maybe indicate tier).
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 shadow-sm flex flex-col relative overflow-hidden group hover:shadow-md transition-shadow">
        {/* Top Status Border */}
        <div className={`absolute top-0 left-0 w-full h-1 ${statusColors[kpi.status]} transition-colors duration-500`} />

        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{kpi.name}</h3>
            {kpi.hasActiveAlert && <Bell className="w-4 h-4 text-red-500 animate-pulse" />}
          </div>
          <div className="group/tooltip relative cursor-help">
            <Info className="w-4 h-4 text-slate-400" />
            <div className="absolute right-0 bottom-full mb-2 hidden group-hover/tooltip:block bg-slate-800 text-white text-xs p-2 rounded shadow-lg whitespace-nowrap z-20">
              <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-1 block">{kpi.tier} KPI</span>
              {kpi.formula} <br />
              Target: {kpi.better === 'lower' ? '<' : '>'}{formatValue(kpi.target, kpi.type)}
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between mt-auto">
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1 transition-all">
              {formatValue(kpi.currentValue, kpi.type)}
            </div>
            <div className="flex items-center text-xs font-medium">
              <span className={`flex items-center ${kpi.currentTrend === 0 ? 'text-slate-500' : trendColor}`}>
                {kpi.currentTrend !== 0 && <TrendIcon className="w-3 h-3 mr-1" />}
                {Math.abs(kpi.currentTrend)}%
              </span>
              <span className="text-slate-400 dark:text-slate-500 ml-2">vs last period</span>
            </div>
          </div>
          <div className="hidden sm:block opacity-60">
            <Sparkline trend={kpi.currentTrend} colorClass={statusColors[kpi.status].replace('bg-', 'text-')} />
          </div>
        </div>
      </div>
    );
  };

  const renderDomainContent = () => {
    let displayKpis = [];

    if (activeDomain === 'Home') {
      displayKpis = kpis.filter(k => ['rev', 'ktt', 'labour_cost', 'table_turn', 'nps', 'delivery_time'].includes(k.id));
    } else {
      displayKpis = kpis.filter(k => k.domain === activeDomain);
    }

    return (
      <div className="space-y-6 pb-20 md:pb-0">
        {/* Header / Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
              {activeDomain === 'Home' ? 'Command Centre' : `${activeDomain} Intelligence`}
              {simulationActive && <span className="ml-3 text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full animate-pulse border border-red-200">RUSH SIMULATION ACTIVE</span>}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {activeDomain === 'Home' ? 'Your live operational nerve centre.' : `Deep dive into ${activeDomain.toLowerCase()} metrics.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg flex text-sm shadow-inner">
              {['Today', 'This Week', 'This Month'].map(tf => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1.5 rounded-md transition-colors ${timeframe === tf ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  {tf.split(' ')[1] || tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
          {displayKpis.map(kpi => <KPICard key={kpi.id} kpi={kpi} />)}
        </div>

        {/* Domain Specific Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {activeDomain === 'Home' && (
            <>
              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Revenue Trend (Last 7 Days)</h3>
                <BarChart data={[
                  { label: 'Mon', value: 3200 }, { label: 'Tue', value: 3400 }, { label: 'Wed', value: 4100 },
                  { label: 'Thu', value: 4800 }, { label: 'Fri', value: 6800 }, { label: 'Sat', value: 7200 },
                  { label: 'Sun', value: 5400 }
                ]} ySuffix="$" />
              </div>
              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 flex justify-between">
                  Active Intelligence
                  <button onClick={toggleSimulation} className={`text-xs px-3 py-1 rounded border ${simulationActive ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:border-red-800' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600'}`}>
                    {simulationActive ? 'End Rush Sim' : 'Simulate Rush'}
                  </button>
                </h3>
                <div className="flex-1 flex items-center justify-center text-center p-4">
                  {alerts.length === 0 ? (
                    <div className="text-emerald-500 flex flex-col items-center">
                      <CheckCircle className="w-12 h-12 mb-2 opacity-50" />
                      <span className="font-medium">All systems normal</span>
                      <span className="text-xs text-slate-500 mt-1">No critical alerts detected</span>
                    </div>
                  ) : (
                    <div className="w-full text-left">
                      <div className="flex items-center gap-2 text-red-500 mb-4">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="font-medium">{alerts.length} Actionable Alerts</span>
                      </div>
                      <button onClick={() => setAlertsOpen(true)} className="w-full py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                        Open Alert Feed &rarr;
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeDomain === 'Revenue' && (
            <>
              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Channel Mix</h3>
                <DonutChart data={[
                  { label: 'Dine-In', value: 55, color: 'text-indigo-500' },
                  { label: 'Delivery', value: 30, color: 'text-sky-500' },
                  { label: 'Takeaway', value: 15, color: 'text-emerald-500' }
                ]} />
              </div>
              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Daily vs Target</h3>
                <BarChart data={[
                  { label: 'Target', value: 5000 },
                  { label: 'Actual', value: simulationActive ? 6200 : 4850 }
                ]} ySuffix="$" />
              </div>
            </>
          )}

          {activeDomain === 'Operations' && (
            <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm col-span-1 lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200">Dead-Slot / Rush Heatmap (RevPASH Volatility)</h3>
                <span className="text-xs text-slate-400">Darker = Higher Volume</span>
              </div>
              <Heatmap />
            </div>
          )}

          {activeDomain === 'Menu' && (
            <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm col-span-1 lg:col-span-2">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Menu Engineering Quadrant</h3>
              <QuadrantChart data={menuData} />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen w-full font-sans transition-colors duration-300 ${darkMode ? 'dark' : ''}`}>
      <div className="h-screen w-full flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">

        {/* SIDEBAR (Desktop) */}
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-10 shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
          <div className="p-6 pb-8 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-sky-500">OpsCore</h1>
          </div>

          <div className="px-4 pb-4">
            <div className="p-1 bg-slate-100 dark:bg-slate-800 rounded-lg flex text-sm">
              <button onClick={() => setRole('Manager')} className={`flex-1 py-1.5 rounded-md text-center font-medium transition-colors ${role === 'Manager' ? 'bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}>Manager</button>
              <button onClick={() => setRole('Owner')} className={`flex-1 py-1.5 rounded-md text-center font-medium transition-colors ${role === 'Owner' ? 'bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}>Owner</button>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 space-y-1 scrollbar-hide">
            {visibleDomains.map(d => {
              const active = activeDomain === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setActiveDomain(d.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${active ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'}`}
                >
                  <d.icon className={`w-5 h-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  {d.id}
                </button>
              )
            })}
          </nav>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <button onClick={() => setDarkMode(!darkMode)} className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
              <span className="flex items-center gap-2">{darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} Theme</span>
              <span className="text-xs uppercase tracking-wider">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </aside>

        {/* MOBILE HEADER */}
        <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold">OpsCore</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setAlertsOpen(true)} className="relative">
              <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              {alerts.length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU FULLSCREEN */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-16 bg-white dark:bg-slate-900 z-20 flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-center">
              <div className="p-1 bg-slate-100 dark:bg-slate-800 rounded-lg flex text-sm w-full max-w-xs">
                <button onClick={() => setRole('Manager')} className={`flex-1 py-1.5 rounded-md text-center font-medium ${role === 'Manager' ? 'bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>Manager</button>
                <button onClick={() => setRole('Owner')} className={`flex-1 py-1.5 rounded-md text-center font-medium ${role === 'Owner' ? 'bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>Owner</button>
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              {visibleDomains.map(d => (
                <button
                  key={d.id}
                  onClick={() => { setActiveDomain(d.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all ${activeDomain === d.id ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-600 dark:text-slate-400 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'}`}
                >
                  <d.icon className="w-5 h-5" /> {d.id}
                </button>
              ))}
            </nav>
            <div className="p-6">
              <button onClick={() => { setDarkMode(!darkMode); setMobileMenuOpen(false); }} className="w-full py-3 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center gap-2 font-medium">
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />} Toggle Theme
              </button>
            </div>
          </div>
        )}

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 relative">
          {/* DESKTOP TOP BAR */}
          <header className="hidden md:flex h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 items-center justify-between px-6 shrink-0 sticky top-0 z-10">
            <div className="flex items-center text-sm font-medium text-slate-500 dark:text-slate-400">
              Live Dashboard &middot; {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}
            </div>
            <div className="flex items-center gap-4">
              {simulationActive && <div className="text-xs font-bold text-red-500 animate-pulse bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded border border-red-200 dark:border-red-800">SIMULATION MODE</div>}
              <button onClick={() => setAlertsOpen(true)} className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                {alerts.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>}
              </button>
              <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center overflow-hidden">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{role.substring(0, 1)}</span>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scroll-smooth">
            <div className="max-w-7xl mx-auto">
              {renderDomainContent()}
            </div>
          </div>
        </main>

        {/* SMART ALERTS PANEL (Desktop right-sidebar / Mobile full-screen overlay) */}
        {alertsOpen && (
          <aside className={`fixed inset-0 md:inset-auto md:relative z-50 md:z-auto w-full md:w-80 lg:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 shadow-2xl md:shadow-none transition-transform duration-300 transform translate-x-0`}>
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50 dark:bg-slate-900/80">
              <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-indigo-500" /> Smart Alerts
              </h2>
              <button onClick={() => setAlertsOpen(false)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-950">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-600">
                  <CheckCircle className="w-12 h-12 mb-3 opacity-20" />
                  <p>No active alerts.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {alerts.map(alert => (
                    <div key={alert.id} className={`p-4 rounded-xl border relative overflow-hidden bg-white dark:bg-slate-900 ${alert.severity === 'red' ? 'border-red-200 dark:border-red-900/50 shadow-sm shadow-red-100 dark:shadow-none' : 'border-amber-200 dark:border-amber-900/50'}`}>
                      <div className={`absolute top-0 left-0 w-1 h-full ${alert.severity === 'red' ? 'bg-red-500' : 'bg-amber-500'}`} />
                      <div className="flex justify-between items-start mb-2 pl-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${alert.severity === 'red' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30'}`}>
                          {alert.domain}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {alert.time}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2 pl-2 leading-tight">
                        {alert.message}
                      </p>
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded mt-3 ml-2 text-xs border border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Recommended Action:</span>
                        <span className="text-slate-600 dark:text-slate-400">{alert.action}</span>
                      </div>
                      <div className="flex justify-end mt-3 gap-2 pl-2">
                        <button onClick={() => removeAlert(alert.id)} className="text-xs px-3 py-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded font-medium transition-colors">
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              <button onClick={toggleSimulation} className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors flex justify-center items-center gap-2 ${simulationActive ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:border-red-800' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200 dark:shadow-none'}`}>
                <Settings className="w-4 h-4" /> {simulationActive ? 'End Peak Rush Sim' : 'Simulate Peak Rush'}
              </button>
              <p className="text-center text-[10px] text-slate-400 mt-2">Use this to demo threshold triggers.</p>
            </div>
          </aside>
        )}

      </div>
    </div>
  );
}
