import React, { useRef, useEffect, useState } from "react";
import {
  Zap,
  Phone,
  PhoneOff,
  MessageSquare,
  Camera,
  Battery,
  BatteryCharging,
  Wifi,
  Sparkles,
  ExternalLink,
  Volume2,
  X,
  RotateCcw,
  Youtube,
  Globe,
  Calculator,
  Settings,
  MessageCircle,
  AlarmClock,
  Search,
} from "lucide-react";
import { DeviceTelemetry, JarvisResponsePayload } from "../types";

interface AndroidSimulatorProps {
  telemetry: DeviceTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<DeviceTelemetry>>;
  lastPayload: JarvisResponsePayload | null;
  onManualAction?: (action: string) => void;
}

export const AndroidSimulator: React.FC<AndroidSimulatorProps> = ({
  telemetry,
  setTelemetry,
  lastPayload,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [photoCaptured, setPhotoCaptured] = useState(false);

  // Manage webcam feed when cameraOpen is true
  useEffect(() => {
    if (telemetry.cameraOpen) {
      navigator.mediaDevices
        ?.getUserMedia({
          video: {
            facingMode: telemetry.cameraFacing === "front" ? "user" : "environment",
          },
          audio: false,
        })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn("Webcam not accessible, using viewfinder simulator:", err);
        });
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [telemetry.cameraOpen, telemetry.cameraFacing]);

  // Call timer interval
  useEffect(() => {
    let timer: any = null;
    if (telemetry.activeCall) {
      timer = setInterval(() => {
        setTelemetry((prev) => {
          if (!prev.activeCall) return prev;
          return {
            ...prev,
            activeCall: {
              ...prev.activeCall,
              duration: prev.activeCall.duration + 1,
            },
          };
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [telemetry.activeCall?.startTime]);

  const formatCallDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleEndCall = () => {
    setTelemetry((prev) => ({ ...prev, activeCall: null }));
  };

  const handleCloseSms = () => {
    setTelemetry((prev) => ({ ...prev, activeSms: null }));
  };

  const handleCloseCamera = () => {
    setTelemetry((prev) => ({ ...prev, cameraOpen: false }));
  };

  const handleCloseApp = () => {
    setTelemetry((prev) => ({ ...prev, activeApp: null }));
  };

  const toggleFlashlight = () => {
    setTelemetry((prev) => ({ ...prev, isFlashlightOn: !prev.isFlashlightOn }));
  };

  return (
    <div
      id="android-device-simulator-panel"
      className="relative flex flex-col items-center justify-center p-4"
    >
      {/* Smartphone Frame Outer Shell */}
      <div className="relative w-[340px] sm:w-[360px] h-[680px] bg-slate-950 rounded-[44px] p-3.5 shadow-2xl border-4 border-slate-700/80 ring-1 ring-slate-600/40">
        
        {/* Flashlight Torch Beam Simulation (Above Phone) */}
        {telemetry.isFlashlightOn && (
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-48 h-36 bg-gradient-to-t from-amber-300/40 via-yellow-200/20 to-transparent blur-md pointer-events-none rounded-t-full animate-pulse z-40">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-amber-200 rounded-full blur-sm" />
          </div>
        )}

        {/* Dynamic Island / Speaker Notch */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-50 flex items-center justify-between px-3 border border-slate-800">
          <div className="w-2 h-2 rounded-full bg-slate-800" />
          <div className="w-3 h-3 rounded-full bg-blue-950/80 border border-slate-700 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-blue-500" />
          </div>
        </div>

        {/* Screen Bezel & Container */}
        <div className="relative w-full h-full bg-slate-900 rounded-[34px] overflow-hidden flex flex-col justify-between border border-slate-800 text-slate-100 font-sans select-none">
          
          {/* Top Android Status Bar */}
          <div className="w-full px-5 pt-3 pb-1 flex items-center justify-between text-xs text-slate-300 font-medium z-30 bg-gradient-to-b from-slate-950/80 to-transparent">
            <span>{telemetry.currentTime}</span>
            <div className="flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5 text-slate-300" />
              {telemetry.isFlashlightOn && (
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-bounce" />
              )}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-mono">{telemetry.batteryLevel}%</span>
                {telemetry.isCharging ? (
                  <BatteryCharging className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Battery
                    className={`w-4 h-4 ${
                      telemetry.batteryLevel < 20 ? "text-rose-500" : "text-emerald-400"
                    }`}
                  />
                )}
              </div>
            </div>
          </div>

          {/* SCREEN CONTENT AREA */}
          <div className="relative flex-1 w-full overflow-hidden flex flex-col">
            
            {/* 1. CAMERA OVERLAY */}
            {telemetry.cameraOpen && (
              <div className="absolute inset-0 bg-black z-40 flex flex-col justify-between p-4">
                <div className="flex items-center justify-between text-white pt-6">
                  <span className="text-xs font-mono uppercase bg-slate-800/80 px-2 py-1 rounded">
                    Camera ({telemetry.cameraFacing})
                  </span>
                  <button
                    onClick={handleCloseCamera}
                    className="p-1 rounded-full bg-slate-800 text-slate-200 hover:bg-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="relative flex-1 my-3 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Viewfinder crosshairs */}
                  <div className="absolute inset-8 border border-white/20 rounded-xl pointer-events-none flex items-center justify-center">
                    <div className="w-12 h-12 border-2 border-cyan-400/70 rounded-lg animate-pulse" />
                  </div>
                  {photoCaptured && (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center pointer-events-none">
                      <span className="bg-slate-950/90 text-emerald-400 text-xs font-black px-3 py-1.5 rounded-full border border-emerald-500/50 shadow-lg">
                        फोटो सेव हो गई! (Photo Captured)
                      </span>
                    </div>
                  )}
                </div>

                {/* Shutter bar */}
                <div className="flex items-center justify-around py-3">
                  <button
                    onClick={() =>
                      setTelemetry((p) => ({
                        ...p,
                        cameraFacing: p.cameraFacing === "front" ? "back" : "front",
                      }))
                    }
                    className="p-3 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700"
                    title="Switch Camera"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      setPhotoCaptured(true);
                      setTimeout(() => setPhotoCaptured(false), 1200);
                    }}
                    className="w-16 h-16 rounded-full border-4 border-white bg-white/20 flex items-center justify-center hover:bg-white/40 active:scale-95 transition-transform"
                  >
                    <div className="w-12 h-12 rounded-full bg-white" />
                  </button>
                  <div className="w-11" />
                </div>
              </div>
            )}

            {/* 2. PHONE CALL OVERLAY */}
            {telemetry.activeCall && (
              <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-emerald-950/60 z-40 flex flex-col justify-between p-6 pt-12">
                <div className="flex flex-col items-center text-center mt-6">
                  <div className="w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-400/60 flex items-center justify-center shadow-lg shadow-emerald-500/10 mb-4 animate-pulse">
                    <Phone className="w-10 h-10 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {telemetry.activeCall.contactName || "अज्ञात संपर्क (Calling...)"}
                  </h3>
                  <p className="text-sm font-mono text-emerald-400/90 mt-1">
                    {telemetry.activeCall.phoneNumber || "+91 98765 43210"}
                  </p>
                  <span className="text-xs text-slate-400 mt-2 bg-slate-800/60 px-3 py-1 rounded-full font-mono">
                    {formatCallDuration(telemetry.activeCall.duration)}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-6 pb-6">
                  <button
                    onClick={handleEndCall}
                    className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 active:scale-95 transition-transform"
                    title="End Call"
                  >
                    <PhoneOff className="w-7 h-7" />
                  </button>
                </div>
              </div>
            )}

            {/* 3. SMS MODAL OVERLAY */}
            {telemetry.activeSms && (
              <div className="absolute inset-x-3 top-14 bg-slate-900/95 border border-cyan-500/40 rounded-2xl p-4 z-40 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-semibold text-cyan-300">
                      संदेश भेजा गया (SMS Dispatched)
                    </span>
                  </div>
                  <button
                    onClick={handleCloseSms}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2 text-xs space-y-1">
                  <div className="text-slate-400">
                    To:{" "}
                    <span className="text-white font-medium">
                      {telemetry.activeSms.contactName} ({telemetry.activeSms.phoneNumber || "Saved Contact"})
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-950 rounded-lg text-slate-200 border border-slate-800 text-[13px] leading-relaxed">
                    "{telemetry.activeSms.message}"
                  </div>
                </div>
              </div>
            )}

            {/* 3B. ALARM MODAL OVERLAY */}
            {telemetry.activeAlarm && (
              <div className="absolute inset-x-3 top-14 bg-slate-900/95 border border-violet-500/50 rounded-2xl p-4 z-40 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <AlarmClock className="w-4 h-4 text-violet-400" />
                    <span className="text-xs font-semibold text-violet-300">
                      अलार्म सेट हो गया (Alarm Set)
                    </span>
                  </div>
                  <button
                    onClick={() => setTelemetry((p) => ({ ...p, activeAlarm: null }))}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-lg font-black font-mono text-white">
                    {telemetry.activeAlarm.time}
                  </span>
                  <span className="text-xs text-slate-400">{telemetry.activeAlarm.label}</span>
                </div>
              </div>
            )}

            {/* 3C. WEB SEARCH OVERLAY */}
            {telemetry.activeSearch && (
              <div className="absolute inset-0 bg-slate-950 z-30 flex flex-col justify-between p-4 pt-10">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-sky-400" />
                    <span className="text-sm font-bold text-white">Google Search</span>
                  </div>
                  <button
                    onClick={() => setTelemetry((p) => ({ ...p, activeSearch: null }))}
                    className="p-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col justify-center gap-3 py-4">
                  <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-sky-300 font-medium flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{telemetry.activeSearch.query}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
                    <p className="text-xs font-bold text-sky-400">JARVIS Web Query Ready</p>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Android ACTION_WEB_SEARCH intent triggered for "{telemetry.activeSearch.query}".
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setTelemetry((p) => ({ ...p, activeSearch: null }))}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-xl transition-colors"
                >
                  बंद करें (Close Search)
                </button>
              </div>
            )}

            {/* 4. ACTIVE APP LAUNCHER OVERLAY */}
            {telemetry.activeApp && (
              <div className="absolute inset-0 bg-slate-950 z-30 flex flex-col justify-between p-4 pt-10">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    {telemetry.activeApp === "youtube" && (
                      <Youtube className="w-5 h-5 text-rose-500" />
                    )}
                    {telemetry.activeApp === "whatsapp" && (
                      <MessageCircle className="w-5 h-5 text-emerald-400" />
                    )}
                    {telemetry.activeApp === "chrome" && (
                      <Globe className="w-5 h-5 text-blue-400" />
                    )}
                    {telemetry.activeApp === "calculator" && (
                      <Calculator className="w-5 h-5 text-amber-400" />
                    )}
                    {telemetry.activeApp === "settings" && (
                      <Settings className="w-5 h-5 text-slate-400" />
                    )}
                    <span className="text-sm font-bold capitalize text-white">
                      {telemetry.activeApp}
                    </span>
                  </div>
                  <button
                    onClick={handleCloseApp}
                    className="p-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-3 shadow-md border border-slate-700">
                    <Sparkles className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: "8s" }} />
                  </div>
                  <h4 className="text-base font-semibold text-white">
                    {telemetry.activeApp.toUpperCase()} चालू है
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                    JARVIS ने Android PackageManager के माध्यम से ऐप खोला है।
                  </p>
                </div>

                <button
                  onClick={handleCloseApp}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-xl transition-colors"
                >
                  होम स्क्रीन पर जाएं (Go Home)
                </button>
              </div>
            )}

            {/* 5. DEFAULT HOME SCREEN / DASHBOARD */}
            <div className="flex-1 flex flex-col items-center justify-between p-4 pt-8">
              
              {/* Device Clock Widget */}
              <div className="flex flex-col items-center text-center">
                <div className="text-5xl font-black tracking-tighter text-white font-mono">
                  {telemetry.currentTime}
                </div>
                <div className="text-xs font-black tracking-widest text-sky-400 uppercase mt-0.5">
                  {telemetry.currentDate}
                </div>
                <div className="text-[10px] font-bold text-slate-400 mt-1 flex items-center gap-1 bg-slate-800/60 px-2.5 py-0.5 rounded-full border border-slate-700/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  New Delhi (IST · UTC+5:30)
                </div>
              </div>

              {/* Central JARVIS Mobile HUD Badge */}
              <div className="w-full bg-slate-950/90 border border-sky-900/40 rounded-3xl p-4 my-2 shadow-inner">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-sky-400 tracking-wider uppercase flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                    JARVIS KOTLIN OS
                  </span>
                  <span className="text-[10px] bg-sky-500 text-slate-950 px-2 py-0.5 rounded-full font-black uppercase">
                    ONLINE
                  </span>
                </div>

                <div className="text-xs text-slate-200 font-bold leading-relaxed min-h-[48px] flex items-center">
                  {lastPayload ? (
                    <span className="line-clamp-3">"{lastPayload.response_text}"</span>
                  ) : (
                    <span className="text-slate-400 italic">
                      "नमस्ते सर! मैं जार्विस हूँ। बोलिए, मैं क्या मदद करूँ?"
                    </span>
                  )}
                </div>

                {lastPayload?.action && lastPayload.action !== "NONE" && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-black uppercase text-[10px] tracking-wider">Action:</span>
                    <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-mono font-black border border-sky-800">
                      {lastPayload.action}
                    </span>
                  </div>
                )}
              </div>

              {/* Hardware Quick Action Toggles */}
              <div className="w-full grid grid-cols-4 gap-2 my-1">
                <button
                  id="torch-toggle-btn"
                  onClick={toggleFlashlight}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all ${
                    telemetry.isFlashlightOn
                      ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-500/20"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800"
                  }`}
                  title="Toggle Torch"
                >
                  <Zap className="w-4 h-4 mb-1" />
                  <span className="text-[10px] font-medium">टॉर्च</span>
                </button>

                <button
                  id="camera-open-btn"
                  onClick={() => setTelemetry((p) => ({ ...p, cameraOpen: true }))}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl border bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800 transition-all"
                  title="Open Camera"
                >
                  <Camera className="w-4 h-4 mb-1 text-cyan-400" />
                  <span className="text-[10px] font-medium">कैमरा</span>
                </button>

                <button
                  id="youtube-open-btn"
                  onClick={() => setTelemetry((p) => ({ ...p, activeApp: "youtube" }))}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl border bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800 transition-all"
                  title="YouTube"
                >
                  <Youtube className="w-4 h-4 mb-1 text-rose-500" />
                  <span className="text-[10px] font-medium">यूट्यूब</span>
                </button>

                <button
                  id="battery-state-toggle-btn"
                  onClick={() =>
                    setTelemetry((p) => ({ ...p, isCharging: !p.isCharging }))
                  }
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all ${
                    telemetry.isCharging
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400"
                  }`}
                  title="Toggle Charging Status"
                >
                  <BatteryCharging className="w-4 h-4 mb-1" />
                  <span className="text-[10px] font-medium">चार्जिंग</span>
                </button>
              </div>

              {/* Bottom Android Dock Icons */}
              <div className="w-full flex items-center justify-around py-2 px-2 bg-slate-950/60 rounded-2xl border border-slate-800/60 mt-1">
                <button
                  onClick={() =>
                    setTelemetry((p) => ({
                      ...p,
                      activeCall: {
                        contactName: "Rahul Sharma",
                        phoneNumber: "+91 98765 43210",
                        startTime: Date.now(),
                        duration: 0,
                      },
                    }))
                  }
                  className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center text-white transition-transform active:scale-95"
                >
                  <Phone className="w-5 h-5" />
                </button>
                <button
                  onClick={() =>
                    setTelemetry((p) => ({
                      ...p,
                      activeSms: {
                        contactName: "Mummy",
                        phoneNumber: "+91 98123 45678",
                        message: "नमस्ते, मैं 10 मिनट में घर पहुंच रहा हूँ।",
                      },
                    }))
                  }
                  className="w-10 h-10 rounded-xl bg-cyan-600 hover:bg-cyan-500 flex items-center justify-center text-white transition-transform active:scale-95"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setTelemetry((p) => ({ ...p, activeApp: "chrome" }))}
                  className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 flex items-center justify-center text-white transition-transform active:scale-95"
                >
                  <Globe className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setTelemetry((p) => ({ ...p, cameraOpen: true }))}
                  className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-500 flex items-center justify-center text-white transition-transform active:scale-95"
                >
                  <Camera className="w-5 h-5" />
                </button>
              </div>

            </div>
          </div>

          {/* Android Bottom Navigation Pill */}
          <div className="w-full py-2 flex items-center justify-center bg-slate-950 z-30">
            <div className="w-28 h-1 bg-slate-600 rounded-full" />
          </div>

        </div>
      </div>
    </div>
  );
};
