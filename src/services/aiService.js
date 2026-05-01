// Enhanced AI Service — 12 emotion categories + depression/crisis detection
import * as faceapi from "face-api.js";
export const EMOTIONS = {
  happy:      { label: "Happy",      emoji: "😊", color: "#F59E0B", bg: "#FFFBEB", text: "#92400E" },
  sad:        { label: "Sad",        emoji: "😢", color: "#3B82F6", bg: "#EFF6FF", text: "#1E3A8A" },
  stress:     { label: "Stressed",   emoji: "😤", color: "#EF4444", bg: "#FEF2F2", text: "#7F1D1D" },
  anxiety:    { label: "Anxious",    emoji: "😰", color: "#8B5CF6", bg: "#F5F3FF", text: "#4C1D95" },
  anger:      { label: "Angry",      emoji: "😠", color: "#F97316", bg: "#FFF7ED", text: "#7C2D12" },
  grief:      { label: "Grieving",   emoji: "💔", color: "#6B7280", bg: "#F9FAFB", text: "#1F2937" },
  loneliness: { label: "Lonely",     emoji: "🌑", color: "#14B8A6", bg: "#F0FDFA", text: "#134E4A" },
  numbness:   { label: "Numb",       emoji: "😶", color: "#9CA3AF", bg: "#F3F4F6", text: "#374151" },
  burnout:    { label: "Burnt out",  emoji: "🔋", color: "#D97706", bg: "#FFFBEB", text: "#78350F" },
  hopeless:   { label: "Hopeless",   emoji: "🌫️", color: "#7C3AED", bg: "#F5F3FF", text: "#4C1D95" },
  overwhelmed:{ label: "Overwhelmed",emoji: "🌊", color: "#0EA5E9", bg: "#F0F9FF", text: "#0C4A6E" },
  neutral:    { label: "Neutral",    emoji: "😐", color: "#6B7280", bg: "#F3F4F6", text: "#374151" },
};

