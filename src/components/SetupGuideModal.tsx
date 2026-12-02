import React from "react";
import { X, CheckCircle2, ShieldCheck, Terminal, Cpu, Sparkles, Smartphone, Download } from "lucide-react";

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SetupGuideModal: React.FC<SetupGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                JARVIS Android Project Setup Guide
              </h3>
              <p className="text-xs font-bold tracking-[0.1em] text-slate-500 uppercase">
                Step-by-step instructions to compile, run and deploy on Android Studio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
          
          {/* Step 1 */}
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500 text-slate-950 font-black text-xs shrink-0 mt-0.5">
              1
            </div>
            <div className="space-y-1.5 flex-1">
              <h4 className="font-black text-white uppercase tracking-wider text-xs">
                Download or Clone Project (प्रोजेक्ट डाउनलोड करें)
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Click the <strong className="text-sky-300">"Download Project (.ZIP)"</strong> button in the project explorer tab. Extract the archive into your workspace folder (e.g. <code className="text-sky-300 bg-slate-900 px-1.5 py-0.5 rounded font-mono">~/AndroidProjects/JarvisAssistant</code>).
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500 text-slate-950 font-black text-xs shrink-0 mt-0.5">
              2
            </div>
            <div className="space-y-2 flex-1">
              <h4 className="font-black text-white uppercase tracking-wider text-xs">
                Open in Android Studio & Sync Gradle
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Open <strong>Android Studio (Ladybug / Iguana / Hedgehog / Giraffe)</strong>. Click <em>File &gt; Open</em> and select the project directory. Let Android Studio sync the Gradle dependencies automatically.
              </p>
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-1">
                <div className="text-emerald-400 font-bold">// Gradle Sync Verification</div>
                <div>Compile SDK: 35 (Android 15)</div>
                <div>Min SDK: 24 (Android 7.0+)</div>
                <div>Kotlin Version: 2.0.21 | Jetpack Compose BOM: 2024.11.00</div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500 text-slate-950 font-black text-xs shrink-0 mt-0.5">
              3
            </div>
            <div className="space-y-2 flex-1">
              <h4 className="font-black text-white uppercase tracking-wider text-xs">
                Configure Backend URL & Gemini API
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                In <code className="text-sky-300 font-mono">app/build.gradle.kts</code>, update the <code className="text-amber-300 font-mono">JARVIS_API_BASE_URL</code> field to point to your live AI Studio URL or self-hosted backend.
              </p>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-sky-300">
                buildConfigField("String", "JARVIS_API_BASE_URL", "\"https://your-app.run.app/api/\"")
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500 text-slate-950 font-black text-xs shrink-0 mt-0.5">
              4
            </div>
            <div className="space-y-3 flex-1">
              <h4 className="font-black text-white uppercase tracking-wider text-xs">
                Runtime Permissions (ActivityCompat.requestPermissions)
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Upon launching JARVIS on Android 7.0–15, runtime permissions are requested dynamically using <code className="text-sky-300 font-mono font-bold">ActivityCompat.requestPermissions</code>:
              </p>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-sky-300 leading-relaxed overflow-x-auto">
{`ActivityCompat.requestPermissions(
    this,
    arrayOf(
        Manifest.permission.RECORD_AUDIO,
        Manifest.permission.CAMERA,
        Manifest.permission.CALL_PHONE,
        Manifest.permission.SEND_SMS,
        Manifest.permission.READ_CONTACTS
    ),
    PERMISSION_REQUEST_CODE
)`}
              </div>
              <ul className="grid grid-cols-2 gap-2 text-xs text-slate-300 pt-1 font-bold">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Microphone (Record Audio)
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Camera (Torch & Camera)
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Phone (Make Calls)
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  SMS (Send Text Messages)
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-sky-400 hover:bg-sky-300 text-xs font-black uppercase tracking-wider text-slate-950 transition-colors"
          >
            समझ गया (Got It)
          </button>
        </div>

      </div>
    </div>
  );
};
