import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function AuthPage() {
  const { login } = useApp();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({name:"", email:"", password:""});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm(prev => ({...prev, [e.target.name]:e.target.value}));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email||!form.password) { setError("Please fill in all required fields."); return; }
    if (mode==="signup"&&!form.name) { setError("Please enter your name."); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    login({ name:form.name||form.email.split("@")[0], email:form.email, id:Date.now().toString() });
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-left">
        <div className="auth-left-content">
          <div style={{fontSize:"40px"}}>🌿</div>
          <h1 className="auth-left-title">Your mental health<br/><em>matters deeply</em></h1>
          <p className="auth-left-desc">
            MindEase uses AI to help you understand your emotions, track your mental wellness journey,
            and access personalized therapeutic support.
          </p>
          <ul className="auth-features">
            {[
              ["🧠","12-category emotion detection"],
              ["📋","PHQ-9 depression screening"],
              ["🧠","GAD-7 anxiety screening"],
              ["📊","Real-time mood analytics"],
              ["🚨","24/7 crisis detection & support"],
              ["🌱","6 guided therapy exercises"],
            ].map(([icon, text]) => (
              <li key={text}>
                <div className="auth-feat-icon">{icon}</div>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-brand">
          <div className="auth-logo-icon">🌱</div>
          <div className="auth-brand-name">MindEase</div>
          <div className="auth-brand-tagline">Your AI Wellness Companion</div>
        </div>

        <div className="auth-title">{mode==="login"?"Welcome back":"Get started"}</div>
        <div className="auth-subtitle">
          {mode==="login"?"Sign in to continue your wellness journey":"Create your account — it's free"}
        </div>

        <form onSubmit={handleSubmit}>
          {mode==="signup" && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" name="name" type="text" placeholder="Alex Johnson" value={form.name} onChange={handleChange}/>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange}/>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange}/>
          </div>
          {error && <div style={{color:"var(--rose)", fontSize:"12px", marginBottom:"12px"}}>⚠️ {error}</div>}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{width:"100%", padding:"12px"}}>
            {loading?"Please wait...":mode==="login"?"Sign In":"Create Account"}
          </button>
        </form>

        <div className="auth-divider"><span>or</span></div>
        <button className="btn" style={{width:"100%", padding:"11px"}}
          onClick={() => login({name:"Demo User", email:"demo@mindease.io", id:"demo"})}>
          🎯 Continue with Demo
        </button>

        <div className="auth-footer">
          {mode==="login" ? (
            <>Don't have an account? <span className="auth-link" onClick={()=>setMode("signup")}>Sign up</span></>
          ) : (
            <>Already have an account? <span className="auth-link" onClick={()=>setMode("login")}>Sign in</span></>
          )}
        </div>
      </div>
    </div>
  );
}
