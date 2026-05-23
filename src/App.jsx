import { useState, useEffect, useRef, useCallback } from "react";

// Load DM Sans + DM Mono fonts + kill white bg
if (typeof document !== "undefined") {
  const _fl = document.createElement("link");
  _fl.rel = "stylesheet";
  _fl.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap";
  document.head.appendChild(_fl);
  const _s = document.createElement("style");
  _s.textContent = "html,body,#root{height:100%;background:#0d0a1a!important;margin:0;padding:0;overflow:hidden}*{box-sizing:border-box}::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#a855f744;border-radius:4px}::-webkit-scrollbar-thumb:hover{background:#a855f7}";
  document.head.appendChild(_s);
}


// ─── STORAGE HELPERS ───────────────────────────────────────────────────────────
const LS = {
  get: (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const XP_REWARDS = { study: 20, task: 15, habit: 10, sleep: 5, pomodoro: 15 };
const XP_PER_LEVEL = 100;

const DEFAULT_HABITS = [
  { id:1, name:"Wake up early", icon:"☀️", color:"#a78bfa" },
  { id:2, name:"Workout",       icon:"💪", color:"#fb923c" },
  { id:3, name:"Revise",        icon:"🧘", color:"#34d399" },
  { id:4, name:"Plan day",      icon:"📋", color:"#f472b6" },
];

// ─── COLORS ────────────────────────────────────────────────────────────────────
// purple/violet dual theme for Rithma
const THEME = {
  green: { bg:"#0d0a1a", card:"#160d2e", accent:"#a855f7", dim:"#1e1040", text:"#c4b5fd", border:"#2e1f5e" },
  red:   { bg:"#110818", card:"#1e0d30", accent:"#7c3aed", dim:"#2a1050", text:"#ddd6fe", border:"#3b1f6a" },
};

// ─── UTILS ─────────────────────────────────────────────────────────────────────
const fmtTime = (s) => {
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
  return [h,m,sec].map(x=>String(x).padStart(2,"0")).join(":");
};
const today = () => new Date().toISOString().slice(0,10);
const getLevel = (xp) => Math.floor(xp / XP_PER_LEVEL) + 1;
const getXpInLevel = (xp) => xp % XP_PER_LEVEL;

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");

  // global state
  const [xp, setXp] = useState(() => LS.get("xp", 20));
  const [tasks, setTasks] = useState(() => LS.get("tasks", []));
  const [habits, setHabits] = useState(() => LS.get("habits", DEFAULT_HABITS));
  const [habitLogs, setHabitLogs] = useState(() => LS.get("habitLogs", {})); // {habitId_date: bool}
  const [studyLogs, setStudyLogs] = useState(() => LS.get("studyLogs", {})); // {date: seconds}
  const [events, setEvents] = useState(() => LS.get("events", []));
  const [dailyGoal, setDailyGoal] = useState(() => LS.get("dailyGoal", 5));
  const [streak, setStreak] = useState(() => LS.get("streak", 0));
  const [sleepLog, setSleepLog] = useState(() => LS.get("sleepLog", {}));
  const [notes, setNotes] = useState(() => LS.get("notes", []));
  const [visionItems, setVisionItems] = useState(() => LS.get("visionItems", []));
  const [reminders, setReminders] = useState(() => LS.get("reminders", []));

  const addXp = useCallback((amount) => {
    setXp(prev => { const n = prev + amount; LS.set("xp", n); return n; });
  }, []);

  useEffect(() => { LS.set("tasks", tasks); }, [tasks]);
  useEffect(() => { LS.set("habits", habits); }, [habits]);
  useEffect(() => { LS.set("habitLogs", habitLogs); }, [habitLogs]);
  useEffect(() => { LS.set("studyLogs", studyLogs); }, [studyLogs]);
  useEffect(() => { LS.set("events", events); }, [events]);
  useEffect(() => { LS.set("dailyGoal", dailyGoal); }, [dailyGoal]);
  useEffect(() => { LS.set("streak", streak); }, [streak]);
  useEffect(() => { LS.set("sleepLog", sleepLog); }, [sleepLog]);
  useEffect(() => { LS.set("notes", notes); }, [notes]);
  useEffect(() => { LS.set("visionItems", visionItems); }, [visionItems]);
  useEffect(() => { LS.set("reminders", reminders); }, [reminders]);

  const level = getLevel(xp);
  const xpInLevel = getXpInLevel(xp);

  // pick theme based on page
  const th = ["tracker","habits","tools","ai"].includes(page) ? THEME.red : THEME.green;

  const navItems = [
    { id:"home",    icon:"🏠", label:"Home"      },
    { id:"planner", icon:"📅", label:"Planner"   },
    { id:"tracker", icon:"⏱️", label:"Tracker"   },
    { id:"tasks",   icon:"✅", label:"Tasks"     },
    { id:"habits",  icon:"🔥", label:"Habits"    },
    { id:"notes",   icon:"📝", label:"Notes"     },
    { id:"vision",  icon:"🌟", label:"Vision"    },
    { id:"remind",  icon:"🔔", label:"Reminders" },
    { id:"ai",      icon:"💬", label:"AI Tutor"  },
    { id:"stats",   icon:"📊", label:"Stats"     },
    { id:"tools",   icon:"🔧", label:"Tools"     },
  ];

  const sharedProps = { xp, addXp, tasks, setTasks, habits, setHabits,
    habitLogs, setHabitLogs, studyLogs, setStudyLogs, events, setEvents,
    dailyGoal, setDailyGoal, streak, setStreak, sleepLog, setSleepLog,
    notes, setNotes, visionItems, setVisionItems, reminders, setReminders,
    level, xpInLevel, th };

  return (
    <div style={{ display:"flex", height:"100vh", minHeight:"100vh", background:th.bg, color:"#fff",
      fontFamily:"'DM Sans', 'Segoe UI', sans-serif", transition:"background 0.4s" }}>

      {/* SIDEBAR */}
      <aside style={{ width:220, minWidth:220, background:th.card, display:"flex", flexDirection:"column", height:"100vh",
        borderRight:`1px solid ${th.border}`, flexShrink:0 }}>
        {/* Logo */}
        <div style={{ padding:"20px 16px 12px", borderBottom:`1px solid ${th.border}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:40, height:40, background:th.accent, borderRadius:10,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🎓</div>
            <div>
              <div style={{ fontWeight:700, fontSize:13, color:"#fff" }}>Rithma Study</div>
              <div style={{ fontSize:10, color:th.text, opacity:0.7 }}>HUB · ULTIMATE</div>
            </div>
          </div>
        </div>

        {/* User card */}
        <div style={{ margin:"12px 10px", background:th.dim, borderRadius:10, padding:"10px 12px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ fontSize:22 }}>🐣</div>
            <div>
              <div style={{ fontWeight:700, fontSize:13, color:"#fff" }}>Rithma</div>
              <div style={{ fontSize:10, color:th.text }}>Level {level} · {xp} XP</div>
            </div>
          </div>
          <div style={{ marginTop:8, height:5, background:th.border, borderRadius:3, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${xpInLevel}%`, background:th.accent,
              borderRadius:3, transition:"width 0.5s" }} />
          </div>
          <div style={{ fontSize:9, color:th.text, marginTop:3 }}>{xpInLevel}/100 XP</div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"4px 8px", overflowY:"auto" }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)}
              style={{ display:"flex", alignItems:"center", gap:10, width:"100%",
                padding:"10px 12px", borderRadius:8, border:"none", cursor:"pointer",
                background: page===item.id ? th.accent+"33" : "transparent",
                color: page===item.id ? th.accent : th.text,
                fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:13, fontWeight: page===item.id ? 700 : 400,
                marginBottom:2, transition:"all 0.2s",
                borderLeft: page===item.id ? `3px solid ${th.accent}` : "3px solid transparent" }}>
              <span style={{ fontSize:16 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Level badge */}
        <div style={{ padding:"10px 16px", borderTop:`1px solid ${th.border}`,
          display:"flex", gap:8, alignItems:"center" }}>
          <div style={{ background:th.dim, borderRadius:20, padding:"4px 10px", fontSize:11, color:th.accent }}>
            🐣 Lv.{level}
          </div>
          <div style={{ background:th.dim, borderRadius:20, padding:"4px 10px", fontSize:11, color:"#f0abfc" }}>
            🎯 {streak}d
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ flex:1, overflowY:"auto", overflowX:"hidden", background:th.bg, transition:"background 0.4s" }}>
        {page==="home"    && <HomePage    {...sharedProps} setPage={setPage} />}
        {page==="planner" && <PlannerPage {...sharedProps} />}
        {page==="tracker" && <TrackerPage {...sharedProps} />}
        {page==="tasks"   && <TasksPage   {...sharedProps} />}
        {page==="habits"  && <HabitsPage  {...sharedProps} />}
        {page==="notes"   && <NotesPage   {...sharedProps} />}
        {page==="vision"  && <VisionPage  {...sharedProps} />}
        {page==="remind"  && <RemindPage  {...sharedProps} />}
        {page==="ai"      && <AIPage      {...sharedProps} />}
        {page==="stats"   && <StatsPage   {...sharedProps} />}
        {page==="tools"   && <ToolsPage   {...sharedProps} />}
      </main>
    </div>
  );
}

// ─── PAGE WRAPPER ──────────────────────────────────────────────────────────────
function PageWrap({ title, icon, th, children }) {
  return (
    <div style={{ padding:24, minHeight:"100%" }}>
      <h1 style={{ margin:"0 0 20px", fontSize:22, fontWeight:700, color:"#fff",
        display:"flex", alignItems:"center", gap:8 }}>
        <span>{icon}</span>{title}
      </h1>
      {children}
    </div>
  );
}

function Card({ th, children, style={} }) {
  return (
    <div style={{ background:th.card, border:`1px solid ${th.border}`,
      borderRadius:12, padding:16, ...style }}>
      {children}
    </div>
  );
}

