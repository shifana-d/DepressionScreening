import { useApp } from "../context/AppContext";
import { EMOTIONS, ALL_MOODS } from "../services/aiService";

const WEEK_LABELS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

function MiniLineChart({data, color, height=80}) {
  if (!data||data.length===0) return null;
  const max=Math.max(...data,1), min=Math.min(...data,0), range=max-min||1;
  const W=300, H=height, pad=8;
  const pts=data.map((v,i)=>{
    const x=pad+(i/(data.length-1))*(W-pad*2);
    const y=H-pad-((v-min)/range)*(H-pad*2);
    return `${x},${y}`;
  });
  const ps=pts.join(" ");
  const fp=pts[0].split(","), lp=pts[pts.length-1].split(",");
  const area=`M ${fp[0]},${H} L ${ps.split(" ").join(" L ")} L ${lp[0]},${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{overflow:"visible"}}>
      <defs>
        <linearGradient id={`g${color.replace(/[^a-z]/gi,"")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#g${color.replace(/[^a-z]/gi,"")})`}/>
      <polyline points={ps} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      {data.map((v,i)=>{const[x,y]=pts[i].split(",").map(Number);return <circle key={i} cx={x} cy={y} r="3.5" fill="white" stroke={color} strokeWidth="2"/>;})}
    </svg>
  );
}

