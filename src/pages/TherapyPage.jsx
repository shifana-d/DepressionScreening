import { useState } from "react";
import { useApp } from "../context/AppContext";
import { getTherapyRecommendations } from "../services/aiService";

const EXERCISE_CONTENT = {
  breathing: {
    steps: [
      { emoji:"🌬️", label:"Inhale",  duration:4, desc:"Breathe in slowly through your nose" },
      { emoji:"⏸️", label:"Hold",    duration:4, desc:"Hold your breath gently" },
      { emoji:"💨", label:"Exhale",  duration:4, desc:"Breathe out slowly through your mouth" },
      { emoji:"⏸️", label:"Hold",    duration:4, desc:"Hold before the next breath" },
    ],
    rounds: 4,
  },
  mindfulness: {
    prompts:[
      "Close your eyes and take 3 slow, deep breaths. Notice how your chest rises and falls.",
      "Notice 5 things you can see around you right now. Name them silently.",
      "Feel the weight of your body — where you are sitting or standing. You are grounded here.",
      "Observe any sounds around you. Don't judge them, just listen.",
      "You are here. You are safe. Breathe. This moment is enough.",
    ],
  },
  cbt: {
    prompts:[
      "Describe the situation that's troubling you — just the facts, not feelings yet.",
      "What automatic thought came up? (e.g. 'I always fail', 'No one cares')",
      "What's the evidence FOR this thought being true?",
      "What's the evidence AGAINST it? What would you say to a friend?",
      "What would a kind, wise friend say to you right now?",
      "Write a more balanced, realistic thought to replace the original one.",
    ],
  },
  journal: {
    prompts:[
      "What are 3 things you're grateful for today, however small?",
      "What emotion are you carrying most heavily right now? Describe it.",
      "What would make today feel even a little better?",
      "Write a compassionate letter to your past self.",
      "What does your inner critic say most often? Now rewrite it with kindness.",
    ],
  },
  grounding: {
    prompts:[
      "Name 5 things you can see right now. Look carefully around you.",
      "Name 4 things you can physically feel — your feet on the floor, fabric on your skin.",
      "Name 3 things you can hear right now, however faint.",
      "Name 2 things you can smell, or recall your two favorite scents.",
      "Name 1 thing you can taste right now, or your favorite taste.",
    ],
  },
  gratitude: {
    prompts:[
      "Write 3 things that went well today, even if they're tiny.",
      "Who is one person you're grateful for? What do you appreciate about them?",
      "What's one thing about your body or health you're thankful for today?",
      "What's one challenge you've overcome that made you stronger?",
      "What's one simple pleasure you enjoyed recently — a warm drink, sunlight, music?",
    ],
  },
};

