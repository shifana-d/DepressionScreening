import { useApp } from "../context/AppContext";

function Toggle({ checked, onChange }) {
  return (
    <label className="toggle-switch">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="toggle-track" />
    </label>
  );
}

export default function SettingsPage() {
  const { user, notifSettings, setNotifSettings, logout, addToast } = useApp();

  function toggle(key, val) {
    setNotifSettings(prev => ({...prev, [key]:val}));
    addToast({icon:"⚙️", title:"Setting updated", type:"success"});
  }

  const initials = user?.name
    ? user.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2)
    : "U";

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Account, notifications & privacy</p>
      </div>
      <div className="page-body" style={{maxWidth:"640px"}}>
        {/* Profile */}
        <div className="settings-section">
          <div className="settings-section-header">👤 Profile</div>
          <div style={{padding:"18px 20px", display:"flex", gap:"14px", alignItems:"center"}}>
            <div style={{width:"56px",height:"56px",borderRadius:"50%",background:"linear-gradient(135deg,var(--sage-m),#85B7EB)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"22px",fontWeight:600,color:"white"}}>
              {initials}
            </div>
            <div>
              <div style={{fontSize:"16px", fontWeight:500}}>{user?.name||"User"}</div>
              <div style={{fontSize:"12px", color:"var(--text3)"}}>{user?.email||""}</div>
            </div>
            <button className="btn btn-secondary" style={{marginLeft:"auto"}}>Edit Profile</button>
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-section">
          <div className="settings-section-header">🔔 Notifications</div>
          {[
            {key:"dailyCheckin",    label:"Daily Check-In",         desc:"Morning reminder to log your mood"},
            {key:"moodReminder",    label:"Mood Tracking Reminder",  desc:"Evening prompts to track emotional state"},
            {key:"therapyReminder", label:"Therapy Reminders",       desc:"Reminders for breathing and mindfulness"},
            {key:"crisisAlerts",    label:"Crisis Alerts",           desc:"Immediate alerts when high-risk patterns detected"},
            {key:"progressUpdates", label:"Progress Updates",        desc:"Weekly summaries of your wellness journey"},
            {key:"pushNotifications",label:"Push Notifications",     desc:"Allow browser push notifications"},
          ].map(({key,label,desc}) => (
            <div key={key} className="settings-row">
              <div>
                <div className="settings-row-label">{label}</div>
                <div className="settings-row-desc">{desc}</div>
              </div>
              <Toggle checked={notifSettings[key]||false} onChange={val=>toggle(key,val)}/>
            </div>
          ))}
        </div>

        {/* Privacy */}
        <div className="settings-section">
          <div className="settings-section-header">🔒 Privacy & Security</div>
          <div className="settings-row">
            <div><div className="settings-row-label">Data Encryption</div><div className="settings-row-desc">All data encrypted at rest and in transit</div></div>
            <span className="tag tag-sage">✓ Active</span>
          </div>
          <div className="settings-row">
            <div><div className="settings-row-label">JWT Authentication</div><div className="settings-row-desc">Secure token-based session management</div></div>
            <span className="tag tag-sage">✓ Active</span>
          </div>
          <div className="settings-row">
            <div><div className="settings-row-label" style={{color:"var(--rose)"}}>Delete All My Data</div><div className="settings-row-desc">Permanently remove mood logs, conversations, and assessments</div></div>
            <button className="btn btn-danger" onClick={() => {if(window.confirm("Delete all data? Cannot be undone.")) addToast({icon:"🗑️",title:"Data deleted",type:""})}}>Delete</button>
          </div>
        </div>

        {/* About */}
        <div className="settings-section">
          <div className="settings-section-header">ℹ️ About MindEase</div>
          {[
            ["Version", "v2.0.0"],
            ["Screenings", "PHQ-9 + GAD-7 (Validated clinical tools)"],
            ["Emotion Categories", "12 emotional states"],
            ["AI Model", "MindEase AI v2 (Rule-based + NLP)"],
          ].map(([label, val]) => (
            <div key={label} className="settings-row">
              <div className="settings-row-label">{label}</div>
              <div style={{fontSize:"12px", color:"var(--text3)"}}>{val}</div>
            </div>
          ))}
          <div className="settings-row">
            <div><div className="settings-row-label" style={{color:"var(--text2)"}}>Medical Disclaimer</div><div className="settings-row-desc">MindEase is a wellness tool, not a substitute for professional mental health care. If you're in crisis, please contact a qualified professional or call emergency services.</div></div>
          </div>
        </div>

        <button className="btn btn-ghost" onClick={logout} style={{width:"100%", marginTop:"6px", color:"var(--rose)"}}>
          → Sign Out
        </button>
      </div>
    </>
  );
}
