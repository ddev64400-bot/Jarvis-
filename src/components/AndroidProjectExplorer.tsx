import React, { useState } from "react";
import JSZip from "jszip";
import {
  FileCode,
  Download,
  Copy,
  Check,
  FolderTree,
  FileText,
  Layers,
  Settings,
  Sparkles,
  Terminal,
} from "lucide-react";
import { ANDROID_PROJECT_FILES, AndroidFile } from "../data/androidProjectFiles";

interface AndroidProjectExplorerProps {
  onOpenSetupGuide: () => void;
}

export const AndroidProjectExplorer: React.FC<AndroidProjectExplorerProps> = ({
  onOpenSetupGuide,
}) => {
  const [selectedFile, setSelectedFile] = useState<AndroidFile>(ANDROID_PROJECT_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    try {
      setIsZipping(true);
      const zip = new JSZip();

      // Add all project files into their relative directory paths
      ANDROID_PROJECT_FILES.forEach((file) => {
        zip.file(file.path, file.content);
      });

      // Generate the ZIP blob
      const content = await zip.generateAsync({ type: "blob" });
      const url = window.URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;
      link.download = "JARVIS_Android_Assistant_Project.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate ZIP:", err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div
      id="android-project-studio-explorer"
      className="flex flex-col h-full bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
            <FolderTree className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              Android Studio Project Codebase
              <span className="text-[10px] bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-full font-black uppercase">
                Kotlin + Compose
              </span>
            </h2>
            <p className="text-xs font-bold tracking-[0.1em] text-slate-500 uppercase">
              Production-ready Android Architecture with JSON action dispatcher
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSetupGuide}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-slate-800 transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-sky-400" />
            <span>सेटअप गाइड (Setup)</span>
          </button>

          <button
            id="download-android-zip-btn"
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="flex items-center gap-2 px-5 py-2 rounded-2xl bg-sky-400 hover:bg-sky-300 text-xs font-black text-slate-950 uppercase tracking-wider shadow-lg shadow-sky-400/20 active:scale-95 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isZipping ? "Zipping..." : "Download Project (.ZIP)"}
          </button>
        </div>
      </div>

      {/* Main Workspace: File Tree Sidebar + Code Preview */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden min-h-[520px]">
        
        {/* Left Sidebar: File Tree */}
        <div className="md:col-span-4 lg:col-span-4 bg-slate-950/70 border-r border-slate-800 p-3.5 overflow-y-auto max-h-[600px] flex flex-col gap-1.5">
          <div className="text-[11px] font-black uppercase text-slate-500 px-2 py-1 tracking-widest">
            Project Files ({ANDROID_PROJECT_FILES.length})
          </div>

          {ANDROID_PROJECT_FILES.map((file) => {
            const isSelected = selectedFile.path === file.path;
            return (
              <button
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-2xl text-left transition-all ${
                  isSelected
                    ? "bg-sky-500/15 border border-sky-400/40 text-sky-200 shadow-sm"
                    : "text-slate-300 hover:bg-slate-900 border border-transparent"
                }`}
              >
                <div className="mt-0.5">
                  {file.category === "kotlin" && (
                    <FileCode className="w-4 h-4 text-purple-400" />
                  )}
                  {file.category === "manifest" && (
                    <Layers className="w-4 h-4 text-emerald-400" />
                  )}
                  {file.category === "gradle" && (
                    <Settings className="w-4 h-4 text-amber-400" />
                  )}
                  {file.category === "resource" && (
                    <FileText className="w-4 h-4 text-sky-400" />
                  )}
                  {file.category === "doc" && (
                    <Sparkles className="w-4 h-4 text-pink-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-mono font-bold truncate">
                    {file.filename}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate font-mono">
                    {file.path}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Pane: Code Viewer */}
        <div className="md:col-span-8 lg:col-span-8 flex flex-col bg-slate-950 overflow-hidden">
          
          {/* File Header */}
          <div className="flex items-center justify-between px-5 py-3 bg-slate-900/80 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-sky-300">
                {selectedFile.path}
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:inline font-medium">
                • {selectedFile.description}
              </span>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors"
              title="Copy Code"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Code Viewer with Line Numbers */}
          <div className="flex-1 p-5 overflow-auto font-mono text-xs text-slate-200 leading-relaxed bg-[#030712] max-h-[550px]">
            <pre className="whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>

        </div>
      </div>
    </div>
  );
};
