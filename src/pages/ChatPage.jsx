import { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { getAIResponse, EMOTIONS, ALL_MOODS } from "../services/aiService";

function formatTime() {
  return new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
}

function boldText(text) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
  );
}

export default function ChatPage() {
  const {
    chatMessages, setChatMessages,
    detectEmotion, detectCrisis,
    currentEmotion, setCurrentEmotion,
    addToast, addNotification,
    moodLog, logMood,
  } = useApp();

  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeCrisisLevel, setActiveCrisisLevel] = useState(0);
  const [showMoodLog, setShowMoodLog] = useState(false);
  const [moodLogNote, setMoodLogNote] = useState("");
  const [moodLogIntensity, setMoodLogIntensity] = useState(5);
  const [selectedMoodForLog, setSelectedMoodForLog] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({behavior:"smooth"});
  }, [chatMessages, isTyping]);

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  async function handleSend(overrideText) {
    const text = (overrideText || inputText).trim();
    if (!text || isTyping) return;

    const emotion = detectEmotion(text);
    const crisis = detectCrisis(text);
    setCurrentEmotion(emotion);
    setActiveCrisisLevel(crisis);
    setInputText("");

    const userMsg = { id:Date.now().toString(), role:"user", text, time:formatTime(), emotion };
    setChatMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    if (crisis >= 3) {
      addToast({ type:"crisis", icon:"🚨", title:"Crisis Detected", message:"Emergency resources are available. You are not alone." });
      addNotification({ type:"crisis", title:"Crisis Alert — You Matter", body:"We detected distress. Please reach out to a crisis line.", time:"Just now", unread:true });
    }

    try {
      const response = await getAIResponse(text, emotion, crisis, chatMessages, moodLog);
      setIsTyping(false);
      setChatMessages(prev => [...prev, {
        id:(Date.now()+1).toString(), role:"ai",
        text:response.text, time:formatTime(), emotion:null,
        crisisLevel:response.crisisLevel, suggestion:response.suggestion,
      }]);
    } catch {
      setIsTyping(false);
      setChatMessages(prev => [...prev, {
        id:(Date.now()+1).toString(), role:"ai",
        text:"I'm sorry, I had trouble responding. Please try again.",
        time:formatTime(), emotion:null,
      }]);
    }
  }

  function handleMoodQuickLog(moodKey) {
    setSelectedMoodForLog(moodKey);
    setShowMoodLog(true);
  }

  function submitMoodLog() {
    if (!selectedMoodForLog) return;
    const mood = ALL_MOODS.find(m => m.key === selectedMoodForLog);
    logMood({ emotion:selectedMoodForLog, intensity:moodLogIntensity, note:moodLogNote });
    setCurrentEmotion(selectedMoodForLog);
    addToast({ icon:mood.emoji, title:`Mood logged: ${mood.label}`, message:`Intensity ${moodLogIntensity}/10`, type:"success" });

    // Send a message to chat about the mood
    const msg = `I'm feeling ${mood.label.toLowerCase()} right now (intensity: ${moodLogIntensity}/10)${moodLogNote ? `. ${moodLogNote}` : "."}`;
    setShowMoodLog(false);
    setMoodLogNote("");
    setMoodLogIntensity(5);
    setSelectedMoodForLog(null);
    handleSend(msg);
  }

  const emotionInfo = EMOTIONS[currentEmotion] || EMOTIONS.neutral;

  return (
    <div style={{height:"100vh", display:"flex", flexDirection:"column", background:"var(--bg3)"}}>
      {/* Header */}
      <div className="chat-header">
        <div className="chat-ai-avatar">🌿</div>
        <div style={{flex:1}}>
          <div style={{fontWeight:500, color:"var(--text)", fontSize:"15px"}}>Aria</div>
          <div style={{fontSize:"11px", color:"var(--sage)"}}>● AI Wellness Companion</div>
        </div>
        <div style={{display:"flex", alignItems:"center", gap:"8px"}}>
          <span style={{fontSize:"11px", color:"var(--text3)"}}>Current emotion:</span>
          <span className={`emotion-chip emotion-${currentEmotion}`} style={{backgroundColor:emotionInfo.bg, color:emotionInfo.text}}>
            {emotionInfo.emoji} {emotionInfo.label}
          </span>
        </div>
        <div style={{fontSize:"11px", color:"var(--text3)", marginLeft:"8px"}}>
          {moodLog.length} logs today
        </div>
      </div>

      {/* Crisis Banner */}
      {activeCrisisLevel >= 2 && (
        <div className="crisis-banner">
          <div className="crisis-icon">🚨</div>
          <div>
            <div className="crisis-title">We're Here For You</div>
            <div className="crisis-text">
              {activeCrisisLevel >= 4
                ? "Please reach out to emergency services or a crisis line immediately."
                : "If you're struggling, please know that help is available right now."}
            </div>
            <div className="crisis-actions">
              <a href="tel:9152987821" className="btn btn-danger">📞 iCall: 9152987821</a>
              <a href="tel:18602662345" className="btn btn-secondary">📞 Vandrevala: 1860-266-2345</a>
              {activeCrisisLevel >= 4 && <a href="tel:112" className="btn btn-danger">🚑 Emergency: 112</a>}
            </div>
          </div>
        </div>
      )}

      {/* Mood Log Modal */}
      {showMoodLog && (
        <div style={{position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center"}}>
          <div style={{background:"var(--bg)", borderRadius:"16px", padding:"24px", width:"380px", boxShadow:"0 20px 60px rgba(0,0,0,0.2)"}}>
            <div style={{fontSize:"18px", fontWeight:500, marginBottom:"4px"}}>Log Your Mood</div>
            <div style={{fontSize:"12px", color:"var(--text3)", marginBottom:"18px"}}>How would you describe this feeling?</div>

            <div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"8px", marginBottom:"18px"}}>
              {ALL_MOODS.map(m => (
                <button key={m.key} onClick={() => setSelectedMoodForLog(m.key)} style={{
                  padding:"10px 6px", borderRadius:"10px", border:`2px solid ${selectedMoodForLog===m.key ? m.color : "var(--border)"}`,
                  background: selectedMoodForLog===m.key ? m.color+"20" : "var(--bg2)",
                  cursor:"pointer", textAlign:"center", transition:"all 0.15s"
                }}>
                  <div style={{fontSize:"20px"}}>{m.emoji}</div>
                  <div style={{fontSize:"10px", marginTop:"3px", color:"var(--text2)", fontWeight:selectedMoodForLog===m.key?500:400}}>{m.label}</div>
                </button>
              ))}
            </div>

            <div style={{marginBottom:"14px"}}>
              <div style={{fontSize:"12px", color:"var(--text2)", marginBottom:"6px", fontWeight:500}}>Intensity: {moodLogIntensity}/10</div>
              <input type="range" min="1" max="10" value={moodLogIntensity}
                onChange={e => setMoodLogIntensity(Number(e.target.value))}
                className="intensity-slider" style={{width:"100%"}} />
              <div style={{display:"flex", justifyContent:"space-between", fontSize:"10px", color:"var(--text3)", marginTop:"3px"}}>
                <span>Mild</span><span>Moderate</span><span>Intense</span>
              </div>
            </div>

            <div className="form-group" style={{marginBottom:"16px"}}>
              <label className="form-label">Add a note (optional)</label>
              <input className="form-input" placeholder="What triggered this feeling?" value={moodLogNote}
                onChange={e => setMoodLogNote(e.target.value)} />
            </div>

            <div style={{display:"flex", gap:"8px"}}>
              <button className="btn" style={{flex:1}} onClick={() => {setShowMoodLog(false); setSelectedMoodForLog(null);}}>Cancel</button>
              <button className="btn btn-primary" style={{flex:2}} onClick={submitMoodLog} disabled={!selectedMoodForLog}>
                Log & Share with Aria
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="chat-messages" style={{flex:1, overflowY:"auto"}}>
        {chatMessages.map(msg => (
          <div key={msg.id} className={`msg-row ${msg.role==="user"?"user":""}`}>
            <div className={`msg-avatar ${msg.role==="ai"?"ai":"user-msg"}`}>
              {msg.role==="ai" ? "🌿" : (msg.role==="user" ? "U" : "U")}
            </div>
            <div style={{maxWidth:"480px"}}>
              <div className={`msg-bubble ${msg.role}`}>
                {boldText(msg.text)}
                {msg.suggestion && (
                  <div className="suggestion-box">
                    <strong>💡 Suggestion:</strong><br />{boldText(msg.suggestion)}
                  </div>
                )}
              </div>
              <div className="msg-time">{msg.time}</div>
              {msg.role==="user" && msg.emotion && msg.emotion !== "neutral" && (
                <div style={{textAlign:"right", marginTop:"3px"}}>
                  <span className={`emotion-chip emotion-${msg.emotion}`} style={{fontSize:"10px", padding:"2px 8px"}}>
                    {EMOTIONS[msg.emotion]?.emoji} {EMOTIONS[msg.emotion]?.label}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="msg-row">
            <div className="msg-avatar ai">🌿</div>
            <div>
              <div className="typing-indicator">
                <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
              </div>
              <div className="msg-time">Aria is typing...</div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Mood Quick Log Bar */}
      <div className="mood-quick-log">
        <span className="mood-log-label">LOG MOOD:</span>
        {ALL_MOODS.slice(0,9).map(m => (
          <button key={m.key} className={`mood-btn ${m.key}`} onClick={() => handleMoodQuickLog(m.key)}>
            {m.emoji} {m.label}
          </button>
        ))}
        <button className="btn btn-secondary" style={{fontSize:"11px", padding:"4px 10px", marginLeft:"auto"}}
          onClick={() => setShowMoodLog(true)}>
          + More
        </button>
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-tools">
          {[
            {label:"😊 I feel happy", text:"I'm feeling happy and good today"},
            {label:"😢 I feel sad", text:"I'm feeling really sad right now"},
            {label:"😰 I'm anxious", text:"I'm feeling very anxious and worried"},
            {label:"😤 I'm stressed", text:"I'm feeling overwhelmed with stress"},
            {label:"💔 I'm grieving", text:"I'm going through grief right now"},
            {label:"🌑 I feel lonely", text:"I've been feeling very lonely lately"},
            {label:"🔋 I'm burnt out", text:"I'm completely burnt out and exhausted"},
            {label:"😶 I feel numb", text:"I feel emotionally numb and disconnected"},
          ].map(chip => (
            <button key={chip.label} className="chat-tool-btn" onClick={() => setInputText(chip.text)}>
              {chip.label}
            </button>
          ))}
        </div>
        <div className="chat-input-row">
          <textarea
            className="chat-input-field"
            placeholder="Share what's on your mind... (Enter to send, Shift+Enter for new line)"
            value={inputText}
            onChange={e => {
              setInputText(e.target.value);
              e.target.style.height = "44px";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button className="chat-send-btn" onClick={() => handleSend()} disabled={!inputText.trim() || isTyping}>➤</button>
        </div>
      </div>
    </div>
  );
}