function BarChart({data, color, maxVal=10}) {
  return (
    <div className="bar-chart">
      {data.map((item,i)=>(
        <div key={i} className="bar-group">
          <div className="bar-col" style={{height:`${Math.round((item.value/maxVal)*100)}%`,background:color,minHeight:"4px"}} title={`${item.label}: ${item.value}`}/>
          <div className="bar-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const {moodHistory, depressionScore, anxietyScore, moodLog, currentEmotion} = useApp();

  const moodData=moodHistory.map(d=>d.mood);
  const stressData=moodHistory.map(d=>d.stress);
  const anxData=moodHistory.map(d=>d.anxiety);
  const avgMood=(moodData.reduce((a,b)=>a+b,0)/moodData.length).toFixed(1);
  const avgStress=(stressData.reduce((a,b)=>a+b,0)/stressData.length).toFixed(1);

  // Mood log frequency
  const moodFreq = {};
  moodLog.forEach(m => { moodFreq[m.emotion] = (moodFreq[m.emotion]||0)+1; });
  const topMoods = Object.entries(moodFreq).sort((a,b)=>b[1]-a[1]).slice(0,6);

  const ei = EMOTIONS[currentEmotion] || EMOTIONS.neutral;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Mental Health Dashboard</h1>
        <p className="page-subtitle">Your wellness analytics · Last 7 days</p>
      </div>
      <div className="page-body">
        {/* Stats */}
        <div className="grid-4" style={{marginBottom:"16px"}}>
          {[
            {icon:"😊", label:"Avg Mood Score",  value:avgMood,  unit:"/10", change:"+0.8 this week",  bg:"var(--amber-l)"},
            {icon:"😤", label:"Avg Stress",       value:avgStress, unit:"/10", change:"-1.2 this week",  bg:"var(--rose-l)"},
            {icon:"📋", label:"PHQ-9 Score",      value:depressionScore?.total??"—", unit:depressionScore?"/27":"", change:depressionScore?.label??"Not taken", bg:"var(--sky-l)"},
            {icon:"🧠", label:"GAD-7 Score",      value:anxietyScore?.total??"—",   unit:anxietyScore?"/21":"",   change:anxietyScore?.label??"Not taken",  bg:"var(--purple-l)"},
          ].map(s=>(
            <div className="stat-card" key={s.label}>
              <div className="stat-icon" style={{background:s.bg}}>{s.icon}</div>
              <div className="stat-value">{s.value}<span style={{fontSize:"14px",color:"var(--text3)"}}>{s.unit}</span></div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-change">{s.change}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid-2" style={{marginBottom:"16px"}}>
          <div className="card">
            <div className="card-header">
              <div><div className="card-title">Mood Trend</div><div className="card-subtitle">Past 7 days</div></div>
              <div className="chart-legend">
                <div className="legend-item"><div className="legend-dot" style={{background:"var(--sage)"}}/> Mood</div>
                <div className="legend-item"><div className="legend-dot" style={{background:"var(--rose)"}}/> Stress</div>
              </div>
            </div>
            <div className="card-body">
              <MiniLineChart data={moodData} color="var(--sage)" height={110}/>
              <MiniLineChart data={stressData} color="var(--rose)" height={70}/>
              <div style={{display:"flex", justifyContent:"space-between", marginTop:"6px"}}>
                {WEEK_LABELS.map(l=><div key={l} style={{fontSize:"10px",color:"var(--text3)"}}>{l}</div>)}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div><div className="card-title">Anxiety Levels</div><div className="card-subtitle">Daily trend</div></div></div>
            <div className="card-body">
              <MiniLineChart data={anxData} color="var(--purple)" height={110}/>
              <div style={{display:"flex", justifyContent:"space-between", marginTop:"6px"}}>
                {WEEK_LABELS.map(l=><div key={l} style={{fontSize:"10px",color:"var(--text3)"}}>{l}</div>)}
              </div>
            </div>
          </div>
        </div>

        <div className="grid-2" style={{marginBottom:"16px"}}>
          {/* Stress bar chart */}
          <div className="card">
            <div className="card-header"><div><div className="card-title">Stress Levels</div><div className="card-subtitle">Daily breakdown</div></div></div>
            <div className="card-body">
              <BarChart data={moodHistory.map(d=>({label:d.day,value:d.stress}))} color="var(--rose)"/>
            </div>
          </div>

          {/* Mood log frequency */}
          <div className="card">
            <div className="card-header">
              <div><div className="card-title">Your Logged Emotions</div><div className="card-subtitle">{moodLog.length} total logs</div></div>
            </div>
            <div className="card-body">
              {moodLog.length === 0 ? (
                <div style={{textAlign:"center", padding:"20px 0", color:"var(--text3)"}}>
                  <div style={{fontSize:"32px", marginBottom:"8px"}}>📊</div>
                  <div style={{fontSize:"13px"}}>Log your moods in the chat to see patterns here</div>
                </div>
              ) : (
                <div style={{display:"flex", flexDirection:"column", gap:"10px"}}>
                  {topMoods.map(([emotion, count]) => {
                    const m = ALL_MOODS.find(x=>x.key===emotion);
                    const pct = Math.round((count/moodLog.length)*100);
                    return (
                      <div key={emotion}>
                        <div style={{display:"flex", justifyContent:"space-between", marginBottom:"4px", fontSize:"12px"}}>
                          <span>{m?.emoji} {m?.label}</span>
                          <span style={{color:"var(--text3)"}}>{count}x · {pct}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{width:`${pct}%`, background:m?.color||"var(--sage)"}}/>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent mood log */}
        {moodLog.length > 0 && (
          <div className="card">
            <div className="card-header"><div className="card-title">Recent Mood Log</div></div>
            <div className="card-body" style={{padding:"0"}}>
              {moodLog.slice(-8).reverse().map((entry, i) => {
                const m = ALL_MOODS.find(x=>x.key===entry.emotion);
                const t = new Date(entry.time).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
                return (
                  <div key={entry.id} style={{
                    display:"flex", alignItems:"center", gap:"12px",
                    padding:"11px 18px",
                    borderBottom: i < Math.min(moodLog.length,8)-1 ? "1px solid var(--border)" : "none"
                  }}>
                    <div style={{fontSize:"22px"}}>{m?.emoji}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:"13px", fontWeight:500}}>{m?.label}</div>
                      {entry.note && <div style={{fontSize:"11px", color:"var(--text3)"}}>{entry.note}</div>}
                    </div>
                    <div style={{display:"flex", alignItems:"center", gap:"8px"}}>
                      <div style={{fontSize:"11px", color:"var(--text3)"}}>Intensity: {entry.intensity}/10</div>
                      <div style={{fontSize:"11px", color:"var(--text3)"}}>{t}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