const EMOTION_RESPONSES = {
  happy: [
    "That's wonderful to hear! 🌟 Your positive energy is truly uplifting. What's been bringing you joy today?",
    "It sounds like you're in a great headspace — I love that for you. What's contributing to these good feelings?",
    "That's beautiful. Happiness is worth savoring. What made today feel special?",
  ],
  sad: [
    "I hear you, and I want you to know — sadness is a valid emotion. 💙 You don't have to be okay all the time. Would you like to talk about what's weighing on you?",
    "Thank you for trusting me with this. Feeling sad can be really heavy. I'm here without judgment — what's going on?",
    "It takes courage to acknowledge when we're not doing well. I'm right here with you. Can you tell me more?",
  ],
  stress: [
    "Stress can feel so consuming, especially when everything piles on at once. 🍃 Let's breathe first. Have you tried the 4-7-8 technique?",
    "I can sense you're carrying a lot. That's genuinely tough. Would a grounding exercise help, or would you rather talk it through?",
    "You're dealing with so much. It's okay to feel this — it means you care deeply. What feels most pressing right now?",
  ],
  anxiety: [
    "Anxiety makes everything feel uncertain and scary. 🌊 You're safe here. Let's try grounding — name 5 things you can see right now.",
    "I understand that anxious feeling — like your mind won't slow down. You're not alone. Box breathing: inhale 4... hold 4... exhale 4... hold 4.",
    "Anxiety is your nervous system trying to protect you. Let's work through this together. What is your anxiety focused on?",
  ],
  anger: [
    "Something really got under your skin — and that frustration is completely valid. 🔥 Would it help to vent, or explore what triggered this?",
    "Anger often has a root — a need unmet, or an injustice that stings. I'd like to understand what happened.",
    "I hear the frustration in your words. Let's give this feeling space first. How about a few slow breaths together?",
  ],
  grief: [
    "Grief is one of the heaviest emotions we carry. 💔 There's no timeline for it — your pain is real and it matters. I'm here to sit with you.",
    "Losing something or someone significant changes us. You don't have to hold this alone. Would you like to share what you're grieving?",
    "Grief comes in waves, and every wave is valid. I'm not going anywhere. Take whatever time you need — what's on your heart?",
  ],
  loneliness: [
    "Loneliness can feel invisible to others but so present inside. 🌑 I want you to know — this conversation is real, and I'm genuinely here with you.",
    "Feeling disconnected from others is painful in a quiet, persistent way. What's been making you feel most alone lately?",
    "You reached out, and that matters. Loneliness doesn't define you. Let's talk — what would connection look like for you right now?",
  ],
  numbness: [
    "Numbness often shows up when we've felt too much for too long. 😶 It's your mind's way of protecting you. How long have you been feeling this way?",
    "Feeling emotionally flat or disconnected is more common than people admit. It doesn't mean something is permanently wrong. What's been happening lately?",
    "Sometimes we go numb because the feelings underneath feel too overwhelming. I'm here to gently explore this with you, at your pace.",
  ],
  burnout: [
    "Burnout is real exhaustion — not laziness, not weakness. 🔋 Your body and mind are telling you something important. What's been draining you most?",
    "Running on empty for a long time takes a serious toll. You deserve rest, not more pushing through. What would true rest look like for you?",
    "Burnout often sneaks up gradually until everything feels pointless. That's your system asking for recovery, not failure. Let's talk about what's depleted you.",
  ],
  hopeless: [
    "Feeling hopeless can make everything seem permanent and dark. 🌫️ But feelings, even the heaviest ones, do shift. I'm deeply concerned and here for you. Can you tell me more?",
    "When hope feels absent, it's important to have support around you. You reached out — that matters a lot. What's been happening to bring you to this place?",
    "Hopelessness often tells us we've been in pain for too long without the right support. I want to make sure you're safe. Are you having any thoughts of hurting yourself?",
  ],
  overwhelmed: [
    "When everything hits at once, it can feel impossible to breathe. 🌊 Let's slow down together. What's the one thing weighing on you most right now?",
    "Overwhelm is your mind saying 'this is too much at once' — and that's valid. Let's try to untangle one thread at a time. What's happening?",
    "You don't have to process everything right now. Let's just focus on this moment together. What would make things feel even slightly more manageable?",
  ],
  neutral: [
    "Thanks for checking in. I'm here and ready to listen — how has your day been treating you?",
    "I appreciate you taking a moment to connect. How are you feeling inside, even if things seem calm on the surface?",
    "I'm glad you're here. Is there something specific you'd like to explore today, or would you just like some company?",
  ],
};

const CRISIS_RESPONSES = {
  1: "It sounds like you might be going through a difficult time. You don't have to carry this alone — I'm here to listen. Can you tell me more about what you're feeling?",
  2: "I'm genuinely concerned about how you're feeling right now. It's okay to not be okay, and it's brave to reach out. Would you feel comfortable sharing more? There are also trained counselors available 24/7.",
  3: "What you're feeling matters deeply — and so do you. I want to make sure you're safe. Please consider reaching out to iCall: 9152987821 or Vandrevala Foundation: 1860-2662-345. I'm right here with you.",
  4: "🚨 I'm very concerned about your safety right now. Your life has value and meaning. Please reach out immediately: **iCall: 9152987821** | **Vandrevala Foundation: 1860-2662-345** | **Emergency: 112**. Please make that call — you don't have to go through this alone.",
};

const THERAPY_SUGGESTIONS = {
  sad:         "Given how you're feeling, I'd recommend a **Gratitude Journal** — just 3 small things you're thankful for. Research shows this gently shifts focus over time.",
  stress:      "**Box Breathing** is incredibly effective for stress: inhale 4, hold 4, exhale 4, hold 4. Repeat 4 times. Want me to guide you through it?",
  anxiety:     "**Grounding** can interrupt anxiety: name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste. **Progressive Muscle Relaxation** also helps.",
  anger:       "**Physical movement** processes anger — even a 5-minute walk. Try writing what angered you on paper, then crumple and throw it. The physical release helps.",
  grief:       "**Grief journaling** — writing to the person or thing you've lost — can be healing. There's no right way to grieve. A **compassion meditation** might also help.",
  loneliness:  "Consider reaching out to one person today, even briefly. **Loving-kindness meditation** also helps build a sense of connection from within.",
  numbness:    "**Body scanning** — slowly noticing physical sensations — can gently reconnect you to feeling. Light exercise, cold water, or grounding textures can also help.",
  burnout:     "The most important thing right now is **rest without guilt**. Identify one thing you can temporarily let go of. **Nature walks** restore depleted mental energy.",
  hopeless:    "Please consider speaking with a professional — you deserve real support. In the meantime, **behavioral activation** (small, achievable actions) can gradually lift hopelessness.",
  overwhelmed: "**Task offloading** — writing everything down — removes it from your mental RAM. Then choose just ONE small next step. Nothing more.",
  happy:       "Keep nurturing this! **Savoring** — spending a few minutes consciously appreciating the feeling — amplifies positive emotions. Share it with someone you care about.",
};