function BreathingExercise({ onClose }) {
  const [phase, setPhase] = useState(-1);
  const [round, setRound] = useState(1);
  const [count, setCount] = useState(0);
  const [timerId, setTimerId] = useState(null);

  function start() {
    setPhase(0); setRound(1); setCount(4);
    let cPhase=0, cCount=4, cRound=1;
    const id = setInterval(() => {
      cCount--;
      if (cCount <= 0) {
        cPhase = (cPhase+1) % 4;
        if (cPhase === 0) {
          cRound++;
          if (cRound > 4) { clearInterval(id); setPhase(-2); return; }
          setRound(cRound);
        }
        cCount = 4;
        setPhase(cPhase);
      }
      setCount(cCount);
    }, 1000);
    setTimerId(id);
  }

  function stop() {
    if (timerId) clearInterval(timerId);
    setPhase(-1); setRound(1); setCount(0);
  }

  const steps = EXERCISE_CONTENT.breathing.steps;
  const step = phase >= 0 && phase < steps.length ? steps[phase] : null;
  const scale = phase===0 ? "scale(1.1)" : phase===2 ? "scale(0.92)" : "scale(1)";

  return (
    <div style={{textAlign:"center", padding:"32px"}}>
      {phase === -2 ? (
        <>
          <div style={{fontSize:"56px", marginBottom:"12px"}}>✨</div>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"22px", marginBottom:"8px"}}>Well done!</div>
          <p style={{color:"var(--text2)", marginBottom:"24px"}}>You completed 4 rounds of box breathing.</p>
          <div style={{display:"flex", gap:"10px", justifyContent:"center"}}>
            <button className="btn btn-primary" onClick={() => { setPhase(-1); start(); }}>🔄 Again</button>
            <button className="btn" onClick={onClose}>Done</button>
          </div>
        </>
      ) : phase === -1 ? (
        <>
          <div style={{fontSize:"56px", marginBottom:"12px"}}>🫧</div>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"22px", marginBottom:"8px"}}>Box Breathing</div>
          <p style={{color:"var(--text2)", marginBottom:"24px"}}>4 rounds · 4 seconds per phase · Reduces stress instantly</p>
          <button className="btn btn-primary btn-lg" onClick={start}>Begin Exercise</button>
        </>
      ) : (
        <>
          <div style={{fontSize:"13px", color:"var(--text3)", marginBottom:"16px"}}>Round {round} of 4</div>
          <div style={{
            width:"150px", height:"150px", borderRadius:"50%",
            background:"linear-gradient(135deg, var(--sage-l), var(--sky-l))",
            border:`5px solid ${phase%2===0?"var(--sage)":"var(--sage-m)"}`,
            display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
            margin:"0 auto 20px",
            transition:"transform 0.5s, border-color 0.5s",
            transform: scale,
          }}>
            <div style={{fontSize:"34px"}}>{step?.emoji}</div>
            <div style={{fontSize:"13px", fontWeight:600, color:"var(--sage-d)"}}>{step?.label}</div>
            <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"34px"}}>{count}</div>
          </div>
          <p style={{color:"var(--text2)", marginBottom:"20px"}}>{step?.desc}</p>
          <button className="btn" onClick={stop}>Stop</button>
        </>
      )}
    </div>
  );
}