// ─── HOME PAGE ─────────────────────────────────────────────────────────────────
function HomePage({ th, xp, level, xpInLevel, studyLogs, tasks, habitLogs, habits, streak, setPage }) {
  const todayStudy = (studyLogs[today()] || 0);
  const todayTasks = tasks.filter(t => t.date===today() && t.done).length;
  const todayHabits = habits.filter(h => habitLogs[`${h.id}_${today()}`]).length;

  const quotes = [
    "Study like it's a game 🎮",
    "Every hour counts. Go! 💪",
    "Level up your knowledge 📚",
    "Consistency beats intensity 🔥",
  ];
  const quote = quotes[new Date().getDay() % quotes.length];

  return (
    <PageWrap title="Home" icon="🏠" th={th}>
      {/* Welcome */}
      <Card th={th} style={{ marginBottom:16, background:`linear-gradient(135deg, ${th.card}, ${th.dim})` }}>
        <div style={{ fontSize:11, color:th.text, marginBottom:4 }}>{quote}</div>
        <div style={{ fontSize:18, fontWeight:700, color:"#fff" }}>Good {getGreeting()}, Rithma! 👋</div>
        <div style={{ marginTop:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:th.text, marginBottom:4 }}>
            <span>XP to Level {level+1}</span><span>{xpInLevel}/100</span>
          </div>
          <div style={{ height:8, background:th.border, borderRadius:4, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${xpInLevel}%`, background:th.accent,
              borderRadius:4, transition:"width 0.5s",
              boxShadow:`0 0 8px ${th.accent}` }} />
          </div>
        </div>
      </Card>

      {/* Stats grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:16 }}>
        {[
          { label:"Study Today", value:fmtHrs(todayStudy), icon:"📖" },
          { label:"Day Streak",  value:`${streak}d`,      icon:"🔥" },
          { label:"Level",       value:level,              icon:"⭐" },
        ].map(s => (
          <Card key={s.label} th={th} style={{ textAlign:"center" }}>
            <div style={{ fontSize:28 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:700, color:th.accent }}>{s.value}</div>
            <div style={{ fontSize:10, color:th.text }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <Card th={th} style={{ marginBottom:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:th.text, marginBottom:12 }}>⚡ QUICK START</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {[
            { label:"Start Tracking", icon:"⏱️", page:"tracker", color:"#7c3aed" },
            { label:"Pomodoro",       icon:"🍅", page:"tools",   color:"#a855f7" },
            { label:"Add Task",       icon:"✅", page:"tasks",   color:"#8b5cf6" },
            { label:"View Planner",   icon:"📅", page:"planner", color:"#c084fc" },
          ].map(a => (
            <button key={a.label} onClick={() => setPage(a.page)}
              style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 12px",
                background:a.color+"22", border:`1px solid ${a.color}44`,
                borderRadius:8, color:"#fff", cursor:"pointer",
                fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, transition:"all 0.2s" }}>
              <span>{a.icon}</span>{a.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Today's tasks preview */}
      <Card th={th}>
        <div style={{ fontSize:12, fontWeight:700, color:th.text, marginBottom:10 }}>📋 TODAY'S TASKS</div>
        {tasks.filter(t=>t.date===today()).length === 0
          ? <div style={{ fontSize:12, color:th.text, opacity:0.6 }}>No tasks for today. Add some!</div>
          : tasks.filter(t=>t.date===today()).slice(0,4).map(t => (
            <div key={t.id} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6,
              fontSize:12, color: t.done ? th.text : "#fff", textDecoration: t.done ? "line-through" : "none" }}>
              <span>{t.done ? "✅" : "⬜"}</span>{t.text}
            </div>
          ))
        }
      </Card>
    </PageWrap>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  return "Evening";
}

function fmtHrs(seconds) {
  const h = (seconds/3600).toFixed(1);
  return `${h}h`;
}

// ─── PLANNER PAGE ──────────────────────────────────────────────────────────────
function PlannerPage({ th, events, setEvents }) {
  const [view, setView] = useState("month");
  const [curDate, setCurDate] = useState(new Date());
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ title:"", time:"09:00", color:"#8b5cf6" });

  const year = curDate.getFullYear(), month = curDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();

  const prev = () => setCurDate(new Date(year, month-1, 1));
  const next = () => setCurDate(new Date(year, month+1, 1));

  const dateStr = (d) => `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
  const eventsFor = (d) => events.filter(e => e.date===dateStr(d));

  const addEvent = () => {
    if (!selected || !newEvent.title.trim()) return;
    setEvents(prev => [...prev, { id:Date.now(), date:dateStr(selected), ...newEvent }]);
    setShowModal(false);
    setNewEvent({ title:"", time:"09:00", color:"#8b5cf6" });
  };

  const todayNum = new Date().getDate();
  const isCurrentMonth = new Date().getMonth()===month && new Date().getFullYear()===year;

  return (
    <div style={{ padding:16, minHeight:"100%", overflowX:"hidden" }}>
      <h1 style={{ margin:"0 0 14px", fontSize:20, fontWeight:700, color:"#fff", display:"flex", alignItems:"center", gap:8 }}>
        <span>📅</span>Planner
      </h1>
      {/* Controls row 1 */}
      <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:8, flexWrap:"wrap" }}>
        {["Day","Week","Month"].map(v => (
          <button key={v} onClick={() => setView(v.toLowerCase())}
            style={{ padding:"5px 12px", borderRadius:20, border:"none", cursor:"pointer",
              background: view===v.toLowerCase() ? th.accent : th.card,
              color: view===v.toLowerCase() ? "#fff" : th.text,
              fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:11, fontWeight:600 }}>
            {v}
          </button>
        ))}
        <div style={{ flex:1 }} />
        <button onClick={prev} style={navBtn(th)}>←</button>
        <span style={{ fontSize:13, fontWeight:700, color:"#fff", minWidth:100, textAlign:"center" }}>
          {MONTHS[month]} {year}
        </span>
        <button onClick={next} style={navBtn(th)}>→</button>
        <button onClick={() => setCurDate(new Date())} style={{ ...navBtn(th), fontSize:10, padding:"5px 10px" }}>
          Today
        </button>
        <button onClick={() => { if(selected) setShowModal(true); }}
          style={{ padding:"5px 12px", borderRadius:20, border:"none", cursor:"pointer",
            background:th.accent, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:11, fontWeight:700 }}>
          + Event
        </button>
      </div>

      {/* Calendar grid */}
      <Card th={th} style={{ padding:8 }}>
        {/* Day headers */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", marginBottom:4 }}>
          {DAYS.map(d => (
            <div key={d} style={{ textAlign:"center", fontSize:10, color:th.text, fontWeight:700, padding:"3px 0" }}>
              {d.slice(0,1)}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
          {Array.from({length: firstDay}, (_,i) => <div key={`e${i}`} />)}
          {Array.from({length: daysInMonth}, (_,i) => {
            const d = i+1;
            const isToday = isCurrentMonth && d===todayNum;
            const isSel = selected===d;
            const dayEvents = eventsFor(d);
            return (
              <div key={d} onClick={() => setSelected(d)}
                style={{ minHeight:52, padding:"3px 4px", borderRadius:8, cursor:"pointer",
                  background: isSel ? th.accent+"33" : th.dim,
                  border: isToday ? `2px solid ${th.accent}` : `1px solid ${th.border}`,
                  transition:"all 0.15s" }}>
                <div style={{ fontSize:12, fontWeight: isToday ? 700 : 400,
                  color: isToday ? th.accent : "#fff" }}>{d}</div>
                {dayEvents.slice(0,2).map(ev => (
                  <div key={ev.id} style={{ fontSize:9, background:ev.color+"44",
                    color:ev.color, borderRadius:3, padding:"1px 4px", marginTop:2,
                    overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {ev.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Selected day events */}
      {selected && (
        <Card th={th} style={{ marginTop:12 }}>
          <div style={{ fontSize:12, fontWeight:700, color:th.text, marginBottom:8 }}>
            📋 {MONTHS[month]} {selected}
          </div>
          {eventsFor(selected).length === 0
            ? <div style={{ fontSize:12, color:th.text, opacity:0.6 }}>No events. Click "+ Event" to add.</div>
            : eventsFor(selected).map(ev => (
              <div key={ev.id} style={{ display:"flex", alignItems:"center", gap:8,
                padding:"6px 10px", background:ev.color+"22", borderRadius:6, marginBottom:4,
                border:`1px solid ${ev.color}44` }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:ev.color }} />
                <span style={{ fontSize:12, color:"#fff" }}>{ev.time} — {ev.title}</span>
                <button onClick={() => setEvents(p=>p.filter(e=>e.id!==ev.id))}
                  style={{ marginLeft:"auto", background:"none", border:"none", color:th.text, cursor:"pointer", fontSize:14 }}>×</button>
              </div>
            ))
          }
        </Card>
      )}

      {/* Add Event Modal */}
      {showModal && (
        <div style={{ position:"fixed", inset:0, background:"#000a", display:"flex",
          alignItems:"center", justifyContent:"center", zIndex:100 }}>
          <Card th={th} style={{ width:320, padding:20 }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:16 }}>
              📅 Add Event — {MONTHS[month]} {selected}
            </div>
            <input value={newEvent.title} onChange={e=>setNewEvent(p=>({...p,title:e.target.value}))}
              placeholder="Event title..." style={inputStyle(th)} />
            <input type="time" value={newEvent.time} onChange={e=>setNewEvent(p=>({...p,time:e.target.value}))}
              style={{ ...inputStyle(th), marginTop:8 }} />
            <div style={{ display:"flex", gap:8, marginTop:8 }}>
              {["#8b5cf6","#7c3aed","#c084fc","#a855f7","#f0abfc"].map(c => (
                <div key={c} onClick={() => setNewEvent(p=>({...p,color:c}))}
                  style={{ width:24, height:24, borderRadius:"50%", background:c, cursor:"pointer",
                    border: newEvent.color===c ? "3px solid #fff" : "2px solid transparent" }} />
              ))}
            </div>
            <div style={{ display:"flex", gap:8, marginTop:14 }}>
              <button onClick={addEvent} style={{ flex:1, padding:"8px", background:th.accent,
                border:"none", borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12,
                fontWeight:700, cursor:"pointer" }}>Add</button>
              <button onClick={() => setShowModal(false)} style={{ flex:1, padding:"8px",
                background:th.dim, border:"none", borderRadius:8, color:th.text,
                fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, cursor:"pointer" }}>Cancel</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function navBtn(th) {
  return { padding:"6px 12px", borderRadius:20, border:`1px solid ${th.border}`,
    background:th.card, color:th.text, cursor:"pointer", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:14 };
}
function inputStyle(th) {
  return { width:"100%", padding:"8px 10px", background:th.dim, border:`1px solid ${th.border}`,
    borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, boxSizing:"border-box",
    outline:"none" };
}

// ─── TRACKER PAGE ──────────────────────────────────────────────────────────────
function TrackerPage({ th, studyLogs, setStudyLogs, dailyGoal, setDailyGoal, addXp, streak, setStreak }) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [goalInput, setGoalInput] = useState(dailyGoal);
  const [manualHours, setManualHours] = useState("");
  const intervalRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now() - elapsed*1000;
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startRef.current)/1000));
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const stop = () => {
    setRunning(false);
    if (elapsed > 0) {
      const hrs = elapsed / 3600;
      addXp(Math.floor(hrs * XP_REWARDS.study));
      setStudyLogs(prev => {
        const t = today();
        const updated = { ...prev, [t]: (prev[t]||0) + elapsed };
        LS.set("studyLogs", updated);
        return updated;
      });
      // streak update
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
      const yd = yesterday.toISOString().slice(0,10);
      setStreak(prev => {
        const newStreak = (studyLogs[yd] || 0) > 0 ? prev+1 : 1;
        LS.set("streak", newStreak);
        return newStreak;
      });
    }
    setElapsed(0);
  };

  const addManual = () => {
    const h = parseFloat(manualHours);
    if (isNaN(h) || h <= 0) return;
    const secs = Math.floor(h * 3600);
    setStudyLogs(prev => {
      const t = today();
      return { ...prev, [t]: (prev[t]||0) + secs };
    });
    addXp(Math.floor(h * XP_REWARDS.study));
    setManualHours("");
  };

  const saveGoal = () => { setDailyGoal(goalInput); LS.set("dailyGoal", goalInput); };

  // Last 30 days
  const last30 = Array.from({length:30},(_,i)=>{
    const d = new Date(); d.setDate(d.getDate()-29+i);
    const k = d.toISOString().slice(0,10);
    return { date:k, secs: studyLogs[k]||0 };
  });
  const todaySecs = studyLogs[today()]||0;
  const goalSecs = dailyGoal * 3600;
  const progress = Math.min(todaySecs / goalSecs, 1);

  const maxSecs = Math.max(...last30.map(d=>d.secs), goalSecs);

  return (
    <PageWrap title="Study Tracker" icon="⏱️" th={th}>
      {/* Timer */}
      <Card th={th} style={{ textAlign:"center", marginBottom:12,
        background:`linear-gradient(135deg, ${th.card}, ${th.dim})` }}>
        <div style={{ fontSize:52, fontWeight:700, letterSpacing:4, color:"#fff",
          fontFamily:"'DM Mono', monospace", textShadow:`0 0 20px ${th.accent}` }}>
          {fmtTime(elapsed)}
        </div>
        <div style={{ fontSize:12, color:th.text, marginBottom:16 }}>
          {running ? "⏳ Studying..." : "Ready to study"}
        </div>
        <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
          {!running
            ? <button onClick={() => setRunning(true)} style={bigBtn(th.accent)}>▶ Start</button>
            : <>
                <button onClick={stop} style={bigBtn("#6d28d9")}>⏹ Stop</button>
                <button onClick={() => setRunning(false)} style={bigBtn(th.dim)}>⏸ Pause</button>
              </>
          }
        </div>
      </Card>

      {/* Progress */}
      <Card th={th} style={{ marginBottom:12 }}>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:12,
          fontWeight:700, color:th.accent, marginBottom:8 }}>
          <span>📈 Today's Progress</span>
          <span>{fmtHrs(todaySecs)} / {dailyGoal}h</span>
        </div>
        <div style={{ height:10, background:th.border, borderRadius:5, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${progress*100}%`, background:th.accent,
            borderRadius:5, transition:"width 0.5s", boxShadow:`0 0 6px ${th.accent}` }} />
        </div>
      </Card>

      {/* Manual add + daily goal */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
        <Card th={th}>
          <div style={{ fontSize:11, fontWeight:700, color:th.text, marginBottom:8 }}>✏️ Add Hours Manually</div>
          <div style={{ display:"flex", gap:6 }}>
            <input type="number" value={manualHours} onChange={e=>setManualHours(e.target.value)}
              placeholder="Hours" style={{ ...inputStyle(th), flex:1 }} />
            <button onClick={addManual} style={{ padding:"8px 12px", background:th.accent,
              border:"none", borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif",
              fontSize:12, fontWeight:700, cursor:"pointer" }}>+ Add</button>
          </div>
        </Card>
        <Card th={th}>
          <div style={{ fontSize:11, fontWeight:700, color:th.text, marginBottom:8 }}>🎯 Daily Goal</div>
          <div style={{ display:"flex", gap:6 }}>
            <input type="number" value={goalInput} onChange={e=>setGoalInput(Number(e.target.value))}
              style={{ ...inputStyle(th), flex:1 }} />
            <span style={{ fontSize:11, color:th.text, alignSelf:"center" }}>h/day</span>
            <button onClick={saveGoal} style={{ padding:"8px 12px", background:th.accent,
              border:"none", borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif",
              fontSize:12, fontWeight:700, cursor:"pointer" }}>Save</button>
          </div>
        </Card>
      </div>

      {/* Chart */}
      <Card th={th}>
        <div style={{ fontSize:12, fontWeight:700, color:th.accent, marginBottom:12 }}>📊 Last 30 Days</div>
        <div style={{ display:"flex", alignItems:"flex-end", gap:2, height:80 }}>
          {last30.map((d,i) => {
            const h = maxSecs > 0 ? (d.secs/maxSecs)*100 : 0;
            const goalMet = d.secs >= goalSecs;
            return (
              <div key={i} title={`${d.date}: ${fmtHrs(d.secs)}`}
                style={{ flex:1, height:`${Math.max(h,3)}%`, borderRadius:"2px 2px 0 0",
                  background: goalMet ? th.accent : th.accent+"66", minWidth:0,
                  transition:"height 0.3s", cursor:"pointer" }} />
            );
          })}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:9,
          color:th.text, marginTop:4 }}>
          <span>30 days ago</span><span>Today</span>
        </div>
      </Card>
    </PageWrap>
  );
}

function bigBtn(bg) {
  return { padding:"10px 24px", background:bg, border:"none", borderRadius:24,
    color: bg==="#000" || bg.startsWith("#0") ? "#fff" : "#000",
    fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:13, fontWeight:700, cursor:"pointer" };
}

// ─── TASKS PAGE ────────────────────────────────────────────────────────────────
function TasksPage({ th, tasks, setTasks, addXp }) {
  const [text, setText] = useState("");
  const [date, setDate] = useState(today());
  const [priority, setPriority] = useState("medium");
  const [filter, setFilter] = useState("all");

  const add = () => {
    if (!text.trim()) return;
    setTasks(p => [...p, { id:Date.now(), text, date, priority, done:false }]);
    setText("");
  };

  const toggle = (id) => {
    setTasks(p => p.map(t => {
      if (t.id !== id) return t;
      if (!t.done) addXp(XP_REWARDS.task);
      return { ...t, done:!t.done };
    }));
  };

  const remove = (id) => setTasks(p => p.filter(t => t.id!==id));

  const filtered = tasks.filter(t =>
    filter==="all" ? true : filter==="today" ? t.date===today() :
    filter==="done" ? t.done : !t.done
  );

  const PRIO = { high:"#7c3aed", medium:"#f0abfc", low:"#8b5cf6" };

  return (
    <PageWrap title="Tasks" icon="✅" th={th}>
      {/* Add task */}
      <Card th={th} style={{ marginBottom:12 }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          <input value={text} onChange={e=>setText(e.target.value)}
            onKeyDown={e => e.key==="Enter" && add()}
            placeholder="New task..." style={{ ...inputStyle(th), flex:2, minWidth:140 }} />
          <input type="date" value={date} onChange={e=>setDate(e.target.value)}
            style={{ ...inputStyle(th), flex:1, minWidth:120 }} />
          <select value={priority} onChange={e=>setPriority(e.target.value)}
            style={{ ...inputStyle(th), flex:1, minWidth:80 }}>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
          <button onClick={add} style={{ padding:"8px 16px", background:th.accent,
            border:"none", borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif",
            fontSize:12, fontWeight:700, cursor:"pointer" }}>+ Add</button>
        </div>
      </Card>

      {/* Filter */}
      <div style={{ display:"flex", gap:6, marginBottom:12 }}>
        {["all","today","pending","done"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding:"5px 12px", borderRadius:16, border:"none", cursor:"pointer",
              background: filter===f ? th.accent : th.card,
              color: filter===f ? "#000" : th.text,
              fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:11, fontWeight:600, textTransform:"capitalize" }}>
            {f}
          </button>
        ))}
        <span style={{ marginLeft:"auto", fontSize:11, color:th.text, alignSelf:"center" }}>
          {tasks.filter(t=>t.done).length}/{tasks.length} done
        </span>
      </div>

      {/* Task list */}
      <Card th={th}>
        {filtered.length === 0
          ? <div style={{ fontSize:12, color:th.text, opacity:0.6, textAlign:"center", padding:"20px 0" }}>
              No tasks here. Add some! ✨
            </div>
          : filtered.map(t => (
            <div key={t.id} style={{ display:"flex", alignItems:"center", gap:8,
              padding:"10px 0", borderBottom:`1px solid ${th.border}` }}>
              <button onClick={() => toggle(t.id)}
                style={{ background:"none", border:`2px solid ${t.done ? th.accent : th.border}`,
                  borderRadius:6, width:20, height:20, cursor:"pointer",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  color:th.accent, flexShrink:0, fontSize:12 }}>
                {t.done ? "✓" : ""}
              </button>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, color: t.done ? th.text : "#fff",
                  textDecoration: t.done ? "line-through" : "none" }}>{t.text}</div>
                <div style={{ fontSize:10, color:th.text, marginTop:2 }}>{t.date}</div>
              </div>
              <div style={{ width:6, height:6, borderRadius:"50%", background:PRIO[t.priority], flexShrink:0 }} />
              <button onClick={() => remove(t.id)}
                style={{ background:"none", border:"none", color:th.text, cursor:"pointer", fontSize:16 }}>×</button>
            </div>
          ))
        }
      </Card>
    </PageWrap>
  );
}

// ─── HABITS PAGE ───────────────────────────────────────────────────────────────
function HabitsPage({ th, habits, setHabits, habitLogs, setHabitLogs, addXp }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newHabit, setNewHabit] = useState({ name:"", icon:"⭐", color:"#c084fc" });

  // Last 7 days
  const last7 = Array.from({length:7},(_,i)=>{
    const d = new Date(); d.setDate(d.getDate()-6+i);
    return d.toISOString().slice(0,10);
  });

  const toggle = (habitId, date) => {
    const key = `${habitId}_${date}`;
    const wasChecked = !!habitLogs[key];
    setHabitLogs(prev => ({ ...prev, [key]: !wasChecked }));
    if (!wasChecked) addXp(XP_REWARDS.habit);
  };

  const addHabit = () => {
    if (!newHabit.name.trim()) return;
    setHabits(p => [...p, { id:Date.now(), ...newHabit }]);
    setShowAdd(false);
    setNewHabit({ name:"", icon:"⭐", color:"#c084fc" });
  };

  const removeHabit = (id) => {
    setHabits(p => p.filter(h => h.id!==id));
  };

  const doneToday = habits.filter(h => habitLogs[`${h.id}_${today()}`]).length;
  const todayRate = habits.length > 0 ? Math.round(doneToday/habits.length*100) : 0;

  const icons = ["⭐","☀️","💪","🧘","📋","💧","📚","🎯","🏃","🎵","🍎","💤"];

  return (
    <PageWrap title="Habits" icon="🔥" th={th}>
      {/* Summary */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:12 }}>
        {[
          { label:"Done Today", value:doneToday, color:"#f0abfc" },
          { label:"Total Habits", value:habits.length, color:th.accent },
          { label:"Today's Rate", value:`${todayRate}%`, color:"#8b5cf6" },
        ].map(s => (
          <Card key={s.label} th={th} style={{ textAlign:"center" }}>
            <div style={{ fontSize:22, fontWeight:700, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:10, color:th.text }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Day headers */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:8, marginBottom:4 }}>
        <div />
        <div style={{ display:"flex", gap:4 }}>
          {last7.map(d => (
            <div key={d} style={{ width:28, textAlign:"center", fontSize:9, color:th.text,
              fontWeight: d===today() ? 700 : 400, color: d===today() ? th.accent : th.text }}>
              {DAYS[new Date(d+"T12:00:00").getDay()].slice(0,1)}
            </div>
          ))}
        </div>
      </div>

      {/* Habits */}
      {habits.map(h => {
        const weekRate = last7.filter(d => habitLogs[`${h.id}_${d}`]).length;
        return (
          <Card key={h.id} th={th} style={{ marginBottom:8 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:h.color+"33",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:18,
                flexShrink:0 }}>{h.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, color:h.color, fontWeight:600 }}>{h.name}</div>
                <div style={{ fontSize:10, color:th.text }}>{weekRate}/7 this week</div>
                <div style={{ height:3, background:th.border, borderRadius:2, marginTop:4, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${weekRate/7*100}%`,
                    background:h.color, borderRadius:2 }} />
                </div>
              </div>
              <div style={{ display:"flex", gap:4 }}>
                {last7.map(d => {
                  const checked = !!habitLogs[`${h.id}_${d}`];
                  const isToday = d===today();
                  return (
                    <button key={d} onClick={() => toggle(h.id, d)}
                      style={{ width:28, height:28, borderRadius:6, cursor:"pointer",
                        border: isToday ? `2px solid ${h.color}` : `1px solid ${th.border}`,
                        background: checked ? h.color+"44" : th.dim,
                        display:"flex", alignItems:"center", justifyContent:"center",
                        fontSize:12, color: checked ? h.color : "transparent" }}>
                      {checked ? "✓" : ""}
                    </button>
                  );
                })}
              </div>
              <button onClick={() => removeHabit(h.id)}
                style={{ background:"none", border:"none", color:th.text,
                  cursor:"pointer", fontSize:16, opacity:0.5 }}>🗑</button>
            </div>
          </Card>
        );
      })}

      {/* Add habit */}
      {showAdd && (
        <Card th={th} style={{ marginBottom:8 }}>
          <div style={{ fontSize:12, fontWeight:700, color:th.text, marginBottom:10 }}>New Habit</div>
          <input value={newHabit.name} onChange={e=>setNewHabit(p=>({...p,name:e.target.value}))}
            placeholder="Habit name..." style={inputStyle(th)} />
          <div style={{ display:"flex", gap:6, marginTop:8, flexWrap:"wrap" }}>
            {icons.map(ic => (
              <button key={ic} onClick={() => setNewHabit(p=>({...p,icon:ic}))}
                style={{ width:30, height:30, border: newHabit.icon===ic ? `2px solid ${th.accent}` : `1px solid ${th.border}`,
                  borderRadius:6, background:th.dim, cursor:"pointer", fontSize:14 }}>{ic}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8, marginTop:8 }}>
            {["#7c3aed","#a855f7","#f0abfc","#8b5cf6","#c084fc","#a78bfa","#f472b6"].map(c => (
              <div key={c} onClick={() => setNewHabit(p=>({...p,color:c}))}
                style={{ width:22, height:22, borderRadius:"50%", background:c, cursor:"pointer",
                  border: newHabit.color===c ? "3px solid #fff" : "2px solid transparent" }} />
            ))}
          </div>
          <div style={{ display:"flex", gap:8, marginTop:12 }}>
            <button onClick={addHabit} style={{ flex:1, padding:"8px", background:th.accent,
              border:"none", borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif",
              fontSize:12, fontWeight:700, cursor:"pointer" }}>Add</button>
            <button onClick={() => setShowAdd(false)} style={{ flex:1, padding:"8px",
              background:th.dim, border:"none", borderRadius:8, color:th.text,
              fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, cursor:"pointer" }}>Cancel</button>
          </div>
        </Card>
      )}

      <button onClick={() => setShowAdd(true)}
        style={{ width:"100%", padding:14, background:th.accent,
          border:"none", borderRadius:12, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif",
          fontSize:13, fontWeight:700, cursor:"pointer", marginTop:4 }}>
        + Add New Habit
      </button>
    </PageWrap>
  );
}

// ─── STATS PAGE ────────────────────────────────────────────────────────────────
function StatsPage({ th, studyLogs, tasks, habitLogs, habits, xp, level, streak }) {
  const totalStudy = Object.values(studyLogs).reduce((a,b)=>a+b, 0);
  const totalTasks = tasks.filter(t=>t.done).length;
  const totalHabits = Object.values(habitLogs).filter(Boolean).length;

  const last7 = Array.from({length:7},(_,i)=>{
    const d = new Date(); d.setDate(d.getDate()-6+i);
    return { date:d.toISOString().slice(0,10), label:DAYS[d.getDay()] };
  });

  const maxStudy = Math.max(...last7.map(d=>(studyLogs[d.date]||0)/3600), 1);

  return (
    <PageWrap title="Stats" icon="📊" th={th}>
      {/* Overview */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12, marginBottom:12 }}>
        {[
          { label:"Total XP",     value:xp,                    icon:"💎", color:"#c084fc" },
          { label:"Current Level",value:level,                  icon:"⭐", color:"#f0abfc" },
          { label:"Day Streak",   value:`${streak}d`,           icon:"🔥", color:"#a855f7" },
          { label:"Total Study",  value:fmtHrs(totalStudy),     icon:"📖", color:th.accent },
          { label:"Tasks Done",   value:totalTasks,             icon:"✅", color:"#8b5cf6" },
          { label:"Habits Logged",value:totalHabits,            icon:"🔥", color:"#f472b6" },
        ].map(s => (
          <Card key={s.label} th={th}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:24 }}>{s.icon}</span>
              <div>
                <div style={{ fontSize:20, fontWeight:700, color:s.color }}>{s.value}</div>
                <div style={{ fontSize:10, color:th.text }}>{s.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Weekly study bar chart */}
      <Card th={th} style={{ marginBottom:12 }}>
        <div style={{ fontSize:12, fontWeight:700, color:th.accent, marginBottom:12 }}>📅 This Week's Study</div>
        <div style={{ display:"flex", alignItems:"flex-end", gap:6, height:80 }}>
          {last7.map(d => {
            const hrs = (studyLogs[d.date]||0)/3600;
            const h = (hrs/maxStudy)*100;
            const isToday = d.date===today();
            return (
              <div key={d.date} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                <div style={{ fontSize:9, color:th.text }}>{hrs.toFixed(1)}h</div>
                <div style={{ width:"100%", height:`${Math.max(h,4)}%`, borderRadius:"4px 4px 0 0",
                  background: isToday ? th.accent : th.accent+"66",
                  minHeight:4, boxShadow: isToday ? `0 0 8px ${th.accent}` : "none" }} />
                <div style={{ fontSize:9, color: isToday ? th.accent : th.text, fontWeight: isToday ? 700 : 400 }}>
                  {d.label}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* XP breakdown */}
      <Card th={th}>
        <div style={{ fontSize:12, fontWeight:700, color:th.accent, marginBottom:10 }}>💎 Earn XP By</div>
        {[
          { label:"Studying (per hour)", value:`+${XP_REWARDS.study} XP`, color:"#8b5cf6" },
          { label:"Completing tasks",    value:`+${XP_REWARDS.task} XP`,  color:"#c084fc" },
          { label:"Daily habits",        value:`+${XP_REWARDS.habit} XP`, color:"#f472b6" },
          { label:"Pomodoro session",    value:`+${XP_REWARDS.pomodoro} XP`, color:"#a855f7" },
        ].map(r => (
          <div key={r.label} style={{ display:"flex", justifyContent:"space-between",
            padding:"6px 0", borderBottom:`1px solid ${th.border}`, fontSize:12 }}>
            <span style={{ color:th.text }}>{r.label}</span>
            <span style={{ color:r.color, fontWeight:700 }}>{r.value}</span>
          </div>
        ))}
      </Card>
    </PageWrap>
  );
}

// ─── TOOLS PAGE ────────────────────────────────────────────────────────────────
function ToolsPage({ th, xp, level, xpInLevel, streak, studyLogs, addXp, sleepLog, setSleepLog }) {
  const [tab, setTab] = useState("profile");

  const tabs = [
    { id:"profile",   icon:"👤", label:"Profile"   },
    { id:"pomodoro",  icon:"🍅", label:"Pomodoro"  },
    { id:"sleep",     icon:"😴", label:"Sleep"      },
    { id:"countdown", icon:"⏳", label:"Countdown"  },
  ];

  return (
    <PageWrap title="Tools" icon="🔧" th={th}>
      {/* Tab bar */}
      <div style={{ display:"flex", gap:6, marginBottom:16, flexWrap:"wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding:"6px 14px", borderRadius:20, border:"none", cursor:"pointer",
              background: tab===t.id ? th.accent : th.card,
              color: tab===t.id ? "#000" : th.text,
              fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, fontWeight:600 }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab==="profile"  && <ProfileTab th={th} xp={xp} level={level} xpInLevel={xpInLevel} streak={streak} studyLogs={studyLogs} />}
      {tab==="pomodoro" && <PomodoroTab th={th} addXp={addXp} />}
      {tab==="sleep"    && <SleepTab th={th} sleepLog={sleepLog} setSleepLog={setSleepLog} addXp={addXp} />}
      {tab==="countdown"&& <CountdownTab th={th} />}
    </PageWrap>
  );
}

// Profile tab
function ProfileTab({ th, xp, level, xpInLevel, streak, studyLogs }) {
  const totalStudy = Object.values(studyLogs).reduce((a,b)=>a+b, 0);
  const avatars = ["🐣","🐱","🐼","🦊","🐨","🦁","🦋","🦅","⚡","🌟","🔥","🎯"];

  return (
    <>
      <Card th={th} style={{ textAlign:"center", marginBottom:12,
        background:`linear-gradient(135deg, ${th.card}, ${th.dim})` }}>
        <div style={{ fontSize:56, marginBottom:8 }}>🐣</div>
        <div style={{ fontSize:18, fontWeight:700, color:"#fff" }}>Rithma</div>
        <div style={{ fontSize:12, color:th.text, marginBottom:12 }}>Age 17 · Exam 2028</div>
        <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
          <span style={{ background:th.dim, borderRadius:16, padding:"4px 12px",
            fontSize:12, color:th.accent }}>Level {level}</span>
          <span style={{ background:th.dim, borderRadius:16, padding:"4px 12px",
            fontSize:12, color:"#c084fc" }}>{xp} XP</span>
        </div>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:28 }}>🔥</div>
          <div style={{ fontSize:22, fontWeight:700, color:"#a855f7" }}>{streak}d</div>
          <div style={{ fontSize:10, color:th.text }}>Day Streak</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:28 }}>⭐</div>
          <div style={{ fontSize:22, fontWeight:700, color:"#f0abfc" }}>{level}</div>
          <div style={{ fontSize:10, color:th.text }}>Level</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:28 }}>💎</div>
          <div style={{ fontSize:22, fontWeight:700, color:"#c084fc" }}>{xp}</div>
          <div style={{ fontSize:10, color:th.text }}>Total XP</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:28 }}>📖</div>
          <div style={{ fontSize:22, fontWeight:700, color:th.accent }}>{fmtHrs(totalStudy)}</div>
          <div style={{ fontSize:10, color:th.text }}>Study Hours</div>
        </Card>
      </div>

      {/* XP bar */}
      <Card th={th} style={{ marginBottom:12 }}>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:11,
          fontWeight:700, color:th.text, marginBottom:6 }}>
          <span>XP to Level {level+1}</span><span>{xpInLevel}/100</span>
        </div>
        <div style={{ height:10, background:th.border, borderRadius:5, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${xpInLevel}%`, background:th.accent,
            borderRadius:5, boxShadow:`0 0 8px ${th.accent}` }} />
        </div>
        <div style={{ fontSize:10, color:th.text, marginTop:6 }}>
          Earn XP: studying (+{XP_REWARDS.study}/hr) · tasks (+{XP_REWARDS.task}) · habits (+{XP_REWARDS.habit})
        </div>
      </Card>

      {/* Avatar collection */}
      <Card th={th}>
        <div style={{ fontSize:12, fontWeight:700, color:th.accent, marginBottom:10 }}>🐾 Avatar Collection</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:8 }}>
          {avatars.map((a,i) => {
            const reqLevel = i*2;
            const unlocked = level >= reqLevel || i===0;
            return (
              <div key={i} title={unlocked ? `Unlocked!` : `Level ${reqLevel} required`}
                style={{ textAlign:"center", fontSize:24, opacity: unlocked ? 1 : 0.25,
                  filter: unlocked ? "none" : "grayscale(1)",
                  background: unlocked ? th.dim : "transparent",
                  borderRadius:8, padding:"6px 0",
                  border: i===0 ? `2px solid ${th.accent}` : "none" }}>
                {a}
                <div style={{ fontSize:8, color:th.text }}>{reqLevel || "✓"}</div>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize:10, color:th.text, marginTop:8 }}>New avatar unlocks every 2 levels</div>
      </Card>
    </>
  );
}

// Pomodoro tab
function PomodoroTab({ th, addXp }) {
  const [mode, setMode] = useState("focus"); // focus | short | long
  const TIMES = { focus:25*60, short:5*60, long:15*60 };
  const [timeLeft, setTimeLeft] = useState(TIMES.focus);
  const [running, setRunning] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);
  const [session, setSession] = useState(1);
  const intervalRef = useRef(null);

  useEffect(() => {
    setTimeLeft(TIMES[mode]);
    setRunning(false);
    clearInterval(intervalRef.current);
  }, [mode]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            if (mode==="focus") {
              setPomodoros(p => p+1);
              setSession(s => s+1);
              addXp(XP_REWARDS.pomodoro);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const mins = String(Math.floor(timeLeft/60)).padStart(2,"0");
  const secs = String(timeLeft%60).padStart(2,"0");
  const totalTime = TIMES[mode];
  const progress = (totalTime - timeLeft) / totalTime;

  const reset = () => { setTimeLeft(TIMES[mode]); setRunning(false); };
  const skip = () => {
    setMode(mode==="focus" ? (session%4===0 ? "long" : "short") : "focus");
  };

  const modeColors = { focus:"#7c3aed", short:"#8b5cf6", long:"#c084fc" };
  const mc = modeColors[mode];

  return (
    <div>
      <div style={{ display:"flex", gap:6, marginBottom:16 }}>
        {[["focus","Focus"],["short","Short Break"],["long","Long Break"]].map(([m,l]) => (
          <button key={m} onClick={() => setMode(m)}
            style={{ flex:1, padding:"8px", borderRadius:8, border:"none", cursor:"pointer",
              background: mode===m ? modeColors[m] : th.card,
              color: mode===m ? "#000" : th.text,
              fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, fontWeight:600 }}>
            {l}
          </button>
        ))}
      </div>

      <Card th={th} style={{ textAlign:"center", marginBottom:12, padding:32,
        position:"relative", overflow:"hidden" }}>
        {/* Circular progress */}
        <svg style={{ position:"absolute", top:16, left:"50%", transform:"translateX(-50%)" }}
          width={160} height={160} viewBox="0 0 160 160">
          <circle cx={80} cy={80} r={70} fill="none" stroke={th.border} strokeWidth={6} />
          <circle cx={80} cy={80} r={70} fill="none" stroke={mc} strokeWidth={6}
            strokeDasharray={`${2*Math.PI*70}`}
            strokeDashoffset={`${2*Math.PI*70*(1-progress)}`}
            strokeLinecap="round"
            transform="rotate(-90 80 80)"
            style={{ transition:"stroke-dashoffset 1s linear" }} />
        </svg>
        <div style={{ position:"relative", zIndex:1, marginTop:24 }}>
          <div style={{ fontSize:10, color:mc, fontWeight:700, letterSpacing:2, marginBottom:4 }}>
            {mode.toUpperCase()}
          </div>
          <div style={{ fontSize:52, fontWeight:700, color:"#fff", fontFamily:"'DM Mono', monospace",
            textShadow:`0 0 20px ${mc}` }}>
            {mins}:{secs}
          </div>
        </div>
        <div style={{ height:180 }} />
      </Card>

      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <button onClick={reset} style={{ flex:1, padding:"10px", background:th.dim,
          border:`1px solid ${th.border}`, borderRadius:10, color:th.text,
          fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, cursor:"pointer" }}>↺ Reset</button>
        <button onClick={() => setRunning(r=>!r)} style={{ flex:2, padding:"10px",
          background:mc, border:"none", borderRadius:10, color:"#fff",
          fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:13, fontWeight:700, cursor:"pointer" }}>
          {running ? "⏸ Pause" : "▶ Start"}
        </button>
        <button onClick={skip} style={{ flex:1, padding:"10px", background:th.dim,
          border:`1px solid ${th.border}`, borderRadius:10, color:th.text,
          fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, cursor:"pointer" }}>⏭ Skip</button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:12 }}>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:18, color:"#a855f7" }}>🍅 {pomodoros}</div>
          <div style={{ fontSize:9, color:th.text }}>Pomodoros</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:18, color:th.accent }}>⏱ {TIMES[mode]/60}m</div>
          <div style={{ fontSize:9, color:th.text }}>Duration</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:18, color:"#c084fc" }}>📍 {session}</div>
          <div style={{ fontSize:9, color:th.text }}>Session</div>
        </Card>
      </div>

      <Card th={th}>
        <div style={{ fontSize:12, fontWeight:700, color:"#f0abfc", marginBottom:6 }}>💡 Pomodoro Technique</div>
        <div style={{ fontSize:11, color:th.text, lineHeight:1.7 }}>
          🍅 25m focus → ☕ 5m break → repeat 4× → 🛏 15m long break<br/>
          <span style={{ color:"#8b5cf6", fontWeight:700 }}>Earn +{XP_REWARDS.pomodoro} XP</span> per completed focus session!
        </div>
      </Card>
    </div>
  );
}

// Sleep tab
function SleepTab({ th, sleepLog, setSleepLog, addXp }) {
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeup, setWakeup] = useState("07:00");

  const logSleep = () => {
    const [bh,bm] = bedtime.split(":").map(Number);
    const [wh,wm] = wakeup.split(":").map(Number);
    let mins = (wh*60+wm) - (bh*60+bm);
    if (mins < 0) mins += 24*60;
    const hrs = mins/60;
    const newLog = { ...sleepLog, [today()]: { bedtime, wakeup, hrs:+hrs.toFixed(1) } };
    setSleepLog(newLog);
    LS.set("sleepLog", newLog);
    addXp(XP_REWARDS.sleep);
  };

  const last7sleep = Array.from({length:7},(_,i)=>{
    const d = new Date(); d.setDate(d.getDate()-6+i);
    const k = d.toISOString().slice(0,10);
    return { label:DAYS[d.getDay()], hrs:sleepLog[k]?.hrs||0, date:k };
  });
  const avg = (last7sleep.reduce((a,b)=>a+b.hrs,0)/7).toFixed(1);

  return (
    <div>
      <Card th={th} style={{ marginBottom:12 }}>
        <div style={{ fontSize:12, fontWeight:700, color:th.accent, marginBottom:12 }}>😴 Log Sleep</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          <div>
            <div style={{ fontSize:10, color:th.text, marginBottom:4 }}>🌙 Bedtime</div>
            <input type="time" value={bedtime} onChange={e=>setBedtime(e.target.value)}
              style={inputStyle(th)} />
          </div>
          <div>
            <div style={{ fontSize:10, color:th.text, marginBottom:4 }}>☀️ Wake up</div>
            <input type="time" value={wakeup} onChange={e=>setWakeup(e.target.value)}
              style={inputStyle(th)} />
          </div>
        </div>
        <button onClick={logSleep} style={{ width:"100%", marginTop:12, padding:"10px",
          background:th.accent, border:"none", borderRadius:10, color:"#fff",
          fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, fontWeight:700, cursor:"pointer" }}>
          💾 Log Sleep (+{XP_REWARDS.sleep} XP)
        </button>
      </Card>

      <Card th={th}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
          <div style={{ fontSize:12, fontWeight:700, color:th.accent }}>📊 Last 7 Days</div>
          <div style={{ fontSize:12, color:th.text }}>Avg: <strong style={{color:"#fff"}}>{avg}h</strong></div>
        </div>
        <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:80 }}>
          {last7sleep.map(d => {
            const h = Math.min(d.hrs/10,1)*100;
            const good = d.hrs >= 7;
            return (
              <div key={d.date} style={{ flex:1, display:"flex", flexDirection:"column",
                alignItems:"center", gap:4 }}>
                <div style={{ fontSize:9, color:th.text }}>{d.hrs ? `${d.hrs}h` : ""}</div>
                <div style={{ width:"100%", height:`${Math.max(h,4)}%`, borderRadius:"3px 3px 0 0",
                  background: good ? "#8b5cf6" : d.hrs > 0 ? "#a855f7" : th.border,
                  minHeight:4 }} />
                <div style={{ fontSize:9, color:d.date===today() ? th.accent : th.text }}>
                  {d.label}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display:"flex", gap:12, marginTop:8, fontSize:10, color:th.text }}>
          <span><span style={{color:"#8b5cf6"}}>■</span> 7+ hrs (Good)</span>
          <span><span style={{color:"#a855f7"}}>■</span> Under 7 hrs</span>
        </div>
      </Card>
    </div>
  );
}

// Countdown tab
function CountdownTab({ th }) {
  const [events_, setEvents_] = useState(() => LS.get("countdowns", [
    { id:1, name:"Final Exam 2028", date:"2028-05-15", color:"#7c3aed" },
  ]));
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newColor, setNewColor] = useState("#c084fc");
  const [, tick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => tick(p=>p+1), 60000);
    return () => clearInterval(t);
  }, []);

  const getDays = (dateStr) => {
    const diff = new Date(dateStr) - new Date();
    return Math.max(0, Math.ceil(diff / 86400000));
  };

  const add = () => {
    if (!newName || !newDate) return;
    const updated = [...events_, { id:Date.now(), name:newName, date:newDate, color:newColor }];
    setEvents_(updated);
    LS.set("countdowns", updated);
    setShowAdd(false); setNewName(""); setNewDate("");
  };

  return (
    <div>
      {events_.map(ev => {
        const days = getDays(ev.date);
        return (
          <Card key={ev.id} th={th} style={{ marginBottom:10,
            borderLeft:`4px solid ${ev.color}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:"#fff" }}>{ev.name}</div>
                <div style={{ fontSize:10, color:th.text }}>{ev.date}</div>
              </div>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:28, fontWeight:700, color:ev.color }}>{days}</div>
                <div style={{ fontSize:10, color:th.text }}>days left</div>
              </div>
              <button onClick={() => {
                const updated = events_.filter(e=>e.id!==ev.id);
                setEvents_(updated); LS.set("countdowns", updated);
              }} style={{ background:"none", border:"none", color:th.text, cursor:"pointer", fontSize:16 }}>×</button>
            </div>
          </Card>
        );
      })}

      {showAdd && (
        <Card th={th} style={{ marginBottom:10 }}>
          <input value={newName} onChange={e=>setNewName(e.target.value)}
            placeholder="Event name..." style={inputStyle(th)} />
          <input type="date" value={newDate} onChange={e=>setNewDate(e.target.value)}
            style={{ ...inputStyle(th), marginTop:8 }} />
          <div style={{ display:"flex", gap:8, marginTop:8 }}>
            {["#7c3aed","#a855f7","#f0abfc","#8b5cf6","#c084fc","#f472b6"].map(c => (
              <div key={c} onClick={() => setNewColor(c)}
                style={{ width:22, height:22, borderRadius:"50%", background:c, cursor:"pointer",
                  border: newColor===c ? "3px solid #fff" : "none" }} />
            ))}
          </div>
          <div style={{ display:"flex", gap:8, marginTop:10 }}>
            <button onClick={add} style={{ flex:1, padding:"8px", background:th.accent,
              border:"none", borderRadius:8, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif",
              fontSize:12, fontWeight:700, cursor:"pointer" }}>Add</button>
            <button onClick={() => setShowAdd(false)} style={{ flex:1, padding:"8px",
              background:th.dim, border:"none", borderRadius:8, color:th.text,
              fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12, cursor:"pointer" }}>Cancel</button>
          </div>
        </Card>
      )}

      <button onClick={() => setShowAdd(true)}
        style={{ width:"100%", padding:12, background:th.accent, border:"none",
          borderRadius:10, color:"#fff", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", fontSize:12,
          fontWeight:700, cursor:"pointer" }}>
        + Add Countdown
      </button>
    </div>
  );
}

