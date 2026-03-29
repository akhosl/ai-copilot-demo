import { useState, useEffect, useRef } from "react";
import {
  Anchor, Zap, TrendingUp, Users, Wrench, Calendar, ChevronRight,
  AlertTriangle, CheckCircle, Clock, BarChart2, Send, Sparkles,
  RefreshCw, Bell, Settings, ChevronDown, ArrowUpRight, X,
  Ship, DollarSign, Activity, Target, MessageSquare, Star, Bot
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

// ─── Mock Data ──────────────────────────────────────────────────────────────

const BOATS = [
  { id: 1, owner: "Emily Chen", boat: "Blue Horizon", type: "Sailboat", slip: "A-12", lastService: "2025-08-14", status: "overdue", urgency: "high", issue: "Engine inspection overdue", revenue: 420 },
  { id: 2, owner: "Marcus Webb", boat: "Sundancer", type: "Motorboat", slip: "B-04", lastService: "2025-09-22", status: "overdue", urgency: "high", issue: "Hull cleaning & bottom paint", revenue: 680 },
  { id: 3, owner: "Sofia Reyes", boat: "La Paloma", type: "Sailboat", slip: "A-07", lastService: "2025-10-05", status: "overdue", urgency: "medium", issue: "Rigging inspection due", revenue: 310 },
  { id: 4, owner: "James Holloway", boat: "Seabreeze II", type: "Motorboat", slip: "C-18", lastService: "2025-07-30", status: "overdue", urgency: "high", issue: "Winterization not completed", revenue: 520 },
  { id: 5, owner: "Priya Nair", boat: "Monsoon", type: "Catamaran", slip: "D-02", lastService: "2025-11-01", status: "overdue", urgency: "medium", issue: "Annual safety inspection", revenue: 290 },
  { id: 6, owner: "Derek Flynn", boat: "Maverick", type: "Motorboat", slip: "B-11", lastService: "2025-09-10", status: "overdue", urgency: "low", issue: "Propeller check recommended", revenue: 180 },
  { id: 7, owner: "Hana Yoshida", boat: "Sakura", type: "Sailboat", slip: "A-03", lastService: "2025-10-18", status: "upcoming", urgency: "medium", issue: "Hull cleaning due next month", revenue: 350 },
  { id: 8, owner: "Tom Breckenridge", boat: "Wild Card", type: "Motorboat", slip: "C-09", lastService: "2025-08-25", status: "overdue", urgency: "high", issue: "Engine service 90 days overdue", revenue: 760 },
  { id: 9, owner: "Camille Fontaine", boat: "Côte d'Azur", type: "Sailboat", slip: "A-15", lastService: "2025-11-14", status: "upcoming", urgency: "low", issue: "Winch service recommended", revenue: 210 },
  { id: 10, owner: "Raj Patel", boat: "Velocity", type: "Speedboat", slip: "E-06", lastService: "2025-09-30", status: "overdue", urgency: "medium", issue: "Gel coat restoration", revenue: 540 },
  { id: 11, owner: "Lena Kovač", boat: "Aurora Borealis", type: "Catamaran", slip: "D-08", lastService: "2025-10-22", status: "upcoming", urgency: "low", issue: "Safety gear refresh", revenue: 160 },
  { id: 12, owner: "Carlos Mendez", boat: "Viento Libre", type: "Sailboat", slip: "A-21", lastService: "2025-08-05", status: "overdue", urgency: "high", issue: "Mast inspection & engine flush", revenue: 890 },
  { id: 13, owner: "Naomi Foster", boat: "Silver Lining", type: "Motorboat", slip: "B-17", lastService: "2025-11-20", status: "ok", urgency: "low", issue: "Recently serviced", revenue: 0 },
  { id: 14, owner: "Patrick Dunn", boat: "The Drifter", type: "Motorboat", slip: "C-03", lastService: "2025-07-12", status: "overdue", urgency: "high", issue: "Multiple services past due", revenue: 1100 },
  { id: 15, owner: "Yuki Tanaka", boat: "Kaze", type: "Sailboat", slip: "A-09", lastService: "2025-10-30", status: "upcoming", urgency: "medium", issue: "Pre-season rigging check", revenue: 340 },
];

const TECHNICIANS = [
  { name: "Alex Moreno", jobs: 9, capacity: 6, status: "overloaded" },
  { name: "Maya Singh", jobs: 2, capacity: 6, status: "available" },
  { name: "Chris Park", jobs: 5, capacity: 6, status: "balanced" },
  { name: "Dana Rivers", jobs: 7, capacity: 6, status: "overloaded" },
];

const SLIP_FORECAST = [
  { day: "Mon", occupancy: 71 },
  { day: "Tue", occupancy: 74 },
  { day: "Wed", occupancy: 68 },
  { day: "Thu", occupancy: 79 },
  { day: "Fri", occupancy: 85 },
  { day: "Sat", occupancy: 94 },
  { day: "Sun", occupancy: 91 },
  { day: "Mon+", occupancy: 82 },
  { day: "Tue+", occupancy: 76 },
  { day: "Wed+", occupancy: 73 },
];

const REVENUE_OPPORTUNITIES = [
  {
    id: 1,
    title: "Hull Cleaning Bundle",
    desc: "8 sailboats haven't had hull cleaning in 90+ days. Targeted bundle offer projected to convert 5–6.",
    value: "$2,400",
    type: "upsell",
    target: "sailboat",
    outreach: "Hi {name}, your boat {boat} is due for its hull cleaning service. We're running a spring bundle this week — hull clean + bottom paint for $480, saving you $120 off standard pricing. Availability is limited. Want us to book you in?",
    boats: ["Emily Chen", "Sofia Reyes", "Hana Yoshida", "Camille Fontaine", "Carlos Mendez", "Yuki Tanaka", "Lena Kovač", "Priya Nair"],
  },
  {
    id: 2,
    title: "Engine Inspection Campaign",
    desc: "4 motorboat owners haven't had engine checks in 60+ days. Pre-summer inspection reminder recommended.",
    value: "$1,680",
    type: "service",
    target: "motorboat",
    outreach: "Hi {name}, based on {boat}'s service history, we recommend scheduling an engine inspection before peak season. We have availability this week and can typically complete this in a single day. Want us to reserve a slot for you?",
    boats: ["Emily Chen", "Marcus Webb", "Tom Breckenridge", "Patrick Dunn"],
  },
  {
    id: 3,
    title: "Weekend Transient Slips",
    desc: "4 empty slips projected for this weekend. Targeted promotion on Dockwa and direct SMS could fill 3.",
    value: "$960",
    type: "occupancy",
    target: "transient",
    outreach: "Ahoy! Harbor Bay Marina has a few premium slips available this weekend — perfect for day trips or overnight stays. Our facilities include pump-out, shore power, and on-site fuel. Book now at harborbay.com or call us directly.",
    boats: [],
  },
  {
    id: 4,
    title: "Winterization Reminders",
    desc: "6 seasonal boat owners haven't booked winterization. Late-season urgency message can recover $3,000+.",
    value: "$3,120",
    type: "seasonal",
    target: "seasonal",
    outreach: "Hi {name}, a friendly reminder that winterization season is winding down and {boat} hasn't been scheduled yet. Unprotected engines risk freeze damage over winter. We have a few openings left this month — want us to lock in a time for you?",
    boats: ["James Holloway", "Derek Flynn", "Raj Patel", "Tom Breckenridge", "Patrick Dunn", "Carlos Mendez"],
  },
];

const ACTIONS = [
  { id: 1, priority: "urgent", label: "Contact Patrick Dunn", desc: "Multiple services 100+ days overdue on The Drifter. Estimated recovery: $1,100.", icon: "alert" },
  { id: 2, priority: "urgent", label: "Contact Emily Chen", desc: "Engine inspection overdue on Blue Horizon. Pre-summer window closing.", icon: "wrench" },
  { id: 3, priority: "high", label: "Rebalance Tuesday Schedule", desc: "Move 2 jobs from Alex Moreno to Maya Singh. Reduces backlog and improves utilization.", icon: "calendar" },
  { id: 4, priority: "high", label: "Hull Cleaning Outreach", desc: "Send bundle offer to 8 sailboat owners. Projected conversion: 5–6 bookings.", icon: "ship" },
  { id: 5, priority: "medium", label: "Promote Weekend Slips", desc: "4 empty slips next weekend. Launch Dockwa promotion + SMS blast.", icon: "anchor" },
  { id: 6, priority: "medium", label: "Winterization Final Push", desc: "6 customers unbooked. Deadline urgency message recommended this week.", icon: "bell" },
];

const NOTIFICATIONS = [
  { id: 1, title: "Storm Warning: Gale Winds", message: "Gale force winds expected tonight. Routine dock checks initiated.", time: "10m ago", read: false, type: "alert" },
  { id: 2, title: "New Transient Booking", message: "Sarah Jenkins booked a premium slip for this weekend on Dockwa.", time: "1h ago", read: false, type: "success" },
  { id: 3, title: "Service Completed", message: "Hull cleaning & bottom paint for 'Blue Horizon' finished by Maya Singh.", time: "3h ago", read: true, type: "info" },
  { id: 4, title: "System Optimization", message: "DockMaster AI sync completed successfully. 8 new insights generated.", time: "5h ago", read: true, type: "info" }
];

const INACTIVE_CUSTOMERS = [
  { id: 1, name: "Robert Fischer", boat: "Wind Dancer", lastVisit: "2025-08-12", value: "$4,200/yr", status: "churn-risk" },
  { id: 2, name: "Elena Rostova", boat: "Nautilus", lastVisit: "2025-09-04", value: "$1,800/yr", status: "inactive" },
  { id: 3, name: "David Kim", boat: "Seoul Mate", lastVisit: "2025-07-21", value: "$3,100/yr", status: "churn-risk" },
  { id: 4, name: "Michael Chang", boat: "The Oasis", lastVisit: "2025-10-15", value: "$5,500/yr", status: "inactive" },
  { id: 5, name: "Laura Palmer", boat: "Black Lodge", lastVisit: "2025-06-30", value: "$2,900/yr", status: "churn-risk" },
  { id: 6, name: "Sven Berg", boat: "Valkyrie", lastVisit: "2025-09-18", value: "$1,200/yr", status: "inactive" }
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const URGENCY_STYLES = {
  high: "bg-red-500/20 text-red-400 border border-red-500/30",
  medium: "bg-amber-500/20 text-amber-400 border border-amber-500/30",
  low: "bg-sky-500/20 text-sky-400 border border-sky-500/30",
};

const PRIORITY_STYLES = {
  urgent: { bar: "bg-red-500", badge: "bg-red-500/20 text-red-400 border-red-500/30" },
  high: { bar: "bg-amber-500", badge: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  medium: { bar: "bg-sky-500", badge: "bg-sky-500/20 text-sky-400 border-sky-500/30" },
};

const overdueBoats = BOATS.filter(b => b.status === "overdue");
const totalRevOpp = REVENUE_OPPORTUNITIES.reduce((s, r) => s + parseInt(r.value.replace(/[$,]/g, "")), 0);

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm shadow-xl">
        <div className="text-slate-400 text-xs mb-1">{label}</div>
        <div className="text-cyan-400 font-bold">{payload[0].value}% occupancy</div>
      </div>
    );
  }
  return null;
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function MarinaAICopilot() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const unreadCount = notifications.filter(n => !n.read).length;
  const [toasts, setToasts] = useState([]);
  
  const [analyzed, setAnalyzed] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeOutreach, setActiveOutreach] = useState(null);
  const [outreachText, setOutreachText] = useState("");
  const [typingOutreach, setTypingOutreach] = useState(false);
  const [completedActions, setCompletedActions] = useState([]);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [showMarinaMenu, setShowMarinaMenu] = useState(false);
  const MARINAS = ["Harbor Bay Marina", "Sunset Cove", "Pelican Point Detachment"];
  const [activeMarina, setActiveMarina] = useState(MARINAS[0]);
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const [showRevOppModal, setShowRevOppModal] = useState(false);
  const [showOccupancyModal, setShowOccupancyModal] = useState(false);
  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const [showApiSettingsModal, setShowApiSettingsModal] = useState(false);
  
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { id: Date.now(), role: "system", text: "Hi! I am your AI Marina Copilot. How can I assist you with your operations today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  
  const outreachRef = useRef(null);

  // Prevent background scrolling when any modal is open
  useEffect(() => {
    if (showRevOppModal || showOccupancyModal || showInactiveModal || showApiSettingsModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [showRevOppModal, showOccupancyModal, showInactiveModal, showApiSettingsModal]);

  useEffect(() => {
    if (showChat) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, showChat, isTyping]);

  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => {
      setToasts(p => p.filter(t => t.id !== id));
    }, 3500);
  };

  const markAllRead = () => {
    if (unreadCount === 0) return;
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    addToast("All notifications marked as read", "success");
  };

  const handleSendOutreach = (target) => {
    addToast(`Message successfully sent to ${target}!`, "success");
    setActiveOutreach(null);
  };

  const handleSendChat = async (e) => {
    e?.preventDefault();
    if (!chatInput.trim() || !analyzed) {
      if (!analyzed && chatInput.trim()) {
        addToast("Please run AI Analysis first so I have data.", "alert");
      }
      return;
    }

    const userMsg = { id: Date.now(), role: "user", text: chatInput.trim() };
    setChatMessages(p => [...p, userMsg]);
    setChatInput("");
    setIsTyping(true);

    const query = userMsg.text.toLowerCase();
    
    setTimeout(() => {
      let reply = "I'm specifically trained to help you manage the Marina! Try asking me about our weekend occupancy, overdue maintenance, revenue opportunities, or churn-risk customers.";
      
      // Greetings & Natural Conversation
      if (query.match(/^(hi|hello|hey|greetings|morning|afternoon|evening)/)) {
        reply = "Hello there! I'm your Marina AI Copilot. How are things on the dock today? I can help you check on occupancy, maintenance, or revenue.";
      } else if (query.includes("how are you") || query.includes("how are things") || query.includes("status") || query.includes("what's up")) {
        reply = "I'm doing great! Operations are looking solid. We have a 91% occupancy projection for the weekend, though there are a few boats overdue for maintenance we should look at.";
      } else if (query.includes("thank")) {
        reply = "You're very welcome! I'm always here if you need anything else.";
      } else if (query.includes("who are you") || query.includes("what can you do")) {
        reply = "I'm your AI Copilot! I monitor the marina's data in real-time. I can draft emails, analyze churn risk, alert you of overdue maintenance, and track revenue.";
      } else if (query.includes("joke") || query.includes("funny")) {
        reply = "Why did the boat go to the doctor? Because it was feeling a little dinghy! 🚤";
      }
      
      // Advice / Opinion
      else if (query.includes("what should i do") || query.includes("opinion") || query.includes("recommend") || query.includes("advice")) {
        reply = "My recommendation is to tackle the highest-value items first: Launch the 'Winterization Reminders' campaign ($6,000 opportunity) and contact the 2 high-urgency overdue boats (Black Pearl and Sea Breeze) to ensure safety.";
      }

      // Meanings and Definitions
      else if (query.includes("what is") || query.includes("what does") || query.includes("what are") || query.includes("mean") || query.includes("explain")) {
        if (query.includes("revenue") || query.includes("opportunity") || query.includes("opportunities")) {
          reply = "Revenue Opportunities are active promotional campaigns generated by analyzing your customer data. Launching these helps capture seasonal revenue, like winterizing services.";
        } else if (query.includes("inactive") || query.includes("churn")) {
          reply = "An Inactive Customer is a boater whose activity (like fuel purchases or slip bookings) has dropped significantly compared to last year. Reaching out with offers helps prevent them from leaving.";
        } else if (query.includes("overdue") || query.includes("maintenance")) {
          reply = "Overdue maintenance refers to vessels that have surpassed their scheduled service dates. High-urgency boats pose a safety risk and should be contacted immediately.";
        } else if (query.includes("occupancy")) {
          reply = "Occupancy shows the percentage of your slips that are currently booked or projected to be booked. High weekend occupancy means you're almost full!";
        } else {
          reply = "I'm a Marina Copilot, so I mainly track revenue, maintenance, occupancy, and customer churn. Which of those would you like me to explain?";
        }
      }

      // Specific List / Names Queries
      else if (query.includes("who are") || query.includes("names") || query.includes("list") || query.includes("show me")) {
        if (query.includes("inactive") || query.includes("churn") || query.includes("customer") || query.includes("people")) {
          const names = INACTIVE_CUSTOMERS.map(c => c.name).join(", ");
          reply = `Sure! The customers currently at risk of churn are: ${names}. Their combined potential value is over $18,000.`;
        } else if (query.includes("overdue") || query.includes("maintenance") || query.includes("boat")) {
          const names = overdueBoats.map(b => b.boat).join(", ");
          reply = `The boats currently overdue for maintenance are: ${names}.`;
        } else if (query.includes("revenue") || query.includes("opportunity") || query.includes("campaign")) {
          const names = REVENUE_OPPORTUNITIES.map(c => c.name).join(", ");
          reply = `The current active campaigns are: ${names}.`;
        } else {
          reply = "I can list the names of inactive customers, overdue boats, or revenue campaigns. What would you like to see?";
        }
      }

      // Dashboard Data (Status)
      else if (query.includes("overdue") || query.includes("maintenance")) {
        const count = overdueBoats.length;
        const highest = overdueBoats.filter(b => b.urgency === "high").map(b => b.boat).slice(0, 3).join(", ");
        reply = `You currently have ${count} boats overdue for maintenance. The highest priority vessels belong to ${highest || "nobody currently"}.`;
      } else if (query.includes("occupancy") || query.includes("slip") || query.includes("weekend")) {
        reply = `Weekend occupancy is currently projected beautifully at 91%, leaving just 4 transient slips available. We should definitely run the Dockwa promotion to fill them!`;
      } else if (query.includes("inactive") || query.includes("churn")) {
        reply = `I'm tracking ${INACTIVE_CUSTOMERS.length} customers at risk of churn right now. Since their combined annual value is over $18k, I highly recommend sending out the re-engagement offers.`;
      } else if (query.includes("revenue") || query.includes("opportunity") || query.includes("upsell")) {
        reply = `I've found $${(totalRevOpp / 1000).toFixed(1)}k in revenue opportunities across ${REVENUE_OPPORTUNITIES.length} active campaigns! "Winterization Reminders" is the most urgent one to run.`;
      } else if (query.includes("draft") || query.includes("write") || query.includes("email") || query.includes("message")) {
        reply = `Sure thing! I've prepared a personalized draft for the top revenue campaign right now.`;
        setActiveOutreach(REVENUE_OPPORTUNITIES[0]);
      }

      setChatMessages(p => [...p, { id: Date.now(), role: "system", text: reply }]);
      setIsTyping(false);
    }, 1000 + Math.random() * 800);
  };


  const runAnalysis = () => {
    if (analyzed) return;
    setAnalyzing(true);
    setAnalysisProgress(0);
    const interval = setInterval(() => {
      setAnalysisProgress(p => {
        if (p >= 100) { clearInterval(interval); return 100; }
        return p + Math.random() * 18 + 4;
      });
    }, 120);
    setTimeout(() => {
      clearInterval(interval);
      setAnalysisProgress(100);
      setAnalyzing(false);
      setAnalyzed(true);
      addToast("AI Analysis completed. Found 6 high-urgency issues and $8.1k in opportunities.", "success");
    }, 1800);
  };

  const generateOutreach = (opp) => {
    setActiveOutreach(opp);
    setOutreachText("");
    setTypingOutreach(true);
    const sampleName = opp.boats[0] || "Valued Customer";
    const sampleBoat = BOATS.find(b => b.owner === sampleName)?.boat || "your vessel";
    const msg = opp.outreach.replace("{name}", sampleName.split(" ")[0]).replace("{boat}", sampleBoat);
    let i = 0;
    const typeInterval = setInterval(() => {
      if (i <= msg.length) {
        setOutreachText(msg.slice(0, i));
        i++;
      } else {
        clearInterval(typeInterval);
        setTypingOutreach(false);
      }
    }, 18);
    setTimeout(() => outreachRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const toggleAction = (id) => {
    setCompletedActions(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  };

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 font-sans" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>

      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-48 -left-48 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-purple-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-cyan-600/6 rounded-full blur-3xl" />
      </div>

      {/* ── TOP NAV ── */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#080d1a]/90 backdrop-blur-xl">
        <div className="max-w-screen-xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0">
              <Anchor size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate leading-tight">AI Marina Copilot</div>
              <div className="text-[10px] text-slate-500 leading-tight hidden sm:block">DockMaster Intelligence Layer</div>
            </div>
          </div>

          {/* Center */}
          <div className="relative hidden md:block">
            <button onClick={() => setShowMarinaMenu(!showMarinaMenu)} className="flex items-center gap-2 bg-slate-800/50 border border-slate-700/50 rounded-full px-4 py-1.5 hover:bg-slate-700 transition-colors">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm text-slate-300 font-medium">{activeMarina}</span>
              <ChevronDown size={13} className="text-slate-500" />
            </button>
            {showMarinaMenu && (
              <div className="absolute top-12 left-0 w-56 bg-slate-900 border border-slate-700/60 rounded-xl shadow-xl overflow-hidden z-50 animate-fade-in">
                {MARINAS.map(m => (
                  <button key={m} onClick={() => { setActiveMarina(m); setShowMarinaMenu(false); addToast(`Switched context to ${m}`, "info"); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-800/40 px-3 py-1.5 rounded-full border border-slate-700/40">
              <Calendar size={12} />
              <span>Today — Mar 28, 2026</span>
            </div>
            
            {/* Notification Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
                title="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" />}
              </button>
              
              {showNotifications && (
                <div className="absolute top-full right-0 mt-2 w-80 bg-[#0B1120]/95 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in origin-top-right">
                  <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-200">Notifications</h3>
                      {unreadCount > 0 && <span className="px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-400 text-[10px] font-bold">{unreadCount} new</span>}
                    </div>
                    {unreadCount > 0 && <button onClick={markAllRead} className="text-xs font-medium text-slate-400 hover:text-sky-400 transition-colors">Mark all read</button>}
                  </div>
                  <div className="max-h-[22rem] overflow-y-auto divide-y divide-slate-800/50 block">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-500 text-sm">No notifications.</div>
                    ) : notifications.map((notif) => (
                      <div key={notif.id} className={`p-4 hover:bg-slate-800/40 transition-colors cursor-pointer group select-none ${!notif.read ? "bg-sky-900/10" : ""}`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 shadow-[0_0_8px_rgba(0,0,0,0.3)] ${notif.type === 'alert' ? 'bg-red-500 shadow-red-500/50' : notif.type === 'success' ? 'bg-emerald-500 shadow-emerald-500/50' : 'bg-sky-500 shadow-sky-500/50'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-0.5">
                              <div className={`text-sm font-medium ${!notif.read ? "text-slate-200" : "text-slate-300"} group-hover:text-white transition-colors`}>{notif.title}</div>
                              <div className="text-[10px] text-slate-500 whitespace-nowrap ml-2">{notif.time}</div>
                            </div>
                            <div className="text-xs text-slate-400 leading-relaxed pr-2">{notif.message}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div onClick={() => { setNotifications([]); addToast("Cleared all notifications", "info"); setShowNotifications(false); }} className="p-2.5 border-t border-slate-800/80 text-center bg-slate-900/60 hover:bg-slate-800/60 transition-colors cursor-pointer block">
                    <span className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors">Clear all notifications</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Settings Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowSettingsDropdown(!showSettingsDropdown)} 
                className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors" 
                title="Settings"
              >
                <Settings size={16} />
              </button>
              {showSettingsDropdown && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-[#0B1120]/95 backdrop-blur-xl border border-slate-700/60 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in origin-top-right">
                  <div className="py-1">
                    <button onClick={() => { addToast(`Opened Account Settings`, "info"); setShowSettingsDropdown(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                      Account Settings
                    </button>
                    <button onClick={() => { addToast(`Opened Marina Configuration`, "info"); setShowSettingsDropdown(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                      Marina Configuration
                    </button>
                    <button onClick={() => { setShowApiSettingsModal(true); setShowSettingsDropdown(false); }} className="w-full flex items-center justify-between px-4 py-2 text-sm text-sky-400 hover:bg-slate-800 hover:text-sky-300 transition-colors">
                      AI Preferences
                      <Sparkles size={12} />
                    </button>
                    <button onClick={() => { addToast(`Opened Billing`, "info"); setShowSettingsDropdown(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                      Billing
                    </button>
                    <div className="h-px bg-slate-800 my-1" />
                    <button onClick={() => { addToast("Logged out successfully", "success"); setShowSettingsDropdown(false); }} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors">
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={runAnalysis}
              disabled={analyzing || analyzed}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${analyzed
                ? "bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 cursor-default"
                : analyzing
                  ? "bg-blue-600/30 text-blue-300 border border-blue-500/30 cursor-wait"
                  : "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-400 hover:to-blue-500 hover:scale-105 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 active:scale-95 border border-blue-400/20"
                }`}
            >
              {analyzed ? (
                <><CheckCircle size={14} /> Analysis Complete</>
              ) : analyzing ? (
                <><RefreshCw size={14} className="animate-spin" /> Analyzing…</>
              ) : (
                <><Sparkles size={14} /> Run AI Analysis</>
              )}
            </button>
          </div>
        </div>

        {/* Analysis progress bar */}
        {analyzing && (
          <div className="h-0.5 bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-blue-500 to-purple-500 transition-all duration-200"
              style={{ width: `${analysisProgress}%` }}
            />
          </div>
        )}
      </header>

      <main className="max-w-screen-xl mx-auto px-6 py-8 space-y-8 relative">

        {/* ── HERO ── */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-sky-500 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-full">
                  Operational Intelligence
                </span>
                {analyzed && (
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-fade-in">
                    <Zap size={10} /> AI Analysis Active
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                AI Marina Operations Copilot
              </h1>
              <p className="text-slate-400 mt-1 text-sm sm:text-base">
                An intelligence layer for DockMaster — turning operational data into proactive revenue and efficiency insights.
              </p>
            </div>
          </div>

          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Boats Overdue", value: analyzed ? overdueBoats.length.toString() : "—",
                sub: analyzed ? "Maintenance needed" : "Run analysis to detect",
                icon: <Wrench size={18} />, color: "from-red-500/20 to-red-600/5", border: "border-red-500/20", accent: "text-red-400", iconBg: "bg-red-500/15",
              },
              {
                label: "Revenue Opportunities", value: analyzed ? `$${(totalRevOpp / 1000).toFixed(1)}k` : "—",
                sub: analyzed ? "Detectable this week" : "Run analysis to detect",
                icon: <DollarSign size={18} />, color: "from-emerald-500/20 to-emerald-600/5", border: "border-emerald-500/20", accent: "text-emerald-400", iconBg: "bg-emerald-500/15",
              },
              {
                label: "Weekend Occupancy", value: analyzed ? "91%" : "—",
                sub: analyzed ? "Projected (Sat–Sun)" : "Run analysis to detect",
                icon: <Activity size={18} />, color: "from-sky-500/20 to-sky-600/5", border: "border-sky-500/20", accent: "text-sky-400", iconBg: "bg-sky-500/15",
              },
              {
                label: "Inactive Customers", value: analyzed ? "6" : "—",
                sub: analyzed ? "No booking in 90+ days" : "Run analysis to detect",
                icon: <Users size={18} />, color: "from-purple-500/20 to-purple-600/5", border: "border-purple-500/20", accent: "text-purple-400", iconBg: "bg-purple-500/15",
              },
            ].map((kpi, i) => (
              <div
                key={i}
                onClick={() => {
                  if (analyzed) {
                    if (kpi.label === "Boats Overdue") setShowOverdueModal(true);
                    else if (kpi.label === "Revenue Opportunities") setShowRevOppModal(true);
                    else if (kpi.label === "Weekend Occupancy") setShowOccupancyModal(true);
                    else if (kpi.label === "Inactive Customers") setShowInactiveModal(true);
                  } else {
                    addToast("Please run AI Analysis first to view data", "alert");
                  }
                }}
                className={`relative rounded-2xl p-5 border bg-gradient-to-br ${kpi.color} ${kpi.border} overflow-hidden transition-all duration-500 cursor-pointer hover:brightness-110 ${analyzed ? "opacity-100 translate-y-0 hover:border-slate-500/40 hover:-translate-y-1 shadow-lg" : "opacity-60"}`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-9 h-9 rounded-xl ${kpi.iconBg} flex items-center justify-center ${kpi.accent}`}>
                    {kpi.icon}
                  </div>
                  {analyzed && <ArrowUpRight size={14} className="text-slate-600" />}
                </div>
                <div className={`text-3xl font-bold mb-0.5 tracking-tight ${analyzed ? kpi.accent : "text-slate-600"}`}>
                  {kpi.value}
                </div>
                <div className="text-xs font-semibold text-slate-300">{kpi.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── AI INSIGHTS TODAY ── */}
        {analyzed && (
          <section className="animate-fade-in">
            <SectionHeader icon={<Sparkles size={15} />} title="AI Insights Today" sub="Generated from 847 data points across slips, service logs, and customer records" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { val: overdueBoats.length, label: "boats overdue for maintenance", sub: "High-urgency: 6", color: "text-red-400", dot: "bg-red-500" },
                { val: 8, label: "upsell opportunities detected", sub: "Est. value: $8,160", color: "text-emerald-400", dot: "bg-emerald-500" },
                { val: "91%", label: "projected weekend occupancy", sub: "Sat–Sun forecast", color: "text-sky-400", dot: "bg-sky-500" },
                { val: 6, label: "inactive customers flagged", sub: "Last booking 90+ days ago", color: "text-purple-400", dot: "bg-purple-500" },
              ].map((ins, i) => (
                <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
                  <div className={`flex items-center gap-1.5`}>
                    <span className={`w-2 h-2 rounded-full ${ins.dot} animate-pulse`} />
                    <span className="text-xs text-slate-500 uppercase tracking-wide font-medium">Insight</span>
                  </div>
                  <div className={`text-4xl font-bold tracking-tight ${ins.color}`}>{ins.val}</div>
                  <div className="text-sm text-slate-300 leading-snug">{ins.label}</div>
                  <div className="text-xs text-slate-500">{ins.sub}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── OPERATIONAL INTELLIGENCE ── */}
        <section>
          <SectionHeader icon={<Target size={15} />} title="Operational Intelligence" sub="Real-time service status and technician efficiency signals" />
          <div className="grid lg:grid-cols-2 gap-5">

            {/* Overdue Maintenance */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-sm font-semibold text-slate-200">Overdue Maintenance</span>
                </div>
                <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                  {analyzed ? `${overdueBoats.length} boats` : "Pending analysis"}
                </span>
              </div>
              <div className="divide-y divide-slate-800/60">
                {(analyzed ? overdueBoats : overdueBoats.slice(0, 3)).slice(0, 6).map((boat, i) => (
                  <div key={boat.id} onClick={() => addToast(`Opening details for ${boat.boat}`, "info")} className="px-5 py-3.5 flex items-start gap-3 hover:bg-slate-800/30 transition-colors cursor-pointer"
                    style={{ opacity: analyzed ? 1 : 0.4 + i * 0.15 }}>
                    <div className="w-8 h-8 rounded-full bg-slate-700/70 flex items-center justify-center flex-shrink-0 text-xs font-bold text-slate-400">
                      {boat.owner.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-slate-200">{boat.boat}</span>
                        <span className="text-xs text-slate-500">· {boat.owner}</span>
                        <span className="text-xs text-slate-600">Slip {boat.slip}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{boat.issue}</div>
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${URGENCY_STYLES[boat.urgency]}`}>
                        {boat.urgency}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {analyzed && overdueBoats.length > 6 && (
                <div className="px-5 py-3 border-t border-slate-800">
                  <button onClick={() => setShowOverdueModal(true)} className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-medium transition-colors">
                    View all {overdueBoats.length} boats <ChevronRight size={12} />
                  </button>
                </div>
              )}
            </div>

            {/* Technician Scheduling */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                  <span className="text-sm font-semibold text-slate-200">Technician Scheduling</span>
                </div>
                {analyzed && (
                  <span className="text-xs bg-amber-500/15 text-amber-400 border border-amber-500/25 px-2 py-0.5 rounded-full">
                    Imbalance Detected
                  </span>
                )}
              </div>
              <div className="p-5 space-y-3">
                {TECHNICIANS.map((tech) => {
                  const pct = Math.round((tech.jobs / tech.capacity) * 100);
                  const barColor = tech.status === "overloaded" ? "bg-red-500" : tech.status === "available" ? "bg-emerald-500" : "bg-sky-500";
                  const statusColor = tech.status === "overloaded" ? "text-red-400" : tech.status === "available" ? "text-emerald-400" : "text-sky-400";
                  return (
                    <div key={tech.name} className="space-y-1.5" style={{ opacity: analyzed ? 1 : 0.4 }}>
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 text-[10px] font-bold">
                            {tech.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <span className="text-slate-300 font-medium">{tech.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500">{tech.jobs}/{tech.capacity} jobs</span>
                          <span className={`font-semibold ${statusColor}`}>{tech.status}</span>
                        </div>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${barColor} rounded-full transition-all duration-700`}
                          style={{ width: analyzed ? `${Math.min(pct, 150)}%` : "0%" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              {analyzed && (
                <div className="mx-5 mb-5 rounded-xl bg-amber-500/8 border border-amber-500/20 p-3.5">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-amber-300 mb-0.5">AI Scheduling Signal</div>
                      <div className="text-xs text-slate-400 leading-relaxed">Alex Moreno is carrying 3 excess jobs. Moving 2 to Maya Singh reduces backlog and improves fleet utilization by ~22%.</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── REVENUE OPPORTUNITIES ── */}
        {analyzed && (
          <section className="animate-fade-in">
            <SectionHeader icon={<TrendingUp size={15} />} title="Revenue Opportunities" sub="AI-detected service gaps and upsell signals from boat history and seasonal patterns" badge={`$${(totalRevOpp / 1000).toFixed(1)}k detected`} />
            <div className="grid sm:grid-cols-2 gap-4">
              {REVENUE_OPPORTUNITIES.map((opp, i) => (
                <div key={opp.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col gap-3 hover:border-slate-700 transition-colors"
                  style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-sm font-semibold text-slate-100">{opp.title}</span>
                        <OppTypeBadge type={opp.type} />
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{opp.desc}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-emerald-400 font-bold text-lg">{opp.value}</div>
                      <div className="text-xs text-slate-600">est. value</div>
                    </div>
                  </div>
                  {opp.boats.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {opp.boats.slice(0, 5).map(name => (
                        <span key={name} className="text-xs bg-slate-800 text-slate-400 rounded-full px-2 py-0.5 border border-slate-700/60">
                          {name.split(" ")[0]}
                        </span>
                      ))}
                      {opp.boats.length > 5 && (
                        <span className="text-xs text-slate-600 px-2 py-0.5">+{opp.boats.length - 5} more</span>
                      )}
                    </div>
                  )}
                  <button
                    onClick={() => generateOutreach(opp)}
                    className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-600/20 to-blue-600/20 border border-sky-600/30 text-sky-400 hover:from-sky-600/30 hover:to-blue-600/30 hover:border-sky-500/40 hover:text-sky-300 transition-all duration-200 active:scale-[0.98]"
                  >
                    <MessageSquare size={12} /> Generate Outreach
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── RECOMMENDED ACTIONS ── */}
        {analyzed && (
          <section className="animate-fade-in">
            <SectionHeader icon={<CheckCircle size={15} />} title="AI Recommended Actions" sub="Prioritized task queue generated from analysis — click to mark complete" />
            <div className="space-y-2.5">
              {ACTIONS.map((action, i) => {
                const done = completedActions.includes(action.id);
                const pr = PRIORITY_STYLES[action.priority];
                return (
                  <div
                    key={action.id}
                    onClick={() => toggleAction(action.id)}
                    className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${done
                      ? "bg-slate-900/20 border-slate-800/40 opacity-50"
                      : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40"
                      }`}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <div className={`w-1 h-10 rounded-full flex-shrink-0 ${done ? "bg-slate-700" : pr.bar}`} />
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${done ? "bg-emerald-500 border-emerald-500" : "border-slate-600"
                      }`}>
                      {done && <CheckCircle size={12} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm font-semibold ${done ? "line-through text-slate-500" : "text-slate-200"}`}>
                          {action.label}
                        </span>
                        {!done && (
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${pr.badge}`}>
                            {action.priority}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{action.desc}</div>
                    </div>
                    <ChevronRight size={14} className="text-slate-600 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── OCCUPANCY FORECAST ── */}
        {analyzed && (
          <section className="animate-fade-in">
            <SectionHeader icon={<BarChart2 size={15} />} title="Slip Occupancy Forecast" sub="AI-projected 10-day slip utilization based on reservation trends and seasonal patterns" />
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-2xl font-bold text-white">91% <span className="text-slate-400 text-base font-normal">peak weekend</span></div>
                  <div className="text-xs text-slate-500 mt-0.5">4 empty slips available — promotion recommended</div>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-500 inline-block rounded" /> Forecast</div>
                  <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-purple-500/50 inline-block rounded border-dashed" /> Target (85%)</div>
                </div>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SLIP_FORECAST} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="occupancyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[50, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="occupancy" stroke="#0ea5e9" strokeWidth={2.5} fill="url(#occupancyGrad)" dot={{ fill: "#0ea5e9", r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: "#38bdf8" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* ── AI OUTREACH PANEL ── */}
        {activeOutreach && (
          <section ref={outreachRef} className="animate-fade-in relative z-40 pointer-events-auto isolate">
            <SectionHeader icon={<MessageSquare size={15} />} title="AI Generated Outreach" sub={`Generated for: ${activeOutreach.title}`} />
            <div className="bg-slate-900/60 border border-sky-500/30 rounded-2xl p-6 relative z-50 overflow-visible">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500/50 to-transparent rounded-t-2xl pointer-events-none" />
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500/30 to-blue-600/30 border border-sky-500/30 flex items-center justify-center flex-shrink-0">
                    <Sparkles size={14} className="text-sky-400" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-200">AI Outreach Message</div>
                    <div className="text-xs text-slate-500">Personalized from service history and vessel data</div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveOutreach(null)}
                  className="p-2 rounded-lg text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors pointer-events-auto z-[100] cursor-pointer flex items-center gap-1 shrink-0 -mt-1 -mr-1 relative shadow-xl"
                  aria-label="Close message tab"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">Close</span>
                  <X size={14} />
                </button>
              </div>
              <div className="bg-slate-800/60 rounded-xl p-4 mb-4 min-h-[80px]">
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {outreachText}
                  {typingOutreach && <span className="inline-block w-0.5 h-4 bg-sky-400 ml-0.5 animate-pulse align-middle" />}
                </p>
              </div>
              {!typingOutreach && outreachText && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <button onClick={() => handleSendOutreach(activeOutreach.boats?.[0]?.split(" ")[0] || "Customer")} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-400 hover:to-blue-500 transition-all shadow-lg shadow-blue-600/20 active:scale-95 cursor-pointer">
                      <Send size={12} /> Send to {activeOutreach.boats?.[0]?.split(" ")[0] || "Customer"}
                    </button>
                    <button onClick={() => handleSendOutreach(`all ${activeOutreach.boats?.length || 1} owners`)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all active:scale-95 cursor-pointer">
                      Send to All ({activeOutreach.boats?.length || 1})
                    </button>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t border-slate-700/50 sm:border-0 justify-between sm:justify-end">
                    <button onClick={() => addToast("Draft editor opened", "info")} className="text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer pointer-events-auto relative z-50">Edit draft</button>
                    <button onClick={() => setActiveOutreach(null)} className="px-5 py-2 rounded-lg text-sm font-semibold bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300 border border-red-500/30 transition-all cursor-pointer pointer-events-auto relative z-[100] shadow-xl">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Empty state pre-analysis */}
        {!analyzed && !analyzing && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-center mx-auto mb-4">
              <Sparkles size={28} className="text-slate-600" />
            </div>
            <h3 className="text-slate-400 font-semibold mb-1">Ready for AI Analysis</h3>
            <p className="text-sm text-slate-600 max-w-sm mx-auto">Click <strong className="text-slate-400">Run AI Analysis</strong> in the top right to process marina data and surface actionable insights.</p>
          </div>
        )}

        <div className="h-8" />
        {/* ── TOAST NOTIFICATIONS ── */}
        <div className="fixed bottom-6 left-6 z-[110] flex flex-col gap-2 pointer-events-none">
          {toasts.map(toast => (
            <div key={toast.id} className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border origin-bottom animate-toast backdrop-blur-xl pointer-events-auto ${
              toast.type === "success" ? "bg-emerald-950/90 border-emerald-800/60 text-emerald-200" :
              toast.type === "info" ? "bg-sky-950/90 border-sky-800/60 text-sky-200" :
              "bg-slate-900/90 border-slate-700/60 text-slate-200"
            }`}>
              {toast.type === "success" ? <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" /> : <Sparkles size={16} className="text-sky-400 flex-shrink-0" />}
              <span className="text-sm font-medium">{toast.message}</span>
              <button onClick={() => setToasts(p => p.filter(t => t.id !== toast.id))} className="ml-1 text-slate-400 hover:text-white transition-colors">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        {/* ── OVERDUE MODAL ── */}
        {showOverdueModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowOverdueModal(false)} />
            <div className="relative bg-[#0B1120] border border-slate-700 shadow-2xl rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center border border-red-500/30">
                    <Wrench size={16} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white leading-tight">Overdue Maintenance</h2>
                    <p className="text-xs text-slate-400">{overdueBoats.length} vessels require attention</p>
                  </div>
                </div>
                <button onClick={() => setShowOverdueModal(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="overflow-y-auto p-2">
                <div className="divide-y divide-slate-800/60">
                  {overdueBoats.map((boat) => (
                    <div key={boat.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-800/30 transition-colors rounded-xl mx-2 my-1">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 text-sm font-bold text-slate-400 mt-0.5">
                          {boat.owner.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-base font-semibold text-slate-200">{boat.boat}</span>
                            <span className="text-xs text-slate-500">•</span>
                            <span className="text-sm text-slate-400">{boat.owner}</span>
                            <span className={`ml-auto sm:ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${URGENCY_STYLES[boat.urgency]}`}>
                              {boat.urgency} Urgency
                            </span>
                          </div>
                          <div className="text-sm text-slate-300">{boat.issue}</div>
                          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><Ship size={12}/> {boat.type} • Slip {boat.slip}</span>
                            <span className="flex items-center gap-1"><Calendar size={12}/> Last SVC: {boat.lastService}</span>
                            <span className="flex items-center gap-1 text-emerald-500/80 font-medium ml-auto"><DollarSign size={12}/> Est block: ${boat.revenue}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0 pl-14 sm:pl-0">
                       <button onClick={() => { addToast(`Outreach drafted for ${boat.owner}`, "success"); setShowOverdueModal(false); }} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-white rounded-lg transition-colors w-full sm:w-auto">
                          Contact Owner
                       </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── REVENUE OPPORTUNITIES MODAL ── */}
        {showRevOppModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowRevOppModal(false)} />
            <div className="relative bg-[#0B1120] border border-slate-700 shadow-2xl rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center border border-emerald-500/30">
                    <DollarSign size={16} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white leading-tight">Revenue Opportunities</h2>
                    <p className="text-xs text-slate-400">${(totalRevOpp / 1000).toFixed(1)}k detected across {REVENUE_OPPORTUNITIES.length} campaigns</p>
                  </div>
                </div>
                <button onClick={() => setShowRevOppModal(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="overflow-y-auto p-4 space-y-4 bg-slate-900/20">
                {REVENUE_OPPORTUNITIES.map(opp => (
                  <div key={opp.id} className="bg-slate-800/40 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-colors">
                     <div className="flex justify-between items-start mb-2">
                       <div>
                         <h3 className="text-base font-semibold text-white">{opp.title}</h3>
                         <p className="text-sm text-slate-400 mt-1 max-w-xl">{opp.desc}</p>
                       </div>
                       <div className="text-right">
                         <div className="text-xl font-bold text-emerald-400">{opp.value}</div>
                         <div className="mt-1"><OppTypeBadge type={opp.type} /></div>
                       </div>
                     </div>
                     <div className="mt-5 flex gap-2">
                       <button onClick={() => { addToast(`Launched campaign: ${opp.title}`, "success"); setShowRevOppModal(false); }} className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-lg hover:from-emerald-500 hover:to-teal-500 transition-all shadow-lg shadow-emerald-500/20">
                          Launch Campaign
                       </button>
                       <button onClick={() => { addToast("Opened campaign editor", "info"); }} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold rounded-lg border border-slate-700 transition-colors">
                          Edit Targets
                       </button>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── OCCUPANCY MODAL ── */}
        {showOccupancyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowOccupancyModal(false)} />
            <div className="relative bg-[#0B1120] border border-slate-700 shadow-2xl rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-500/20 text-sky-500 flex items-center justify-center border border-sky-500/30">
                    <Activity size={16} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white leading-tight">Weekend Occupancy Forecast</h2>
                    <p className="text-xs text-slate-400">91% projected (4 slips available)</p>
                  </div>
                </div>
                <button onClick={() => setShowOccupancyModal(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto">
                 <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-6 mb-6">
                   <h3 className="text-sm font-semibold text-slate-300 mb-4">10-Day Occupancy Trend</h3>
                   <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={SLIP_FORECAST} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="occupancyGradModal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis domain={[50, 100]} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="occupancy" stroke="#0ea5e9" strokeWidth={3} fill="url(#occupancyGradModal)" dot={{ fill: "#0B1120", stroke: "#0ea5e9", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: "#38bdf8", stroke: "#0B1120", strokeWidth: 2 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                   </div>
                 </div>
                 
                 <div className="space-y-3">
                   <h3 className="text-sm font-semibold text-slate-300">Recommended Actions</h3>
                   <button onClick={() => { addToast("Promotion sent to Dockwa matching engine!", "success"); setShowOccupancyModal(false); }} className="w-full flex items-center justify-between p-4 bg-sky-900/20 border border-sky-800/50 rounded-xl hover:bg-sky-900/40 transition-colors">
                     <div className="flex items-center gap-4">
                       <span className="p-3 bg-sky-500/20 text-sky-400 rounded-xl"><Anchor size={20}/></span>
                       <div className="text-left">
                         <div className="text-base font-semibold text-white">Promote 4 empty slips for weekend</div>
                         <div className="text-sm text-slate-400">Launch targeted transient promotion via Dockwa API API. Estimated $+960 value.</div>
                       </div>
                     </div>
                     <span className="text-sky-400 font-semibold px-4 py-2 bg-sky-500/10 rounded-lg">Execute Auto-Promo</span>
                   </button>
                 </div>
              </div>
            </div>
          </div>
)}

        {/* ── INACTIVE CUSTOMERS MODAL ── */}
        {showInactiveModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowInactiveModal(false)} />
            <div className="relative bg-[#0B1120] border border-slate-700 shadow-2xl rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-500 flex items-center justify-center border border-purple-500/30">
                    <Users size={16} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white leading-tight">Inactive Customers</h2>
                    <p className="text-xs text-slate-400">6 customers at risk of churn (90+ days no activity)</p>
                  </div>
                </div>
                <button onClick={() => setShowInactiveModal(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="overflow-y-auto p-2">
                <div className="divide-y divide-slate-800/60">
                  {INACTIVE_CUSTOMERS.map((cust) => (
                    <div key={cust.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-800/30 transition-colors rounded-xl mx-2 my-1">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-purple-900/30 border border-purple-500/30 flex items-center justify-center flex-shrink-0 text-sm font-bold text-purple-400 mt-0.5">
                          {cust.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-base font-semibold text-slate-200">{cust.name}</span>
                            <span className="text-xs text-slate-500">•</span>
                            <span className="text-sm text-slate-400">{cust.boat}</span>
                            <span className={`ml-auto sm:ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${cust.status === 'churn-risk' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
                              {cust.status.replace('-', ' ')}
                            </span>
                          </div>
                          <div className="text-sm text-slate-300">Annual Value: <span className="text-emerald-400 font-semibold">{cust.value}</span></div>
                          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><Calendar size={12}/> Last Visit: {cust.lastVisit}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0 pl-14 sm:pl-0 flex gap-2">
                       <button onClick={() => { addToast(`Sent re-engagement offer to ${cust.name}`, "success"); setShowInactiveModal(false); }} className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-500/50 text-sm font-medium text-white rounded-lg transition-all shadow-lg shadow-purple-500/20 w-full sm:w-auto">
                          Send Offer
                       </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── API SETTINGS MODAL ── */}
        {showApiSettingsModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowApiSettingsModal(false)} />
            <div className="relative bg-[#0B1120] border border-slate-700 shadow-2xl rounded-2xl w-full max-w-md flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/30">
                    <Sparkles size={16} />
                  </div>
                  <h2 className="text-lg font-bold text-white leading-tight">AI Settings</h2>
                </div>
                <button onClick={() => setShowApiSettingsModal(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-5">
                 <div className="flex items-center justify-between">
                   <div>
                     <label className="block text-sm font-semibold text-slate-200">Proactive Insights</label>
                     <p className="text-xs text-slate-400">Allow AI to surface unexpected revenue opportunities automatically.</p>
                   </div>
                   <div className="w-10 h-6 bg-sky-500 rounded-full flex items-center p-1 cursor-pointer">
                     <div className="w-4 h-4 bg-white rounded-full shadow-sm shadow-sky-900 translate-x-4 transition-transform duration-300"></div>
                   </div>
                 </div>
                 
                 <div className="flex items-center justify-between">
                   <div>
                     <label className="block text-sm font-semibold text-slate-200">Automated Drafts</label>
                     <p className="text-xs text-slate-400">Copilot will pre-write context-aware emails for outreach.</p>
                   </div>
                   <div className="w-10 h-6 bg-sky-500 rounded-full flex items-center p-1 cursor-pointer">
                     <div className="w-4 h-4 bg-white rounded-full shadow-sm shadow-sky-900 translate-x-4 transition-transform duration-300"></div>
                   </div>
                 </div>

                 <div className="flex items-center justify-between opacity-50 cursor-not-allowed">
                   <div>
                     <label className="block text-sm font-semibold text-slate-200">Voice Assistant</label>
                     <p className="text-xs text-slate-400">Coming soon in V2</p>
                   </div>
                   <div className="w-10 h-6 bg-slate-700 rounded-full flex items-center p-1">
                     <div className="w-4 h-4 bg-slate-500 rounded-full shadow-sm transition-transform duration-300"></div>
                   </div>
                 </div>

                 <button onClick={() => { addToast("Preferences securely saved", "success"); setShowApiSettingsModal(false); }} className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-sky-500/20 active:scale-95 transition-all mt-4">
                   Save AI Preferences
                 </button>
              </div>
            </div>
          </div>
        )}

        {/* ── COPILOT CHAT WIDGET ── */}
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end pointer-events-none">
          {/* Chat Window */}
          <div className={`pointer-events-auto transition-all duration-300 transform origin-bottom-right mb-4 flex flex-col w-[350px] sm:w-[400px] h-[500px] max-h-[70vh] bg-[#0B1120]/95 backdrop-blur-2xl border border-slate-700/60 shadow-[0_8px_40px_rgba(0,0,0,0.6)] rounded-2xl overflow-hidden ${showChat ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-10 pointer-events-none'}`}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center border border-blue-400/30">
                    <Bot size={16} className="text-white" />
                  </div>
                  {analyzed && <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0B1120] rounded-full animate-pulse" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">AI Copilot</h3>
                  <p className="text-[10px] text-emerald-400 font-medium">{analyzed ? 'Online & Ready' : 'Awaiting Data'}</p>
                </div>
              </div>
              <button onClick={() => setShowChat(false)} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                <X size={16} />
              </button>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-lg shadow-blue-900/20' 
                      : 'bg-slate-800/80 border border-slate-700/60 text-slate-200 rounded-tl-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl rounded-tl-sm px-4 py-4 shadow-sm inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur-md">
              <form onSubmit={handleSendChat} className="relative flex items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={analyzed ? "Ask about marina operations..." : "Run analysis first..."}
                  disabled={!analyzed}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button 
                  type="submit" 
                  disabled={!chatInput.trim() || !analyzed}
                  className="absolute right-2 p-1.5 rounded-lg text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:bg-slate-800 disabled:text-slate-500 transition-colors"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          </div>

          {/* Chat Toggle Button */}
          <button 
            onClick={() => setShowChat(!showChat)}
            className={`pointer-events-auto w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] hover:-translate-y-1 active:scale-95 z-50 ${
              showChat 
                ? 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-white' 
                : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
            }`}
          >
            {showChat ? <X size={24} /> : <Bot size={24} />}
          </button>
        </div>

      </main>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out both;
        }
        @keyframes toast-slide {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-toast {
          animation: toast-slide 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
      `}</style>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ icon, title, sub, badge }) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-sky-500">{icon}</span>
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          {badge && (
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full">
              {badge}
            </span>
          )}
        </div>
        {sub && <p className="text-xs text-slate-500 ml-5">{sub}</p>}
      </div>
    </div>
  );
}

function OppTypeBadge({ type }) {
  const styles = {
    upsell: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    service: "bg-sky-500/15 text-sky-400 border-sky-500/25",
    occupancy: "bg-purple-500/15 text-purple-400 border-purple-500/25",
    seasonal: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  };
  return (
    <span className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${styles[type] || styles.service}`}>
      {type}
    </span>
  );
}
