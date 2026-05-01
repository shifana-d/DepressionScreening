import { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { loadFaceModels, detectFaceEmotion, FACE_TO_EMOTION, EMOTIONS } from "../services/aiService";
import * as faceapi from "face-api.js";
export default function FacePage() {
  const { setCurrentEmotion, logMood, addToast } = useApp();
  const videoRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | loading | active | error
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const intervalRef = useRef(null);

  async function startCamera() {
    setStatus("loading");
    try {
      await loadFaceModels();
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus("active");
      addToast({ icon: "📷", title: "Camera ready", message: "Click Scan to detect your emotion.", type: "" });
    } catch (err) {
      setStatus("error");
      addToast({ icon: "⚠️", title: "Camera error", message: err.message, type: "" });
    }
  }

  async function scan() {
    if (!videoRef.current || isScanning) return;
    setIsScanning(true);
    const detection = await detectFaceEmotion(videoRef.current);
    setIsScanning(false);
    if (!detection) {
      addToast({ icon: "🔍", title: "No face detected", message: "Make sure your face is visible and well-lit.", type: "" });
      return;
    }
    setResult(detection);
    setCurrentEmotion(detection.mindEaseEmotion);
    logMood({ emotion: detection.mindEaseEmotion, intensity: Math.round(detection.confidence * 10), note: "Detected via face scan" });
    addToast({ icon: EMOTIONS[detection.mindEaseEmotion]?.emoji, title: `Detected: ${EMOTIONS[detection.mindEaseEmotion]?.label}`, message: `Confidence: ${Math.round(detection.confidence * 100)}%`, type: "success" });
  }

  // Optional: continuous scanning every 3 seconds
  function toggleContinuous() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    } else {
      intervalRef.current = setInterval(scan, 3000);
    }
  }

  useEffect(() => () => {
    clearInterval(intervalRef.current);
    videoRef.current?.srcObject?.getTracks().forEach(t => t.stop());
  }, []);

  const ei = result ? EMOTIONS[result.mindEaseEmotion] : null;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Face Emotion Detection</h1>
        <p className="page-subtitle">Real-time emotion recognition via your webcam</p>
      </div>
      <div className="page-body">
        <div className="grid-2" style={{ alignItems: "start" }}>

          {/* Camera panel */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Live Camera</div>
            </div>
            <div className="card-body" style={{ textAlign: "center" }}>
              <div style={{ position: "relative", background: "var(--bg3)", borderRadius: "10px", overflow: "hidden", marginBottom: "16px", aspectRatio: "4/3" }}>
                <video ref={videoRef} style={{ width: "100%", height: "100%", objectFit: "cover", display: status === "active" ? "block" : "none" }} muted playsInline />
                {status !== "active" && (
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text3)" }}>
                    <div style={{ fontSize: "40px", marginBottom: "10px" }}>📷</div>
                    <div style={{ fontSize: "13px" }}>{status === "loading" ? "Loading models..." : status === "error" ? "Camera access denied" : "Camera not started"}</div>
                  </div>
                )}
              </div>

              {status === "idle" && <button className="btn btn-primary" style={{ width: "100%" }} onClick={startCamera}>Start Camera</button>}
              {status === "loading" && <button className="btn" disabled style={{ width: "100%" }}>Loading face models...</button>}
              {status === "active" && (
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="btn btn-primary" style={{ flex: 2 }} onClick={scan} disabled={isScanning}>
                    {isScanning ? "Scanning..." : "📸 Scan Now"}
                  </button>
                  <button className="btn" style={{ flex: 1 }} onClick={toggleContinuous}>
                    {intervalRef.current ? "⏹ Stop Auto" : "🔄 Auto Scan"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Result panel */}
          <div className="card">
            <div className="card-header"><div className="card-title">Detection Result</div></div>
            <div className="card-body">
              {!result ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text3)" }}>
                  <div style={{ fontSize: "40px", marginBottom: "10px" }}>😶</div>
                  <div>Start camera and scan to detect your emotion</div>
                </div>
              ) : (
                <div>
                  <div style={{ background: "var(--sage-l)", borderRadius: "12px", padding: "20px", textAlign: "center", marginBottom: "20px" }}>
                    <div style={{ fontSize: "48px" }}>{ei?.emoji}</div>
                    <div style={{ fontSize: "20px", fontWeight: 500, marginTop: "8px" }}>{ei?.label}</div>
                    <div style={{ fontSize: "12px", color: "var(--text3)", marginTop: "4px" }}>
                      Confidence: {Math.round(result.confidence * 100)}%
                    </div>
                  </div>
                  {/* All 7 expression scores */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {Object.entries(result.scores).sort((a,b)=>b[1]-a[1]).map(([expr, score]) => (
                      <div key={expr}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "3px" }}>
                          <span style={{ color: "var(--text2)" }}>{EMOTIONS[FACE_TO_EMOTION[expr]]?.emoji} {expr}</span>
                          <span style={{ fontWeight: 500 }}>{Math.round(score * 100)}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${score * 100}%`, background: EMOTIONS[FACE_TO_EMOTION[expr]]?.color || "var(--sage)" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}