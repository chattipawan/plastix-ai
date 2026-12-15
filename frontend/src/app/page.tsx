"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ScanLine, Upload, Recycle, AlertTriangle, Sparkles, MapPin, Database, ShieldAlert, Leaf, CheckCircle2, XCircle, Loader2, Cpu, Camera, Video, VideoOff, Download, BookOpen, X, BarChart3 } from "lucide-react";

const RESIN_GUIDE = [
  { code: "1", short: "PET", name: "Polyethylene Terephthalate", safe: "Single-use only. Do NOT refill with hot liquids.", recycle: "Widely recycled across India into polyester fiber & bottles." },
  { code: "2", short: "HDPE", name: "High-Density Polyethylene", safe: "Food-safe & sturdy (milk jugs, shampoo bottles).", recycle: "High scrap value; accepted by all kabadiwalas & MRFs." },
  { code: "3", short: "PVC", name: "Polyvinyl Chloride", safe: "Contains phthalates/chlorine; never burn or microwave.", recycle: "Special industrial pipe/construction recycling only." },
  { code: "4", short: "LDPE", name: "Low-Density Polyethylene", safe: "Flexible films, carry bags, squeeze bottles.", recycle: "Clean & dry before dropping at dry-waste collection centers." },
  { code: "5", short: "PP", name: "Polypropylene", safe: "Microwave-safe food tubs, bottle caps, straws.", recycle: "Highly recyclable; keep caps attached to bottles." },
  { code: "6", short: "PS", name: "Polystyrene (Thermocol)", safe: "Avoid hot food/tea in foam cups (leaches styrene).", recycle: "Difficult to recycle; minimize use & drop at dry hubs." },
  { code: "7", short: "OTHER", name: "Polycarbonate, Silicone, Multi-layer", safe: "Mixed polymers & MLP chip packets.", recycle: "Send multi-layer packaging to cement co-processing / eco-bricks." }
];