function JournalExercise({ type, onClose }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const prompts = EXERCISE_CONTENT[type]?.prompts || [];
  const pct = Math.round(((idx+1)/prompts.length)*100);

  return (
    <div style={{padding:"24px"}}>
      <div style={{marginBottom:"14px"}}>
        <div style={{display:"flex", justifyContent:"space-between", marginBottom:"6px", fontSize:"12px", color:"var(--text3)"}}>
          <span>Prompt {idx+1} of {prompts.length}</span>
          <span style={{color:"var(--sage)", fontWeight:500}}>{pct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill progress-sage" style={{width:`${pct}%`}}/>
        </div>
      </div>
      <div style={{
        background:"var(--sage-l)", border:"1px solid var(--border)",
        borderRadius:"12px", padding:"18px", marginBottom:"14px",
        fontFamily:"'DM Serif Display',serif", fontSize:"17px",
        color:"var(--text)", lineHeight:"1.4",
      }}>
        {prompts[idx]}
      </div>
      <textarea
        className="form-input"
        placeholder="Write freely here... there are no right or wrong answers."
        value={answers[idx]||""}
        onChange={e => setAnswers(p=>({...p,[idx]:e.target.value}))}
        style={{minHeight:"110px", marginBottom:"14px"}}
      />
      <div style={{display:"flex", gap:"8px", justifyContent:"flex-end"}}>
        {idx > 0 && <button className="btn" onClick={() => setIdx(i=>i-1)}>← Back</button>}
        {idx < prompts.length-1
          ? <button className="btn btn-primary" onClick={() => setIdx(i=>i+1)}>Next →</button>
          : <button className="btn btn-primary" onClick={onClose}>✓ Complete</button>
        }
      </div>
    </div>
  );
}

export default function TherapyPage() {
  const { currentEmotion, depressionScore, addToast } = useApp();
  const [activeExercise, setActiveExercise] = useState(null);
  const recs = getTherapyRecommendations(currentEmotion, depressionScore?.category);

  function openExercise(id) {
    setActiveExercise(id);
  }

  function closeExercise() {
    addToast({ icon:"🌿", title:"Exercise complete", message:"Great work taking care of yourself.", type:"success" });
    setActiveExercise(null);
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Therapy & Wellness</h1>
        <p className="page-subtitle">Personalized activities based on your emotional state</p>
      </div>
      <div className="page-body">
        {!activeExercise ? (
          <>
            <div style={{
              background:"linear-gradient(135deg, var(--sage-l), var(--sky-l))",
              border:"1px solid var(--border)", borderRadius:"14px",
              padding:"18px 22px", marginBottom:"20px",
              display:"flex", alignItems:"center", gap:"14px",
            }}>
              <div style={{fontSize:"32px"}}>🌿</div>
              <div>
                <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"17px", marginBottom:"3px"}}>Personalized for you</div>
                <div style={{fontSize:"13px", color:"var(--text2)"}}>
                  Based on your current state <strong style={{color:"var(--sage-d)"}}>({currentEmotion})</strong>, the most beneficial activities are highlighted below.
                </div>
              </div>
            </div>

            <div className="grid-3" style={{marginBottom:"20px"}}>
              {recs.map(rec => (
                <div key={rec.id} className="therapy-card" onClick={() => openExercise(rec.id)}>
                  {rec.priority === 1 && <div style={{marginBottom:"8px"}}><span className="tag tag-sage" style={{fontSize:"10px"}}>⭐ Recommended</span></div>}
                  <div className="therapy-icon">{rec.icon}</div>
                  <div className="therapy-name">{rec.name}</div>
                  <div className="therapy-desc">{rec.desc}</div>
                  <div className="therapy-duration">⏱ {rec.duration}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-header"><div className="card-title">Crisis & Professional Resources</div></div>
              <div className="card-body">
                <div className="grid-3">
                  {[
                    {icon:"📞", name:"iCall", desc:"TISS psychologists, free counseling", contact:"9152987821", tag:"Free"},
                    {icon:"🆘", name:"Vandrevala Foundation", desc:"24/7 mental health helpline", contact:"1860-266-2345", tag:"24/7"},
                    {icon:"🚑", name:"Emergency Services", desc:"Immediate crisis support", contact:"112", tag:"Emergency"},
                  ].map(r => (
                    <div key={r.name} style={{background:"var(--bg2)", borderRadius:"12px", padding:"16px"}}>
                      <div style={{fontSize:"22px", marginBottom:"8px"}}>{r.icon}</div>
                      <div style={{display:"flex", gap:"6px", alignItems:"center", marginBottom:"4px"}}>
                        <div style={{fontSize:"13px", fontWeight:500}}>{r.name}</div>
                        <span className="tag tag-sage" style={{fontSize:"10px"}}>{r.tag}</span>
                      </div>
                      <div style={{fontSize:"11px", color:"var(--text3)", marginBottom:"10px"}}>{r.desc}</div>
                      <a href={`tel:${r.contact}`} className="btn btn-secondary">📞 {r.contact}</a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{maxWidth:"580px", margin:"0 auto"}}>
            <button className="btn btn-ghost" onClick={() => setActiveExercise(null)} style={{marginBottom:"14px"}}>
              ← Back to Therapy
            </button>
            <div className="card">
              <div className="card-header">
                <div className="card-title">{recs.find(r=>r.id===activeExercise)?.name}</div>
              </div>
              {activeExercise === "breathing" && <BreathingExercise onClose={closeExercise}/>}
              {["mindfulness","cbt","journal","grounding","gratitude"].includes(activeExercise) && (
                <JournalExercise type={activeExercise} onClose={closeExercise}/>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
