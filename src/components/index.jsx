import { useApp } from "../context/AppContext";

const NAV_ITEMS = [
  {id:"chat",          icon:"💬", label:"AI Chat"},
  {id:"voice",         icon:"🎙️", label:"Voice Analysis"},
  {id:"face",          icon:"📷", label:"Face Detection"},   // ← ADD THIS LINE
  {id:"screening",     icon:"📋", label:"Screening"},
  {id:"dashboard",     icon:"📊", label:"Dashboard"},
  {id:"therapy",       icon:"🌿", label:"Therapy"},
  {id:"notifications", icon:"🔔", label:"Notifications", badge:true},
  {id:"settings",      icon:"⚙️", label:"Settings"},
];

export function Sidebar() {
  const { currentPage, setCurrentPage, user, logout, unreadCount } = useApp();
  const initials = user?.name
    ? user.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2)
    : "U";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">🌱</div>
          <span className="logo-text">MindEase</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>
        {NAV_ITEMS.map(item => (
          <button key={item.id} className={`nav-item ${currentPage===item.id?"active":""}`}
            onClick={() => setCurrentPage(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-card" onClick={logout} title="Click to sign out">
          <div className="user-avatar">{initials}</div>
          <div style={{flex:1, minWidth:0}}>
            <div className="user-name">{user?.name||"Guest"}</div>
            <div className="user-status">Sign out</div>
          </div>
          <span style={{color:"var(--text3)"}}>→</span>
        </div>
      </div>
    </aside>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id}
          className={`toast ${toast.type==="crisis"?"crisis-toast":toast.type==="success"?"success-toast":""}`}
          onClick={() => removeToast(toast.id)}>
          <span className="toast-icon">{toast.icon||"💬"}</span>
          <div className="toast-text">
            <div className="toast-title">{toast.title}</div>
            {toast.message && <div className="toast-msg">{toast.message}</div>}
          </div>
          <button onClick={e=>{e.stopPropagation();removeToast(toast.id);}}
            style={{background:"none",border:"none",cursor:"pointer",fontSize:"16px",color:"var(--text3)",padding:"0 0 0 4px"}}>×</button>
        </div>
      ))}
    </div>
  );
}
