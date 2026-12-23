import { useGetInsights } from "@workspace/api-client-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip,
  ResponsiveContainer, BarChart, Bar, Cell, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { motion } from "framer-motion";
import {
  Loader2, Database, Network, Cpu, Activity,
  BarChart2, GitCompare, Target,
} from "lucide-react";

const CARD = "glass-panel p-6 rounded-3xl";
const TOOLTIP_STYLE = {
  backgroundColor: "#0f172a",
  borderColor: "#1e293b",
  borderRadius: "10px",
  color: "#f1f5f9",
  fontSize: 13,
};

export default function Insights() {
  const { data, isLoading, error } = useGetInsights();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Loading model insights…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-8 text-center max-w-lg mx-auto mt-20">
        <Activity className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h2 className="text-xl font-bold text-destructive mb-2">Failed to load insights</h2>
        <p className="text-muted-foreground text-sm">Ensure the Python processing service is running on port 5001.</p>
      </div>
    );
  }

  const card = (delay: number, col: string, children: React.ReactNode) => (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={`${CARD} ${col}`}
    >
      {children}
    </motion.div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Model &amp; Dataset Insights</h1>
        <p className="text-muted-foreground mt-2">
          Full technical overview — architecture, training performance, per-class metrics, and model comparison.
        </p>
      </header>

      {/* ── Row 1: Model info + Dataset stats ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {card(0, "lg:col-span-1",
          <>
            <SectionHeader icon={<Network className="w-5 h-5" />} title="Model Architecture" color="text-primary bg-primary/10" />
            <div className="mt-5 space-y-3">
              <InfoRow label="Framework" value={data.modelInfo.framework} />
              <InfoRow label="Base Model" value={data.modelInfo.architecture} />
              <InfoRow label="Parameters" value={data.modelInfo.parameters} />
              <InfoRow label="Input Size" value={data.modelInfo.inputSize} />
            </div>
            <div className="mt-5 pt-5 border-t border-white/5 text-xs text-muted-foreground leading-relaxed">
              <span className="text-primary font-semibold">Grad-CAM (XAI):</span> Gradient-weighted Class Activation Mapping highlights regions that most influenced the model&apos;s decision — making predictions interpretable for clinicians.
            </div>
          </>
        )}

        {card(0.05, "lg:col-span-2",
          <>
            <SectionHeader icon={<Database className="w-5 h-5" />} title="Training Dataset" color="text-cyan-400 bg-cyan-400/10" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 mb-6">
              <StatBox label="Total Scans" value={data.datasetInfo.totalImages.toLocaleString()} accent="text-primary" />
              <StatBox label="Train Set" value={data.datasetInfo.trainImages.toLocaleString()} accent="text-green-400" />
              <StatBox label="Test Set" value={data.datasetInfo.testImages.toLocaleString()} accent="text-yellow-400" />
              <StatBox label="Classes" value={String(data.datasetInfo.classes.length)} accent="text-purple-400" />
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Source: <span className="text-foreground">{data.datasetInfo.source}</span>
            </p>

            {/* CLASS DISTRIBUTION — fixed height */}
            <h4 className="text-sm font-semibold text-muted-foreground mb-3">Class Distribution</h4>
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.classDistribution}
                  margin={{ top: 4, right: 16, left: -10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" vertical={false} />
                  <XAxis dataKey="label" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <RTooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "#ffffff08" }} />
                  <Bar dataKey="count" name="Images" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {data.classDistribution.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>

      {/* ── Row 2: Accuracy + Loss curves ── */}
      {card(0.1, "lg:col-span-3",
        <>
          <SectionHeader icon={<Cpu className="w-5 h-5" />} title="Training Performance Curves" color="text-green-400 bg-green-400/10" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
            <div>
              <p className="text-sm text-muted-foreground mb-3 text-center">Accuracy over Epochs</p>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trainingMetrics} margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="epoch" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis domain={[0.4, 1]} stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }}
                      tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                    <RTooltip contentStyle={TOOLTIP_STYLE}
                      formatter={(v: number) => [`${(v * 100).toFixed(1)}%`]} />
                    <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                    <Line type="monotone" dataKey="trainAcc" name="Train" stroke="#06b6d4" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="valAcc" name="Validation" stroke="#a78bfa" strokeWidth={2.5} dot={false} strokeDasharray="5 3" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-3 text-center">Loss over Epochs</p>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trainingMetrics} margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="epoch" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <RTooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                    <Line type="monotone" dataKey="trainLoss" name="Train Loss" stroke="#ef4444" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="valLoss" name="Val Loss" stroke="#f59e0b" strokeWidth={2.5} dot={false} strokeDasharray="5 3" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Row 3: Dice scores + IoU ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {card(0.15, "",
          <>
            <SectionHeader icon={<Target className="w-5 h-5" />} title="Dice Score — Model Comparison" color="text-rose-400 bg-rose-400/10" />
            <p className="text-xs text-muted-foreground mt-1 mb-4">Higher is better (1.0 = perfect overlap)</p>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.diceScores} margin={{ top: 4, right: 8, left: -14, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="class_name" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis domain={[0.6, 1]} stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(v) => v.toFixed(1)} />
                  <RTooltip contentStyle={TOOLTIP_STYLE}
                    formatter={(v: number) => [v.toFixed(3)]} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                  <Bar dataKey="unet" name="U-Net" fill="#06b6d4" radius={[4, 4, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="fcn" name="FCN" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="segnet" name="SegNet" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {card(0.2, "",
          <>
            <SectionHeader icon={<BarChart2 className="w-5 h-5" />} title="IoU per Class" color="text-yellow-400 bg-yellow-400/10" />
            <p className="text-xs text-muted-foreground mt-1 mb-4">Intersection over Union for U-Net segmentation</p>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.iouScores}
                  layout="vertical"
                  margin={{ top: 4, right: 32, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
                  <XAxis type="number" domain={[0.6, 1]} stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                  <YAxis dataKey="class_name" type="category" stroke="#64748b"
                    tick={{ fill: "#cbd5e1", fontSize: 12 }} width={90} />
                  <RTooltip contentStyle={TOOLTIP_STYLE}
                    formatter={(v: number) => [`${(v * 100).toFixed(1)}%`, "IoU"]} />
                  <Bar dataKey="iou" name="IoU" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {data.iouScores.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>

      {/* ── Row 4: Precision/Recall table + Radar ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {card(0.25, "",
          <>
            <SectionHeader icon={<Activity className="w-5 h-5" />} title="Precision · Recall · F1 Score" color="text-purple-400 bg-purple-400/10" />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {["Class", "Precision", "Recall", "F1"].map(h => (
                      <th key={h} className="text-left py-2 px-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.precisionRecall.map((row, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="py-3 px-3 font-medium text-foreground">{row.class_name}</td>
                      <td className="py-3 px-3"><MetricBadge val={row.precision} /></td>
                      <td className="py-3 px-3"><MetricBadge val={row.recall} /></td>
                      <td className="py-3 px-3"><MetricBadge val={row.f1} highlight /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {card(0.3, "",
          <>
            <SectionHeader icon={<GitCompare className="w-5 h-5" />} title="Model Comparison Radar" color="text-cyan-400 bg-cyan-400/10" />
            <p className="text-xs text-muted-foreground mt-1 mb-2">U-Net vs FCN vs SegNet across 6 metrics (%)</p>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data.modelComparison} margin={{ top: 8, right: 24, left: 24, bottom: 8 }}>
                  <PolarGrid stroke="#ffffff15" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <PolarRadiusAxis angle={90} domain={[60, 100]} tick={{ fill: "#64748b", fontSize: 10 }} />
                  <Radar name="U-Net" dataKey="unet" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} strokeWidth={2} />
                  <Radar name="FCN" dataKey="fcn" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                  <Radar name="SegNet" dataKey="segnet" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                  <RTooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v}%`]} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ icon, title, color }: { icon: React.ReactNode; title: string; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-xl ${color}`}>{icon}</div>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-white/5 last:border-0 gap-4">
      <span className="text-muted-foreground text-sm shrink-0">{label}</span>
      <span className="text-foreground font-medium text-sm text-right">{value}</span>
    </div>
  );
}

function StatBox({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="bg-background/60 rounded-xl p-4 border border-white/5 text-center">
      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function MetricBadge({ val, highlight = false }: { val: number; highlight?: boolean }) {
  const pct = (val * 100).toFixed(1) + "%";
  const color = val >= 0.9 ? "text-green-400" : val >= 0.8 ? "text-yellow-400" : "text-orange-400";
  return (
    <span className={`font-mono text-sm ${highlight ? "font-bold " + color : color}`}>{pct}</span>
  );
}
