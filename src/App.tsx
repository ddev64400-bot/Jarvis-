import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Smartphone,
  FolderCode,
  Layers,
  Terminal,
  Activity,
  Download,
  Info,
  Shield,
  HelpCircle,
} from "lucide-react";
import { VoiceAssistantHub } from "./components/VoiceAssistantHub";
import { AndroidSimulator } from "./components/AndroidSimulator";
import { AndroidProjectExplorer } from "./components/AndroidProjectExplorer";
import { SetupGuideModal } from "./components/SetupGuideModal";
import { ActionHistoryLog } from "./components/ActionHistoryLog";
import {
  DeviceTelemetry,
  JarvisResponsePayload,
  CommandLogItem,
} from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"assistant" | "codebase" | "protocols">("assistant");
  const [isSetupGuideOpen, setIsSetupGuideOpen] = useState(false);
  const [lastPayload, setLastPayload] = useState<JarvisResponsePayload | null>(null);
  const [logs, setLogs] = useState<CommandLogItem[]>([]);

  // Real-time device telemetry state (configured for New Delhi / IST timezone)
  const [telemetry, setTelemetry] = useState<DeviceTelemetry>(() => {
    const now = new Date();
    return {
      batteryLevel: 85,
      isCharging: false,
      isFlashlightOn: false,
      currentTime: now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      currentDate: now.toLocaleDateString("hi-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
      networkStatus: "online",
      activeApp: null,
      activeCall: null,
      activeSms: null,
      cameraOpen: false,
      cameraFacing: "back",
      activeAlarm: null,
      activeSearch: null,
    };
  });

  // Keep clock updated in New Delhi / IST timezone (Asia/Kolkata)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      const dateStr = now.toLocaleDateString("hi-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "long",
      });

      setTelemetry((prev) => ({
        ...prev,
        currentTime: timeStr,
        currentDate: dateStr,
      }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle incoming payload from Voice Assistant
  const handlePayloadReceived = (payload: JarvisResponsePayload) => {
    setLastPayload(payload);
    const newLog: CommandLogItem = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
      userPrompt: payload.intent || "Voice Command",
      response: payload,
      executedSuccessfully: true,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  return (
    <div
      id="jarvis-root-app"
      className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans selection:bg-sky-500/30 selection:text-sky-200"
    >
      {/* GLOBAL TOP NAVIGATION WITH BOLD TYPOGRAPHY & METRICS */}
      <header className="sticky top-0 z-40 w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800/90 px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          
          {/* Logo & Bold Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-400 flex items-center justify-center shadow-lg shadow-sky-400/20 text-slate-950 font-black font-mono text-xl">
              J
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tighter leading-none text-sky-400 font-mono">
                  JARVIS
                </h1>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500 text-slate-950">
                  AI CORE
                </span>
              </div>
              <p className="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-slate-500 uppercase mt-0.5">
                Advanced AI Neural Assistant
              </p>
            </div>
          </div>

          {/* Quick Real-Time Telemetry Stats from Theme */}
          <div className="hidden md:flex gap-6 items-end">
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Battery</p>
              <p className="text-xl font-black text-emerald-400">{telemetry.batteryLevel}%</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</p>
              <p className="text-xl font-black text-sky-400">ONLINE</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Time</p>
              <p className="text-xl font-black text-slate-100">{telemetry.currentTime}</p>
            </div>
          </div>

          {/* Tab Navigation with Bold Styling */}
          <div className="flex items-center p-1 rounded-2xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setActiveTab("assistant")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "assistant"
                  ? "bg-sky-400 text-slate-950 shadow-md shadow-sky-400/25"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Smartphone className="w-4 h-4" />
              Voice Core
            </button>

            <button
              onClick={() => setActiveTab("codebase")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "codebase"
                  ? "bg-sky-400 text-slate-950 shadow-md shadow-sky-400/25"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <FolderCode className="w-4 h-4" />
              Android Studio
            </button>

            <button
              onClick={() => setActiveTab("protocols")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "protocols"
                  ? "bg-sky-400 text-slate-950 shadow-md shadow-sky-400/25"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Layers className="w-4 h-4" />
              Protocols
            </button>
          </div>

          {/* Setup Guide Launcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSetupGuideOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-sky-400" />
              <span>Guide (गाइड)</span>
            </button>
          </div>

        </div>
      </header>

      {/* MAIN VIEW CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6">
        
        {/* TAB 1: VOICE ASSISTANT & REAL-TIME ANDROID SIMULATOR */}
        {activeTab === "assistant" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Col: Voice Assistant Core */}
            <div className="lg:col-span-7 min-h-[720px]">
              <VoiceAssistantHub
                telemetry={telemetry}
                setTelemetry={setTelemetry}
                onPayloadReceived={handlePayloadReceived}
                onOpenSetupGuide={() => setIsSetupGuideOpen(true)}
              />
            </div>

            {/* Right Col: Android Device Simulator & Live Activity */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-slate-950/80 rounded-3xl border border-slate-800/80 shadow-2xl p-2 flex justify-center">
                <AndroidSimulator
                  telemetry={telemetry}
                  setTelemetry={setTelemetry}
                  lastPayload={lastPayload}
                />
              </div>

              <div className="h-[280px]">
                <ActionHistoryLog
                  logs={logs}
                  onClearLogs={() => setLogs([])}
                  onSelectLog={(log) => setLastPayload(log.response)}
                />
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: COMPLETE ANDROID STUDIO PROJECT CODEBASE EXPLORER */}
        {activeTab === "codebase" && (
          <div className="w-full">
            <AndroidProjectExplorer
              onOpenSetupGuide={() => setIsSetupGuideOpen(true)}
            />
          </div>
        )}

        {/* TAB 3: ANDROID ACTION PROTOCOL & ARCHITECTURE SPECIFICATION */}
        {activeTab === "protocols" && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    Android Action <span className="text-sky-400">JSON Protocol</span>
                  </h2>
                  <p className="text-xs font-bold tracking-[0.15em] text-slate-500 uppercase mt-1">
                    Structured Command Contracts Between AI Model and Android OS
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-sky-500 text-slate-950 font-black px-3 py-1.5 rounded-xl uppercase tracking-wider">
                    SPEC V2.0
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* Protocol Card 1 */}
                <div className="p-6 rounded-3xl bg-slate-900 border border-sky-900/30 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <span className="text-[10px] bg-sky-500 text-slate-950 font-black px-2 py-1 rounded">CAMERA_LED</span>
                  </div>
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Flashlight Control</h3>
                  <div className="text-base font-black font-mono text-sky-400">
                    FLASHLIGHT_ON / FLASHLIGHT_OFF
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Controls hardware camera LED torch via Android CameraManager <code className="text-sky-300 font-bold">setTorchMode(cameraId, true/false)</code>.
                  </p>
                  <code className="text-sky-300 font-mono text-xs block leading-relaxed bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
{`{
  "response_text": "हाँ सर, फ्लैशलाइट चालू कर दी गई है।",
  "action": "FLASHLIGHT_ON",
  "params": {},
  "intent": "FLASHLIGHT_CONTROL"
}`}
                  </code>
                </div>

                {/* Protocol Card 2 */}
                <div className="p-6 rounded-3xl bg-slate-900 border border-sky-900/30 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-1 rounded">TELEPHONY</span>
                  </div>
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Voice Calls</h3>
                  <div className="text-base font-black font-mono text-sky-400">
                    MAKE_CALL
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Places direct voice call using telephony intents and contact resolution.
                  </p>
                  <code className="text-sky-300 font-mono text-xs block leading-relaxed bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
{`{
  "response_text": "जी सर, राहुल को कॉल मिलाया जा रहा है।",
  "action": "MAKE_CALL",
  "params": {
    "contact_name": "Rahul",
    "phone_number": "9876543210"
  },
  "intent": "PHONE_CALL"
}`}
                  </code>
                </div>

                {/* Protocol Card 3 */}
                <div className="p-6 rounded-3xl bg-slate-900 border border-sky-900/30 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <span className="text-[10px] bg-purple-500 text-slate-950 font-black px-2 py-1 rounded">SMS_INTENT</span>
                  </div>
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Text Messaging</h3>
                  <div className="text-base font-black font-mono text-sky-400">
                    SEND_SMS
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Dispatches SMS message or launches SMS composer with pre-filled body.
                  </p>
                  <code className="text-sky-300 font-mono text-xs block leading-relaxed bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
{`{
  "response_text": "जी सर, मैसेज तैयार है।",
  "action": "SEND_SMS",
  "params": {
    "contact_name": "Mummy",
    "message": "मैं 10 मिनट में आ रहा हूँ"
  },
  "intent": "SEND_SMS"
}`}
                  </code>
                </div>

                {/* Protocol Card 4 */}
                <div className="p-6 rounded-3xl bg-slate-900 border border-sky-900/30 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <span className="text-[10px] bg-pink-500 text-slate-950 font-black px-2 py-1 rounded">APP_LAUNCHER</span>
                  </div>
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Application Launcher</h3>
                  <div className="text-base font-black font-mono text-sky-400">
                    OPEN_APP
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Launches installed apps (YouTube, WhatsApp, Chrome, Camera, Maps, etc.).
                  </p>
                  <code className="text-sky-300 font-mono text-xs block leading-relaxed bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
{`{
  "response_text": "जी सर, यूट्यूब खोला जा रहा है।",
  "action": "OPEN_APP",
  "params": {
    "app_name": "youtube",
    "package_name": "com.google.android.youtube"
  },
  "intent": "APP_LAUNCH"
}`}
                  </code>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>

      {/* SETUP GUIDE MODAL */}
      <SetupGuideModal
        isOpen={isSetupGuideOpen}
        onClose={() => setIsSetupGuideOpen(false)}
      />

    </div>
  );
}
