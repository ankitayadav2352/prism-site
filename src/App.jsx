import { useState, useEffect, useRef } from "react";

const API_KEY_PLACEHOLDER = ""; // handled by environment

// ── Palette & fonts ──────────────────────────────────────────────────────────
const C = {
  bg: "#080C12",
  surface: "#0E1420",
  card: "#121929",
  border: "#1E2D45",
  accent: "#3D8EF0",
  accentSoft: "#1A3A6A",
  gold: "#E8B84B",
  goldSoft: "#3A2E10",
  green: "#2DD4A0",
  greenSoft: "#0D3328",
  red: "#F05C5C",
  redSoft: "#3A1515",
  yellow: "#F0C040",
  yellowSoft: "#3A2E00",
  text: "#E8EDF5",
  muted: "#6B7FA0",
  dim: "#3A4A62",
};

const fontLink = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');`;

const globalStyle = `
  ${fontLink}
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; color: ${C.text}; font-family: 'DM Sans', sans-serif; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${C.surface}; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(16px);} to { opacity:1; transform:translateY(0);} }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes shimmer { from{background-position:-400px 0} to{background-position:400px 0} }
  @keyframes spin { to{transform:rotate(360deg)} }
  .fade-up { animation: fadeUp 0.5s ease forwards; }
  .fade-up-1 { animation: fadeUp 0.5s 0.05s ease both; }
  .fade-up-2 { animation: fadeUp 0.5s 0.1s ease both; }
  .fade-up-3 { animation: fadeUp 0.5s 0.15s ease both; }
  .fade-up-4 { animation: fadeUp 0.5s 0.2s ease both; }
  .fade-up-5 { animation: fadeUp 0.5s 0.25s ease both; }
`;

// ── Mock data ────────────────────────────────────────────────────────────────
const EMPLOYEES = [
  { id: 1, name: "Aisha Patel", role: "Senior Product Manager", dept: "Product", avatar: "AP", cycle: "Q1 2026" },
  { id: 2, name: "Marcus Chen", role: "Engineering Lead", dept: "Engineering", avatar: "MC", cycle: "Q1 2026" },
  { id: 3, name: "Sofia Ruiz", role: "UX Designer", dept: "Design", avatar: "SR", cycle: "Q1 2026" },
  { id: 4, name: "James Okafor", role: "Sales Director", dept: "Sales", avatar: "JO", cycle: "Q1 2026" },
];

const COMPETENCIES = ["Leadership", "Communication", "Collaboration", "Problem Solving", "Accountability", "Innovation"];

const MOCK_FEEDBACK = {
  1: {
    selfRatings: [7, 8, 9, 8, 9, 7],
    othersRatings: { manager: [8, 9, 8, 9, 9, 7], peers: [[6,7,8,7,8,9],[7,8,7,8,8,8],[5,6,7,6,7,8]], reports: [[8,9,9,8,9,8],[7,8,8,9,8,9]] },
    comments: [
      { author: "Manager", role: "manager", text: "Aisha consistently delivers clear product vision and keeps stakeholders aligned. Her roadmap communication has improved significantly.", anonymous: false },
      { author: "Peer", role: "peer", text: "Great to work with. Sometimes decisions take longer than needed but quality is always high.", anonymous: true },
      { author: "Peer", role: "peer", text: "Aisha can be dismissive in cross-functional meetings when she disagrees. Has interrupted team members multiple times.", anonymous: true },
      { author: "Report", role: "report", text: "She genuinely invests in our growth. Always available and gives real, useful feedback.", anonymous: true },
      { author: "Report", role: "report", text: "Needs to improve on recognising individual contributions publicly. We often feel our work goes unnoticed.", anonymous: true },
      { author: "Peer", role: "peer", text: "One of the most innovative thinkers on the team. Her creative problem-solving on the Q3 launch was exceptional.", anonymous: true },
    ]
  },
  2: {
    selfRatings: [8, 7, 8, 9, 8, 9],
    othersRatings: { manager: [7, 8, 9, 9, 8, 8], peers: [[8,7,8,9,8,7],[7,8,9,8,9,8]], reports: [[9,8,9,8,9,9],[8,9,8,9,8,8],[7,8,8,8,9,8]] },
    comments: [
      { author: "Manager", role: "manager", text: "Marcus leads his engineering team with technical excellence. Could work on delegating more and trusting the team.", anonymous: false },
      { author: "Peer", role: "peer", text: "Always willing to unblock other teams. A true collaborator.", anonymous: true },
      { author: "Report", role: "report", text: "Best manager I've had. Creates psychological safety and challenges us to grow.", anonymous: true },
      { author: "Report", role: "report", text: "Code review feedback can be harsh. Sometimes feels more like criticism than coaching.", anonymous: true },
      { author: "Peer", role: "peer", text: "Incredibly solutions-oriented. When things break, Marcus is the first person everyone calls.", anonymous: true },
    ]
  },
  3: {
    selfRatings: [6, 9, 8, 8, 7, 9],
    othersRatings: { manager: [7, 8, 9, 8, 8, 9], peers: [[8,9,9,8,8,9],[7,8,8,7,7,8]], reports: [] },
    comments: [
      { author: "Manager", role: "manager", text: "Sofia's design work is consistently world-class. Her research-driven approach sets a high bar for the team.", anonymous: false },
      { author: "Peer", role: "peer", text: "She brings creative energy that lifts the whole team. Design reviews are always productive with her.", anonymous: true },
      { author: "Peer", role: "peer", text: "Sometimes designs are too ambitious for engineering timelines. Better scoping conversations would help.", anonymous: true },
    ]
  },
  4: {
    selfRatings: [9, 8, 7, 8, 9, 6],
    othersRatings: { manager: [8, 7, 6, 8, 8, 7], peers: [[7,6,5,7,8,6],[8,7,6,8,7,7]], reports: [[6,5,5,6,7,6],[7,6,6,7,7,6]] },
    comments: [
      { author: "Manager", role: "manager", text: "James hits his numbers reliably. Would benefit from improving team collaboration and listening more in strategy sessions.", anonymous: false },
      { author: "Peer", role: "peer", text: "Can be competitive in a way that creates friction. Strong individual performer but team dynamics suffer.", anonymous: true },
      { author: "Report", role: "report", text: "Sets very high expectations but doesn't always give us the support to meet them.", anonymous: true },
      { author: "Report", role: "report", text: "James fights hard for the team with leadership. We appreciate that he advocates for us.", anonymous: true },
      { author: "Peer", role: "peer", text: "Great under pressure and very decisive. Wish he'd be more open to input before making calls.", anonymous: true },
    ]
  }
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function avg(arr) { return arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : 0; }

function computeAggregates(data) {
  const { selfRatings, othersRatings } = data;
  const allOthers = [...othersRatings.manager, ...othersRatings.peers.flat(), ...othersRatings.reports.flat()];
  const othersAvg = COMPETENCIES.map((_, i) => {
    const vals = [
      othersRatings.manager[i],
      ...othersRatings.peers.map(p=>p[i]),
      ...othersRatings.reports.map(r=>r[i])
    ].filter(Boolean);
    return avg(vals);
  });
  const overallSelf = avg(selfRatings);
  const overallOthers = avg(othersAvg);
  return { selfRatings, othersAvg, overallSelf, overallOthers };
}

// ── Sentiment via Claude API ─────────────────────────────────────────────────
async function analyzeSentiment(comments) {
  const prompt = `Analyze the sentiment of each feedback comment below. Return ONLY a JSON array with objects having keys: "index" (0-based), "sentiment" ("positive"|"neutral"|"negative"), "intensity" (0.0-1.0), "theme" (2-4 word key theme).

Comments:
${comments.map((c,i)=>`${i}. "${c.text}"`).join('\n')}

Return only valid JSON array, no markdown.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await res.json();
    const text = data.content?.map(b=>b.text||"").join("") || "[]";
    return JSON.parse(text.replace(/```json|```/g,"").trim());
  } catch { return comments.map((_,i)=>({index:i,sentiment:"neutral",intensity:0.5,theme:"General feedback"})); }
}

async function generateDevelopmentPlan(employee, competencies, selfRatings, othersAvg, commentThemes) {
  const gaps = COMPETENCIES.map((c,i)=>({name:c, gap: selfRatings[i]-othersAvg[i], othersScore: othersAvg[i]}));
  const prompt = `You are an expert executive coach. Based on this 360-degree feedback data, generate a concise development plan.

Employee: ${employee.name}, ${employee.role}
Self vs Others gaps (positive = overestimated self):
${gaps.map(g=>`- ${g.name}: self-rating gap ${g.gap>0?'+':''}${g.gap.toFixed(1)}, others score ${g.othersScore.toFixed(1)}/10`).join('\n')}
Key feedback themes: ${commentThemes.join(', ')}

Return ONLY a JSON object with:
- "blindSpots": array of 2 objects {competency, insight, action}
- "hiddenStrengths": array of 1-2 objects {competency, insight}  
- "topPriorities": array of 3 strings (specific 30-day actions)
- "coachingNote": 2 sentence personal note

No markdown, only valid JSON.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await res.json();
    const text = data.content?.map(b=>b.text||"").join("") || "{}";
    return JSON.parse(text.replace(/```json|```/g,"").trim());
  } catch { return null; }
}

