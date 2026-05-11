// DocumentNeuralGraph — Seçilen bağlam kaynaklarını (içtihat / duruşma /
// önceki belge / not) merkez "üretilecek belge" düğümü etrafında animasyonlu
// SVG nöral graf olarak gösterir. Hiçbir API çağrısı yapmaz; tamamen istemci.
import { useMemo } from "react";
import { motion } from "framer-motion";
import { FileText, Gavel, AudioLines, FileStack, StickyNote, Sparkles } from "lucide-react";
import type { PrecedentChoice } from "./PrecedentContextStep";
import { HEARING_KIND, kindFor, kindLabel } from "@/lib/legal/contextKinds";

interface Props {
  selected: PrecedentChoice[];
  documentTitle?: string;
  height?: number;
  /** Demo modu: sahte 6 düğüm gösterir (ana sayfa için) */
  demo?: boolean;
}

const KIND_COLORS: Record<string, string> = {
  emsal: "hsl(217, 91%, 60%)",     // mavi
  hearing: "hsl(280, 80%, 65%)",   // mor
  prior: "hsl(160, 70%, 50%)",     // yeşil-mavi
  note: "hsl(45, 90%, 60%)",       // amber
};

const ICONS: Record<string, any> = {
  emsal: Gavel,
  hearing: AudioLines,
  prior: FileStack,
  note: StickyNote,
};

const DEMO_NODES = [
  { id: "d1", kind: "emsal", label: "Yargıtay 9. HD" },
  { id: "d2", kind: "emsal", label: "Danıştay 13. D" },
  { id: "d3", kind: "hearing", label: "Duruşma #2" },
  { id: "d4", kind: "prior: ", label: "Önceki Dilekçe" },
  { id: "d5", kind: "prior", label: "İhtarname Taslağı" },
  { id: "d6", kind: "note", label: "Müvekkil Notu" },
];

const DocumentNeuralGraph = ({ selected, documentTitle = "Üretilecek Belge", height = 220, demo = false }: Props) => {
  const nodes = useMemo(() => {
    if (demo) {
      return DEMO_NODES.map((n) => ({
        id: n.id,
        kind: (n.kind.trim() as keyof typeof KIND_COLORS) ?? "emsal",
        label: n.label,
      }));
    }
    return selected.slice(0, 18).map((p) => ({
      id: p.documentId,
      kind: kindFor(p.documentId),
      label: p.title || p.court || "Kaynak",
    }));
  }, [selected, demo]);

  const W = 640;
  const H = height;
  const cx = W / 2;
  const cy = H / 2;
  const radius = Math.min(H, 320) / 2 - 30;

  const positioned = nodes.map((n, i) => {
    const total = Math.max(nodes.length, 1);
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    return { ...n, x, y };
  });

  const counts = positioned.reduce<Record<string, number>>((acc, n) => {
    acc[n.kind] = (acc[n.kind] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-primary/5 via-background to-background">
      <div className="absolute top-2 left-3 z-10 flex flex-wrap items-center gap-1.5">
        {(["emsal", "hearing", "prior", "note"] as const).map((k) => (
          <span
            key={k}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] bg-background/70 backdrop-blur border border-border/50"
            style={{ color: KIND_COLORS[k] }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: KIND_COLORS[k] }} />
            {kindLabel(k)} {counts[k] ? `· ${counts[k]}` : ""}
          </span>
        ))}
        {selected.length > 18 && !demo && (
          <span className="text-[10px] text-muted-foreground">+{selected.length - 18} daha</span>
        )}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.6" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </radialGradient>
          <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Merkez parıltı */}
        <circle cx={cx} cy={cy} r={radius * 0.55} fill="url(#centerGlow)" />

        {/* Bağlantı çizgileri — akan dash animasyonu */}
        {positioned.map((n, i) => (
          <motion.line
            key={`l-${n.id}`}
            x1={cx} y1={cy} x2={n.x} y2={n.y}
            stroke={KIND_COLORS[n.kind] || "hsl(var(--primary))"}
            strokeWidth={1.2}
            strokeDasharray="4 6"
            strokeOpacity={0.55}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.55, strokeDashoffset: [0, -40] }}
            transition={{
              pathLength: { duration: 0.6, delay: i * 0.04 },
              opacity: { duration: 0.4, delay: i * 0.04 },
              strokeDashoffset: { duration: 2.4, repeat: Infinity, ease: "linear" },
            }}
          />
        ))}

        {/* Kenar düğümleri */}
        {positioned.map((n, i) => {
          const c = KIND_COLORS[n.kind] || "hsl(var(--primary))";
          return (
            <g key={n.id}>
              <motion.circle
                cx={n.x} cy={n.y} r={9}
                fill={c}
                filter="url(#nodeGlow)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.25, 1], opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.05 }}
              />
              <motion.circle
                cx={n.x} cy={n.y} r={9}
                fill="none"
                stroke={c}
                strokeOpacity={0.5}
                animate={{ r: [9, 16, 9], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.2 }}
              />
              <text
                x={n.x}
                y={n.y + (n.y < cy ? -14 : 22)}
                textAnchor="middle"
                fontSize="10"
                fill="hsl(var(--foreground))"
                opacity={0.85}
                style={{ pointerEvents: "none" }}
              >
                {n.label.length > 22 ? n.label.slice(0, 21) + "…" : n.label}
              </text>
            </g>
          );
        })}

        {/* Merkez düğüm */}
        <motion.circle
          cx={cx} cy={cy} r={26}
          fill="hsl(var(--primary))"
          filter="url(#nodeGlow)"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.1, 1] }}
          transition={{ duration: 0.6 }}
        />
        <foreignObject x={cx - 14} y={cy - 14} width={28} height={28} style={{ pointerEvents: "none" }}>
          <div className="w-full h-full flex items-center justify-center text-primary-foreground">
            <Sparkles className="w-4 h-4" />
          </div>
        </foreignObject>
        <text x={cx} y={cy + 44} textAnchor="middle" fontSize="11" fontWeight="600" fill="hsl(var(--foreground))">
          {documentTitle.length > 28 ? documentTitle.slice(0, 27) + "…" : documentTitle}
        </text>
      </svg>

      {nodes.length === 0 && !demo && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-xs text-muted-foreground bg-background/80 px-3 py-1.5 rounded-full border border-border/50">
            Bağlam seçin — içtihat, duruşma, önceki belge veya not
          </p>
        </div>
      )}
    </div>
  );
};

export default DocumentNeuralGraph;
