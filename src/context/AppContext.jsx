import { createContext, useContext, useState, useCallback } from "react";
import { detectEmotion, detectCrisis } from "../services/aiService";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentPage, setCurrentPage] = useState("chat");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [toasts, setToasts] = useState([]);

  const [notifications, setNotifications] = useState([
    { id:"n1", type:"checkin",  title:"Daily Check-In",   body:"Good morning! How are you feeling today?",                     time:"2 min ago",  unread:true  },
    { id:"n2", type:"progress", title:"Weekly Progress",  body:"Your mood has been tracked for 7 days. View your insights!",  time:"1 hr ago",   unread:true  },
    { id:"n3", type:"therapy",  title:"Therapy Reminder", body:"Time for your breathing exercise. Just 5 minutes can shift your day.", time:"3 hr ago", unread:false },
    { id:"n4", type:"mood",     title:"Mood Log Reminder",body:"Don't forget to log your mood today.",                          time:"Yesterday",  unread:false },
  ]);

  const [chatMessages, setChatMessages] = useState([
    {
      id:"m0", role:"ai",
      text:"Hello 🌿 I'm Aria, your mental wellness companion. I'm here to listen, support, and guide you — no judgment, no rush. How are you feeling right now? You can share what's on your mind, or use the mood buttons below to tell me quickly.",
      time: new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}),
      emotion: null,
    },
  ]);

  const [moodLog, setMoodLog] = useState([]); // {emotion, intensity, time, note}

  const [moodHistory] = useState([
    {day:"Mon", mood:6, stress:4, anxiety:3},
    {day:"Tue", mood:5, stress:7, anxiety:5},
    {day:"Wed", mood:7, stress:5, anxiety:4},
    {day:"Thu", mood:4, stress:8, anxiety:7},
    {day:"Fri", mood:6, stress:6, anxiety:5},
    {day:"Sat", mood:8, stress:3, anxiety:2},
    {day:"Sun", mood:7, stress:4, anxiety:3},
  ]);

  const [phqAnswers, setPhqAnswers] = useState({});
  const [phqComplete, setPhqComplete] = useState(false);
  const [depressionScore, setDepressionScore] = useState(null);
  const [gad7Answers, setGad7Answers] = useState({});
  const [gad7Complete, setGad7Complete] = useState(false);
  const [anxietyScore, setAnxietyScore] = useState(null);
  const [currentEmotion, setCurrentEmotion] = useState("neutral");
  const [notifSettings, setNotifSettings] = useState({
    dailyCheckin:true, moodReminder:true, therapyReminder:true,
    crisisAlerts:true, progressUpdates:true, pushNotifications:false,
  });

  const addToast = useCallback((toast) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, {id, ...toast}]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications(prev => [{id:Date.now().toString(), ...notif}, ...prev]);
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({...n, unread:false})));
  }, []);

  const logMood = useCallback((entry) => {
    setMoodLog(prev => [...prev, {id:Date.now().toString(), time:new Date().toISOString(), ...entry}]);
  }, []);

  const login = useCallback((userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    addToast({ type:"success", icon:"🌿", title:"Welcome back!", message:`Good to see you, ${userData.name}.` });
  }, [addToast]);

  const logout = useCallback(() => {
    setUser(null); setIsLoggedIn(false); setCurrentPage("chat");
  }, []);

  const value = {
    currentPage, setCurrentPage,
    isLoggedIn, login, logout,
    user, setUser,
    toasts, addToast, removeToast,
    notifications, addNotification, markAllRead,
    chatMessages, setChatMessages,
    moodHistory,
    moodLog, logMood,
    phqAnswers, setPhqAnswers,
    phqComplete, setPhqComplete,
    depressionScore, setDepressionScore,
    gad7Answers, setGad7Answers,
    gad7Complete, setGad7Complete,
    anxietyScore, setAnxietyScore,
    currentEmotion, setCurrentEmotion,
    notifSettings, setNotifSettings,
    detectEmotion,
    detectCrisis,
    unreadCount: notifications.filter(n => n.unread).length,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