// ── Radar Chart SVG ──────────────────────────────────────────────────────────
function RadarChart({ selfData, othersData, size = 260 }) {
  const cx = size/2, cy = size/2, r = size*0.36;
  const n = COMPETENCIES.length;
  const toXY = (val, idx) => {
    const angle = (Math.PI*2*idx/n) - Math.PI/2;
    const rr = (val/10)*r;
    return { x: cx + rr*Math.cos(angle), y: cy + rr*Math.sin(angle) };
  };
  const labelXY = (idx) => {
    const angle = (Math.PI*2*idx/n) - Math.PI/2;
    return { x: cx + (r+28)*Math.cos(angle), y: cy + (r+28)*Math.sin(angle) };
  };
  const polyPoints = (data) => data.map((v,i)=>{ const p=toXY(v,i); return `${p.x},${p.y}`; }).join(" ");
  const gridLevels = [2,4,6,8,10];

  return (
    <svg width={size} height={size} style={{overflow:"visible"}}>
      {/* Grid */}
      {gridLevels.map(lv=>(
        <polygon key={lv}
          points={COMPETENCIES.map((_,i)=>{ const p=toXY(lv,i); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke={C.border} strokeWidth="1" opacity="0.6"
        />
      ))}
      {/* Spokes */}
      {COMPETENCIES.map((_,i)=>{
        const p=toXY(10,i);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={C.border} strokeWidth="1" opacity="0.5"/>;
      })}
      {/* Others area */}
      <polygon points={polyPoints(othersData)} fill={C.accent} fillOpacity="0.12" stroke={C.accent} strokeWidth="2" strokeLinejoin="round"/>
      {/* Self area */}
      <polygon points={polyPoints(selfData)} fill={C.gold} fillOpacity="0.10" stroke={C.gold} strokeWidth="2" strokeDasharray="5,3" strokeLinejoin="round"/>
      {/* Dots */}
      {othersData.map((v,i)=>{ const p=toXY(v,i); return <circle key={i} cx={p.x} cy={p.y} r="4" fill={C.accent}/>; })}
      {selfData.map((v,i)=>{ const p=toXY(v,i); return <circle key={i} cx={p.x} cy={p.y} r="4" fill={C.gold}/>; })}
      {/* Labels */}
      {COMPETENCIES.map((c,i)=>{
        const lp=labelXY(i);
        return (
          <text key={i} x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle"
            fill={C.muted} fontSize="10" fontFamily="DM Sans" fontWeight="500"
            style={{letterSpacing:"0.03em"}}>
            {c}
          </text>
        );
      })}
    </svg>
  );
}

// ── Sentiment Badge ──────────────────────────────────────────────────────────
function SentimentBadge({ sentiment }) {
  const config = {
    positive: { color: C.green, bg: C.greenSoft, label: "Positive", icon: "↑" },
    neutral:  { color: C.yellow, bg: C.yellowSoft, label: "Neutral", icon: "→" },
    negative: { color: C.red, bg: C.redSoft, label: "Critical", icon: "↓" },
  };
  const c = config[sentiment] || config.neutral;
  return (
    <span style={{ background: c.bg, color: c.color, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 600, letterSpacing: "0.04em", display:"inline-flex", alignItems:"center", gap:4 }}>
      {c.icon} {c.label}
    </span>
  );
}

// ── Score Ring ────────────────────────────────────────────────────────────────
function ScoreRing({ value, max=10, color, size=72, label }) {
  const r = 26, circ = 2*Math.PI*r;
  const pct = value/max;
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
      <svg width={size} height={size} viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} fill="none" stroke={C.border} strokeWidth="5"/>
        <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={circ*(1-pct)}
          strokeLinecap="round" transform="rotate(-90 36 36)"
          style={{transition:"stroke-dashoffset 1s ease"}}/>
        <text x="36" y="36" textAnchor="middle" dominantBaseline="middle"
          fill={C.text} fontSize="14" fontWeight="700" fontFamily="Syne">{value.toFixed(1)}</text>
      </svg>
      {label && <span style={{fontSize:11,color:C.muted,fontWeight:500,letterSpacing:"0.04em"}}>{label}</span>}
    </div>
  );
}

// ── Gap Bar ──────────────────────────────────────────────────────────────────
function GapBar({ competency, self, others }) {
  const gap = self - others;
  const isOver = gap > 0;
  return (
    <div style={{marginBottom:12}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
        <span style={{fontSize:12,color:C.text,fontWeight:500}}>{competency}</span>
        <span style={{fontSize:11,color: isOver ? C.red : C.green, fontWeight:600}}>
          {isOver ? `+${gap.toFixed(1)} overestimated` : `${gap.toFixed(1)} underestimated`}
        </span>
      </div>
      <div style={{display:"flex",gap:6,alignItems:"center"}}>
        <div style={{flex:1,height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${(others/10)*100}%`,background:C.accent,borderRadius:3,transition:"width 1s ease"}}/>
        </div>
        <span style={{fontSize:10,color:C.muted,width:24,textAlign:"right"}}>{others.toFixed(1)}</span>
        <div style={{width:1,height:12,background:C.border}}/>
        <div style={{flex:1,height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${(self/10)*100}%`,background:C.gold,borderRadius:3,transition:"width 1s ease"}}/>
        </div>
        <span style={{fontSize:10,color:C.muted,width:24}}>{self.toFixed(1)}</span>
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function PrismApp() {
  const [view, setView] = useState("dashboard"); // dashboard | detail | reports | development | forms
  const [selected, setSelected] = useState(null);
  const [sentimentData, setSentimentData] = useState({});
  const [devPlan, setDevPlan] = useState(null);
  const [loadingSentiment, setLoadingSentiment] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const openEmployee = async (emp) => {
    setSelected(emp);
    setView("detail");
    setActiveTab("overview");
    setDevPlan(null);

    if (!sentimentData[emp.id]) {
      setLoadingSentiment(true);
      const comments = MOCK_FEEDBACK[emp.id].comments;
      const result = await analyzeSentiment(comments);
      setSentimentData(prev => ({ ...prev, [emp.id]: result }));
      setLoadingSentiment(false);
    }
  };

  const loadDevPlan = async () => {
    if (devPlan || loadingPlan) return;
    setLoadingPlan(true);
    const emp = selected;
    const data = MOCK_FEEDBACK[emp.id];
    const { selfRatings, othersAvg } = computeAggregates(data);
    const themes = (sentimentData[emp.id] || []).map(s=>s.theme).filter(Boolean);
    const plan = await generateDevelopmentPlan(emp, COMPETENCIES, selfRatings, othersAvg, themes);
    setDevPlan(plan);
    setLoadingPlan(false);
  };

  useEffect(() => {
    if (activeTab === "development" && selected && !devPlan && !loadingPlan) {
      loadDevPlan();
    }
  }, [activeTab]);

  // ── Dashboard View ──────────────────────────────────────────────────────────
  const DashboardView = () => {
    const totalComments = Object.values(MOCK_FEEDBACK).reduce((sum,d)=>sum+d.comments.length,0);
    const avgScore = EMPLOYEES.map(e=>{
      const {othersAvg} = computeAggregates(MOCK_FEEDBACK[e.id]);
      return avg(othersAvg);
    });
    const teamAvg = avg(avgScore);

    return (
      <div style={{padding:"0 32px 32px"}}>
        {/* Stats row */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:32}} className="fade-up-1">
          {[
            { label:"Employees Reviewed", value:"4", sub:"Q1 2026 Cycle", color: C.accent },
            { label:"Avg Team Score", value:`${teamAvg.toFixed(1)}/10`, sub:"Across all competencies", color: C.green },
            { label:"Feedback Comments", value:totalComments, sub:"Across all reviews", color: C.gold },
            { label:"Completion Rate", value:"94%", sub:"Rater participation", color: "#B57EF0" },
          ].map((s,i)=>(
            <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"20px 24px"}}>
              <div style={{fontSize:11,color:C.muted,fontWeight:600,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>{s.label}</div>
              <div style={{fontSize:28,fontWeight:800,fontFamily:"Syne",color:s.color,lineHeight:1}}>{s.value}</div>
              <div style={{fontSize:12,color:C.dim,marginTop:6}}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Employee Cards */}
        <div style={{marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between"}} className="fade-up-2">
          <h2 style={{fontFamily:"Syne",fontSize:16,fontWeight:700,color:C.text,letterSpacing:"0.02em"}}>Active Review Cycle — Q1 2026</h2>
          <span style={{fontSize:12,color:C.muted,background:C.surface,border:`1px solid ${C.border}`,borderRadius:6,padding:"4px 12px"}}>4 of 4 complete</span>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:16}} className="fade-up-3">
          {EMPLOYEES.map((emp,idx)=>{
            const data = MOCK_FEEDBACK[emp.id];
            const { selfRatings, othersAvg, overallSelf, overallOthers } = computeAggregates(data);
            const gap = overallSelf - overallOthers;
            const commentCount = data.comments.length;
            const sentColors = ["#2DD4A0","#3D8EF0","#E8B84B","#F05C5C","#B57EF0","#F0C040"];

            return (
              <div key={emp.id}
                onClick={()=>openEmployee(emp)}
                style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24,cursor:"pointer",transition:"all 0.2s",position:"relative",overflow:"hidden"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.accent;e.currentTarget.style.transform="translateY(-2px)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform="translateY(0)";}}
              >
                {/* Accent line */}
                <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg, ${sentColors[idx]}, transparent)`}}/>

                <div style={{display:"flex",alignItems:"flex-start",gap:16,marginBottom:20}}>
                  <div style={{width:44,height:44,borderRadius:10,background:`${sentColors[idx]}20`,border:`1.5px solid ${sentColors[idx]}40`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Syne",fontWeight:700,fontSize:14,color:sentColors[idx],flexShrink:0}}>
                    {emp.avatar}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontFamily:"Syne",fontWeight:700,fontSize:15,color:C.text}}>{emp.name}</div>
                    <div style={{fontSize:12,color:C.muted,marginTop:2}}>{emp.role}</div>
                    <div style={{fontSize:11,color:C.dim,marginTop:1}}>{emp.dept}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontFamily:"Syne",fontWeight:800,fontSize:22,color:sentColors[idx]}}>{overallOthers.toFixed(1)}</div>
                    <div style={{fontSize:10,color:C.muted}}>/ 10</div>
                  </div>
                </div>

                {/* Mini competency bars */}
                <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:4,marginBottom:16}}>
                  {othersAvg.map((v,i)=>(
                    <div key={i} title={COMPETENCIES[i]}>
                      <div style={{fontSize:9,color:C.dim,textAlign:"center",marginBottom:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{COMPETENCIES[i].slice(0,4)}</div>
                      <div style={{height:32,background:C.border,borderRadius:3,position:"relative",overflow:"hidden"}}>
                        <div style={{position:"absolute",bottom:0,left:0,right:0,height:`${v*10}%`,background:sentColors[idx],opacity:0.7,borderRadius:3,transition:"height 0.8s ease"}}/>
                      </div>
                      <div style={{fontSize:9,color:C.muted,textAlign:"center",marginTop:2}}>{v.toFixed(0)}</div>
                    </div>
                  ))}
                </div>

                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",gap:12}}>
                    <span style={{fontSize:11,color:C.muted}}><span style={{color:C.text}}>{commentCount}</span> comments</span>
                    <span style={{fontSize:11,color: Math.abs(gap) < 0.5 ? C.green : gap > 0 ? C.red : C.gold}}>
                      Self gap: {gap > 0 ? "+" : ""}{gap.toFixed(1)}
                    </span>
                  </div>
                  <span style={{fontSize:11,color:C.accent,fontWeight:600}}>View Report →</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Team Radar */}
        <div style={{marginTop:32,background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:28}} className="fade-up-4">
          <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:14,color:C.text,marginBottom:4}}>Team Competency Overview</h3>
          <p style={{fontSize:12,color:C.muted,marginBottom:24}}>Average scores across all employees — identifies team-wide strengths and development areas</p>
          <div style={{display:"flex",justifyContent:"center",gap:48,flexWrap:"wrap"}}>
            {/* Team radar */}
            <div>
              {(() => {
                const teamOthers = COMPETENCIES.map((_,ci) =>
                  avg(EMPLOYEES.map(e => avg([
                    MOCK_FEEDBACK[e.id].othersRatings.manager[ci],
                    ...MOCK_FEEDBACK[e.id].othersRatings.peers.map(p=>p[ci]),
                    ...MOCK_FEEDBACK[e.id].othersRatings.reports.map(r=>r[ci])
                  ].filter(Boolean))))
                );
                const teamSelf = COMPETENCIES.map((_,ci) =>
                  avg(EMPLOYEES.map(e => MOCK_FEEDBACK[e.id].selfRatings[ci]))
                );
                return <RadarChart selfData={teamSelf} othersData={teamOthers} size={280}/>;
              })()}
            </div>
            <div style={{display:"flex",flexDirection:"column",justifyContent:"center",gap:8,minWidth:200}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <div style={{width:16,height:3,background:C.accent,borderRadius:2}}/>
                <span style={{fontSize:12,color:C.muted}}>Others (composite)</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
                <div style={{width:16,height:3,background:C.gold,borderRadius:2,borderTop:"2px dashed "+C.gold}}/>
                <span style={{fontSize:12,color:C.muted}}>Self-assessed</span>
              </div>
              {(() => {
                const teamOthers = COMPETENCIES.map((_,ci) =>
                  avg(EMPLOYEES.map(e => avg([
                    MOCK_FEEDBACK[e.id].othersRatings.manager[ci],
                    ...MOCK_FEEDBACK[e.id].othersRatings.peers.map(p=>p[ci]),
                    ...MOCK_FEEDBACK[e.id].othersRatings.reports.map(r=>r[ci])
                  ].filter(Boolean))))
                );
                const sorted = [...COMPETENCIES].map((c,i)=>({c,v:teamOthers[i]})).sort((a,b)=>b.v-a.v);
                return (
                  <div>
                    <div style={{fontSize:11,color:C.muted,marginBottom:8,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em"}}>Team Rankings</div>
                    {sorted.map((item,i)=>(
                      <div key={item.c} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`1px solid ${C.border}`}}>
                        <span style={{fontSize:12,color:i<2?C.green:i>3?C.red:C.text}}>{i+1}. {item.c}</span>
                        <span style={{fontSize:12,color:C.muted,fontWeight:600}}>{item.v.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ── Detail View ─────────────────────────────────────────────────────────────
  const DetailView = () => {
    if (!selected) return null;
    const data = MOCK_FEEDBACK[selected.id];
    const { selfRatings, othersAvg, overallSelf, overallOthers } = computeAggregates(data);
    const sentiments = sentimentData[selected.id] || [];
    const comments = data.comments;

    const sentCount = { positive:0, neutral:0, negative:0 };
    sentiments.forEach(s => { if(sentCount[s.sentiment]!==undefined) sentCount[s.sentiment]++; });

    const tabs = ["overview","feedback","development"];

    return (
      <div style={{padding:"0 32px 40px"}}>
        {/* Employee header */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"24px 28px",marginBottom:24,display:"flex",alignItems:"center",gap:20}} className="fade-up">
          <div style={{width:56,height:56,borderRadius:12,background:`${C.accent}20`,border:`2px solid ${C.accent}30`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Syne",fontWeight:800,fontSize:18,color:C.accent}}>
            {selected.avatar}
          </div>
          <div style={{flex:1}}>
            <h2 style={{fontFamily:"Syne",fontWeight:800,fontSize:20,color:C.text}}>{selected.name}</h2>
            <div style={{fontSize:13,color:C.muted,marginTop:2}}>{selected.role} · {selected.dept} · {selected.cycle}</div>
          </div>
          <div style={{display:"flex",gap:20}}>
            <ScoreRing value={overallOthers} color={C.accent} label="Others"/>
            <ScoreRing value={overallSelf} color={C.gold} label="Self"/>
          </div>
        </div>

        {/* Tabs */}
        <div style={{display:"flex",gap:4,marginBottom:24,background:C.surface,borderRadius:10,padding:4,width:"fit-content"}} className="fade-up-1">
          {tabs.map(t=>(
            <button key={t} onClick={()=>setActiveTab(t)}
              style={{padding:"8px 20px",borderRadius:8,border:"none",cursor:"pointer",fontFamily:"DM Sans",fontWeight:600,fontSize:13,letterSpacing:"0.02em",transition:"all 0.2s",
                background: activeTab===t ? C.accent : "transparent",
                color: activeTab===t ? "#fff" : C.muted
              }}>
              {t.charAt(0).toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab==="overview" && (
          <div className="fade-up-2">
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
              {/* Radar */}
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
                <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Self vs. Others</h3>
                <p style={{fontSize:11,color:C.muted,marginBottom:16}}>Radar comparison across all 6 competencies</p>
                <div style={{display:"flex",justifyContent:"center"}}>
                  <RadarChart selfData={selfRatings} othersData={othersAvg}/>
                </div>
                <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:12}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{width:12,height:3,background:C.accent,borderRadius:1}}/>
                    <span style={{fontSize:11,color:C.muted}}>Others</span>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{width:12,height:3,background:C.gold,borderRadius:1}}/>
                    <span style={{fontSize:11,color:C.muted}}>Self</span>
                  </div>
                </div>
              </div>

              {/* Gap analysis */}
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
                <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Perception Gap Analysis</h3>
                <p style={{fontSize:11,color:C.muted,marginBottom:20}}>
                  <span style={{color:C.gold}}>Gold = Self</span> · <span style={{color:C.accent}}>Blue = Others</span>
                </p>
                {COMPETENCIES.map((c,i)=>(
                  <GapBar key={c} competency={c} self={selfRatings[i]} others={othersAvg[i]}/>
                ))}
              </div>
            </div>

            {/* Rater breakdown */}
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
              <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Rater Group Breakdown</h3>
              <p style={{fontSize:11,color:C.muted,marginBottom:20}}>Average scores by rater type across competencies</p>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse"}}>
                  <thead>
                    <tr>
                      <th style={{textAlign:"left",fontSize:11,color:C.muted,fontWeight:600,padding:"8px 12px",borderBottom:`1px solid ${C.border}`,textTransform:"uppercase",letterSpacing:"0.06em"}}>Rater</th>
                      {COMPETENCIES.map(c=>(
                        <th key={c} style={{textAlign:"center",fontSize:10,color:C.muted,fontWeight:600,padding:"8px 8px",borderBottom:`1px solid ${C.border}`,textTransform:"uppercase",letterSpacing:"0.04em"}}>{c.slice(0,4)}</th>
                      ))}
                      <th style={{textAlign:"center",fontSize:11,color:C.muted,fontWeight:600,padding:"8px 12px",borderBottom:`1px solid ${C.border}`,textTransform:"uppercase",letterSpacing:"0.06em"}}>Avg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label:"Self", color:C.gold, ratings:selfRatings },
                      { label:"Manager", color:"#B57EF0", ratings:data.othersRatings.manager },
                      ...data.othersRatings.peers.map((_,i)=>({ label:`Peer ${i+1}`, color:C.accent, ratings:data.othersRatings.peers[i] })),
                      ...data.othersRatings.reports.map((_,i)=>({ label:`Report ${i+1}`, color:C.green, ratings:data.othersRatings.reports[i] })),
                    ].map((row,ri)=>(
                      <tr key={ri} style={{borderBottom:`1px solid ${C.border}20`}}>
                        <td style={{padding:"10px 12px",fontSize:12,color:row.color,fontWeight:600}}>{row.label}</td>
                        {row.ratings.map((v,i)=>(
                          <td key={i} style={{textAlign:"center",padding:"10px 8px",fontSize:12,color:v>=8?C.green:v>=6?C.text:C.red,fontWeight:500}}>{v}</td>
                        ))}
                        <td style={{textAlign:"center",padding:"10px 12px",fontSize:13,color:C.text,fontWeight:700,fontFamily:"Syne"}}>{avg(row.ratings).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Feedback Tab */}
        {activeTab==="feedback" && (
          <div className="fade-up-2">
            {/* Sentiment summary */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:20}}>
              {[
                { key:"positive", label:"Positive", color:C.green, bg:C.greenSoft, icon:"↑" },
                { key:"neutral", label:"Neutral", color:C.yellow, bg:C.yellowSoft, icon:"→" },
                { key:"negative", label:"Critical", color:C.red, bg:C.redSoft, icon:"↓" },
              ].map(s=>(
                <div key={s.key} style={{background:s.bg,border:`1px solid ${s.color}30`,borderRadius:12,padding:"16px 20px",display:"flex",alignItems:"center",gap:14}}>
                  <div style={{fontSize:24,color:s.color,fontWeight:800,fontFamily:"Syne"}}>{sentCount[s.key]}</div>
                  <div>
                    <div style={{fontSize:12,color:s.color,fontWeight:600}}>{s.label}</div>
                    <div style={{fontSize:11,color:C.muted}}>comments</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Comments */}
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {comments.map((c,i)=>{
                const sData = sentiments[i];
                const roleColors = { manager:"#B57EF0", peer:C.accent, report:C.green };
                const roleColor = roleColors[c.role] || C.muted;
                return (
                  <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"18px 20px",position:"relative",overflow:"hidden"}}>
                    <div style={{position:"absolute",left:0,top:0,bottom:0,width:3,background:roleColor,borderRadius:"3px 0 0 3px"}}/>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:28,height:28,borderRadius:6,background:`${roleColor}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:roleColor}}>
                          {c.anonymous ? "?" : c.author.slice(0,2).toUpperCase()}
                        </div>
                        <div>
                          <span style={{fontSize:12,fontWeight:600,color:C.text}}>{c.anonymous ? "Anonymous" : c.author}</span>
                          <span style={{fontSize:11,color:roleColor,marginLeft:8,fontWeight:500,textTransform:"capitalize"}}>{c.role}</span>
                        </div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        {loadingSentiment ? (
                          <div style={{width:16,height:16,border:`2px solid ${C.accent}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
                        ) : sData ? (
                          <>
                            <SentimentBadge sentiment={sData.sentiment}/>
                            {sData.theme && <span style={{fontSize:10,color:C.dim,background:C.surface,padding:"2px 8px",borderRadius:4}}>{sData.theme}</span>}
                          </>
                        ) : null}
                      </div>
                    </div>
                    <p style={{fontSize:13,color:C.muted,lineHeight:1.65}}>{c.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Development Tab */}
        {activeTab==="development" && (
          <div className="fade-up-2">
            {loadingPlan ? (
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:80,gap:16}}>
                <div style={{width:40,height:40,border:`3px solid ${C.accent}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin 1s linear infinite"}}/>
                <p style={{color:C.muted,fontSize:13}}>Generating personalised development plan with AI...</p>
              </div>
            ) : devPlan ? (
              <div style={{display:"flex",flexDirection:"column",gap:20}}>
                {/* Coaching note */}
                <div style={{background:`linear-gradient(135deg, ${C.accentSoft}, ${C.surface})`,border:`1px solid ${C.accent}30`,borderRadius:14,padding:24}}>
                  <div style={{fontSize:11,color:C.accent,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:10}}>AI Coaching Note</div>
                  <p style={{fontSize:14,color:C.text,lineHeight:1.7,fontStyle:"italic"}}>{devPlan.coachingNote}</p>
                </div>

                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
                  {/* Blind spots */}
                  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
                      <div style={{width:8,height:8,borderRadius:"50%",background:C.red}}/>
                      <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text}}>Blind Spots</h3>
                    </div>
                    {(devPlan.blindSpots||[]).map((b,i)=>(
                      <div key={i} style={{background:C.redSoft,border:`1px solid ${C.red}20`,borderRadius:10,padding:16,marginBottom:12}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.red,marginBottom:6}}>{b.competency}</div>
                        <p style={{fontSize:12,color:C.muted,lineHeight:1.6,marginBottom:8}}>{b.insight}</p>
                        <div style={{fontSize:11,color:C.text,background:C.surface,borderRadius:6,padding:"6px 10px"}}>→ {b.action}</div>
                      </div>
                    ))}
                  </div>

                  {/* Hidden strengths */}
                  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
                      <div style={{width:8,height:8,borderRadius:"50%",background:C.green}}/>
                      <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text}}>Hidden Strengths</h3>
                    </div>
                    {(devPlan.hiddenStrengths||[]).map((s,i)=>(
                      <div key={i} style={{background:C.greenSoft,border:`1px solid ${C.green}20`,borderRadius:10,padding:16,marginBottom:12}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.green,marginBottom:6}}>{s.competency}</div>
                        <p style={{fontSize:12,color:C.muted,lineHeight:1.6}}>{s.insight}</p>
                      </div>
                    ))}

                    {/* Top priorities */}
                    <div style={{marginTop:16}}>
                      <div style={{fontSize:11,color:C.muted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:10}}>30-Day Actions</div>
                      {(devPlan.topPriorities||[]).map((p,i)=>(
                        <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
                          <div style={{width:18,height:18,borderRadius:4,background:C.accentSoft,border:`1px solid ${C.accent}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:C.accent,flexShrink:0,marginTop:1}}>{i+1}</div>
                          <p style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{p}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    );
  };

  // ── Reports View ────────────────────────────────────────────────────────────
  const ReportsView = () => {
    const sentColors = ["#2DD4A0","#3D8EF0","#E8B84B","#F05C5C","#B57EF0","#F0C040"];
    const allData = EMPLOYEES.map(e => {
      const { selfRatings, othersAvg, overallSelf, overallOthers } = computeAggregates(MOCK_FEEDBACK[e.id]);
      return { ...e, selfRatings, othersAvg, overallSelf, overallOthers, gap: overallSelf - overallOthers };
    });
    const sorted = [...allData].sort((a,b) => b.overallOthers - a.overallOthers);

    return (
      <div style={{padding:"0 32px 40px"}}>
        {/* Top performers */}
        <div style={{marginBottom:24}} className="fade-up-1">
          <h2 style={{fontFamily:"Syne",fontWeight:700,fontSize:15,color:C.text,marginBottom:16}}>Performance Rankings — Q1 2026</h2>
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{background:C.surface}}>
                  {["Rank","Employee","Dept","Others Score","Self Score","Gap","Leadership","Communication","Collaboration","Problem Solving","Accountability","Innovation"].map(h=>(
                    <th key={h} style={{textAlign:"left",fontSize:10,color:C.muted,fontWeight:700,padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textTransform:"uppercase",letterSpacing:"0.06em",whiteSpace:"nowrap"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((e,i)=>(
                  <tr key={e.id} style={{borderBottom:`1px solid ${C.border}20`,cursor:"pointer",transition:"background 0.15s"}}
                    onMouseEnter={ev=>ev.currentTarget.style.background=C.surface}
                    onMouseLeave={ev=>ev.currentTarget.style.background="transparent"}
                    onClick={()=>openEmployee(e)}>
                    <td style={{padding:"14px 14px"}}>
                      <div style={{width:22,height:22,borderRadius:6,background: i===0?C.goldSoft:i===1?C.accentSoft:C.surface,border:`1px solid ${i===0?C.gold:i===1?C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:i===0?C.gold:i===1?C.accent:C.muted}}>
                        {i+1}
                      </div>
                    </td>
                    <td style={{padding:"14px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:30,height:30,borderRadius:8,background:`${sentColors[i]}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:sentColors[i]}}>{e.avatar}</div>
                        <div>
                          <div style={{fontSize:12,fontWeight:600,color:C.text}}>{e.name}</div>
                          <div style={{fontSize:10,color:C.muted}}>{e.role}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{padding:"14px 14px",fontSize:11,color:C.muted}}>{e.dept}</td>
                    <td style={{padding:"14px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{width:60,height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
                          <div style={{height:"100%",width:`${e.overallOthers*10}%`,background:C.accent,borderRadius:3}}/>
                        </div>
                        <span style={{fontSize:12,fontWeight:700,fontFamily:"Syne",color:C.accent}}>{e.overallOthers.toFixed(1)}</span>
                      </div>
                    </td>
                    <td style={{padding:"14px 14px",fontSize:12,fontWeight:600,color:C.gold}}>{e.overallSelf.toFixed(1)}</td>
                    <td style={{padding:"14px 14px",fontSize:12,fontWeight:600,color: Math.abs(e.gap)<0.5?C.green:e.gap>0?C.red:C.yellow}}>
                      {e.gap>0?"+":""}{e.gap.toFixed(1)}
                    </td>
                    {e.othersAvg.map((v,ci)=>(
                      <td key={ci} style={{padding:"14px 10px",textAlign:"center",fontSize:12,color:v>=8?C.green:v>=6?C.text:C.red,fontWeight:500}}>{v.toFixed(1)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Competency heatmap */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:24}} className="fade-up-2">
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
            <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Competency Heatmap</h3>
            <p style={{fontSize:11,color:C.muted,marginBottom:20}}>Others score per employee per competency</p>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr>
                    <th style={{textAlign:"left",fontSize:10,color:C.muted,padding:"6px 8px",fontWeight:600}}> </th>
                    {COMPETENCIES.map(c=>(
                      <th key={c} style={{fontSize:9,color:C.muted,fontWeight:600,padding:"6px 4px",textAlign:"center",writingMode:"vertical-lr",transform:"rotate(180deg)",height:60,letterSpacing:"0.04em"}}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allData.map((e,ei)=>(
                    <tr key={e.id}>
                      <td style={{fontSize:11,color:sentColors[ei],fontWeight:600,padding:"8px 8px",whiteSpace:"nowrap"}}>{e.name.split(" ")[0]}</td>
                      {e.othersAvg.map((v,ci)=>{
                        const intensity = (v-5)/5;
                        const bg = v>=8 ? `rgba(45,212,160,${0.15+intensity*0.5})` : v>=6 ? `rgba(61,142,240,${0.1+intensity*0.3})` : `rgba(240,92,92,${0.15+(1-intensity)*0.4})`;
                        return (
                          <td key={ci} style={{textAlign:"center",padding:"8px 4px"}}>
                            <div style={{background:bg,borderRadius:6,padding:"5px 2px",fontSize:12,fontWeight:700,color:v>=8?C.green:v>=6?C.accent:C.red}}>{v.toFixed(1)}</div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Self-awareness index */}
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
            <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Self-Awareness Index</h3>
            <p style={{fontSize:11,color:C.muted,marginBottom:20}}>How accurately each employee perceives their own performance</p>
            {allData.map((e,i)=>{
              const absGap = Math.abs(e.gap);
              const accuracy = Math.max(0, 10 - absGap*2);
              return (
                <div key={e.id} style={{marginBottom:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:6,height:6,borderRadius:"50%",background:sentColors[i]}}/>
                      <span style={{fontSize:12,color:C.text,fontWeight:500}}>{e.name}</span>
                    </div>
                    <span style={{fontSize:11,color:accuracy>=8?C.green:accuracy>=6?C.yellow:C.red,fontWeight:700}}>{accuracy.toFixed(1)}/10</span>
                  </div>
                  <div style={{height:6,background:C.border,borderRadius:3,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${accuracy*10}%`,background:accuracy>=8?C.green:accuracy>=6?C.yellow:C.red,borderRadius:3,transition:"width 1s ease"}}/>
                  </div>
                  <div style={{fontSize:10,color:C.dim,marginTop:3}}>
                    {e.gap>0.5?"Overestimates performance":e.gap<-0.5?"Underestimates performance":"Well-calibrated"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Participation & cycle stats */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}} className="fade-up-3">
          <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Cycle Participation Report</h3>
          <p style={{fontSize:11,color:C.muted,marginBottom:20}}>Rater completion and response quality by employee</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
            {EMPLOYEES.map((e,i)=>{
              const d = MOCK_FEEDBACK[e.id];
              const totalRaters = 1 + d.othersRatings.peers.length + d.othersRatings.reports.length + 1;
              const comments = d.comments.length;
              return (
                <div key={e.id} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:16}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                    <div style={{width:24,height:24,borderRadius:6,background:`${sentColors[i]}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:sentColors[i]}}>{e.avatar}</div>
                    <span style={{fontSize:11,fontWeight:600,color:C.text}}>{e.name.split(" ")[0]}</span>
                  </div>
                  {[
                    {label:"Total Raters", value:totalRaters},
                    {label:"Comments", value:comments},
                    {label:"Anon Rate", value:`${Math.round((d.comments.filter(c=>c.anonymous).length/comments)*100)}%`},
                    {label:"Completion", value:"100%"},
                  ].map(stat=>(
                    <div key={stat.label} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`1px solid ${C.border}20`}}>
                      <span style={{fontSize:10,color:C.muted}}>{stat.label}</span>
                      <span style={{fontSize:11,fontWeight:700,color:C.text}}>{stat.value}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ── Org Development View ─────────────────────────────────────────────────────
  const OrgDevelopmentView = () => {
    const sentColors = ["#2DD4A0","#3D8EF0","#E8B84B","#F05C5C"];
    const teamCompetencyAvgs = COMPETENCIES.map((_, ci) =>
      avg(EMPLOYEES.map(e => avg([
        MOCK_FEEDBACK[e.id].othersRatings.manager[ci],
        ...MOCK_FEEDBACK[e.id].othersRatings.peers.map(p=>p[ci]),
        ...MOCK_FEEDBACK[e.id].othersRatings.reports.map(r=>r[ci])
      ].filter(Boolean))))
    );
    const strongestIdx = teamCompetencyAvgs.indexOf(Math.max(...teamCompetencyAvgs));
    const weakestIdx = teamCompetencyAvgs.indexOf(Math.min(...teamCompetencyAvgs));

    const initiatives = [
      { title:"Active Listening Workshop", competency:"Communication", target:"James Okafor, Marcus Chen", status:"Scheduled", date:"May 2026", color:C.accent },
      { title:"Recognition & Visibility Training", competency:"Collaboration", target:"Aisha Patel", status:"Pending", date:"Jun 2026", color:C.yellow },
      { title:"Engineering Coaching Culture", competency:"Leadership", target:"Marcus Chen", status:"In Progress", date:"Apr–May 2026", color:C.green },
      { title:"Cross-functional Scoping Sessions", competency:"Collaboration", target:"Sofia Ruiz", status:"Scheduled", date:"May 2026", color:"#B57EF0" },
      { title:"Delegation & Trust Workshop", competency:"Leadership", target:"Marcus Chen, James Okafor", status:"Pending", date:"Jun 2026", color:C.gold },
    ];

    const pulseData = [
      { week:"Wk 1", fairness:7.2, surprise:4.1, action:5.8 },
      { week:"Wk 2", fairness:7.8, surprise:3.9, action:6.2 },
      { week:"Wk 3", fairness:8.1, surprise:4.4, action:6.9 },
      { week:"Wk 4", fairness:7.9, surprise:4.2, action:7.3 },
    ];

    return (
      <div style={{padding:"0 32px 40px"}}>
        {/* Team strength / gap summary */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}} className="fade-up-1">
          <div style={{background:C.greenSoft,border:`1px solid ${C.green}30`,borderRadius:14,padding:20}}>
            <div style={{fontSize:10,color:C.green,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>Team Strength</div>
            <div style={{fontFamily:"Syne",fontWeight:800,fontSize:20,color:C.green,marginBottom:4}}>{COMPETENCIES[strongestIdx]}</div>
            <div style={{fontSize:12,color:C.muted}}>Highest avg: <strong style={{color:C.text}}>{teamCompetencyAvgs[strongestIdx].toFixed(1)}/10</strong></div>
          </div>
          <div style={{background:C.redSoft,border:`1px solid ${C.red}30`,borderRadius:14,padding:20}}>
            <div style={{fontSize:10,color:C.red,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>Priority Focus</div>
            <div style={{fontFamily:"Syne",fontWeight:800,fontSize:20,color:C.red,marginBottom:4}}>{COMPETENCIES[weakestIdx]}</div>
            <div style={{fontSize:12,color:C.muted}}>Lowest avg: <strong style={{color:C.text}}>{teamCompetencyAvgs[weakestIdx].toFixed(1)}/10</strong></div>
          </div>
          <div style={{background:C.accentSoft,border:`1px solid ${C.accent}30`,borderRadius:14,padding:20}}>
            <div style={{fontSize:10,color:C.accent,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>Active Initiatives</div>
            <div style={{fontFamily:"Syne",fontWeight:800,fontSize:20,color:C.accent,marginBottom:4}}>{initiatives.filter(i=>i.status==="In Progress").length} running</div>
            <div style={{fontSize:12,color:C.muted}}>{initiatives.length} total planned for Q2</div>
          </div>
        </div>

        {/* Competency team bars */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24,marginBottom:20}} className="fade-up-2">
          <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Team Competency Scores</h3>
          <p style={{fontSize:11,color:C.muted,marginBottom:20}}>Composite others-rating across all employees — identifies org-wide development priorities</p>
          {COMPETENCIES.map((c,i)=>(
            <div key={c} style={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:12,color:C.text,fontWeight:500}}>{c}</span>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:11,color:C.muted}}>Team avg</span>
                  <span style={{fontSize:13,fontWeight:700,fontFamily:"Syne",color:teamCompetencyAvgs[i]>=8?C.green:teamCompetencyAvgs[i]>=6?C.accent:C.red}}>{teamCompetencyAvgs[i].toFixed(1)}</span>
                </div>
              </div>
              <div style={{display:"flex",gap:3}}>
                {EMPLOYEES.map((e,ei)=>{
                  const {othersAvg} = computeAggregates(MOCK_FEEDBACK[e.id]);
                  return (
                    <div key={e.id} title={e.name} style={{flex:1}}>
                      <div style={{height:28,background:C.border,borderRadius:4,overflow:"hidden",position:"relative"}}>
                        <div style={{position:"absolute",bottom:0,left:0,right:0,height:`${othersAvg[i]*10}%`,background:sentColors[ei],opacity:0.7,transition:"height 0.8s ease"}}/>
                      </div>
                      <div style={{fontSize:9,color:sentColors[ei],textAlign:"center",marginTop:3,fontWeight:600}}>{e.avatar}</div>
                    </div>
                  );
                })}
                <div style={{flex:1}}>
                  <div style={{height:28,background:C.border,borderRadius:4,overflow:"hidden",position:"relative"}}>
                    <div style={{position:"absolute",bottom:0,left:0,right:0,height:`${teamCompetencyAvgs[i]*10}%`,background:C.text,opacity:0.25,transition:"height 0.8s ease"}}/>
                  </div>
                  <div style={{fontSize:9,color:C.muted,textAlign:"center",marginTop:3,fontWeight:600}}>AVG</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Development initiatives */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24,marginBottom:20}} className="fade-up-3">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div>
              <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Q2 Development Initiatives</h3>
              <p style={{fontSize:11,color:C.muted}}>Planned interventions based on Q1 feedback findings</p>
            </div>
            <button style={{background:C.accent,border:"none",borderRadius:8,padding:"7px 16px",fontSize:11,color:"#fff",fontWeight:700,fontFamily:"DM Sans",cursor:"pointer"}}>+ Add Initiative</button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {initiatives.map((ini,i)=>(
              <div key={i} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px 18px",display:"flex",alignItems:"center",gap:16}}>
                <div style={{width:4,height:40,borderRadius:2,background:ini.color,flexShrink:0}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:600,color:C.text,marginBottom:3}}>{ini.title}</div>
                  <div style={{fontSize:11,color:C.muted}}>Competency: <span style={{color:ini.color}}>{ini.competency}</span> · For: {ini.target}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:11,fontWeight:600,color:ini.status==="In Progress"?C.green:ini.status==="Scheduled"?C.accent:C.muted,marginBottom:2}}>{ini.status}</div>
                  <div style={{fontSize:10,color:C.dim}}>{ini.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pulse check results */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}} className="fade-up-4">
          <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Post-Feedback Pulse Check</h3>
          <p style={{fontSize:11,color:C.muted,marginBottom:20}}>Weekly check-in results — did employees act on their feedback?</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:20}}>
            {[
              {label:"Feedback felt fair", value:"79%", color:C.green, trend:"+7% vs last cycle"},
              {label:"Found surprises", value:"42%", color:C.yellow, trend:"Healthy range"},
              {label:"Took action", value:"68%", color:C.accent, trend:"+12% vs last cycle"},
            ].map(s=>(
              <div key={s.label} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:16}}>
                <div style={{fontFamily:"Syne",fontWeight:800,fontSize:24,color:s.color,marginBottom:4}}>{s.value}</div>
                <div style={{fontSize:12,color:C.text,fontWeight:500,marginBottom:2}}>{s.label}</div>
                <div style={{fontSize:10,color:C.muted}}>{s.trend}</div>
              </div>
            ))}
          </div>
          <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:16}}>
            <div style={{fontSize:11,color:C.muted,marginBottom:12,fontWeight:600}}>Weekly Trend (post cycle)</div>
            <div style={{display:"flex",gap:3,height:60,alignItems:"flex-end"}}>
              {pulseData.map((p,i)=>(
                <div key={i} style={{flex:1,display:"flex",flexDirection:"column",gap:2,alignItems:"center"}}>
                  <div style={{width:"100%",display:"flex",gap:1,height:50,alignItems:"flex-end"}}>
                    {[{v:p.fairness,c:C.green},{v:p.action,c:C.accent},{v:p.surprise,c:C.yellow}].map((b,bi)=>(
                      <div key={bi} style={{flex:1,height:`${b.v*10}%`,background:b.c,opacity:0.7,borderRadius:"2px 2px 0 0",transition:"height 0.8s ease"}}/>
                    ))}
                  </div>
                  <div style={{fontSize:9,color:C.dim,textAlign:"center"}}>{p.week}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:16,marginTop:8}}>
              {[{label:"Fairness",c:C.green},{label:"Action taken",c:C.accent},{label:"Surprised",c:C.yellow}].map(l=>(
                <div key={l.label} style={{display:"flex",alignItems:"center",gap:4}}>
                  <div style={{width:8,height:8,borderRadius:2,background:l.c,opacity:0.7}}/>
                  <span style={{fontSize:9,color:C.muted}}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ── Feedback Forms View ──────────────────────────────────────────────────────
  const FeedbackFormsView = () => {
    const [formEmployee, setFormEmployee] = useState(EMPLOYEES[0]);
    const [raterRole, setRaterRole] = useState("peer");
    const [isAnonymous, setIsAnonymous] = useState(true);
    const [ratings, setRatings] = useState({});
    const [comments, setComments] = useState({});
    const [criticalIncident, setCriticalIncident] = useState("");
    const [effortLevel, setEffortLevel] = useState(3);
    const [submitted, setSubmitted] = useState(false);

    const QUESTIONS = {
      Leadership: [
        "This person sets a clear direction and helps the team understand priorities.",
        "They make decisions confidently even in ambiguous situations.",
      ],
      Communication: [
        "They explain their reasoning clearly when making decisions.",
        "They listen actively and ensure others feel heard in meetings.",
      ],
      Collaboration: [
        "They proactively share information that helps others do their work.",
        "They give credit to teammates and acknowledge contributions publicly.",
      ],
      "Problem Solving": [
        "They approach complex challenges with structured, creative thinking.",
        "They seek input before jumping to solutions.",
      ],
      Accountability: [
        "They follow through on commitments reliably.",
        "They own mistakes and take responsibility without deflecting.",
      ],
      Innovation: [
        "They regularly bring new ideas or approaches to the team.",
        "They challenge the status quo in a constructive way.",
      ],
    };

    const sentColors = ["#2DD4A0","#3D8EF0","#E8B84B","#F05C5C"];
    const allQs = Object.entries(QUESTIONS);
    const totalQs = allQs.reduce((s,[,qs])=>s+qs.length,0);
    const answered = Object.keys(ratings).length;
    const progress = Math.round((answered/totalQs)*100);

    if (submitted) return (
      <div style={{padding:"0 32px 40px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:400,gap:20}} className="fade-up">
        <div style={{width:64,height:64,borderRadius:"50%",background:C.greenSoft,border:`2px solid ${C.green}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>✓</div>
        <div style={{textAlign:"center"}}>
          <h2 style={{fontFamily:"Syne",fontWeight:800,fontSize:22,color:C.text,marginBottom:8}}>Feedback Submitted</h2>
          <p style={{fontSize:13,color:C.muted,marginBottom:4}}>Your response for <strong style={{color:C.text}}>{formEmployee.name}</strong> has been recorded.</p>
          {isAnonymous && <p style={{fontSize:12,color:C.green}}>✓ Your identity has been kept anonymous.</p>}
        </div>
        <button onClick={()=>{setSubmitted(false);setRatings({});setComments({});setCriticalIncident("");setEffortLevel(3);}}
          style={{background:C.accent,border:"none",borderRadius:8,padding:"10px 24px",fontSize:13,color:"#fff",fontWeight:700,fontFamily:"DM Sans",cursor:"pointer"}}>
          Submit Another Response
        </button>
      </div>
    );

    return (
      <div style={{padding:"0 32px 40px"}}>
        {/* Form config */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,marginBottom:24}} className="fade-up-1">
          {/* Select employee */}
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:20}}>
            <div style={{fontSize:10,color:C.muted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Reviewing</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {EMPLOYEES.map((e,i)=>(
                <div key={e.id} onClick={()=>setFormEmployee(e)}
                  style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:8,cursor:"pointer",border:`1px solid ${formEmployee.id===e.id?sentColors[i]:"transparent"}`,background:formEmployee.id===e.id?`${sentColors[i]}10`:"transparent",transition:"all 0.15s"}}>
                  <div style={{width:26,height:26,borderRadius:6,background:`${sentColors[i]}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:sentColors[i]}}>{e.avatar}</div>
                  <div>
                    <div style={{fontSize:12,fontWeight:600,color:C.text}}>{e.name}</div>
                    <div style={{fontSize:10,color:C.muted}}>{e.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rater role + anonymity */}
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:20}}>
            <div style={{fontSize:10,color:C.muted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Your Role</div>
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
              {["manager","peer","report"].map(r=>(
                <div key={r} onClick={()=>setRaterRole(r)}
                  style={{padding:"8px 12px",borderRadius:8,cursor:"pointer",border:`1px solid ${raterRole===r?C.accent:C.border}`,background:raterRole===r?C.accentSoft:"transparent",fontSize:12,color:raterRole===r?C.accent:C.muted,fontWeight:raterRole===r?600:400,textTransform:"capitalize",transition:"all 0.15s"}}>
                  {r === "report" ? "Direct Report" : r.charAt(0).toUpperCase()+r.slice(1)}
                </div>
              ))}
            </div>
            <div style={{fontSize:10,color:C.muted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:10}}>Anonymity</div>
            <div onClick={()=>setIsAnonymous(!isAnonymous)}
              style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",padding:"10px 12px",borderRadius:8,border:`1px solid ${isAnonymous?C.green:C.border}`,background:isAnonymous?C.greenSoft:"transparent",transition:"all 0.2s"}}>
              <div style={{width:18,height:18,borderRadius:4,background:isAnonymous?C.green:C.border,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#fff",transition:"all 0.2s"}}>
                {isAnonymous?"✓":""}
              </div>
              <div>
                <div style={{fontSize:12,fontWeight:600,color:isAnonymous?C.green:C.muted}}>Keep me anonymous</div>
                <div style={{fontSize:10,color:C.dim}}>Name hidden from recipient</div>
              </div>
            </div>
          </div>

          {/* Progress + effort */}
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:20}}>
            <div style={{fontSize:10,color:C.muted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Form Progress</div>
            <div style={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:12,color:C.text}}>{answered} of {totalQs} answered</span>
                <span style={{fontSize:12,fontWeight:700,color:C.accent}}>{progress}%</span>
              </div>
              <div style={{height:6,background:C.border,borderRadius:3,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${progress}%`,background:C.accent,borderRadius:3,transition:"width 0.3s ease"}}/>
              </div>
            </div>
            <div style={{fontSize:10,color:C.muted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:10}}>Interaction Level</div>
            <div style={{fontSize:11,color:C.muted,marginBottom:8}}>How closely have you worked with this person?</div>
            <div style={{display:"flex",gap:4}}>
              {[1,2,3,4,5].map(v=>(
                <div key={v} onClick={()=>setEffortLevel(v)}
                  style={{flex:1,height:28,borderRadius:4,cursor:"pointer",background:v<=effortLevel?C.accent:C.border,opacity:v<=effortLevel?0.8+v*0.04:0.4,transition:"all 0.15s"}}/>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
              <span style={{fontSize:9,color:C.dim}}>Rarely</span>
              <span style={{fontSize:9,color:C.dim}}>Daily</span>
            </div>
            <div style={{marginTop:12,fontSize:11,color:C.muted}}>Weight: <strong style={{color:C.accent}}>{["","Low","Low-Med","Medium","High","Full"][effortLevel]}</strong></div>
          </div>
        </div>

        {/* Questions */}
        <div style={{display:"flex",flexDirection:"column",gap:16,marginBottom:20}} className="fade-up-2">
          {allQs.map(([competency, qs])=>(
            <div key={competency} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:C.accent}}/>
                <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text}}>{competency}</h3>
              </div>
              {qs.map((q,qi)=>{
                const key = `${competency}_${qi}`;
                return (
                  <div key={qi} style={{marginBottom:qi<qs.length-1?20:0}}>
                    <p style={{fontSize:13,color:C.muted,lineHeight:1.6,marginBottom:12}}>{q}</p>
                    <div style={{display:"flex",gap:6}}>
                      {[1,2,3,4,5,6,7,8,9,10].map(v=>(
                        <div key={v} onClick={()=>setRatings(prev=>({...prev,[key]:v}))}
                          style={{flex:1,height:32,borderRadius:6,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,transition:"all 0.15s",
                            background: ratings[key]===v ? (v<=4?C.redSoft:v<=7?C.accentSoft:C.greenSoft) : C.surface,
                            border: `1px solid ${ratings[key]===v ? (v<=4?C.red:v<=7?C.accent:C.green) : C.border}`,
                            color: ratings[key]===v ? (v<=4?C.red:v<=7?C.accent:C.green) : C.dim,
                          }}>
                          {v}
                        </div>
                      ))}
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
                      <span style={{fontSize:9,color:C.dim}}>Strongly disagree</span>
                      <span style={{fontSize:9,color:C.dim}}>Strongly agree</span>
                    </div>
                    {/* Inline comment per competency (one per section) */}
                    {qi===qs.length-1 && (
                      <textarea
                        placeholder={`Any specific observations about ${formEmployee.name}'s ${competency.toLowerCase()}? (optional)`}
                        value={comments[competency]||""}
                        onChange={e=>setComments(prev=>({...prev,[competency]:e.target.value}))}
                        style={{marginTop:12,width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",fontSize:12,color:C.text,fontFamily:"DM Sans",resize:"vertical",minHeight:60,outline:"none",color:C.muted}}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Critical incident */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:24,marginBottom:20}} className="fade-up-3">
          <h3 style={{fontFamily:"Syne",fontWeight:700,fontSize:13,color:C.text,marginBottom:4}}>Critical Incident</h3>
          <p style={{fontSize:12,color:C.muted,marginBottom:14}}>Describe one specific situation where <strong style={{color:C.text}}>{formEmployee.name}</strong> handled something particularly well or poorly. Concrete examples lead to better development outcomes.</p>
          <textarea
            placeholder="e.g. During the Q3 product launch, Aisha stepped in to mediate a conflict between design and engineering that had stalled the project for two weeks..."
            value={criticalIncident}
            onChange={e=>setCriticalIncident(e.target.value)}
            style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"12px 14px",fontSize:13,color:C.text,fontFamily:"DM Sans",resize:"vertical",minHeight:100,outline:"none",lineHeight:1.6}}
          />
        </div>

        {/* Submit */}
        <div style={{display:"flex",justifyContent:"flex-end",gap:12}} className="fade-up-4">
          <button onClick={()=>{setRatings({});setComments({});setCriticalIncident("");}}
            style={{background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 22px",fontSize:13,color:C.muted,fontWeight:600,fontFamily:"DM Sans",cursor:"pointer"}}>
            Clear Form
          </button>
          <button onClick={()=>setSubmitted(true)}
            style={{background: progress<50?C.dim:C.accent, border:"none",borderRadius:8,padding:"10px 28px",fontSize:13,color:"#fff",fontWeight:700,fontFamily:"DM Sans",cursor:progress<50?"not-allowed":"pointer",transition:"background 0.2s"}}>
            {progress<50 ? `Complete at least 50% to submit` : `Submit Feedback ${isAnonymous?"(Anonymous)":"(Named)"}`}
          </button>
        </div>
      </div>
    );
  };

  // ── Shell ───────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{globalStyle}</style>
      <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans', sans-serif"}}>

        {/* Topbar */}
        <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"0 32px",display:"flex",alignItems:"center",height:56,gap:24,position:"sticky",top:0,zIndex:100}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {/* Prism logo mark */}
            <svg width="22" height="22" viewBox="0 0 22 22">
              <polygon points="11,2 20,18 2,18" fill="none" stroke={C.accent} strokeWidth="1.5"/>
              <line x1="11" y1="2" x2="11" y2="18" stroke={C.gold} strokeWidth="1" opacity="0.7"/>
              <line x1="11" y1="2" x2="17" y2="14" stroke={C.green} strokeWidth="1" opacity="0.6"/>
              <line x1="11" y1="2" x2="6" y2="13" stroke="#B57EF0" strokeWidth="1" opacity="0.6"/>
            </svg>
            <span style={{fontFamily:"Syne",fontWeight:800,fontSize:17,color:C.text,letterSpacing:"0.04em"}}>PRISM</span>
            <span style={{fontSize:10,color:C.dim,background:C.border,borderRadius:4,padding:"2px 6px",marginLeft:2}}>360°</span>
          </div>

          <div style={{flex:1}}/>

          {view==="detail" && (
            <button onClick={()=>{setView("dashboard");setSelected(null);}}
              style={{background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"6px 16px",cursor:"pointer",fontSize:12,fontFamily:"DM Sans",fontWeight:600,display:"flex",alignItems:"center",gap:6,transition:"all 0.2s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor=C.accent}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
              ← Dashboard
            </button>
          )}

          <div style={{display:"flex",gap:4}}>
            {[["Dashboard","dashboard"],["Reports","reports"],["Development","development"],["Feedback Forms","forms"]].map(([label,key])=>(
              <span key={key} onClick={()=>{setView(key);setSelected(null);}}
                style={{fontSize:12,padding:"5px 12px",cursor:"pointer",borderRadius:6,fontWeight:view===key?600:400,
                  color:view===key?C.accent:C.dim,background:view===key?C.accentSoft:"transparent",transition:"all 0.15s"}}>
                {label}
              </span>
            ))}
          </div>

          <div style={{width:30,height:30,borderRadius:8,background:C.accentSoft,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:C.accent,cursor:"pointer"}}>HR</div>
        </div>

        {/* Page header */}
        <div style={{padding:"28px 32px 20px",display:"flex",alignItems:"flex-end",justifyContent:"space-between"}} className="fade-up">
          <div>
            <div style={{fontSize:11,color:C.accent,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>
              {view==="dashboard" ? "Performance Management" : view==="reports" ? "Analytics & Reporting" : view==="development" ? "Org Development" : view==="forms" ? "Feedback Collection" : `Employee Review · ${selected?.dept}`}
            </div>
            <h1 style={{fontFamily:"Syne",fontWeight:800,fontSize:26,color:C.text,letterSpacing:"-0.01em",lineHeight:1}}>
              {view==="dashboard" ? "Manager Dashboard" : view==="reports" ? "Performance Reports" : view==="development" ? "Development Tracker" : view==="forms" ? "Feedback Forms" : selected?.name}
            </h1>
            {(view==="dashboard"||view==="reports"||view==="development"||view==="forms") && <p style={{fontSize:13,color:C.muted,marginTop:6}}>Q1 2026 · 360-Degree Feedback Cycle · 4 employees reviewed</p>}
          </div>
          {(view==="dashboard") && (
            <div style={{display:"flex",gap:10}}>
              <div style={{background:C.greenSoft,border:`1px solid ${C.green}30`,borderRadius:8,padding:"6px 14px",fontSize:11,color:C.green,fontWeight:600}}>● Cycle Active</div>
              <button style={{background:C.accent,border:"none",borderRadius:8,padding:"8px 18px",fontSize:12,color:"#fff",fontWeight:700,fontFamily:"DM Sans",cursor:"pointer",letterSpacing:"0.02em"}}>New Cycle</button>
            </div>
          )}
        </div>

        {/* Main content */}
        {view==="dashboard" && <DashboardView/>}
        {view==="detail" && <DetailView/>}
        {view==="reports" && <ReportsView/>}
        {view==="development" && <OrgDevelopmentView/>}
        {view==="forms" && <FeedbackFormsView/>}
      </div>
    </>
  );
}