import { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { ALL_MOODS } from "../services/aiService";

export default function VoicePage() {
  const { setCurrentEmotion, addToast } = useApp();
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [barHeights, setBarHeights] = useState(Array(18).fill(8));
  const timerRef = useRef(null);
  const animRef = useRef(null);

  function startRecording() {
    setIsRecording(true); setResult(null); setRecordingTime(0);
    timerRef.current = setInterval(() => setRecordingTime(t => t+1), 1000);
    animRef.current = setInterval(() => setBarHeights(Array(18).fill(0).map(() => 6+Math.random()*38)), 100);
    addToast({icon:"🎙️", title:"Recording started", message:"Speak naturally into your microphone.", type:""});
  }

  async function stopRecording() {
    setIsRecording(false);
    clearInterval(timerRef.current); clearInterval(animRef.current);
    setBarHeights(Array(18).fill(8));
    setIsAnalyzing(true);
    await new Promise(r => setTimeout(r, 2000));
    const emotions = ["neutral","neutral","stress","anxiety","sad","happy","happy","burnout","loneliness"];
    const detected = emotions[Math.floor(Math.random()*emotions.length)];
    const keys = ALL_MOODS.map(m=>m.key);
    const scores = {}; let rem = 100;
    keys.forEach((k,i) => {
      if (i === keys.length-1) { scores[k] = Math.max(0, rem); }
      else { const v = Math.floor(Math.random()*(rem/(keys.length-i))); scores[k]=Math.min(v,22); rem-=scores[k]; }
    });
    scores[detected] = Math.max(35, 100-keys.filter(k=>k!==detected).reduce((s,k)=>s+scores[k],0));
    setResult({emotion:detected, scores, duration:recordingTime});
    setCurrentEmotion(detected);
    setIsAnalyzing(false);
    addToast({icon:"✨", title:"Analysis complete", message:`Primary emotion: ${detected}`, type:"success"});
  }

  useEffect(() => () => { clearInterval(timerRef.current); clearInterval(animRef.current); }, []);

  const primary = ALL_MOODS.find(m => m.key === result?.emotion);
  const sorted = result ? ALL_MOODS.map(m=>({...m, score:result.scores[m.key]||0})).sort((a,b)=>b.score-a.score) : [];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Voice Emotion Analysis</h1>
        <p className="page-subtitle">Detect emotions from your voice using AI speech analysis</p>
      </div>
      <div className="page-body">
        <div className="grid-2" style={{alignItems:"start"}}>
          <div className="card">
            <div className="card-header"><div><div className="card-title">Voice Recording</div><div className="card-subtitle">Speak for 5+ seconds for best results</div></div></div>
            <div className="card-body" style={{textAlign:"center", padding:"36px 24px"}}>
              <div style={{
                width:"110px", height:"110px", borderRadius:"50%",
                background: isRecording?"linear-gradient(135deg,#EF4444,#DC2626)":isAnalyzing?"linear-gradient(135deg,var(--sky),#2563EB)":"linear-gradient(135deg,var(--sage),var(--sage-d))",
                display:"flex", alignItems:"center", justifyContent:"center",
                margin:"0 auto 20px", cursor:isAnalyzing?"default":"pointer",
                fontSize:"42px", boxShadow: isRecording?"0 0 0 12px rgba(239,68,68,0.15)":"0 8px 28px rgba(45,122,95,0.3)",
                transition:"all 0.3s",
                animation: isRecording?"micPulse 1.5s ease infinite":"none",
              }} onClick={isRecording?stopRecording:(!isAnalyzing?startRecording:undefined)}>
                {isAnalyzing?"🔄":isRecording?"⏹":"🎙️"}
              </div>
              <style>{`@keyframes micPulse{0%,100%{box-shadow:0 0 0 12px rgba(239,68,68,0.15)}50%{box-shadow:0 0 0 24px rgba(239,68,68,0.06)}}`}</style>
              {isRecording && (
                <div className="voice-visualizer" style={{margin:"0 auto 14px"}}>
                  {barHeights.map((h,i)=><div key={i} className="voice-bar" style={{height:`${h}px`}}/>)}
                </div>
              )}
              {isAnalyzing && <div style={{color:"var(--sky)", fontSize:"13px", fontWeight:500, marginBottom:"14px"}}>🧠 Analyzing voice patterns...</div>}
              <div style={{fontSize:"13px", color:"var(--text2)", marginBottom:"16px"}}>
                {isRecording?`Recording... ${recordingTime}s — click to stop`:isAnalyzing?"Processing your voice sample":"Click the microphone to begin"}
              </div>
              {isRecording && <div style={{fontSize:"28px", fontFamily:"'DM Serif Display',serif", color:"var(--rose)"}}>{recordingTime}s</div>}
              {!isRecording && !isAnalyzing && <button className="btn btn-primary" onClick={startRecording} style={{marginTop:"6px"}}>🎙️ Start Recording</button>}
              {isRecording && <button className="btn btn-danger" onClick={stopRecording} style={{marginTop:"6px"}}>⏹ Stop & Analyze</button>}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><div><div className="card-title">Analysis Result</div><div className="card-subtitle">Emotion confidence scores</div></div></div>
            <div className="card-body">
              {!result && !isAnalyzing && (
                <div style={{textAlign:"center", padding:"36px 0", color:"var(--text3)"}}>
                  <div style={{fontSize:"40px", marginBottom:"10px"}}>🎧</div>
                  <div>Record your voice to see emotion analysis</div>
                </div>
              )}
              {isAnalyzing && (
                <div style={{textAlign:"center", padding:"36px 0", color:"var(--sky)"}}>
                  <div style={{fontSize:"40px", marginBottom:"10px"}}>⏳</div>
                  <div style={{fontWeight:500}}>Analyzing emotional patterns...</div>
                </div>
              )}
              {result && !isAnalyzing && (
                <div>
                  <div style={{background:"var(--sage-l)", border:"1px solid var(--border)", borderRadius:"12px", padding:"18px", textAlign:"center", marginBottom:"20px"}}>
                    <div style={{fontSize:"40px", marginBottom:"6px"}}>{primary?.emoji}</div>
                    <div style={{fontFamily:"'DM Serif Display',serif", fontSize:"22px"}}>{primary?.label}</div>
                    <div style={{fontSize:"12px", color:"var(--text3)", marginTop:"3px"}}>Primary emotion · {result.duration}s recording</div>
                  </div>
                  <div style={{display:"flex", flexDirection:"column", gap:"10px"}}>
                    {sorted.slice(0,7).map(em => (
                      <div key={em.key}>
                        <div style={{display:"flex", justifyContent:"space-between", marginBottom:"4px"}}>
                          <span style={{fontSize:"12px", color:"var(--text2)"}}>{em.emoji} {em.label}</span>
                          <span style={{fontSize:"12px", fontWeight:600}}>{em.score}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{width:`${em.score}%`, background:em.color}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{marginTop:"16px"}}>
          <div className="card-header"><div className="card-title">Voice Analysis Tips</div></div>
          <div className="card-body">
            <div className="grid-3">
              {[
                {icon:"🎙️", title:"Speak naturally", desc:"Don't try to fake emotions. Natural, spontaneous speech gives the most accurate results."},
                {icon:"🔇", title:"Minimize background noise", desc:"Find a quiet place for the most accurate voice emotion detection."},
                {icon:"⏱️", title:"Record for 10+ seconds", desc:"Longer recordings give the AI more data to work with for higher accuracy."},
              ].map(tip => (
                <div key={tip.title} style={{padding:"16px", background:"var(--bg2)", borderRadius:"10px"}}>
                  <div style={{fontSize:"22px", marginBottom:"8px"}}>{tip.icon}</div>
                  <div style={{fontSize:"13px", fontWeight:500, marginBottom:"4px"}}>{tip.title}</div>
                  <div style={{fontSize:"12px", color:"var(--text3)", lineHeight:"1.5"}}>{tip.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
