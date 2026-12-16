"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ScanLine, Upload, Recycle, AlertTriangle, Sparkles, MapPin, ShieldAlert, Leaf, CheckCircle2, XCircle, Loader2, Camera, Video, VideoOff, Download, BookOpen, X, Sprout, Trees } from "lucide-react";

const RESIN_GUIDE = [
  { code: "1", short: "PET", name: "Polyethylene Terephthalate", safe: "Single-use only. Do NOT refill with hot liquids.", recycle: "Widely recycled across India into polyester fiber & bottles." },
  { code: "2", short: "HDPE", name: "High-Density Polyethylene", safe: "Food-safe & sturdy (milk jugs, shampoo bottles).", recycle: "High scrap value; accepted by all kabadiwalas & MRFs." },
  { code: "3", short: "PVC", name: "Polyvinyl Chloride", safe: "Contains phthalates/chlorine; never burn or microwave.", recycle: "Special industrial pipe/construction recycling only." },
  { code: "4", short: "LDPE", name: "Low-Density Polyethylene", safe: "Flexible films, carry bags, squeeze bottles.", recycle: "Clean & dry before dropping at dry-waste collection centers." },
  { code: "5", short: "PP", name: "Polypropylene", safe: "Microwave-safe food tubs, bottle caps, straws.", recycle: "Highly recyclable; keep caps attached to bottles." },
  { code: "6", short: "PS", name: "Polystyrene (Thermocol)", safe: "Avoid hot food/tea in foam cups (leaches styrene).", recycle: "Difficult to recycle; minimize use & drop at dry hubs." },
  { code: "7", short: "OTHER", name: "Polycarbonate, Silicone, Multi-layer", safe: "Mixed polymers & MLP chip packets.", recycle: "Send multi-layer packaging to cement co-processing / eco-bricks." }
];