const DEPRESSION_FOLLOW_UPS = {
  moderate: "Based on what you're sharing, I'd gently suggest speaking with a mental health professional. You deserve proper support — this isn't something you have to manage alone.",
  high: "What you're describing suggests you've been struggling significantly. Please consider reaching out to a counselor or therapist. iCall (9152987821) offers free, confidential support.",
  critical: "I'm genuinely concerned about your wellbeing. Please reach out to a mental health professional or crisis line today. iCall: 9152987821 | Vandrevala: 1860-2662-345.",
};

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function detectEmotion(text) {
  const lower = text.toLowerCase();
  if (/\b(kill myself|end my life|suicide|want to die|don't want to live)\b/.test(lower)) return "hopeless";
  if (/\b(hopeless|pointless|no reason|nothing matters|what's the point)\b/.test(lower)) return "hopeless";
  if (/\b(numb|empty|blank|disconnected|feel nothing|robot)\b/.test(lower)) return "numbness";
  if (/\b(burnout|burnt out|exhausted|depleted|drained|no energy left)\b/.test(lower)) return "burnout";
  if (/\b(grief|griev|loss|lost|died|death|miss them|mourn)\b/.test(lower)) return "grief";
  if (/\b(lonely|alone|isolated|no one|nobody|no friends|invisible)\b/.test(lower)) return "loneliness";
  if (/\b(overwhelm|too much|can't handle|drowning|buried|swamped)\b/.test(lower)) return "overwhelmed";
  if (/\b(happy|great|wonderful|joy|excited|love|amazing|fantastic|good|fantastic)\b/.test(lower)) return "happy";
  if (/\b(sad|cry|depress|hopeless|down|blue|unhappy)\b/.test(lower)) return "sad";
  if (/\b(stress|overwhelm|busy|pressure|deadline|exhaust|tense)\b/.test(lower)) return "stress";
  if (/\b(anxious|anxiety|worry|fear|panic|nervous|scared|dread)\b/.test(lower)) return "anxiety";
  if (/\b(angry|anger|frustrated|furious|annoyed|mad|hate|rage)\b/.test(lower)) return "anger";
  return "neutral";
}

export function detectCrisis(text) {
  const lower = text.toLowerCase();
  if (/\b(kill myself|end my life|suicide|don't want to live|want to die)\b/.test(lower)) return 4;
  if (/\b(self.?harm|hurt myself|can't go on|give up on life|no reason to live)\b/.test(lower)) return 3;
  if (/\b(hopeless|nothing matters|can't cope|breaking down|falling apart|no point)\b/.test(lower)) return 2;
  if (/\b(sad|depress|anxious|lonely|struggle|grief|numb|burnout)\b/.test(lower)) return 1;
  return 0;
}

export async function getAIResponse(userMessage, emotion, crisisLevel, messageHistory, moodLog) {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 1000 + Math.random() * 800));

  // Crisis takes priority
  if (crisisLevel >= 2) {
    const crisisMsg = CRISIS_RESPONSES[crisisLevel] || CRISIS_RESPONSES[2];
    let extra = "";
    if (moodLog && moodLog.length >= 3) {
      const recentSad = moodLog.filter(m => ["hopeless","sad","numbness","grief"].includes(m.emotion)).length;
      if (recentSad >= 2) extra = " I've also noticed you've been logging difficult emotions lately — please consider reaching out for professional support.";
    }
    return { text: crisisMsg + extra, crisisLevel, suggestion: null };
  }

  // Emotion-based response
  const responses = EMOTION_RESPONSES[emotion] || EMOTION_RESPONSES.neutral;
  let text = getRandomItem(responses);

  // Depression follow-up check based on mood log
  let suggestion = null;
  if (moodLog && moodLog.length >= 5) {
    const heavyEmotions = ["hopeless","sad","numbness","grief","burnout","loneliness"];
    const heavyCount = moodLog.slice(-7).filter(m => heavyEmotions.includes(m.emotion)).length;
    if (heavyCount >= 4) {
      suggestion = DEPRESSION_FOLLOW_UPS.high;
    } else if (heavyCount >= 2 && THERAPY_SUGGESTIONS[emotion]) {
      suggestion = THERAPY_SUGGESTIONS[emotion];
    }
  } else if (messageHistory.length > 2 && Math.random() > 0.5 && THERAPY_SUGGESTIONS[emotion]) {
    suggestion = THERAPY_SUGGESTIONS[emotion];
  }

  return { text, crisisLevel: 0, suggestion };
}

// ── PHQ-9 ──────────────────────────────────────────────────────────────────
export const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure",
  "Trouble concentrating on things, such as reading or watching TV",
  "Moving or speaking so slowly that others noticed, or being fidgety or restless",
  "Thoughts that you would be better off dead, or of hurting yourself",
];

export const PHQ9_OPTIONS = [
  { label: "Not at all",            score: 0, emoji: "😊" },
  { label: "Several days",          score: 1, emoji: "😐" },
  { label: "More than half the days", score: 2, emoji: "😔" },
  { label: "Nearly every day",      score: 3, emoji: "😢" },
];

export function computePHQScore(answers) {
  const total = Object.values(answers).reduce((s, v) => s + v, 0);
  if (total >= 20) return { total, maxScore:27, category:"critical", label:"Severe Depression",          color:"#C94B3A", description:"Your score indicates severe symptoms. Please speak with a mental health professional soon." };
  if (total >= 15) return { total, maxScore:27, category:"high",     label:"Moderately Severe Depression", color:"#F97316", description:"Your score suggests moderately severe symptoms. Professional support could be very beneficial." };
  if (total >= 10) return { total, maxScore:27, category:"moderate", label:"Moderate Depression",         color:"#F59E0B", description:"Your score indicates moderate symptoms. Therapy and lifestyle changes can make a real difference." };
  if (total >= 5)  return { total, maxScore:27, category:"low",      label:"Mild Depression",              color:"#10B981", description:"Your score suggests mild symptoms. Self-care, social connection, and monitoring are recommended." };
  return            { total, maxScore:27, category:"minimal",  label:"Minimal Depression",         color:"#2D7A5F", description:"Your responses suggest minimal depressive symptoms. Keep prioritizing self-care!" };
}

// ── GAD-7 (Anxiety) ────────────────────────────────────────────────────────
export const GAD7_QUESTIONS = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid, as if something awful might happen",
];

export const GAD7_OPTIONS = [
  { label: "Not at all",            score: 0, emoji: "😊" },
  { label: "Several days",          score: 1, emoji: "😐" },
  { label: "More than half the days", score: 2, emoji: "😔" },
  { label: "Nearly every day",      score: 3, emoji: "😢" },
];

export function computeGAD7Score(answers) {
  const total = Object.values(answers).reduce((s, v) => s + v, 0);
  if (total >= 15) return { total, maxScore:21, category:"severe",   label:"Severe Anxiety",   color:"#7C3AED", description:"Severe anxiety symptoms detected. Professional support is strongly recommended." };
  if (total >= 10) return { total, maxScore:21, category:"moderate", label:"Moderate Anxiety", color:"#8B5CF6", description:"Moderate anxiety symptoms. Therapy and anxiety management techniques can significantly help." };
  if (total >= 5)  return { total, maxScore:21, category:"mild",     label:"Mild Anxiety",     color:"#A78BFA", description:"Mild anxiety symptoms. Mindfulness, breathing exercises, and lifestyle changes can help." };
  return            { total, maxScore:21, category:"minimal", label:"Minimal Anxiety", color:"#2D7A5F", description:"Minimal anxiety symptoms. Keep monitoring and maintain healthy stress management habits." };
}

// ── MOOD LOG ───────────────────────────────────────────────────────────────
export const ALL_MOODS = [
  { key: "happy",       label: "Happy",       emoji: "😊", color: "#F59E0B" },
  { key: "sad",         label: "Sad",         emoji: "😢", color: "#3B82F6" },
  { key: "stress",      label: "Stressed",    emoji: "😤", color: "#EF4444" },
  { key: "anxiety",     label: "Anxious",     emoji: "😰", color: "#8B5CF6" },
  { key: "anger",       label: "Angry",       emoji: "😠", color: "#F97316" },
  { key: "grief",       label: "Grieving",    emoji: "💔", color: "#6B7280" },
  { key: "loneliness",  label: "Lonely",      emoji: "🌑", color: "#14B8A6" },
  { key: "numbness",    label: "Numb",        emoji: "😶", color: "#9CA3AF" },
  { key: "burnout",     label: "Burnt out",   emoji: "🔋", color: "#D97706" },
  { key: "hopeless",    label: "Hopeless",    emoji: "🌫️", color: "#7C3AED" },
  { key: "overwhelmed", label: "Overwhelmed", emoji: "🌊", color: "#0EA5E9" },
  { key: "neutral",     label: "Neutral",     emoji: "😐", color: "#6B7280" },
];

export function getTherapyRecommendations(emotion, depressionCategory) {
  const recs = [
    { id:"breathing",    name:"Box Breathing",         icon:"🫧", desc:"Reduces stress and anxiety within minutes using a simple breathing pattern.", duration:"5–10 min",  priority: (emotion==="stress"||emotion==="anxiety"||emotion==="overwhelmed") ? 1 : 3 },
    { id:"mindfulness",  name:"Mindfulness Meditation",icon:"🧘", desc:"Guided present-moment awareness to calm a racing mind and restore balance.",   duration:"10–20 min", priority: (emotion==="anxiety"||emotion==="numbness"||emotion==="burnout") ? 1 : 2 },
    { id:"cbt",          name:"CBT Thought Record",    icon:"📋", desc:"Identify and challenge negative thought patterns with cognitive restructuring.", duration:"15–30 min", priority: (depressionCategory==="moderate"||depressionCategory==="high"||emotion==="hopeless") ? 1 : 3 },
    { id:"journal",      name:"Expressive Journaling", icon:"📓", desc:"Write freely about your emotions to process and release what's weighing on you.",duration:"10–20 min", priority: (emotion==="sad"||emotion==="grief"||emotion==="anger") ? 1 : 2 },
    { id:"grounding",    name:"5-4-3-2-1 Grounding",  icon:"🌱", desc:"A sensory grounding technique to bring you back to the present moment.",        duration:"3–5 min",   priority: (emotion==="anxiety"||emotion==="overwhelmed"||emotion==="numbness") ? 1 : 3 },
    { id:"gratitude",    name:"Gratitude Practice",    icon:"🙏", desc:"Train your brain to notice the good by listing 3 things you're grateful for.",  duration:"5 min",     priority: (emotion==="sad"||emotion==="hopeless"||emotion==="loneliness") ? 1 : 3 },
  ];
  return recs.sort((a, b) => a.priority - b.priority);
}
  // Map face-api's 7 expressions → your 12 MindEase emotions
export const FACE_TO_EMOTION = {
  happy:     "happy",
  sad:       "sad",
  angry:     "anger",
  fearful:   "anxiety",
  disgusted: "numbness",
  surprised: "overwhelmed",
  neutral:   "neutral",
};

export async function loadFaceModels() {
  const MODEL_URL = "/models";
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
  ]);
}

export async function detectFaceEmotion(videoElement) {
  const result = await faceapi
    .detectSingleFace(videoElement, new faceapi.TinyFaceDetectorOptions())
    .withFaceExpressions();
  if (!result) return null;
  // Get the highest-scoring expression
  const top = Object.entries(result.expressions)
    .sort((a, b) => b[1] - a[1])[0];
  return {
    faceEmotion: top[0],                        // e.g. "happy"
    mindEaseEmotion: FACE_TO_EMOTION[top[0]],   // e.g. "happy"
    scores: result.expressions,                  // all 7 confidence scores
    confidence: top[1],                          // 0–1
  };
}