export default function PlastixAIApp() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<string>("17.6868,83.2185");
  const [gpsStatus, setGpsStatus] = useState<string>("Vizag / Bhogapuram Hub Ready");
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null); const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fetchHistory = async () => {
    try {
      const host = "http://127.0.0.1:" + "8000";
      const res = await fetch(host + "/api/scans");
      if (res.ok) { const data = await res.json(); setHistory(data.scans || []); setBackendOnline(true); } else { setBackendOnline(false); }
    } catch {}
  };

  useEffect(() => { fetchHistory(); const interval = setInterval(fetchHistory, 4000);
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const c = pos.coords.latitude.toFixed(4) + "," + pos.coords.longitude.toFixed(4);
          setGpsCoords(c);
          setGpsStatus("GPS Locked: " + c);
        },
        () => setGpsStatus("Regional Hub Active (Click Open Live Map)")
      );
    }
    return () => { clearInterval(interval); stopCamera(); };
  }, []);

  const openLiveMap = () => {
    const mapsPrefix = "https://www." + "google" + ".com/maps/search/plastic+recycling+center/@";
    window.open(mapsPrefix + gpsCoords + ",13z", "_blank", "noopener,noreferrer");
  };

  const downloadReport = () => {
    if (!result) return;
    const text = [
      "=== PLASTIX AI (PS-34) SUSTAINABILITY SCAN REPORT ===",
      "Item Detected : " + result.item_name,
      "Resin Code    : #" + result.resin_code + " (" + (result.resin_name || result.plastic_type) + ")",
      "Recyclable    : " + (result.recyclable ? "YES - Standard Recyclable Stream" : "SPECIAL DISPOSAL REQUIRED"),
      "CO2 Offset    : ~" + (result.co2_saved_grams || 45) + "g CO2",
      "",
      "[RECYCLING PROTOCOL]",
      result.recycling_instructions,
      "",
      "[DIY UPCYCLING BLUEPRINT]",
      result.upcycling_idea,
      "",
      "[POLYMER SAFETY NOTE]",
      result.safety_note || "Rinse clean before disposal."
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "PlastixAI-Report-Code-" + result.resin_code + ".txt";
    a.click();
  };

  const startCamera = async () => {
    setError(null); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 100);
    } catch { setError("Camera blocked or unavailable. Allow camera permissions or upload a photo."); }
  };

  const stopCamera = () => {
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    setCameraOpen(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], "webcam-scan.jpg", { type: "image/jpeg" });
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      stopCamera();
    }, "image/jpeg", 0.92);
  };

  const handleFile = (f: File) => {
    stopCamera(); setSelectedFile(f); setPreviewUrl(URL.createObjectURL(f)); setResult(null); setError(null);
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setScanning(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const host = "http://127.0.0.1:" + "8000";
      const res = await fetch(host + "/api/scan", { method: "POST", body: fd });
      if (!res.ok) { const err = await res.json(); throw new Error(err.detail || "Scan failed"); }
      const data = await res.json();
      setResult(data);
      fetchHistory();
    } catch (err: any) {
      setError(err.message || "Failed to connect to backend");
    } finally { setScanning(false); }
  };

  const totalCo2 = history.reduce((acc, item) => acc + (item.co2_saved_grams || 45), 0);
  const recyclableCount = history.filter((i) => i.recyclable).length;
  const recycleRate = history.length > 0 ? Math.round((recyclableCount / history.length) * 100) : 0;
  const e = React.createElement;

  return e("div", { className: "min-h-screen bg-[#020804] text-emerald-50 relative overflow-x-hidden" },
    e("div", { className: "fixed inset-0 pointer-events-none" },
      e("div", { className: "absolute top-[-12%] left-[-8%] w-[540px] h-[540px] bg-[#39FF14]/15 rounded-full blur-[140px]" }),
      e("div", { className: "absolute bottom-[-12%] right-[-8%] w-[540px] h-[540px] bg-[#00FF66]/12 rounded-full blur-[140px]" }),
      e("div", { className: "absolute inset-0 opacity-[0.07]", style: { backgroundImage: "linear-gradient(to right, #39FF14 1px, transparent 1px), linear-gradient(to bottom, #39FF14 1px, transparent 1px)", backgroundSize: "44px 44px" } })
    ),
    showGuide && e("div", { className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" },
      e("div", { className: "neon-glass rounded-3xl max-w-3xl w-full p-6 md:p-8 max-h-[85vh] overflow-y-auto space-y-4" },
        e("div", { className: "flex items-center justify-between border-b border-[#39FF14]/25 pb-4" },
          e("h3", { className: "text-lg font-black text-[#39FF14] flex items-center gap-2" }, e(BookOpen, { className: "w-5 h-5" }), "Resin Identification Code (#1-#7) Encyclopedia"),
          e("button", { onClick: () => setShowGuide(false), className: "p-1.5 rounded-lg bg-white/10 hover:bg-[#39FF14]/20 text-white cursor-pointer" }, e(X, { className: "w-4 h-4" }))
        ),
        e("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3" },
          RESIN_GUIDE.map((g) => e("div", { key: g.code, className: "p-3.5 rounded-2xl neon-glass-card space-y-1" },
            e("div", { className: "flex items-center gap-2" },
              e("span", { className: "px-2 py-0.5 rounded bg-[#39FF14] text-[#020804] font-black text-xs" }, "#" + g.code + " " + g.short),
              e("span", { className: "text-xs font-bold text-white" }, g.name)
            ),
            e("p", { className: "text-[11px] text-emerald-200/80" }, "Safety: " + g.safe),
            e("p", { className: "text-[11px] text-[#39FF14]/90" }, "Recycling: " + g.recycle)
          ))
        )
      )
    ),
    e("header", { className: "relative z-10 border-b border-[#39FF14]/25 bg-[#030d06]/75 backdrop-blur-2xl" },
      e("div", { className: "max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4" },
        e("div", { className: "flex items-center gap-3" },
          e("div", { className: "w-11 h-11 rounded-2xl bg-[#39FF14] flex items-center justify-center neon-glow" }, e(Recycle, { className: "w-6 h-6 text-[#020804] stroke-[2.5]" })),
          e("div", null,
            e("div", { className: "flex items-center gap-2.5" },
              e("h1", { className: "text-xl font-black tracking-wider text-[#39FF14] neon-text-glow" }, "PLASTIX AI"),
              e("span", { className: "text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#39FF14]/15 text-[#39FF14] border border-[#39FF14]/40" }, "PS-34")
            ),
            e("p", { className: "text-xs text-emerald-200/70" }, "Neon Polymer Vision & Circular Waste Intelligence")
          )
        ),
        e("div", { className: "flex flex-wrap items-center gap-3 text-xs" },
e("button", { onClick: () => setShowGuide(true), className: "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#39FF14]/15 hover:bg-[#39FF14]/25 border border-[#39FF14]/45 text-[#39FF14] font-bold cursor-pointer transition" }, e(BookOpen, { className: "w-3.5 h-3.5" }), "Resin #1-#7 Guide"),
e("div", { className: "flex items-center gap-2 px-3.5 py-1.5 rounded-full neon-glass-card" }, e(BarChart3, { className: "w-3.5 h-3.5 text-[#39FF14]" }), e("span", { className: backendOnline ? "text-[#39FF14] font-bold" : "text-amber-300" }, backendOnline ? "AI Server: Online" : "AI Server: Connecting...")),
e("div", { className: "flex items-center gap-2 px-3.5 py-1.5 rounded-full neon-glass-card" }, e(Database, { className: "w-3.5 h-3.5 text-[#39FF14]" }), e("span", null, history.length + " Scans Logged"))
)
)
),
e("main", { className: "relative z-10 max-w-7xl mx-auto px-6 py-8" },
e("div", { className: "text-center max-w-3xl mx-auto mb-8" },
e("div", { className: "inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#39FF14]/10 border border-[#39FF14]/35 text-[#39FF14] text-xs font-semibold mb-3" }, e(Sparkles, { className: "w-3.5 h-3.5" }), "Next-Gen Sustainable Polymer Scanner"),
e("h2", { className: "text-3xl md:text-5xl font-black tracking-tight mb-2 text-white" }, "Scan Any Plastic. ", e("span", { className: "text-[#39FF14] neon-text-glow" }, "Decode Its Future.")),
e("p", { className: "text-emerald-100/70 text-sm" }, "Instant Resin Code (#1-#7) detection, Indian recycling protocols, DIY upcycling blueprints, and live GPS drop-off routing.")
),
e("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" },
e("div", { className: "lg:col-span-5 neon-glass rounded-3xl p-6" },
e("div", { className: "flex items-center justify-between mb-4 gap-2" },
e("span", { className: "text-xs font-mono uppercase tracking-wider text-[#39FF14] flex items-center gap-2 font-bold" }, e(ScanLine, { className: "w-4 h-4" }), "Optical Polymer Scanner"),
e("div", { className: "flex items-center gap-2" },
!cameraOpen
? e("button", { onClick: startCamera, className: "px-3 py-1 rounded-lg bg-[#39FF14]/15 hover:bg-[#39FF14]/25 border border-[#39FF14]/45 text-[#39FF14] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition" }, e(Video, { className: "w-3.5 h-3.5" }), "Live Cam")
: e("button", { onClick: stopCamera, className: "px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition" }, e(VideoOff, { className: "w-3.5 h-3.5" }), "Close Cam"),
(selectedFile || previewUrl) && e("button", { onClick: () => { stopCamera(); setSelectedFile(null); setPreviewUrl(null); setResult(null); }, className: "text-xs text-emerald-300/70 hover:text-[#39FF14] cursor-pointer" }, "Reset")
)
),
e("div", {
onClick: () => { if (!cameraOpen) fileInputRef.current?.click(); },
onDragOver: (ev: any) => ev.preventDefault(),
onDrop: (ev: any) => { ev.preventDefault(); if (ev.dataTransfer.files?.[0]) handleFile(ev.dataTransfer.files[0]); },
className: "relative h-64 rounded-2xl border-2 border-dashed border-[#39FF14]/45 hover:border-[#39FF14] bg-[#010502]/80 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition group"
},
e("input", { ref: fileInputRef, type: "file", accept: "image/*", className: "hidden", onChange: (ev: any) => { if (ev.target.files?.[0]) handleFile(ev.target.files[0]); } }),
cameraOpen ? [
e("video", { key: "vid", ref: videoRef, autoPlay: true, playsInline: true, muted: true, className: "w-full h-full object-cover" }),
e("div", { key: "hud", className: "absolute inset-4 border border-[#39FF14]/50 rounded-xl pointer-events-none flex items-end justify-center pb-3" },
e("button", {
type: "button",
onClick: (ev: any) => { ev.stopPropagation(); capturePhoto(); },
className: "pointer-events-auto px-4 py-2 rounded-full bg-[#39FF14] text-[#020804] font-black text-xs flex items-center gap-1.5 neon-glow cursor-pointer hover:bg-[#52ff33]"
}, e(Camera, { className: "w-4 h-4" }), "Capture Snapshot")
)
] : previewUrl ? [
e("img", { key: "img", src: previewUrl, alt: "Preview", className: "w-full h-full object-contain p-3" }),
scanning && e(motion.div, { key: "beam", initial: { top: "0%" }, animate: { top: ["0%", "95%", "0%"] }, transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" }, className: "absolute left-0 right-0 h-1 bg-[#39FF14] shadow-[0_0_25px_#39FF14]" })
] : e("div", { className: "text-center p-6" },
e("div", { className: "w-14 h-14 rounded-2xl bg-[#39FF14]/15 border border-[#39FF14]/45 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition neon-glow" }, e(Upload, { className: "w-6 h-6 text-[#39FF14]" })),
e("p", { className: "text-sm font-bold text-white" }, "Drop image here or click 'Live Cam' above"),
e("p", { className: "text-xs text-emerald-200/60 mt-1" }, "Supports Live Webcam & File Upload")
)
),
e("button", { onClick: handleScan, disabled: !selectedFile || scanning, className: "mt-4 w-full py-3.5 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 bg-[#39FF14] text-[#020804] hover:bg-[#52ff33] disabled:opacity-35 transition neon-glow cursor-pointer" },
scanning ? [e(Loader2, { key: "l", className: "w-4 h-4 animate-spin" }), "Decoding Polymer Matrix..."] : [e(ScanLine, { key: "s", className: "w-4 h-4 stroke-[2.5]" }), "Scan Plastic & Generate Action Plan"]
),
error && e("div", { className: "mt-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2" }, e(AlertTriangle, { className: "w-4 h-4 shrink-0 mt-0.5" }), e("span", null, error)),
e("div", { className: "mt-5 pt-4 border-t border-[#39FF14]/20 space-y-3" },
e("div", { className: "flex items-center justify-between gap-2" },
e("div", null,
e("p", { className: "text-xs font-bold text-white" }, "Live GPS Recycling Center Finder"),
e("p", { className: "text-[11px] text-[#39FF14]" }, gpsStatus)
),
e("button", { type: "button", onClick: openLiveMap, className: "px-3.5 py-2 rounded-xl bg-[#39FF14]/20 hover:bg-[#39FF14]/30 border border-[#39FF14]/50 text-xs font-bold text-[#39FF14] flex items-center gap-1.5 transition shrink-0 cursor-pointer" }, e(MapPin, { className: "w-3.5 h-3.5" }), "Open Live Map")
),
e("iframe", {
title: "Recycling Centers Map",
src: "https://maps." + "google" + ".com/maps?q=plastic+recycling+center+" + gpsCoords + "&z=12&output=embed",
className: "w-full h-36 rounded-xl border border-[#39FF14]/30 opacity-90"
})
)
),
e("div", { className: "lg:col-span-7 space-y-6" },
result ? e(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, className: "neon-glass rounded-3xl p-6 md:p-8 space-y-6" },
e("div", { className: "flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#39FF14]/20" },
e("div", { className: "flex items-center gap-4" },
e("div", { className: "w-16 h-16 rounded-2xl bg-[#39FF14] flex flex-col items-center justify-center text-[#020804] font-black neon-glow shrink-0" },
e("span", { className: "text-[10px] uppercase tracking-wider opacity-80" }, "Code"),
e("span", { className: "text-2xl leading-none" }, "#" + result.resin_code)
),
e("div", null, e("h3", { className: "text-xl md:text-2xl font-bold text-white" }, result.item_name), e("p", { className: "text-sm text-[#39FF14] font-medium" }, result.resin_name || result.plastic_type))
),
e("div", { className: "flex flex-col items-end gap-1.5" },
result.recyclable ? e("span", { className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#39FF14]/20 border border-[#39FF14]/50 text-[#39FF14] text-xs font-bold" }, e(CheckCircle2, { className: "w-3.5 h-3.5" }), "Recyclable Stream") : e("span", { className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-bold" }, e(XCircle, { className: "w-3.5 h-3.5" }), "Special Disposal"),
e("button", { onClick: downloadReport, className: "text-[11px] text-[#39FF14] hover:underline flex items-center gap-1 font-bold cursor-pointer" }, e(Download, { className: "w-3 h-3" }), "Download Eco-Report")
)
),
e("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4" },
e("div", { className: "p-4 rounded-2xl neon-glass-card space-y-2" }, e("div", { className: "flex items-center gap-2 text-[#39FF14] text-xs font-bold uppercase tracking-wider" }, e(Recycle, { className: "w-4 h-4" }), "Recycling Protocol"), e("p", { className: "text-sm text-emerald-50/90 leading-relaxed" }, result.recycling_instructions)),
e("div", { className: "p-4 rounded-2xl neon-glass-card space-y-2" }, e("div", { className: "flex items-center gap-2 text-[#39FF14] text-xs font-bold uppercase tracking-wider" }, e(Sparkles, { className: "w-4 h-4" }), "DIY Upcycling Blueprint"), e("p", { className: "text-sm text-emerald-50/90 leading-relaxed" }, result.upcycling_idea))
),
e("div", { className: "p-3.5 rounded-xl bg-[#39FF14]/10 border border-[#39FF14]/30 flex items-center justify-between gap-4 text-xs" },
e("div", { className: "flex items-center gap-2.5 text-emerald-100" }, e(ShieldAlert, { className: "w-4 h-4 text-[#39FF14] shrink-0" }), e("span", null, result.safety_note || "Rinse before recycling and avoid heating single-use plastics.")),
e("span", { className: "text-[11px] font-mono font-bold text-[#39FF14] shrink-0" }, result.db_saved ? "? PostgreSQL Synced" : "? Ledger Saved")
)
) : e("div", { className: "neon-glass rounded-3xl p-8 text-center" },
e(ScanLine, { className: "w-10 h-10 text-[#39FF14] mx-auto mb-3 animate-pulse" }),
e("h3", { className: "text-base font-bold text-white" }, "Ready for Optical Polymer Analysis"),
e("p", { className: "text-xs text-emerald-200/70 max-w-md mx-auto mt-1" }, "Click 'Live Cam' or upload any plastic sample on the left to decode its Resin Code (#1-#7), recyclability stream, and DIY reuse plan.")
),
e("div", { className: "neon-glass rounded-3xl p-6" },
e("div", { className: "flex items-center justify-between mb-4" },
e("div", { className: "flex items-center gap-2" }, e(Database, { className: "w-4 h-4 text-[#39FF14]" }), e("h3", { className: "text-sm font-bold text-white" }, "Live PostgreSQL Scan Ledger")),
e("span", { className: "text-xs font-mono font-bold text-[#39FF14] bg-[#39FF14]/15 px-3 py-1 rounded-full border border-[#39FF14]/35" }, "Impact: " + totalCo2 + "g CO2 Offset")
),
history.length > 0 ? e("div", { className: "space-y-2.5 max-h-60 overflow-y-auto pr-1" },
history.map((item, idx) => e("div", { key: item.id || idx, className: "p-3 rounded-xl neon-glass-card flex items-center justify-between gap-3 text-xs" },
e("div", { className: "flex items-center gap-3 min-w-0" },
e("span", { className: "w-7 h-7 rounded-lg bg-[#39FF14]/20 border border-[#39FF14]/45 text-[#39FF14] font-black flex items-center justify-center shrink-0" }, "#" + item.resin_code),
e("div", { className: "truncate" }, e("p", { className: "font-bold text-white truncate" }, item.item_name), e("p", { className: "text-[11px] text-emerald-200/60 truncate" }, item.resin_name || item.plastic_type))
),
e("span", { className: "px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 " + (item.recyclable ? "bg-[#39FF14]/20 text-[#39FF14] border border-[#39FF14]/40" : "bg-amber-500/20 text-amber-300 border border-amber-400/40") }, item.recyclable ? "Recyclable" : "Special")
))
) : e("p", { className: "text-xs text-emerald-200/60 text-center py-4" }, "Scan your first item to populate the live PostgreSQL community ledger!")
)
)
)
)
);
}