// ─── NOTES / JOURNAL PAGE ─────────────────────────────────────────────────────
function NotesPage({ th, notes, setNotes }) {
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("study");
  const [search, setSearch] = useState("");

  const TAGS = [
    { id:"study",   label:"📚 Study",   color:"#a855f7" },
    { id:"journal", label:"📔 Journal", color:"#c084fc" },
    { id:"ideas",   label:"💡 Ideas",   color:"#f0abfc" },
    { id:"todo",    label:"✅ Todo",    color:"#818cf8" },
  ];

  const save = () => {
    if (!title.trim()) return;
    if (selected && !editing) return;
    const note = { id: editing && selected ? selected.id : Date.now(),
      title, body, tag, date: today(), updated: new Date().toLocaleString() };
    setNotes(prev => editing && selected
      ? prev.map(n => n.id===selected.id ? note : n)
      : [note, ...prev]);
    setSelected(note); setEditing(false);
  };

  const del = (id) => { setNotes(p=>p.filter(n=>n.id!==id)); setSelected(null); setTitle(""); setBody(""); };

  const openNew = () => { setSelected(null); setEditing(true); setTitle(""); setBody(""); setTag("study"); };
  const openEdit = (n) => { setSelected(n); setEditing(true); setTitle(n.title); setBody(n.body); setTag(n.tag); };
  const openView = (n) => { setSelected(n); setEditing(false); };

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.body.toLowerCase().includes(search.toLowerCase())
  );

  const F = "'DM Sans', 'Segoe UI', sans-serif";

  return (
    <PageWrap title="Notes & Journal" icon="📝" th={th}>
      <div style={{ display:"grid", gridTemplateColumns:"260px 1fr", gap:16, height:"calc(100vh - 120px)" }}>

        {/* LEFT: note list */}
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="🔍 Search notes..." style={{ ...inputStyle(th), marginBottom:4 }} />
          <button onClick={openNew}
            style={{ padding:"10px", background:th.accent, border:"none", borderRadius:10,
              color:"#fff", fontFamily:F, fontSize:13, fontWeight:700, cursor:"pointer",
              boxShadow:`0 4px 14px ${th.accent}55` }}>
            + New Note
          </button>
          <div style={{ overflowY:"auto", flex:1, display:"flex", flexDirection:"column", gap:6 }}>
            {filtered.length === 0 && (
              <div style={{ fontSize:12, color:th.text, textAlign:"center", padding:20, opacity:0.6 }}>
                No notes yet. Start writing! ✨
              </div>
            )}
            {filtered.map(n => {
              const tagObj = TAGS.find(t=>t.id===n.tag) || TAGS[0];
              const isActive = selected?.id===n.id;
              return (
                <div key={n.id} onClick={() => openView(n)}
                  style={{ padding:"10px 12px", borderRadius:10, cursor:"pointer",
                    background: isActive ? th.accent+"33" : th.card,
                    border: `1px solid ${isActive ? th.accent : th.border}`,
                    transition:"all 0.2s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                    <span style={{ fontSize:11, background:tagObj.color+"33",
                      color:tagObj.color, borderRadius:10, padding:"1px 8px" }}>{tagObj.label}</span>
                    <span style={{ fontSize:9, color:th.text }}>{n.date}</span>
                  </div>
                  <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:3 }}>{n.title}</div>
                  <div style={{ fontSize:11, color:th.text, overflow:"hidden",
                    textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{n.body}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: editor / viewer */}
        <Card th={th} style={{ display:"flex", flexDirection:"column", overflow:"hidden" }}>
          {(!selected && !editing) ? (
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center",
              justifyContent:"center", gap:12, opacity:0.5 }}>
              <div style={{ fontSize:48 }}>📝</div>
              <div style={{ fontSize:14, color:th.text }}>Select a note or create a new one</div>
            </div>
          ) : editing ? (
            <>
              <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                {TAGS.map(t => (
                  <button key={t.id} onClick={() => setTag(t.id)}
                    style={{ padding:"4px 12px", borderRadius:16, border:"none", cursor:"pointer",
                      background: tag===t.id ? t.color : th.dim,
                      color: tag===t.id ? "#fff" : th.text,
                      fontFamily:F, fontSize:11, fontWeight:600 }}>{t.label}</button>
                ))}
              </div>
              <input value={title} onChange={e=>setTitle(e.target.value)}
                placeholder="Note title..."
                style={{ ...inputStyle(th), fontSize:18, fontWeight:700, marginBottom:10 }} />
              <textarea value={body} onChange={e=>setBody(e.target.value)}
                placeholder="Start writing..."
                style={{ ...inputStyle(th), flex:1, resize:"none", lineHeight:1.7,
                  fontSize:13, padding:12 }} />
              <div style={{ display:"flex", gap:8, marginTop:12 }}>
                <button onClick={save} style={{ flex:1, padding:"10px", background:th.accent,
                  border:"none", borderRadius:10, color:"#fff", fontFamily:F,
                  fontSize:13, fontWeight:700, cursor:"pointer" }}>💾 Save</button>
                <button onClick={() => { setEditing(false); if(!selected) { setTitle(""); setBody(""); } }}
                  style={{ padding:"10px 16px", background:th.dim, border:"none",
                    borderRadius:10, color:th.text, fontFamily:F, fontSize:13, cursor:"pointer" }}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                <div>
                  <div style={{ fontSize:9, color:th.text, marginBottom:4 }}>{selected.updated}</div>
                  <div style={{ fontSize:20, fontWeight:700, color:"#fff" }}>{selected.title}</div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <button onClick={() => openEdit(selected)}
                    style={{ padding:"6px 14px", background:th.accent, border:"none",
                      borderRadius:8, color:"#fff", fontFamily:F, fontSize:12, cursor:"pointer" }}>✏️ Edit</button>
                  <button onClick={() => del(selected.id)}
                    style={{ padding:"6px 12px", background:"#7c3aed33", border:"none",
                      borderRadius:8, color:"#f0abfc", fontFamily:F, fontSize:12, cursor:"pointer" }}>🗑</button>
                </div>
              </div>
              <div style={{ flex:1, overflowY:"auto", fontSize:14, color:"#e2d9f3",
                lineHeight:1.8, whiteSpace:"pre-wrap" }}>{selected.body || <span style={{opacity:0.4}}>No content.</span>}</div>
            </>
          )}
        </Card>
      </div>
    </PageWrap>
  );
}

