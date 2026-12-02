import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Zap,
  Phone,
  MessageSquare,
  Camera,
  Battery,
  Clock,
  Terminal,
  Activity,
  Code2,
  Layers,
  HelpCircle,
  Copy,
  Check,
  Flashlight,
  Play,
  Search,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  X,
  PhoneCall,
  SendHorizontal,
} from "lucide-react";
import { ArcReactor } from "./ArcReactor";
import {
  AssistantState,
  DeviceTelemetry,
  JarvisResponsePayload,
  CommandLogItem,
} from "../types";

interface VoiceAssistantHubProps {
  telemetry: DeviceTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<DeviceTelemetry>>;
  onPayloadReceived: (payload: JarvisResponsePayload) => void;
  onOpenSetupGuide: () => void;
}

export const VoiceAssistantHub: React.FC<VoiceAssistantHubProps> = ({
  telemetry,
  setTelemetry,
  onPayloadReceived,
  onOpenSetupGuide,
}) => {
  const [state, setState] = useState<AssistantState>("idle");
  const [inputText, setInputText] = useState("");
  const [spokenText, setSpokenText] = useState("");
  const [lastResponse, setLastResponse] = useState<JarvisResponsePayload>({
    response_text: "नमस्ते सर! मैं जार्विस हूँ। आपका Android AI Voice Assistant। आप मुझे आवाज़ में या लिखकर कोई भी कमांड दे सकते हैं।",
    action: "NONE",
    params: {},
    intent: "INITIAL_GREETING",
    confidence: 1.0,
  });
  const [isMuted, setIsMuted] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);

  // Sensitive Actions Confirmation Toggle (persisted in localStorage)
  const [confirmationRequired, setConfirmationRequired] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("jarvis_confirm_sensitive");
      return saved !== null ? saved === "true" : true;
    }
    return true;
  });
  const [pendingAction, setPendingAction] = useState<JarvisResponsePayload | null>(null);

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const processCommandRef = useRef<(cmd: string) => void>(() => {});
  const isMutedRef = useRef<boolean>(isMuted);
  const speakSafetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatHistoryRef = useRef<Array<{ role: string; content: string }>>([]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Initialize Speech Recognition & TTS
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis || null;

      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = "hi-IN"; // Default to Hindi (India)

        recognition.onstart = () => {
          setMicNotice(null);
          setState("listening");
        };

        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript;
          setSpokenText(transcript);
          setInputText(transcript);

          if (event.results[current].isFinal) {
            processCommandRef.current(transcript);
          }
        };

        recognition.onerror = (event: any) => {
          console.warn("Speech Recognition Error:", event.error);
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            setMicNotice(
              "माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र में Mic Allow करें या नीचे टाइप करके कमांड दें।"
            );
          } else if (event.error === "no-speech") {
            setMicNotice("कोई आवाज़ सुनाई नहीं दी। कृपया फिर से बोलें या नीचे टाइप करें।");
          } else if (event.error === "audio-capture") {
            setMicNotice("माइक्रोफ़ोन डिवाइस नहीं मिला। आप नीचे टाइप करके या Quick Commands से उपयोग कर सकते हैं।");
          } else if (event.error !== "aborted") {
            setMicNotice(`वॉयस इनपुट त्रुटि (${event.error})। आप नीचे टेक्स्ट बॉक्स से कमांड दे सकते हैं।`);
          }
          setState("idle");
        };

        recognition.onend = () => {
          // If we weren't processing, revert to idle
          setState((prev) => (prev === "listening" ? "idle" : prev));
        };

        recognitionRef.current = recognition;
      } else {
        setIsSpeechSupported(false);
      }
    }

    return () => {
      if (speakSafetyTimerRef.current) {
        clearTimeout(speakSafetyTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Text-To-Speech in Hindi
  const speakHindi = (text: string) => {
    if (speakSafetyTimerRef.current) {
      clearTimeout(speakSafetyTimerRef.current);
      speakSafetyTimerRef.current = null;
    }

    if (isMutedRef.current || !synthRef.current || typeof SpeechSynthesisUtterance === "undefined") {
      setTimeout(() => {
        setState((prev) => (prev === "executing" || prev === "speaking" ? "idle" : prev));
      }, 600);
      return;
    }

    try {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "hi-IN";
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      // Find Hindi or Indian English voice if available
      const voices = synthRef.current.getVoices();
      const hindiVoice = voices.find(
        (v) =>
          v.lang.startsWith("hi") ||
          v.name.toLowerCase().includes("hindi") ||
          v.name.toLowerCase().includes("india")
      );
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }

      utterance.onstart = () => {
        setState("speaking");
      };

      utterance.onend = () => {
        if (speakSafetyTimerRef.current) {
          clearTimeout(speakSafetyTimerRef.current);
          speakSafetyTimerRef.current = null;
        }
        setState("idle");
      };

      utterance.onerror = () => {
        if (speakSafetyTimerRef.current) {
          clearTimeout(speakSafetyTimerRef.current);
          speakSafetyTimerRef.current = null;
        }
        setState("idle");
      };

      // Safety fallback in case browser TTS does not fire onstart/onend (e.g. headless/iframe)
      speakSafetyTimerRef.current = setTimeout(() => {
        setState((prev) => (prev === "speaking" || prev === "executing" ? "idle" : prev));
      }, Math.min(Math.max(text.length * 120, 2500), 9000));

      synthRef.current.speak(utterance);
    } catch {
      setState("idle");
    }
  };

  const toggleMic = () => {
    if (!recognitionRef.current || !isSpeechSupported) {
      setMicNotice(
        "इस ब्राउज़र में Speech Recognition उपलब्ध नहीं है। कृपया नीचे टाइप करें या Quick Commands का उपयोग करें।"
      );
      return;
    }

    if (state === "listening") {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setState("idle");
    } else {
      try {
        setMicNotice(null);
        synthRef.current?.cancel();
        recognitionRef.current.start();
      } catch (e) {
        console.warn("Failed to start speech recognition:", e);
        setMicNotice("माइक्रोफ़ोन शुरू नहीं हो सका। कृपया टाइप करके या Quick Commands से कमांड दें।");
        setState("idle");
      }
    }
  };

  const isSensitiveAction = (action: string) => {
    return action === "MAKE_CALL" || action === "SEND_SMS";
  };

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    const actionToExec = pendingAction;
    setPendingAction(null);
    executeSimulatedAction(actionToExec);
    if (actionToExec.action === "MAKE_CALL") {
      speakHindi(`जी सर, ${actionToExec.params.contact_name || "संपर्क"} को कॉल लगाया जा रहा है।`);
    } else if (actionToExec.action === "SEND_SMS") {
      speakHindi(`जी सर, ${actionToExec.params.contact_name || "संपर्क"} को संदेश भेजा जा रहा है।`);
    }
  };

  const handleCancelAction = () => {
    if (!pendingAction) return;
    setPendingAction(null);
    speakHindi("जी सर, कार्रवाई रद्द कर दी गई है। कोई भी कॉल या संदेश नहीं भेजा गया।");
    setState("idle");
  };

  const toggleConfirmationRequired = () => {
    const next = !confirmationRequired;
    setConfirmationRequired(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("jarvis_confirm_sensitive", String(next));
    }
    // If turning off while an action was pending, ask user or cancel
    if (!next && pendingAction) {
      setPendingAction(null);
    }
  };

  const handleProcessCommand = async (command: string) => {
    const trimmed = command.trim();
    if (!trimmed) return;

    // If there's an action awaiting confirmation, check for voice yes/no confirmation first
    if (pendingAction) {
      const lower = trimmed.toLowerCase();
      const isYes =
        lower.includes("yes") ||
        lower.includes("हाँ") ||
        lower.includes("हां") ||
        lower.includes("करो") ||
        lower.includes("लगाओ") ||
        lower.includes("भेज") ||
        lower.includes("confirm") ||
        lower.includes("okay") ||
        lower.includes("ok") ||
        lower.includes("डायल") ||
        lower.includes("dial");

      const isNo =
        lower.includes("no") ||
        lower.includes("नहीं") ||
        lower.includes("ना") ||
        lower.includes("cancel") ||
        lower.includes("रद्द") ||
        lower.includes("मत") ||
        lower.includes("stop") ||
        lower.includes("रहने दो");

      if (isYes) {
        setInputText("");
        handleConfirmAction();
        return;
      } else if (isNo) {
        setInputText("");
        handleCancelAction();
        return;
      }
    }

    setState("thinking");
    setInputText("");
    setSpokenText(trimmed);

    try {
      const res = await fetch("/api/jarvis/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          history: chatHistoryRef.current.slice(-6),
          deviceState: {
            batteryLevel: telemetry.batteryLevel,
            isCharging: telemetry.isCharging,
            isFlashlightOn: telemetry.isFlashlightOn,
            time: telemetry.currentTime,
            date: telemetry.currentDate,
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned status: ${res.status}`);
      }

      const data: JarvisResponsePayload = await res.json();
      chatHistoryRef.current = [
        ...chatHistoryRef.current.slice(-8),
        { role: "user", content: trimmed },
        { role: "assistant", content: data.response_text },
      ];
      setLastResponse(data);
      onPayloadReceived(data);

      // Check if confirmation is required for sensitive actions (MAKE_CALL or SEND_SMS)
      if (confirmationRequired && isSensitiveAction(data.action)) {
        setPendingAction(data);
        setState("idle");

        let confirmSpeech = "";
        if (data.action === "MAKE_CALL") {
          const contact = data.params.contact_name || "संपर्क";
          const phone = data.params.phone_number ? `(${data.params.phone_number})` : "";
          confirmSpeech = `सर, क्या आप ${contact} ${phone} को कॉल लगाने की पुष्टि करते हैं?`;
        } else if (data.action === "SEND_SMS") {
          const contact = data.params.contact_name || "संपर्क";
          confirmSpeech = `सर, क्या आप ${contact} को यह संदेश भेजने की पुष्टि करते हैं?`;
        }

        if (confirmSpeech) {
          speakHindi(confirmSpeech);
        }
      } else {
        // Safe to execute immediately
        setPendingAction(null);
        executeSimulatedAction(data);
        speakHindi(data.response_text);
      }
    } catch (error) {
      console.error("JARVIS processing error:", error);
      const fallbackPayload: JarvisResponsePayload = {
        response_text: "माफ़ कीजिए सर, सर्वर से संपर्क करने में समस्या हुई। कृपया पुनः प्रयास करें।",
        action: "NONE",
        params: {},
        intent: "ERROR_FALLBACK",
        confidence: 0.5,
      };
      setLastResponse(fallbackPayload);
      speakHindi(fallbackPayload.response_text);
    }
  };

  processCommandRef.current = handleProcessCommand;

  const executeSimulatedAction = (payload: JarvisResponsePayload) => {
    setState("executing");

    switch (payload.action) {
      case "FLASHLIGHT_ON":
        setTelemetry((prev) => ({ ...prev, isFlashlightOn: true }));
        break;
      case "FLASHLIGHT_OFF":
        setTelemetry((prev) => ({ ...prev, isFlashlightOn: false }));
        break;
      case "MAKE_CALL":
        setTelemetry((prev) => ({
          ...prev,
          isFlashlightOn:
            payload.intent === "EMERGENCY_SOS" ? true : prev.isFlashlightOn,
          cameraOpen: false,
          activeApp: null,
          activeSearch: null,
          activeCall: {
            contactName: payload.params.contact_name || "Mummy",
            phoneNumber: payload.params.phone_number || "+91 98765 43210",
            startTime: Date.now(),
            duration: 0,
          },
        }));
        break;
      case "SEND_SMS":
        setTelemetry((prev) => ({
          ...prev,
          activeSms: {
            contactName: payload.params.contact_name || "Contact",
            phoneNumber: payload.params.phone_number || "+91 98123 45678",
            message: payload.params.message || "नमस्ते सर!",
          },
        }));
        break;
      case "OPEN_APP":
      case "LAUNCH_APP": {
        let app = payload.params.app_name?.toLowerCase() || "";
        const pkg = (payload.params.package_name || payload.params.package || "").toLowerCase();
        if (!app) {
          if (pkg.includes("youtube")) app = "youtube";
          else if (pkg.includes("whatsapp")) app = "whatsapp";
          else if (pkg.includes("chrome")) app = "chrome";
          else if (pkg.includes("calculator")) app = "calculator";
          else app = "youtube";
        }
        setTelemetry((prev) => ({
          ...prev,
          cameraOpen: false,
          activeSearch: null,
          activeApp: app,
        }));
        break;
      }
      case "OPEN_CAMERA":
        setTelemetry((prev) => ({
          ...prev,
          activeApp: null,
          activeSearch: null,
          cameraOpen: true,
          cameraFacing: payload.params.camera_facing || "back",
        }));
        break;
      case "SET_ALARM":
        setTelemetry((prev) => ({
          ...prev,
          activeAlarm: {
            time: payload.params.time || "07:00 AM",
            label: payload.params.label || "JARVIS Alarm",
          },
        }));
        break;
      case "SEARCH_WEB":
        setTelemetry((prev) => ({
          ...prev,
          cameraOpen: false,
          activeApp: null,
          activeSearch: {
            query: payload.params.query || spokenText || "Google Search",
          },
        }));
        break;
      default:
        break;
    }

    setTimeout(() => {
      setState((prev) => (prev === "executing" ? "idle" : prev));
    }, 600);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(lastResponse, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <div
      id="voice-assistant-hub-panel"
      className="flex flex-col items-center justify-between min-h-full p-4 sm:p-6 bg-slate-950/80 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-x-hidden"
    >
      {/* Background Holographic Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#082f4915_1px,transparent_1px),linear-gradient(to_bottom,#082f4915_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* TOP HEADER: JARVIS STATUS & CONTROLS */}
      <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2 font-mono">
              JARVIS NEURAL CORE
              <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-sky-500 text-slate-950 font-black uppercase tracking-wider">
                HINDI
              </span>
            </h2>
            <p className="text-[11px] font-bold tracking-[0.15em] text-slate-500 uppercase">
              Voice Engine • Hardware Actions • Gemini AI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Sensitive Action Confirmation Toggle */}
          <button
            id="jarvis-confirmation-required-toggle"
            onClick={toggleConfirmationRequired}
            className={`px-3 py-2 rounded-2xl border font-bold text-xs flex items-center gap-1.5 transition-all ${
              confirmationRequired
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25 shadow-sm shadow-amber-500/10"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
            title={
              confirmationRequired
                ? "Confirmation Required is ON for Call & SMS actions. Click to disable."
                : "Confirmation Required is OFF. Actions will execute immediately. Click to enable."
            }
          >
            {confirmationRequired ? (
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-slate-500" />
            )}
            <span className="hidden sm:inline">CONFIRMATION:</span>
            <span className={confirmationRequired ? "text-amber-400 font-mono" : "text-slate-500 font-mono"}>
              {confirmationRequired ? "ON" : "OFF"}
            </span>
          </button>

          {/* Mute Audio Toggle */}
          <button
            onClick={() => {
              setIsMuted(!isMuted);
              if (!isMuted) synthRef.current?.cancel();
            }}
            className={`px-3 py-2 rounded-2xl border font-bold text-xs flex items-center gap-1.5 transition-colors ${
              isMuted
                ? "bg-rose-500/20 border-rose-500/40 text-rose-400"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
            }`}
            title={isMuted ? "Unmute Hindi Voice" : "Mute Hindi Voice"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
            <span>{isMuted ? "MUTED" : "VOICE"}</span>
          </button>

          {/* Setup Guide Button */}
          <button
            onClick={onOpenSetupGuide}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-sky-400" />
            <span>गाइड</span>
          </button>
        </div>
      </div>

      {/* CENTER: HERO DISPLAY & ARC REACTOR */}
      <div className="relative z-10 flex flex-col items-center text-center my-4 w-full">
        <div className="relative mb-4">
          <ArcReactor
            state={state}
            onClick={toggleMic}
            size={210}
          />
        </div>

        {/* Big Bold Headline from theme */}
        <h2 className="text-2xl sm:text-4xl font-black mb-2 leading-tight tracking-tight text-white max-w-xl">
          नमस्ते, मैं आपकी <span className="text-sky-400">कैसे मदद</span> कर सकता हूँ?
        </h2>

        {/* State Banner */}
        <div className="flex items-center gap-2 mt-1">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              state === "listening"
                ? "bg-rose-500 animate-ping"
                : state === "thinking"
                ? "bg-amber-400 animate-spin"
                : state === "speaking"
                ? "bg-sky-400 animate-pulse"
                : "bg-emerald-400"
            }`}
          />
          <span className="text-xs font-black uppercase tracking-widest text-slate-400">
            {state === "listening" && "आवाज़ सुन रहा हूँ (Listening...)"}
            {state === "thinking" && "विश्लेषण कर रहा हूँ (Analyzing...)"}
            {state === "speaking" && "बोल रहा हूँ (Speaking Hindi...)"}
            {state === "executing" && "एक्शन निष्पादित (Executing...)"}
            {state === "idle" && "JARVIS तैयार है (ONLINE & READY)"}
          </span>
        </div>
      </div>

      {/* RESPONSE & JSON ACTION PROTOCOL BOX (THEME FOOTER GRID STYLE) */}
      <div className="relative z-10 w-full space-y-4">
        
        {/* PENDING SENSITIVE ACTION CONFIRMATION BANNER */}
        {pendingAction && (
          <div
            id="sensitive-action-confirmation-dialog"
            className="bg-gradient-to-r from-amber-950/80 via-slate-900/95 to-amber-950/80 border-2 border-amber-500/60 rounded-3xl p-5 shadow-2xl shadow-amber-500/10"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {/* Left: Icon & Description */}
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                  <ShieldAlert className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                      पुष्टिकरण आवश्यक (CONFIRMATION REQUIRED)
                    </span>
                    <span className="text-xs font-black text-amber-400 font-mono">
                      {pendingAction.action}
                    </span>
                  </div>

                  <div className="text-sm sm:text-base font-bold text-white leading-snug">
                    {pendingAction.action === "MAKE_CALL" ? (
                      <>
                        कॉल लगाने की पुष्टि करें:{" "}
                        <span className="text-sky-400 font-black">
                          {pendingAction.params.contact_name || "Mummy"}
                        </span>{" "}
                        <span className="text-slate-400 font-mono text-xs sm:text-sm">
                          ({pendingAction.params.phone_number || "+91 98765 43210"})
                        </span>
                      </>
                    ) : (
                      <>
                        संदेश भेजने की पुष्टि करें:{" "}
                        <span className="text-sky-400 font-black">
                          {pendingAction.params.contact_name || "Contact"}
                        </span>
                        <div className="text-xs text-slate-300 font-mono mt-1.5 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                          "{pendingAction.params.message || "नमस्ते सर!"}"
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-amber-200/70 mt-1 font-medium">
                    आकस्मिक कॉल/संदेश रोकने हेतु सुरक्षा पुष्टिकरण सक्रिय है। पुष्टि करें या आवाज़ में "हाँ / नहीं" कहें।
                  </p>
                </div>
              </div>

              {/* Right: Confirmation & Cancel Action Buttons */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
                <button
                  id="confirm-sensitive-action-button"
                  onClick={handleConfirmAction}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>स्वीकार करें (Confirm)</span>
                </button>

                <button
                  id="cancel-sensitive-action-button"
                  onClick={handleCancelAction}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 active:scale-95 text-slate-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>रद्द करें (Cancel)</span>
                </button>
              </div>
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Last Voice Input & Spoken Response Text */}
          <div className="md:col-span-6 bg-slate-900/60 border border-slate-800 p-5 rounded-3xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-sky-400" />
                  JARVIS Hindi Response
                </h3>
                {lastResponse.intent && (
                  <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    {lastResponse.intent}
                  </span>
                )}
              </div>
              <p className="text-base sm:text-lg font-bold text-slate-100 italic leading-relaxed">
                "{lastResponse.response_text}"
              </p>
            </div>
            
            {spokenText && (
              <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                <span className="font-bold text-slate-500 uppercase tracking-wider">Input: </span>
                <span className="text-slate-300 font-medium">"{spokenText}"</span>
              </div>
            )}
          </div>

          {/* Android JSON Action Protocol Inspector */}
          <div className="md:col-span-6 bg-slate-900 border border-sky-900/30 p-5 rounded-3xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 p-4">
              <span className="text-[10px] bg-sky-500 text-slate-950 font-black px-2 py-1 rounded">
                JSON_CMD
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3 pr-20">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-purple-400" />
                  Action Protocol
                </h3>
                <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-black text-[10px] border border-purple-800">
                  {lastResponse.action}
                </span>
              </div>

              <code className="text-sky-300 font-mono text-xs block leading-relaxed bg-slate-950/80 p-3 rounded-2xl border border-slate-800 max-h-24 overflow-auto">
                {JSON.stringify(
                  {
                    action: lastResponse.action,
                    params: lastResponse.params,
                    intent: lastResponse.intent,
                  },
                  null,
                  2
                )}
              </code>
            </div>

            <div className="flex items-center justify-end mt-2">
              <button
                onClick={handleCopyJson}
                className="flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-sky-300 transition-colors"
                title="Copy JSON Payload"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* QUICK COMMANDS SHELF */}
        <div id="quick-commands-shelf" className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-lg bg-sky-400/20 border border-sky-400/30 flex items-center justify-center text-sky-400">
                <Zap className="w-3 h-3" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-slate-300">
                Quick Commands Shelf
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-sky-300 border border-slate-700">
                त्वरित कमांड्स
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
              Click any button to trigger instant Android action
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              {
                id: "quick-cmd-flashlight-on",
                title: "Turn on flashlight",
                subtitle: "फ्लैशलाइट चालू करो",
                cmd: "फ्लैशलाइट चालू करो",
                icon: Flashlight,
                color: "text-amber-400",
                bg: "bg-amber-400/10 border-amber-400/25 hover:border-amber-400/50 hover:bg-amber-400/15",
              },
              {
                id: "quick-cmd-check-battery",
                title: "Check battery",
                subtitle: "बैटरी स्टेटस देखें",
                cmd: "बैटरी कितनी बची है?",
                icon: Battery,
                color: "text-emerald-400",
                bg: "bg-emerald-400/10 border-emerald-400/25 hover:border-emerald-400/50 hover:bg-emerald-400/15",
              },
              {
                id: "quick-cmd-launch-youtube",
                title: "Launch YouTube",
                subtitle: "यूट्यूब खोलो",
                cmd: "यूट्यूब खोलो",
                icon: Play,
                color: "text-rose-400",
                bg: "bg-rose-400/10 border-rose-400/25 hover:border-rose-400/50 hover:bg-rose-400/15",
              },
              {
                id: "quick-cmd-open-camera",
                title: "Open Camera",
                subtitle: "कैमरा चालू करो",
                cmd: "कैमरा चालू करो",
                icon: Camera,
                color: "text-sky-400",
                bg: "bg-sky-400/10 border-sky-400/25 hover:border-sky-400/50 hover:bg-sky-400/15",
              },
              {
                id: "quick-cmd-check-time",
                title: "Check time & date",
                subtitle: "समय और तारीख",
                cmd: "समय और तारीख क्या है?",
                icon: Clock,
                color: "text-violet-400",
                bg: "bg-violet-400/10 border-violet-400/25 hover:border-violet-400/50 hover:bg-violet-400/15",
              },
              {
                id: "quick-cmd-make-call",
                title: "Make a call",
                subtitle: "मम्मी को कॉल लगाओ",
                cmd: "मम्मी को कॉल लगाओ",
                icon: Phone,
                color: "text-teal-400",
                bg: "bg-teal-400/10 border-teal-400/25 hover:border-teal-400/50 hover:bg-teal-400/15",
              },
              {
                id: "quick-cmd-send-sms",
                title: "Send SMS",
                subtitle: "संदेश भेजें",
                cmd: "रोहन को मैसेज भेजो कि मैं आ रहा हूँ",
                icon: MessageSquare,
                color: "text-indigo-400",
                bg: "bg-indigo-400/10 border-indigo-400/25 hover:border-indigo-400/50 hover:bg-indigo-400/15",
              },
              {
                id: "quick-cmd-flashlight-off",
                title: "Turn off flashlight",
                subtitle: "फ्लैशलाइट बंद करो",
                cmd: "फ्लैशलाइट बंद करो",
                icon: Flashlight,
                color: "text-slate-400",
                bg: "bg-slate-800/60 border-slate-700/60 hover:border-slate-600 hover:bg-slate-800",
              },
            ].map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  id={item.id}
                  onClick={() => handleProcessCommand(item.cmd)}
                  className={`p-2.5 rounded-2xl border text-left transition-all active:scale-[0.98] flex items-center gap-2.5 group shadow-sm ${item.bg}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-center shrink-0 ${item.color} group-hover:scale-105 transition-transform`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-100 truncate group-hover:text-white">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate font-medium">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MIC NOTICE BANNER (NON-BLOCKING REPLACEMENT FOR WINDOW.ALERT) */}
        {micNotice && (
          <div
            id="jarvis-mic-notice"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 font-medium"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{micNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setMicNotice(null)}
              className="text-rose-300 hover:text-white shrink-0"
              aria-label="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* INPUT FORM: VOICE MIC BUTTON + TEXT INPUT + QUICK CALL */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
          
          {/* Main Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleProcessCommand(inputText);
            }}
            className="sm:col-span-9 flex items-center gap-2"
          >
            {/* Big Mic Button in Bold Typography Theme */}
            <button
              type="button"
              id="jarvis-voice-mic-trigger"
              onClick={toggleMic}
              className={`h-12 px-4 rounded-2xl flex items-center justify-center gap-2 font-black transition-all active:scale-95 ${
                state === "listening"
                  ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30 animate-pulse"
                  : "bg-sky-400 hover:bg-sky-300 text-slate-950 shadow-lg shadow-sky-400/20"
              }`}
              title="बोलने के लिए दबाएं (Tap to Speak Hindi)"
            >
              {state === "listening" ? (
                <>
                  <MicOff className="w-5 h-5" />
                  <span className="text-xs uppercase tracking-wider">STOP</span>
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" />
                  <span className="text-xs uppercase tracking-wider">MIC ON</span>
                </>
              )}
            </button>

            {/* Text input for typed commands */}
            <div className="relative flex-1">
              <input
                type="text"
                id="jarvis-command-input-field"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="हिन्दी या अंग्रेज़ी में बोलें या टाइप करें (उदा. कैमरा खोलें और टॉर्च जलाएं)..."
                className="w-full h-12 pl-4 pr-10 rounded-2xl bg-slate-900 border border-slate-800 text-sm font-medium text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all font-sans"
              />
            </div>

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="h-12 w-12 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-sky-400 border border-slate-800 transition-colors flex items-center justify-center font-black"
              title="Send Command"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>

          {/* Emergency / Direct Action Trigger Button from Theme */}
          <div className="sm:col-span-3">
            <button
              onClick={() =>
                handleProcessCommand("आपातकालीन कॉल लगाओ और फ्लैशलाइट चालू करो")
              }
              className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-400 flex items-center justify-center font-black text-slate-950 text-xs uppercase tracking-widest shadow-lg shadow-pink-500/20 active:scale-95 transition-all"
            >
              Emergency Action
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
