import { useApp } from "../context/AppContext";

const NOTIF_ICONS = {
  checkin:  {icon:"🌅", cls:"checkin"},
  crisis:   {icon:"🚨", cls:"crisis"},
  progress: {icon:"📈", cls:"progress"},
  therapy:  {icon:"🌿", cls:"therapy"},
  mood:     {icon:"🎭", cls:"mood"},
};

export default function NotificationsPage() {
  const { notifications, markAllRead, unreadCount, addNotification, addToast } = useApp();

  function sendTest() {
    addNotification({ type:"checkin", title:"Daily Check-In", body:"How are you feeling right now? Take a moment to check in with yourself.", time:"Just now", unread:true });
    addToast({icon:"🔔", title:"Test notification sent!", type:"success"});
  }

  const unread = notifications.filter(n => n.unread);
  const read   = notifications.filter(n => !n.unread);

  const renderItem = (n, isUnread) => {
    const meta = NOTIF_ICONS[n.type] || NOTIF_ICONS.checkin;
    return (
      <div key={n.id} className={`notification-item ${isUnread?"unread":""}`}>
        <div className={`notif-icon ${meta.cls}`}>{meta.icon}</div>
        <div className="notif-content">
          <div className="notif-title" style={isUnread?{}:{color:"var(--text2)"}}>{n.title}</div>
          <div className="notif-body">{n.body}</div>
          {n.type==="crisis" && (
            <div style={{marginTop:"8px", display:"flex", gap:"6px"}}>
              <a href="tel:9152987821" className="btn btn-danger">📞 Crisis Line</a>
              <a href="tel:112" className="btn btn-secondary">🚑 Emergency</a>
            </div>
          )}
        </div>
        <div className="notif-time">{n.time}</div>
      </div>
    );
  };

  return (
    <>
      <div className="page-header">
        <div style={{display:"flex", alignItems:"center", justifyContent:"space-between"}}>
          <div>
            <h1 className="page-title">Notifications</h1>
            <p className="page-subtitle">{unreadCount} unread · Alerts, reminders & updates</p>
          </div>
          <div style={{display:"flex", gap:"8px"}}>
            {unreadCount > 0 && <button className="btn btn-secondary" onClick={markAllRead}>✓ Mark all read</button>}
            <button className="btn btn-ghost" onClick={sendTest}>🔔 Test</button>
          </div>
        </div>
      </div>
      <div className="page-body">
        {unread.length > 0 && (
          <div style={{marginBottom:"20px"}}>
            <div style={{fontSize:"10px", fontWeight:500, textTransform:"uppercase", letterSpacing:"1.2px", color:"var(--text3)", marginBottom:"10px"}}>
              Unread ({unread.length})
            </div>
            <div style={{display:"flex", flexDirection:"column", gap:"8px"}}>
              {unread.map(n => renderItem(n, true))}
            </div>
          </div>
        )}
        {read.length > 0 && (
          <div>
            <div style={{fontSize:"10px", fontWeight:500, textTransform:"uppercase", letterSpacing:"1.2px", color:"var(--text3)", marginBottom:"10px"}}>Earlier</div>
            <div style={{display:"flex", flexDirection:"column", gap:"8px"}}>
              {read.map(n => renderItem(n, false))}
            </div>
          </div>
        )}
        {notifications.length === 0 && (
          <div style={{textAlign:"center", padding:"60px 0", color:"var(--text3)"}}>
            <div style={{fontSize:"40px", marginBottom:"10px"}}>🔕</div>
            <div style={{fontSize:"15px", fontWeight:500, marginBottom:"6px"}}>All caught up!</div>
            <div style={{fontSize:"13px"}}>No notifications yet.</div>
          </div>
        )}
      </div>
    </>
  );
}
