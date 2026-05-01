import { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  PHQ9_QUESTIONS, PHQ9_OPTIONS, computePHQScore,
  GAD7_QUESTIONS, GAD7_OPTIONS, computeGAD7Score
} from "../services/aiService";

function ScoreGauge({ score, maxScore, color }) {
  const pct = Math.round((score / maxScore) * 100);
  return (
    <div style={{maxWidth:"400px", margin:"0 auto"}}>
      <div className="phq9-score-bar">
        <div className="phq9-score-fill" style={{width:`${pct}%`, background:color}} />
      </div>
    </div>
  );
}

function QuestionFlow({ questions, options, onComplete, onReset, title, color }) {
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [phase, setPhase] = useState("questions"); // questions | result
  const [result, setResult] = useState(null);

  function handleAnswer(score) {
    const newAnswers = {...answers, [currentQ]: score};
    setAnswers(newAnswers);
    if (currentQ < questions.length - 1) {
      setTimeout(() => setCurrentQ(q => q + 1), 350);
    } else {
      setTimeout(() => {
        const r = onComplete(newAnswers);
        setResult(r);
        setPhase("result");
      }, 400);
    }
  }

  function reset() {
    setAnswers({}); setCurrentQ(0); setResult(null); setPhase("questions");
    onReset();
  }

  const pct = Math.round((currentQ / questions.length) * 100);

  if (phase === "result" && result) {
    return (
      <div style={{maxWidth:"640px", margin:"0 auto"}}>
        <div className="card" style={{marginBottom:"16px"}}>
          <div className="card-body" style={{padding:"32px", textAlign:"center"}}>
            <div style={{fontSize:"56px", marginBottom:"12px"}}>
              {result.category==="minimal"?"🌱":result.category==="low"?"🌤":result.category==="mild"?"⛅":result.category==="moderate"?"🌥":result.category==="severe"?"⛈":"🌩"}
            </div>
            <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"32px", color:result.color, marginBottom:"4px"}}>
              {result.total}/{result.maxScore}
            </div>
            <div style={{fontSize:"18px", fontWeight:500, color:result.color, marginBottom:"10px"}}>{result.label}</div>
            <div style={{fontSize:"14px", color:"var(--text2)", lineHeight:"1.7", marginBottom:"24px", maxWidth:"440px", margin:"0 auto 24px"}}>{result.description}</div>
            <ScoreGauge score={result.total} maxScore={result.maxScore} color={result.color} />
            <div style={{display:"flex", justifyContent:"space-between", fontSize:"11px", color:"var(--text3)", marginTop:"8px", marginBottom:"24px"}}>
              <span>0</span><span>Mild</span><span>Moderate</span><span>Severe</span><span>{result.maxScore}</span>
            </div>
            <div style={{display:"flex", gap:"10px", justifyContent:"center"}}>
              <button className="btn btn-primary" onClick={() => window.location.hash=""}>🌿 View Therapy</button>
              <button className="btn" onClick={reset}>🔄 Retake</button>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="card">
          <div className="card-header"><div className="card-title">Your Answers</div></div>
          <div className="card-body" style={{padding:"0"}}>
            {questions.map((q, i) => {
              const ans = answers[i] ?? 0;
              const opt = options[ans];
              return (
                <div key={i} style={{
                  display:"flex", gap:"14px", padding:"12px 18px",
                  borderBottom: i < questions.length-1 ? "1px solid var(--border)" : "none",
                  alignItems:"center"
                }}>
                  <div style={{fontSize:"20px", flexShrink:0}}>{opt?.emoji}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:"13px", color:"var(--text)"}}>{q}</div>
                    <div style={{fontSize:"11px", color:"var(--text3)", marginTop:"1px"}}>{opt?.label}</div>
                  </div>
                  <div style={{
                    fontSize:"16px", fontWeight:600, flexShrink:0,
                    color: ans >= 2 ? result.color : "var(--sage)"
                  }}>{ans}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{
          marginTop:"14px", background:"var(--bg2)", border:"1px solid var(--border)",
          borderRadius:"10px", padding:"14px 16px",
          fontSize:"12px", color:"var(--text3)", lineHeight:"1.6"
        }}>
          ⚠️ <strong>Medical Disclaimer:</strong> This is a screening tool, not a medical diagnosis. If experiencing severe symptoms, please consult a qualified mental health professional. Crisis support: iCall 9152987821 | Vandrevala Foundation 1860-266-2345.
        </div>
      </div>
    );
  }

  return (
    <div style={{maxWidth:"600px", margin:"0 auto"}}>
      <div style={{marginBottom:"20px"}}>
        <div style={{display:"flex", justifyContent:"space-between", marginBottom:"8px"}}>
          <span style={{fontSize:"12px", color:"var(--text3)"}}>Question {currentQ+1} of {questions.length}</span>
          <span style={{fontSize:"12px", fontWeight:500, color}}>{pct}% complete</span>
        </div>
        <div className="progress-track" style={{height:"6px"}}>
          <div className="progress-fill" style={{width:`${pct}%`, background:color}} />
        </div>
      </div>

      <div style={{background:"linear-gradient(135deg, var(--sage-l), var(--sky-l))", border:"1px solid var(--border)", borderRadius:"10px", padding:"12px 16px", marginBottom:"16px", fontSize:"13px", color:"var(--text2)"}}>
        Over the <strong>last 2 weeks</strong>, how often have you been bothered by the following?
      </div>

      <div className="question-card">
        <div className="question-number" style={{color}}>Question {currentQ+1}</div>
        <div className="question-text">{questions[currentQ]}</div>
        <div className="answer-options">
          {options.map(option => (
            <button
              key={option.score}
              className={`answer-option ${answers[currentQ]===option.score?"selected":""}`}
              onClick={() => handleAnswer(option.score)}
              style={answers[currentQ]===option.score ? {borderColor:color, background:color+"18"} : {}}
            >
              <span className="answer-score">{option.emoji}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {currentQ > 0 && (
        <div style={{marginTop:"16px", display:"flex", gap:"5px", flexWrap:"wrap"}}>
          {Array.from({length:currentQ}, (_, i) => (
            <div key={i} onClick={() => setCurrentQ(i)} style={{
              width:"26px", height:"26px", borderRadius:"50%",
              background: color+"20", border:`1.5px solid ${color}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"11px", fontWeight:600, color, cursor:"pointer"
            }}>{i+1}</div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ScreeningPage() {
  const { setDepressionScore, setPhqComplete, setAnxietyScore, setGad7Complete, addToast } = useApp();
  const [activeTest, setActiveTest] = useState(null); // null | "phq9" | "gad7"
  const [phqDone, setPhqDone] = useState(false);
  const [gad7Done, setGad7Done] = useState(false);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Depression & Anxiety Screening</h1>
        <p className="page-subtitle">Clinically validated assessments · PHQ-9 & GAD-7</p>
      </div>

      <div className="page-body">
        {!activeTest && (
          <>
            <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"24px"}}>
              {/* PHQ-9 Card */}
              <div className="card">
                <div className="card-body" style={{padding:"28px", textAlign:"center"}}>
                  <div style={{fontSize:"48px", marginBottom:"12px"}}>📋</div>
                  <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"22px", marginBottom:"6px"}}>PHQ-9</div>
                  <div style={{fontSize:"13px", color:"var(--text2)", marginBottom:"4px", fontWeight:500}}>Depression Screener</div>
                  <div style={{fontSize:"12px", color:"var(--text3)", lineHeight:"1.6", marginBottom:"20px"}}>
                    9 questions · ~3 minutes<br/>
                    Measures depression severity from minimal to severe
                  </div>
                  {phqDone && (
                    <div style={{marginBottom:"12px", padding:"6px 12px", background:"var(--sage-l)", borderRadius:"20px", fontSize:"12px", color:"var(--sage-d)", display:"inline-block"}}>
                      ✓ Completed
                    </div>
                  )}
                  <button className="btn btn-primary" style={{width:"100%"}} onClick={() => setActiveTest("phq9")}>
                    {phqDone ? "Retake Assessment" : "Begin PHQ-9"} →
                  </button>
                </div>
              </div>

              {/* GAD-7 Card */}
              <div className="card">
                <div className="card-body" style={{padding:"28px", textAlign:"center"}}>
                  <div style={{fontSize:"48px", marginBottom:"12px"}}>🧠</div>
                  <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"22px", marginBottom:"6px"}}>GAD-7</div>
                  <div style={{fontSize:"13px", color:"var(--text2)", marginBottom:"4px", fontWeight:500}}>Anxiety Screener</div>
                  <div style={{fontSize:"12px", color:"var(--text3)", lineHeight:"1.6", marginBottom:"20px"}}>
                    7 questions · ~2 minutes<br/>
                    Measures generalized anxiety disorder severity
                  </div>
                  {gad7Done && (
                    <div style={{marginBottom:"12px", padding:"6px 12px", background:"var(--purple-l)", borderRadius:"20px", fontSize:"12px", color:"var(--purple)", display:"inline-block"}}>
                      ✓ Completed
                    </div>
                  )}
                  <button className="btn btn-primary" style={{width:"100%", background:"var(--purple)", borderColor:"var(--purple)"}} onClick={() => setActiveTest("gad7")}>
                    {gad7Done ? "Retake Assessment" : "Begin GAD-7"} →
                  </button>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="card">
              <div className="card-header"><div className="card-title">About These Assessments</div></div>
              <div className="card-body">
                <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px"}}>
                  {[
                    {icon:"📋", title:"PHQ-9 (Patient Health Questionnaire)", desc:"A validated 9-item depression screening tool used globally by clinicians. Scores range 0–27 and indicate depression severity from minimal to severe."},
                    {icon:"🧠", title:"GAD-7 (Generalized Anxiety Disorder Scale)", desc:"A validated 7-item anxiety screening tool. Scores range 0–21 and measure anxiety severity from minimal to severe. Widely used in clinical practice."},
                    {icon:"🔒", title:"Private & Confidential", desc:"Your screening answers are stored locally in your session only. They are used solely to personalize your care recommendations."},
                    {icon:"⚠️", title:"Screening vs. Diagnosis", desc:"These tools are for educational screening purposes only — they are not a medical diagnosis. Please consult a qualified professional if you have concerns."},
                  ].map(item => (
                    <div key={item.title} style={{display:"flex", gap:"12px"}}>
                      <div style={{fontSize:"22px", flexShrink:0, marginTop:"2px"}}>{item.icon}</div>
                      <div>
                        <div style={{fontSize:"13px", fontWeight:500, marginBottom:"4px"}}>{item.title}</div>
                        <div style={{fontSize:"12px", color:"var(--text3)", lineHeight:"1.5"}}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTest === "phq9" && (
          <>
            <div style={{display:"flex", alignItems:"center", gap:"12px", marginBottom:"20px"}}>
              <button className="btn btn-ghost" onClick={() => setActiveTest(null)}>← Back</button>
              <div>
                <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"18px"}}>PHQ-9 Depression Screening</div>
                <div style={{fontSize:"12px", color:"var(--text3)"}}>9 questions · Based on DSM criteria</div>
              </div>
            </div>
            <QuestionFlow
              questions={PHQ9_QUESTIONS}
              options={PHQ9_OPTIONS}
              color="var(--sage)"
              onComplete={(answers) => {
                const r = computePHQScore(answers);
                setDepressionScore(r);
                setPhqComplete(true);
                setPhqDone(true);
                addToast({icon:"📋", title:"PHQ-9 complete", message:`Score: ${r.total}/27 — ${r.label}`, type:"success"});
                return r;
              }}
              onReset={() => { setDepressionScore(null); setPhqComplete(false); }}
            />
          </>
        )}

        {activeTest === "gad7" && (
          <>
            <div style={{display:"flex", alignItems:"center", gap:"12px", marginBottom:"20px"}}>
              <button className="btn btn-ghost" onClick={() => setActiveTest(null)}>← Back</button>
              <div>
                <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"18px"}}>GAD-7 Anxiety Screening</div>
                <div style={{fontSize:"12px", color:"var(--text3)"}}>7 questions · Generalized Anxiety Disorder scale</div>
              </div>
            </div>
            <QuestionFlow
              questions={GAD7_QUESTIONS}
              options={GAD7_OPTIONS}
              color="var(--purple)"
              onComplete={(answers) => {
                const r = computeGAD7Score(answers);
                setAnxietyScore(r);
                setGad7Complete(true);
                setGad7Done(true);
                addToast({icon:"🧠", title:"GAD-7 complete", message:`Score: ${r.total}/21 — ${r.label}`, type:"success"});
                return r;
              }}
              onReset={() => { setAnxietyScore(null); setGad7Complete(false); }}
            />
          </>
        )}
      </div>
    </>
  );
}