function EcoTerrarium({ scanCount, totalCo2, onDemoBoost, onResetPlant }: { scanCount: number; totalCo2: number; onDemoBoost: () => void; onResetPlant: () => void }) {
  const e = React.createElement;
  let stage = 0;
  let stageTitle = "Stage 0: Virgin Eco-Sand";
  let nextGoal = 10;
  let stageDesc = `${10 - scanCount} more scans to unlock your Glowing Neon Seed!`;

  if (scanCount >= 100) { stage = 4; stageTitle = "Stage 4: Full Neon Canopy Tree (100+ Scans)"; nextGoal = 100; stageDesc = "Maximum Impact! Your plastic diversion has grown a full carbon-absorbing Neon Tree."; }
  else if (scanCount >= 50) { stage = 3; stageTitle = "Stage 3: Thriving Eco-Plant (50+ Scans)"; nextGoal = 100; stageDesc = `${100 - scanCount} more scans to evolve into a Full Neon Tree!`; }
  else if (scanCount >= 25) { stage = 2; stageTitle = "Stage 2: Tiny 2-Leaf Sprout (25+ Scans)"; nextGoal = 50; stageDesc = `${50 - scanCount} more scans to grow into a Big Branching Plant!`; }
  else if (scanCount >= 10) { stage = 1; stageTitle = "Stage 1: Germinating Neon Seed (10+ Scans)"; nextGoal = 25; stageDesc = `${25 - scanCount} more scans to sprout your first two leaves!`; }

  const progressPct = stage === 4 ? 100 : Math.min(100, Math.round((scanCount / nextGoal) * 100));

  return e("div", { className: "neon-glass rounded-3xl p-6 space-y-4 relative overflow-hidden" },
    e("div", { className: "flex flex-wrap items-center justify-between gap-2" },
      e("div", { className: "flex items-center gap-2" },
        stage >= 4 ? e(Trees, { className: "w-5 h-5 text-[#39FF14]" }) : e(Sprout, { className: "w-5 h-5 text-[#39FF14]" }),
        e("h3", { className: "text-sm font-black tracking-wide text-white uppercase" }, "Living Eco-Growth Terrarium")
      ),
      e("div", { className: "flex items-center gap-2" },
        e("button", { type: "button", onClick: onDemoBoost, className: "text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#39FF14]/20 border border-[#39FF14]/35 text-[#39FF14] cursor-pointer transition" }, "+ Preview Next Stage"), e("button", { type: "button", onClick: onResetPlant, title: "Reset plant back to 0: Sand for a fresh demo", className: "text-[10px] font-mono px-2.5 py-1 rounded-full bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-300 cursor-pointer transition" }, "Reset Plant"),
        e("span", { className: "text-xs font-mono font-bold text-[#39FF14] bg-[#39FF14]/15 px-3 py-1 rounded-full border border-[#39FF14]/40" }, `${scanCount} Scans | ${totalCo2}g CO2`)
      )
    ),
    e("div", { className: "relative h-52 rounded-2xl bg-gradient-to-b from-[#020c06] via-[#04180c] to-[#082412] border border-[#39FF14]/30 flex items-end justify-center overflow-hidden" },
      e("div", { className: "absolute top-4 left-8 w-1.5 h-1.5 rounded-full bg-[#39FF14] animate-ping" }),
      e("div", { className: "absolute top-8 right-12 w-2 h-2 rounded-full bg-[#39FF14]/70 animate-pulse" }),
      e("div", { className: "absolute top-3 left-3 flex flex-wrap gap-1.5 text-[10px] font-mono" },
        e("span", { className: "px-2 py-0.5 rounded bg-[#39FF14]/20 text-[#39FF14] border border-[#39FF14]/40" }, "0: Sand"),
        e("span", { className: `px-2 py-0.5 rounded border ${scanCount >= 10 ? "bg-[#39FF14] text-[#020804] font-bold border-[#39FF14]" : "bg-black/40 text-emerald-200/40 border-white/10"}` }, "10: Seed"),
        e("span", { className: `px-2 py-0.5 rounded border ${scanCount >= 25 ? "bg-[#39FF14] text-[#020804] font-bold border-[#39FF14]" : "bg-black/40 text-emerald-200/40 border-white/10"}` }, "25: Sprout"),
        e("span", { className: `px-2 py-0.5 rounded border ${scanCount >= 50 ? "bg-[#39FF14] text-[#020804] font-bold border-[#39FF14]" : "bg-black/40 text-emerald-200/40 border-white/10"}` }, "50: Plant"),
        e("span", { className: `px-2 py-0.5 rounded border ${scanCount >= 100 ? "bg-[#39FF14] text-[#020804] font-bold border-[#39FF14]" : "bg-black/40 text-emerald-200/40 border-white/10"}` }, "100: Tree")
      ),
      e("svg", { viewBox: "0 0 360 180", className: "w-full h-full max-w-md animate-float-slow" },
        e("defs", null, e("radialGradient", { id: "sandGrad", cx: "50%", cy: "50%", r: "50%" }, e("stop", { offset: "0%", stopColor: "#d4a359" }), e("stop", { offset: "100%", stopColor: "#6b4c1e" }))),
        stage === 4 && e("g", null,
          e("path", { d: "M172 145 Q175 105 168 72 L192 72 Q185 105 188 145 Z", fill: "#5c3a18" }),
          e("circle", { cx: "180", cy: "55", r: "42", fill: "#15803d" }),
          e("circle", { cx: "145", cy: "68", r: "30", fill: "#22c55e" }),
          e("circle", { cx: "215", cy: "68", r: "30", fill: "#22c55e" }),
          e("circle", { cx: "180", cy: "42", r: "28", fill: "#39FF14" }),
          e("circle", { cx: "155", cy: "55", r: "4", fill: "#fde047" }),
          e("circle", { cx: "205", cy: "58", r: "4", fill: "#fde047" })
        ),
        stage === 3 && e("g", null,
          e("path", { d: "M180 145 L180 65", stroke: "#39FF14", strokeWidth: "6", strokeLinecap: "round" }),
          e("path", { d: "M180 120 Q145 108 135 88 Q162 90 180 112", fill: "#39FF14" }),
          e("path", { d: "M180 115 Q215 102 225 82 Q198 85 180 108", fill: "#22c55e" }),
          e("path", { d: "M180 92 Q148 75 142 54 Q168 60 180 85", fill: "#39FF14" }),
          e("path", { d: "M180 88 Q212 70 218 50 Q192 58 180 82", fill: "#22c55e" })
        ),
        stage === 2 && e("g", null,
          e("path", { d: "M180 145 L180 102", stroke: "#39FF14", strokeWidth: "4.5", strokeLinecap: "round" }),
          e("path", { d: "M180 112 Q152 98 148 84 Q170 86 180 108", fill: "#39FF14" }),
          e("path", { d: "M180 112 Q208 98 212 84 Q190 86 180 108", fill: "#39FF14" })
        ),
        stage === 1 && e("g", null,
          e("ellipse", { cx: "180", cy: "136", rx: "11", ry: "7", fill: "#39FF14" }),
          e("path", { d: "M180 129 Q184 121 189 123", stroke: "#39FF14", strokeWidth: "2.5", fill: "none" })
        ),
        e("path", { d: "M40 180 Q180 112 320 180 Z", fill: "url(#sandGrad)" })
      )
    ),
    e("div", { className: "space-y-2" },
      e("div", { className: "flex items-center justify-between text-xs" },
        e("span", { className: "font-bold text-[#39FF14]" }, stageTitle),
        e("span", { className: "font-mono text-emerald-200/80" }, stage === 4 ? "MAX LEVEL" : `${scanCount} / ${nextGoal} Scans`)
      ),
      e("div", { className: "w-full h-2.5 rounded-full bg-black/60 border border-[#39FF14]/25 overflow-hidden" },
        e("div", { className: "h-full bg-gradient-to-r from-emerald-500 to-[#39FF14] transition-all duration-500 neon-glow", style: { width: `${progressPct}%` } })
      ),
      e("p", { className: "text-[11px] text-emerald-200/70" }, stageDesc)
    )
  );
}
function BioVeinsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width / 2, y: height / 2, active: false };
    let clickShape: { x: number; y: number; life: number } | null = null;

    // Generate organic tree-vein root nodes along left & right edges
    const roots: { x: number; y: number; side: number; phase: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? 0 : 1;
      roots.push({
        x: side === 0 ? 0 : width,
        y: (height / 14) * i + 30,
        side,
        phase: i * 0.6,
      });
    }

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      roots.forEach((r, idx) => {
        r.x = r.side === 0 ? 0 : width;
        r.y = (height / 14) * idx + 30;
      });
    };

    const onMouseMove = (ev: MouseEvent) => {
      mouse.x = ev.clientX;
      mouse.y = ev.clientY;
      mouse.active = true;
    };

    const onClick = (ev: MouseEvent) => {
      clickShape = { x: ev.clientX, y: ev.clientY, life: 1.0 };
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("click", onClick);

    const drawBranch = (x1: number, y1: number, x2: number, y2: number, depth: number, alpha: number) => {
      if (depth <= 0) return;
      const midX = (x1 + x2) * 0.5 + (y2 - y1) * 0.14;
      const midY = (y1 + y2) * 0.5 - (x2 - x1) * 0.14;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(midX, midY, x2, y2);
      ctx.strokeStyle = `rgba(57, 255, 20, ${alpha})`;
      ctx.shadowBlur = 0; ctx.lineWidth = depth * 0.65;
      ctx.stroke();

      if (depth > 1) {
        const forkX = midX + (x2 - x1) * 0.25 + (Math.random() - 0.5) * 18;
        const forkY = midY + (y2 - y1) * 0.25 + (Math.random() - 0.5) * 18;
        drawBranch(midX, midY, forkX, forkY, depth - 1, alpha * 0.65);
      }
    };

    const drawEcoLeafShape = (cx: number, cy: number, life: number) => {
      const scale = (1.15 - life * 0.35) * 58;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((1 - life) * 0.8);
      ctx.shadowColor = "#39FF14";
      ctx.shadowBlur = 22;
      ctx.strokeStyle = `rgba(57, 255, 20, ${life})`;
      ctx.lineWidth = 2.2;

      // 3-petal Circular Eco-Leaf / Recycling Constellation
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -scale * 0.2);
        ctx.bezierCurveTo(scale * 0.55, -scale * 0.85, scale * 0.85, -scale * 0.15, 0, -scale * 1.05);
        ctx.bezierCurveTo(-scale * 0.85, -scale * 0.15, -scale * 0.55, -scale * 0.85, 0, -scale * 0.2);
        ctx.stroke();

        // Inner leaf vein
        ctx.beginPath();
        ctx.moveTo(0, -scale * 0.25);
        ctx.lineTo(0, -scale * 0.92);
        ctx.strokeStyle = `rgba(57, 255, 20, ${life * 0.6})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };

    let tick = 0;
    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);

      // Draw organic side tree veins traveling toward mouse cursor
      roots.forEach((r) => {
        const dx = mouse.x - r.x;
        const dy = mouse.y - r.y;
        const dist = Math.hypot(dx, dy);
        const reach = Math.min(260, Math.max(95, 420 - dist * 0.45));
        const angle = Math.atan2(dy, dx) + Math.sin(tick + r.phase) * 0.12;
        const tipX = r.x + Math.cos(angle) * reach;
        const tipY = r.y + Math.sin(angle) * reach;

        drawBranch(r.x, r.y, tipX, tipY, 3, 0.28);

        // Glowing bio-node tip
        ctx.beginPath();
        ctx.arc(tipX, tipY, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(57, 255, 20, 0.75)";
        ctx.fill();
      });

      // On click: converge veins into a glowing 3-Leaf Circular Eco-Symbol
      if (clickShape && clickShape.life > 0) {
        drawEcoLeafShape(clickShape.x, clickShape.y, clickShape.life);
        clickShape.life -= 0.018;
        if (clickShape.life <= 0) clickShape = null;
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return React.createElement("canvas", {
    ref: canvasRef,
    className: "fixed inset-0 pointer-events-none z-[1]",
  });
}

export default function EccoVisionApp() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [demoBonusScans, setDemoBonusScans] = useState(0);
  const [gpsCoords, setGpsCoords] = useState("17.9426,83.4217");
  const [gpsStatus, setGpsStatus] = useState("Bhogapuram / Vizag Hub Ready");
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fetchHistory = async () => {
    try {
      const host = (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) ? 'http://127.0.0.1:8000' : 'https://deadline-finish-rev-cocktail.trycloudflare.com';
      const res = await fetch(host + "/api/scans");
      if (res.ok) { const data = await res.json(); setHistory(data.scans || []); setBackendOnline(true); }
      else { setBackendOnline(false); }
    } catch { setBackendOnline(false); }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 4000);
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { const c = pos.coords.latitude.toFixed(4) + "," + pos.coords.longitude.toFixed(4); setGpsCoords(c); setGpsStatus("GPS Locked: " + c); },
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
    const text = ["=== ECCOVISION (PS-34) SUSTAINABILITY SCAN REPORT ===", "Item: " + result.item_name, "Resin Code: #" + result.resin_code + " (" + (result.resin_name || result.plastic_type) + ")", "Recyclable: " + (result.recyclable ? "YES" : "SPECIAL DISPOSAL"), "", "[RECYCLING PROTOCOL]", result.recycling_instructions, "", "[DIY UPCYCLING BLUEPRINT]", result.upcycling_idea].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "EccoVision-Report-Code-" + result.resin_code + ".txt";
    a.click();
  };

  const startCamera = async () => {
    setError(null); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream; setCameraOpen(true);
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
    canvas.width = video.videoWidth || 640; canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], "webcam-scan.jpg", { type: "image/jpeg" });
      setSelectedFile(file); setPreviewUrl(URL.createObjectURL(file)); stopCamera();
    }, "image/jpeg", 0.92);
  };

  const handleFile = (f: File) => { stopCamera(); setSelectedFile(f); setPreviewUrl(URL.createObjectURL(f)); setResult(null); setError(null); };

  const handleScan = async () => {
    if (!selectedFile) return;
    setScanning(true); setError(null);
    try {
      const fd = new FormData(); fd.append("file", selectedFile);
      const host = (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) ? 'http://127.0.0.1:8000' : 'https://deadline-finish-rev-cocktail.trycloudflare.com';
      const res = await fetch(host + "/api/scan", { method: "POST", body: fd });
      if (!res.ok) { const err = await res.json(); throw new Error(err.detail || "Scan failed"); }
      const data = await res.json(); setResult(data); setHistory((prev) => [data, ...prev]); fetchHistory();
    } catch (err: any) { setError(err.message || "Failed to connect to backend"); }
    finally { setScanning(false); }
  };

  const handleResetPlant = async () => { setDemoBonusScans(0); setHistory([]); try { await fetch("http://127.0.0.1:" + "8000/api/reset", { method: "POST" }); } catch {} }; const handleDemoBoost = () => {
    const total = history.length + demoBonusScans;
    if (total < 10) setDemoBonusScans(10 - history.length);
    else if (total < 25) setDemoBonusScans(25 - history.length);
    else if (total < 50) setDemoBonusScans(50 - history.length);
    else if (total < 100) setDemoBonusScans(100 - history.length);
    else setDemoBonusScans(0);
  };

  const effectiveScans = history.length + demoBonusScans;
  const totalCo2 = effectiveScans * 45;
  const e = React.createElement;

  return e("div", { className: "min-h-screen bg-[#020804] text-emerald-50 relative overflow-x-hidden" },
    e(BioVeinsCanvas, null), e("div", { className: "fixed inset-0 pointer-events-none" },
      e("div", { className: "absolute top-[-12%] left-[-8%] w-[540px] h-[540px] bg-[#39FF14]/15 rounded-full blur-[140px]" }),
      e("div", { className: "absolute bottom-[-12%] right-[-8%] w-[540px] h-[540px] bg-[#00FF66]/12 rounded-full blur-[140px]" }), e("div", { className: "absolute inset-0 opacity-[0.09]", style: { backgroundImage: "linear-gradient(to right, #39FF14 1px, transparent 1px), linear-gradient(to bottom, #39FF14 1px, transparent 1px)", backgroundSize: "40px 40px" } }), e("div", { className: "absolute top-1/4 left-1/3 w-2 h-2 rounded-full bg-[#39FF14] animate-ping" }), e("div", { className: "absolute top-2/3 right-1/4 w-2 h-2 rounded-full bg-[#39FF14] animate-pulse" })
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
              e("h1", { className: "text-xl font-black tracking-wider text-[#39FF14] neon-text-glow" }, "ECCOVISION"),
              e("span", { className: "text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#39FF14]/15 text-[#39FF14] border border-[#39FF14]/40" }, "PS-34")
            ),
            e("p", { className: "text-xs text-emerald-200/70" }, "Neon Polymer Vision & Circular Waste Intelligence")
          )
        ),
        e("div", { className: "flex flex-wrap items-center gap-3 text-xs" },
          e("button", { onClick: () => setShowGuide(true), className: "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#39FF14]/15 hover:bg-[#39FF14]/25 border border-[#39FF14]/45 text-[#39FF14] font-bold cursor-pointer transition" }, e(BookOpen, { className: "w-3.5 h-3.5" }), "Resin #1-#7 Guide"),
          e("div", { className: "flex items-center gap-2 px-3.5 py-1.5 rounded-full neon-glass-card" },
            e("span", { className: `w-2 h-2 rounded-full ${backendOnline ? "bg-[#39FF14] animate-pulse" : "bg-amber-400"}` }),
            e("span", { className: backendOnline ? "text-[#39FF14] font-bold" : "text-amber-300" }, backendOnline ? "AI Server: Online" : "AI Server: Connecting...")
          )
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
!cameraOpen ? e("button", { onClick: startCamera, className: "px-3 py-1 rounded-lg bg-[#39FF14]/15 hover:bg-[#39FF14]/25 border border-[#39FF14]/45 text-[#39FF14] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition" }, e(Video, { className: "w-3.5 h-3.5" }), "Live Cam") : e("button", { onClick: stopCamera, className: "px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition" }, e(VideoOff, { className: "w-3.5 h-3.5" }), "Close Cam"),
(selectedFile || previewUrl) && e("button", { onClick: () => { stopCamera(); setSelectedFile(null); setPreviewUrl(null); setResult(null); }, className: "text-xs text-emerald-300/70 hover:text-[#39FF14] cursor-pointer" }, "Reset")
)
),
e("div", { onClick: () => { if (!cameraOpen) fileInputRef.current?.click(); }, onDragOver: (ev: any) => ev.preventDefault(), onDrop: (ev: any) => { ev.preventDefault(); if (ev.dataTransfer.files?.[0]) handleFile(ev.dataTransfer.files[0]); }, className: "relative h-64 rounded-2xl border-2 border-dashed border-[#39FF14]/45 hover:border-[#39FF14] bg-[#010502]/80 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition group" },
e("input", { ref: fileInputRef, type: "file", accept: "image/*", className: "hidden", onChange: (ev: any) => { if (ev.target.files?.[0]) handleFile(ev.target.files[0]); } }),
cameraOpen ? [
e("video", { key: "vid", ref: videoRef, autoPlay: true, playsInline: true, muted: true, className: "w-full h-full object-cover" }),
e("div", { key: "hud", className: "absolute inset-4 border border-[#39FF14]/50 rounded-xl pointer-events-none flex items-end justify-center pb-3" },
e("button", { type: "button", onClick: (ev: any) => { ev.stopPropagation(); capturePhoto(); }, className: "pointer-events-auto px-4 py-2 rounded-full bg-[#39FF14] text-[#020804] font-black text-xs flex items-center gap-1.5 neon-glow cursor-pointer hover:bg-[#52ff33]" }, e(Camera, { className: "w-4 h-4" }), "Capture Snapshot")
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
e("button", { onClick: handleScan, disabled: !selectedFile || scanning, className: "mt-4 w-full py-3.5 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 bg-[#39FF14] text-[#020804] hover:bg-[#52ff33] disabled:opacity-35 transition neon-glow cursor-pointer btn-shimmer" },
scanning ? [e(Loader2, { key: "l", className: "w-4 h-4 animate-spin" }), "Decoding Polymer Matrix..."] : [e(ScanLine, { key: "s", className: "w-4 h-4 stroke-[2.5]" }), "Scan Plastic & Generate Action Plan"]
),
error && e("div", { className: "mt-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2" }, e(AlertTriangle, { className: "w-4 h-4 shrink-0 mt-0.5" }), e("span", null, error)),
e("div", { className: "mt-5 pt-4 border-t border-[#39FF14]/20 space-y-3" },
e("div", { className: "flex items-center justify-between gap-2" },
e("div", null, e("p", { className: "text-xs font-bold text-white" }, "Live GPS Recycling Center Finder"), e("p", { className: "text-[11px] text-[#39FF14]" }, gpsStatus)),
e("button", { type: "button", onClick: openLiveMap, className: "px-3.5 py-2 rounded-xl bg-[#39FF14]/20 hover:bg-[#39FF14]/30 border border-[#39FF14]/50 text-xs font-bold text-[#39FF14] flex items-center gap-1.5 transition shrink-0 cursor-pointer" }, e(MapPin, { className: "w-3.5 h-3.5" }), "Open Live Map")
),
e("iframe", { title: "Recycling Centers Map", src: "https://maps." + "google" + ".com/maps?q=plastic+recycling+center+" + gpsCoords + "&z=12&output=embed", className: "w-full h-36 rounded-xl border border-[#39FF14]/30 opacity-90" })
)
),
e("div", { className: "lg:col-span-7 space-y-6" },
result ? e(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, className: "neon-glass rounded-3xl p-6 md:p-8 space-y-6" },
e("div", { className: "flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#39FF14]/20" },
e("div", { className: "flex items-center gap-4" },
e("div", { className: "w-16 h-16 rounded-2xl bg-[#39FF14] flex flex-col items-center justify-center text-[#020804] font-black neon-glow shrink-0 ring-2 ring-[#39FF14]/60 ring-offset-2 ring-offset-[#020804]" }, e("span", { className: "text-[10px] uppercase tracking-wider opacity-80" }, "Code"), e("span", { className: "text-2xl leading-none" }, "#" + result.resin_code)),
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
e("span", { className: "text-[11px] font-mono font-bold text-[#39FF14] shrink-0 flex items-center gap-1" }, e(Leaf, { className: "w-3 h-3" }), "+1 Eco-Growth Point")
)
) : e("div", { className: "neon-glass rounded-3xl p-8 text-center" },
e(ScanLine, { className: "w-10 h-10 text-[#39FF14] mx-auto mb-3 animate-pulse" }),
e("h3", { className: "text-base font-bold text-white" }, "Ready for Optical Polymer Analysis"),
e("p", { className: "text-xs text-emerald-200/70 max-w-md mx-auto mt-1" }, "Click 'Live Cam' or upload any plastic sample on the left to decode its Resin Code (#1-#7) and grow your Eco-Terrarium below.")
),
e(EcoTerrarium, { scanCount: effectiveScans, totalCo2: totalCo2, onDemoBoost: handleDemoBoost, onResetPlant: handleResetPlant })
)
)
)
);
}