// ─── VISION BOARD PAGE ────────────────────────────────────────────────────────
function VisionPage({ th, visionItems, setVisionItems }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title:"", desc:"", emoji:"🎯", color:"#a855f7", category:"academic" });
  const F = "'DM Sans', 'Segoe UI', sans-serif";

  const CATEGORIES = [
    { id:"academic", label:"📚 Academic", color:"#a855f7" },
    { id:"career",   label:"💼 Career",   color:"#8b5cf6" },
    { id:"health",   label:"💪 Health",   color:"#c084fc" },
    { id:"personal", label:"🌟 Personal", color:"#f0abfc" },
    { id:"finance",  label:"💎 Finance",  color:"#818cf8" },
  ];

  const EMOJIS = ["🎯","🏆","⭐","🌟","💡","🚀","💎","🎓","📚","💪","🌺","✨","🔥","🎵","🌍","❤️","🏅","📖"];

  const add = () => {
    if (!form.title.trim()) return;
    setVisionItems(p => [...p, { id:Date.now(), ...form, done:false, created:today() }]);
    setShowAdd(false);
    setForm({ title:"", desc:"", emoji:"🎯", color:"#a855f7", category:"academic" });
  };

  const toggleDone = (id) => setVisionItems(p => p.map(v => v.id===id ? {...v, done:!v.done} : v));
  const del = (id) => setVisionItems(p => p.filter(v => v.id!==id));

  const grouped = CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = visionItems.filter(v => v.category===cat.id);
    return acc;
  }, {});

  const totalDone = visionItems.filter(v=>v.done).length;
  const totalGoals = visionItems.length;

  return (
    <PageWrap title="Vision Board" icon="🌟" th={th}>
      {/* Header stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:16 }}>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:24, fontWeight:700, color:th.accent }}>{totalGoals}</div>
          <div style={{ fontSize:10, color:th.text }}>Total Goals</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:24, fontWeight:700, color:"#f0abfc" }}>{totalDone}</div>
          <div style={{ fontSize:10, color:th.text }}>Achieved ✓</div>
        </Card>
        <Card th={th} style={{ textAlign:"center" }}>
          <div style={{ fontSize:24, fontWeight:700, color:"#c084fc" }}>
            {totalGoals > 0 ? Math.round(totalDone/totalGoals*100) : 0}%
          </div>
          <div style={{ fontSize:10, color:th.text }}>Progress</div>
        </Card>
      </div>

      {/* Progress bar */}
      {totalGoals > 0 && (
        <Card th={th} style={{ marginBottom:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11,
            color:th.text, marginBottom:6 }}>
            <span>🎯 Goals Progress</span><span>{totalDone}/{totalGoals}</span>
          </div>
          <div style={{ height:10, background:th.border, borderRadius:5, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${totalGoals?totalDone/totalGoals*100:0}%`,
              background:`linear-gradient(90deg, ${th.accent}, #f0abfc)`,
              borderRadius:5, transition:"width 0.5s", boxShadow:`0 0 10px ${th.accent}66` }} />
          </div>
        </Card>
      )}

      {/* Goals by category */}
      {CATEGORIES.map(cat => {
        const items = grouped[cat.id] || [];
        if (items.length === 0 && !showAdd) return null;
        return (
          <div key={cat.id} style={{ marginBottom:16 }}>
            <div style={{ fontSize:12, fontWeight:700, color:cat.color, marginBottom:8,
              display:"flex", alignItems:"center", gap:6 }}>
              {cat.label}
              <span style={{ background:cat.color+"22", borderRadius:10, padding:"1px 8px",
                fontSize:10, color:cat.color }}>{items.length}</span>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px,1fr))", gap:10 }}>
              {items.map(v => (
                <div key={v.id}
                  style={{ padding:"14px", borderRadius:12, cursor:"pointer",
                    background:`linear-gradient(135deg, ${v.color}22, ${th.card})`,
                    border:`1px solid ${v.done ? v.color : th.border}`,
                    opacity: v.done ? 0.7 : 1, transition:"all 0.2s",
                    position:"relative" }}>
                  {v.done && (
                    <div style={{ position:"absolute", top:8, right:8,
                      background:"#a855f7", borderRadius:"50%", width:20, height:20,
                      display:"flex", alignItems:"center", justifyContent:"center", fontSize:11 }}>✓</div>
                  )}
                  <div style={{ fontSize:32, marginBottom:8 }}>{v.emoji}</div>
                  <div style={{ fontSize:13, fontWeight:700, color:"#fff",
                    textDecoration: v.done ? "line-through" : "none", marginBottom:4 }}>{v.title}</div>
                  {v.desc && <div style={{ fontSize:11, color:th.text, lineHeight:1.5 }}>{v.desc}</div>}
                  <div style={{ display:"flex", gap:6, marginTop:10 }}>
                    <button onClick={() => toggleDone(v.id)}
                      style={{ flex:1, padding:"5px", background: v.done ? th.dim : v.color+"33",
                        border:`1px solid ${v.color}`, borderRadius:6, color:v.color,
                        fontFamily:F, fontSize:10, cursor:"pointer" }}>
                      {v.done ? "↩ Undo" : "✓ Done"}
                    </button>
                    <button onClick={() => del(v.id)}
                      style={{ padding:"5px 8px", background:"none", border:`1px solid ${th.border}`,
                        borderRadius:6, color:th.text, cursor:"pointer", fontSize:11 }}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {visionItems.length === 0 && !showAdd && (
        <Card th={th} style={{ textAlign:"center", padding:"40px 20px" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>🌟</div>
          <div style={{ fontSize:14, color:th.text }}>Your vision board is empty.</div>
          <div style={{ fontSize:12, color:th.text, opacity:0.6 }}>Add your dreams & goals below!</div>
        </Card>
      )}

      {/* Add goal form */}
      {showAdd && (
        <Card th={th} style={{ marginBottom:12 }}>
          <div style={{ fontSize:13, fontWeight:700, color:th.accent, marginBottom:12 }}>✨ New Goal</div>
          <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap" }}>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setForm(p=>({...p,category:c.id}))}
                style={{ padding:"4px 12px", borderRadius:16, border:"none", cursor:"pointer",
                  background: form.category===c.id ? c.color : th.dim,
                  color: form.category===c.id ? "#fff" : th.text,
                  fontFamily:F, fontSize:11 }}>{c.label}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
            {EMOJIS.map(e => (
              <button key={e} onClick={() => setForm(p=>({...p,emoji:e}))}
                style={{ width:34, height:34, border: form.emoji===e ? `2px solid ${th.accent}` : `1px solid ${th.border}`,
                  borderRadius:8, background:th.dim, cursor:"pointer", fontSize:16 }}>{e}</button>
            ))}
          </div>
          <input value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}
            placeholder="Goal title..." style={{ ...inputStyle(th), marginBottom:8 }} />
          <textarea value={form.desc} onChange={e=>setForm(p=>({...p,desc:e.target.value}))}
            placeholder="Description (optional)..." rows={2}
            style={{ ...inputStyle(th), resize:"none", marginBottom:10 }} />
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={add} style={{ flex:1, padding:"10px", background:th.accent,
              border:"none", borderRadius:10, color:"#fff", fontFamily:F, fontSize:13, fontWeight:700, cursor:"pointer" }}>
              ✨ Add Goal
            </button>
            <button onClick={() => setShowAdd(false)} style={{ padding:"10px 16px", background:th.dim,
              border:"none", borderRadius:10, color:th.text, fontFamily:F, fontSize:13, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </Card>
      )}

      <button onClick={() => setShowAdd(s=>!s)}
        style={{ width:"100%", padding:13, background:th.accent, border:"none", borderRadius:12,
          color:"#fff", fontFamily:F, fontSize:13, fontWeight:700, cursor:"pointer",
          boxShadow:`0 4px 20px ${th.accent}55` }}>
        {showAdd ? "✕ Close" : "✨ Add New Goal"}
      </button>
    </PageWrap>
  );
}

// ─── REMINDERS PAGE ───────────────────────────────────────────────────────────
function RemindPage({ th, reminders, setReminders }) {
  const [form, setForm] = useState({ label:"", time:"08:00", days:["Mon","Tue","Wed","Thu","Fri"], type:"study" });
  const [showAdd, setShowAdd] = useState(false);
  const [notifPerm, setNotifPerm] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "denied"
  );
  const F = "'DM Sans', 'Segoe UI', sans-serif";

  const requestPerm = async () => {
    if (typeof Notification === "undefined") return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
  };

  const TYPES = [
    { id:"study",   label:"📚 Study Time",  color:"#a855f7" },
    { id:"break",   label:"☕ Break",        color:"#c084fc" },
    { id:"habit",   label:"🔥 Habits",       color:"#8b5cf6" },
    { id:"sleep",   label:"😴 Sleep",        color:"#818cf8" },
    { id:"custom",  label:"🔔 Custom",       color:"#f0abfc" },
  ];

  const toggleDay = (day) => {
    setForm(p => ({
      ...p,
      days: p.days.includes(day) ? p.days.filter(d=>d!==day) : [...p.days, day]
    }));
  };

  const add = () => {
    if (!form.label.trim()) return;
    setReminders(p => [...p, { id:Date.now(), ...form, active:true }]);
    setShowAdd(false);
    setForm({ label:"", time:"08:00", days:["Mon","Tue","Wed","Thu","Fri"], type:"study" });
  };

  const toggleActive = (id) => setReminders(p => p.map(r => r.id===id ? {...r, active:!r.active} : r));
  const del = (id) => setReminders(p => p.filter(r => r.id!==id));

  const testNotif = (r) => {
    if (notifPerm === "granted") {
      new Notification(`🔔 ${r.label}`, { body: `Reminder: ${r.time}`, icon:"" });
    } else {
      alert(`Reminder: ${r.label} at ${r.time}`);
    }
  };

  return (
    <PageWrap title="Reminders" icon="🔔" th={th}>
      {/* Notification permission */}
      {notifPerm !== "granted" && (
        <Card th={th} style={{ marginBottom:12, borderLeft:`4px solid #f0abfc`,
          background:"linear-gradient(135deg, #2a1050, #1e0d30)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:3 }}>🔔 Enable Notifications</div>
              <div style={{ fontSize:11, color:th.text }}>Get browser reminders for your study sessions</div>
            </div>
            <button onClick={requestPerm}
              style={{ padding:"8px 16px", background:th.accent, border:"none", borderRadius:10,
                color:"#fff", fontFamily:F, fontSize:12, fontWeight:700, cursor:"pointer",
                whiteSpace:"nowrap" }}>Enable</button>
          </div>
        </Card>
      )}

      {notifPerm === "granted" && (
        <Card th={th} style={{ marginBottom:12, borderLeft:`4px solid #a855f7` }}>
          <div style={{ fontSize:12, color:"#a855f7", fontWeight:600 }}>
            ✓ Browser notifications enabled!
          </div>
        </Card>
      )}

      {/* Reminders list */}
      {reminders.length === 0 && !showAdd && (
        <Card th={th} style={{ textAlign:"center", padding:"40px 20px", marginBottom:12 }}>
          <div style={{ fontSize:40 }}>🔔</div>
          <div style={{ fontSize:14, color:th.text, marginTop:8 }}>No reminders set yet.</div>
          <div style={{ fontSize:11, color:th.text, opacity:0.6 }}>Add reminders to stay on track!</div>
        </Card>
      )}

      {reminders.map(r => {
        const typeObj = TYPES.find(t=>t.id===r.type) || TYPES[0];
        return (
          <Card key={r.id} th={th} style={{ marginBottom:10,
            borderLeft:`4px solid ${r.active ? typeObj.color : th.border}`,
            opacity: r.active ? 1 : 0.6 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                  <span style={{ fontSize:18 }}>{typeObj.label.split(" ")[0]}</span>
                  <span style={{ fontSize:14, fontWeight:700, color:"#fff" }}>{r.label}</span>
                  <span style={{ fontSize:10, background:typeObj.color+"22",
                    color:typeObj.color, borderRadius:10, padding:"1px 8px" }}>{typeObj.label.split(" ").slice(1).join(" ")}</span>
                </div>
                <div style={{ fontSize:22, fontWeight:700, color:typeObj.color, marginBottom:6,
                  fontFamily:"'DM Mono', monospace" }}>{r.time}</div>
                <div style={{ display:"flex", gap:4 }}>
                  {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
                    <span key={d} style={{ fontSize:9, padding:"2px 5px", borderRadius:4,
                      background: r.days?.includes(d) ? typeObj.color+"33" : th.dim,
                      color: r.days?.includes(d) ? typeObj.color : th.text }}>
                      {d}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:6, alignItems:"flex-end" }}>
                <button onClick={() => toggleActive(r.id)}
                  style={{ padding:"4px 10px", background: r.active ? typeObj.color+"33" : th.dim,
                    border:`1px solid ${r.active ? typeObj.color : th.border}`,
                    borderRadius:20, color: r.active ? typeObj.color : th.text,
                    fontFamily:F, fontSize:10, cursor:"pointer" }}>
                  {r.active ? "ON" : "OFF"}
                </button>
                <button onClick={() => testNotif(r)}
                  style={{ padding:"4px 10px", background:th.dim, border:`1px solid ${th.border}`,
                    borderRadius:20, color:th.text, fontFamily:F, fontSize:10, cursor:"pointer" }}>
                  🔔 Test
                </button>
                <button onClick={() => del(r.id)}
                  style={{ background:"none", border:"none", color:th.text, cursor:"pointer", fontSize:14 }}>×</button>
              </div>
            </div>
          </Card>
        );
      })}

      {/* Add reminder form */}
      {showAdd && (
        <Card th={th} style={{ marginBottom:12 }}>
          <div style={{ fontSize:13, fontWeight:700, color:th.accent, marginBottom:12 }}>🔔 New Reminder</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:10 }}>
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setForm(p=>({...p,type:t.id}))}
                style={{ padding:"4px 12px", borderRadius:16, border:"none", cursor:"pointer",
                  background: form.type===t.id ? t.color : th.dim,
                  color: form.type===t.id ? "#fff" : th.text,
                  fontFamily:F, fontSize:11 }}>{t.label}</button>
            ))}
          </div>
          <input value={form.label} onChange={e=>setForm(p=>({...p,label:e.target.value}))}
            placeholder="Reminder label..." style={{ ...inputStyle(th), marginBottom:8 }} />
          <input type="time" value={form.time} onChange={e=>setForm(p=>({...p,time:e.target.value}))}
            style={{ ...inputStyle(th), marginBottom:10 }} />
          <div style={{ fontSize:11, color:th.text, marginBottom:6 }}>Repeat on:</div>
          <div style={{ display:"flex", gap:6, marginBottom:12 }}>
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
              <button key={d} onClick={() => toggleDay(d)}
                style={{ flex:1, padding:"6px 0", borderRadius:6, border:"none", cursor:"pointer",
                  background: form.days.includes(d) ? th.accent : th.dim,
                  color: form.days.includes(d) ? "#fff" : th.text,
                  fontFamily:F, fontSize:10, fontWeight:600 }}>{d}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={add} style={{ flex:1, padding:"10px", background:th.accent,
              border:"none", borderRadius:10, color:"#fff", fontFamily:F, fontSize:13, fontWeight:700, cursor:"pointer" }}>
              + Add Reminder
            </button>
            <button onClick={() => setShowAdd(false)} style={{ padding:"10px 16px", background:th.dim,
              border:"none", borderRadius:10, color:th.text, fontFamily:F, fontSize:13, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </Card>
      )}

      <button onClick={() => setShowAdd(s=>!s)}
        style={{ width:"100%", padding:13, background:th.accent, border:"none", borderRadius:12,
          color:"#fff", fontFamily:F, fontSize:13, fontWeight:700, cursor:"pointer",
          boxShadow:`0 4px 20px ${th.accent}55` }}>
        {showAdd ? "✕ Close" : "+ Add Reminder"}
      </button>
    </PageWrap>
  );
}

// ─── AI STUDY ASSISTANT PAGE ─────────────────────────────────────────────────
function AIPage({ th }) {
  const [messages, setMessages] = useState([
    { role:"assistant", content:"Hi Rithma! 👋 I'm your AI Study Tutor. Ask me anything — subject help, study tips, exam strategies, or even motivation! 🎓✨" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const F = "'DM Sans', 'Segoe UI', sans-serif";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, loading]);

  const QUICK = [
    "How do I study effectively for exams? 📚",
    "Give me a 2-hour study plan 📅",
    "Explain the Pomodoro technique 🍅",
    "How to improve my memory? 🧠",
    "Motivate me to study! 🔥",
  ];

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");

    const newMessages = [...messages, { role:"user", content:msg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const apiMessages = newMessages
        .filter(m => m.role !== "assistant" || newMessages.indexOf(m) > 0)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:`You are Rithma's personal AI Study Tutor — a warm, encouraging, and knowledgeable academic assistant. Rithma is a student who uses a study tracker app. 
          - Be concise but helpful
          - Use emojis to make responses engaging
          - Give practical, actionable advice
          - Encourage and motivate
          - Format answers clearly with bullet points when listing steps
          - If asked about subjects, explain simply and clearly`,
          messages: apiMessages,
        })
      });

      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response. Try again! 🙏";
      setMessages(p => [...p, { role:"assistant", content:reply }]);
    } catch (e) {
      setMessages(p => [...p, { role:"assistant", content:"⚠️ Connection issue. Please try again!" }]);
    }
    setLoading(false);
  };

  const bubbleStyle = (role) => ({
    maxWidth:"80%",
    padding:"10px 14px",
    borderRadius: role==="user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
    background: role==="user"
      ? `linear-gradient(135deg, ${th.accent}, #7c3aed)`
      : th.card,
    border: role==="user" ? "none" : `1px solid ${th.border}`,
    color:"#fff",
    fontSize:13,
    lineHeight:1.7,
    alignSelf: role==="user" ? "flex-end" : "flex-start",
    boxShadow: role==="user" ? `0 4px 14px ${th.accent}44` : "none",
    whiteSpace:"pre-wrap",
  });

  return (
    <PageWrap title="AI Study Tutor" icon="💬" th={th}>
      <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 130px)" }}>

        {/* Quick prompts */}
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
          {QUICK.map(q => (
            <button key={q} onClick={() => send(q)}
              style={{ padding:"5px 12px", background:th.card, border:`1px solid ${th.border}`,
                borderRadius:20, color:th.text, fontFamily:F, fontSize:11, cursor:"pointer",
                transition:"all 0.2s" }}>
              {q}
            </button>
          ))}
        </div>

        {/* Messages */}
        <Card th={th} style={{ flex:1, overflowY:"auto", display:"flex",
          flexDirection:"column", gap:12, padding:16 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display:"flex",
              justifyContent: m.role==="user" ? "flex-end" : "flex-start" }}>
              <div style={{ display:"flex", alignItems:"flex-end", gap:8,
                flexDirection: m.role==="user" ? "row-reverse" : "row" }}>
                <div style={{ fontSize:20, flexShrink:0 }}>
                  {m.role==="user" ? "🧑‍🎓" : "🤖"}
                </div>
                <div style={bubbleStyle(m.role)}>{m.content}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display:"flex", alignItems:"flex-end", gap:8 }}>
              <div style={{ fontSize:20 }}>🤖</div>
              <div style={{ ...bubbleStyle("assistant"), display:"flex", gap:4, alignItems:"center" }}>
                <span style={{ animation:"pulse 1s infinite", display:"inline-block" }}>●</span>
                <span style={{ animation:"pulse 1s 0.2s infinite", display:"inline-block" }}>●</span>
                <span style={{ animation:"pulse 1s 0.4s infinite", display:"inline-block" }}>●</span>
                <style>{`@keyframes pulse { 0%,100%{opacity:0.3} 50%{opacity:1} }`}</style>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </Card>

        {/* Input */}
        <div style={{ display:"flex", gap:8, marginTop:12 }}>
          <input value={input} onChange={e=>setInput(e.target.value)}
            onKeyDown={e => e.key==="Enter" && !e.shiftKey && send()}
            placeholder="Ask me anything about studying... 💬"
            style={{ ...inputStyle(th), flex:1, padding:"12px 16px", fontSize:13 }}
            disabled={loading} />
          <button onClick={() => send()} disabled={loading || !input.trim()}
            style={{ padding:"12px 20px", background: loading ? th.dim : th.accent,
              border:"none", borderRadius:12, color:"#fff", fontFamily:F, fontSize:16,
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : `0 4px 14px ${th.accent}55` }}>
            {loading ? "⏳" : "➤"}
          </button>
        </div>
      </div>
    </PageWrap>
  );
}
