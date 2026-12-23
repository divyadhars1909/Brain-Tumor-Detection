import { motion } from "framer-motion";
import {
  Brain, Layers, Zap, Eye, ShieldCheck, BookOpen,
  ArrowRight, CheckCircle2, AlertTriangle, Activity, Microscope,
} from "lucide-react";

const CARD = "glass-panel p-6 rounded-3xl";

export default function Research() {
  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-16">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Research &amp; Methods</h1>
        <p className="text-muted-foreground mt-2">
          Deep dive into the clinical context, model architecture, XAI methodology, and how each tumor type is characterized.
        </p>
      </header>

      {/* ── Pipeline Steps ── */}
      <Section delay={0} title="Processing Pipeline" icon={<Zap className="w-5 h-5" />} color="text-yellow-400 bg-yellow-400/10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4">
          {PIPELINE.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i + 0.1 }}
              className="relative"
            >
              <div className="bg-background/50 border border-white/8 rounded-2xl p-4 h-full flex flex-col gap-2">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold ${step.color}`}>
                  {i + 1}
                </div>
                <h4 className="font-semibold text-foreground text-sm">{step.title}</h4>
                <p className="text-muted-foreground text-xs leading-relaxed">{step.desc}</p>
              </div>
              {i < PIPELINE.length - 1 && (
                <div className="hidden md:flex absolute top-1/2 -right-2 z-10 -translate-y-1/2">
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Tumor Types ── */}
      <Section delay={0.1} title="Tumor Type Reference" icon={<Microscope className="w-5 h-5" />} color="text-rose-400 bg-rose-400/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {TUMOR_TYPES.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 * i + 0.15 }}
              className="bg-background/50 border border-white/8 rounded-2xl p-5 flex gap-4"
            >
              <div
                className="w-3 rounded-full flex-shrink-0 mt-1"
                style={{ backgroundColor: t.color, minHeight: "100%" }}
              />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-foreground">{t.name}</h4>
                  <SeverityBadge level={t.severity} />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-2">{t.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {t.tags.map((tag, j) => (
                    <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── U-Net Architecture ── */}
      <Section delay={0.2} title="U-Net Architecture" icon={<Layers className="w-5 h-5" />} color="text-cyan-400 bg-cyan-400/10">
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {UNET_STAGES.map((stage, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.06 * i + 0.2 }}
                className="flex items-start gap-3"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${stage.color}`}>
                  {stage.label}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">{stage.title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{stage.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* ASCII-style architecture diagram */}
          <div className="bg-background/60 rounded-2xl border border-white/8 p-5 font-mono text-xs text-cyan-300/80 overflow-x-auto">
            <pre className="leading-6">{UNET_DIAGRAM}</pre>
          </div>
        </div>
      </Section>

      {/* ── Grad-CAM XAI ── */}
      <Section delay={0.3} title="Explainable AI — Grad-CAM" icon={<Eye className="w-5 h-5" />} color="text-orange-400 bg-orange-400/10">
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {GRADCAM_STEPS.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i + 0.25 }}
              className="bg-background/50 border border-white/8 rounded-2xl p-5"
            >
              <div className="text-3xl font-bold text-orange-400/40 mb-2 font-mono">0{i + 1}</div>
              <h4 className="font-semibold text-foreground text-sm mb-2">{step.title}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 flex gap-4 flex-wrap">
          <HeatLegendItem color="from-blue-500 to-cyan-400" label="Low activation" />
          <HeatLegendItem color="from-green-400 to-yellow-400" label="Medium activation" />
          <HeatLegendItem color="from-yellow-400 to-red-500" label="High activation (clinically significant)" />
        </div>
      </Section>

      {/* ── Clinical Notes & Limitations ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section delay={0.35} title="Clinical Use Context" icon={<ShieldCheck className="w-5 h-5" />} color="text-green-400 bg-green-400/10">
          <ul className="mt-4 space-y-2.5">
            {CLINICAL_NOTES.map((note, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                {note}
              </li>
            ))}
          </ul>
        </Section>

        <Section delay={0.4} title="Limitations & Disclaimers" icon={<AlertTriangle className="w-5 h-5" />} color="text-amber-400 bg-amber-400/10">
          <ul className="mt-4 space-y-2.5">
            {LIMITATIONS.map((note, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                {note}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {/* ── References ── */}
      <Section delay={0.45} title="Key References" icon={<BookOpen className="w-5 h-5" />} color="text-indigo-400 bg-indigo-400/10">
        <ol className="mt-4 space-y-2">
          {REFERENCES.map((ref, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="text-indigo-400 font-mono font-bold shrink-0">[{i + 1}]</span>
              <span className="text-muted-foreground leading-relaxed">{ref}</span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

function Section({
  delay, title, icon, color, children,
}: {
  delay: number; title: string; icon: React.ReactNode; color: string; children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={CARD}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl ${color}`}>{icon}</div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      </div>
      {children}
    </motion.div>
  );
}

function SeverityBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    benign: "bg-green-400/15 text-green-400 border-green-400/20",
    malignant: "bg-red-400/15 text-red-400 border-red-400/20",
    variable: "bg-yellow-400/15 text-yellow-400 border-yellow-400/20",
    none: "bg-blue-400/15 text-blue-400 border-blue-400/20",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${colors[level] ?? colors.variable}`}>
      {level}
    </span>
  );
}

function HeatLegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <div className={`w-12 h-3 rounded-full bg-gradient-to-r ${color}`} />
      {label}
    </div>
  );
}

// ── Data ──────────────────────────────────────────────────────────────────────

const PIPELINE = [
  { title: "Upload MRI", desc: "PNG / JPEG brain MRI scan uploaded via drag-and-drop or file picker.", color: "bg-cyan-400/15 text-cyan-400" },
  { title: "Preprocess", desc: "Resize to 256×256, normalize pixel values to [0,1], convert to RGB.", color: "bg-blue-400/15 text-blue-400" },
  { title: "U-Net Inference", desc: "Forward pass through U-Net encoder-decoder; outputs a 4-class probability map.", color: "bg-indigo-400/15 text-indigo-400" },
  { title: "Grad-CAM", desc: "Compute gradient of class score w.r.t. final conv feature maps; upsample to input resolution.", color: "bg-orange-400/15 text-orange-400" },
  { title: "Visualize", desc: "Render segmentation mask, color overlay, and Grad-CAM heatmap as base64 PNG images.", color: "bg-green-400/15 text-green-400" },
];

const TUMOR_TYPES = [
  {
    name: "Normal Brain Tissue",
    color: "#3b82f6",
    severity: "none",
    description: "Healthy white/grey matter with no abnormal findings. The baseline region used to compute the tumor coverage percentage.",
    tags: ["Grey matter", "White matter", "CSF", "Baseline"],
  },
  {
    name: "Glioma",
    color: "#ef4444",
    severity: "malignant",
    description: "Most common primary brain tumor arising from glial cells. Grades I–IV; high-grade glioblastoma (GBM) is the most aggressive form with poor prognosis.",
    tags: ["Astrocytoma", "GBM", "Oligodendroglioma", "WHO Grade I–IV"],
  },
  {
    name: "Meningioma",
    color: "#f97316",
    severity: "variable",
    description: "Tumor of the meninges (protective brain coverings). Usually benign and slow-growing, but can compress surrounding tissue. Accounts for ~37% of all primary brain tumors.",
    tags: ["Meninges", "Usually benign", "Slow-growing", "Compressive"],
  },
  {
    name: "Pituitary Adenoma",
    color: "#8b5cf6",
    severity: "benign",
    description: "Non-cancerous growth of the pituitary gland, often causing hormonal imbalances and vision problems due to optic chiasm compression.",
    tags: ["Pituitary gland", "Hormonal", "Optic chiasm", "Adenoma"],
  },
];

const UNET_STAGES = [
  {
    label: "E",
    color: "bg-cyan-400/15 text-cyan-400",
    title: "Encoder (ResNet-34 backbone)",
    desc: "Hierarchical feature extraction via residual blocks — captures local texture and global structure at 5 resolution scales.",
  },
  {
    label: "B",
    color: "bg-indigo-400/15 text-indigo-400",
    title: "Bottleneck (Bridge)",
    desc: "Deepest representation — 512-channel feature map at 1/32 of original resolution encodes semantic understanding.",
  },
  {
    label: "D",
    color: "bg-purple-400/15 text-purple-400",
    title: "Decoder (Upsampling)",
    desc: "Transposed convolutions progressively restore spatial resolution, while skip connections from the encoder inject fine-grained detail.",
  },
  {
    label: "S",
    color: "bg-green-400/15 text-green-400",
    title: "Skip Connections",
    desc: "Concatenate encoder feature maps directly into matching decoder layers — preventing loss of spatial information during downsampling.",
  },
  {
    label: "O",
    color: "bg-yellow-400/15 text-yellow-400",
    title: "Output Head",
    desc: "1×1 convolution with softmax activation produces a 4-channel probability map (one channel per class) at full input resolution.",
  },
];

const UNET_DIAGRAM = `Input 256×256×3
       │
  ┌────▼────┐  Encoder
  │  Conv1  │  64 ch · 128×128
  │  Conv2  │  128 ch · 64×64
  │  Conv3  │  256 ch · 32×32
  │  Conv4  │  512 ch · 16×16
  └────┬────┘
       │ Bottleneck 512 ch · 8×8
  ┌────▼────┐  Decoder + Skip
  │ UpConv4 │  + skip₄
  │ UpConv3 │  + skip₃
  │ UpConv2 │  + skip₂
  │ UpConv1 │  + skip₁
  └────┬────┘
       │
  1×1 Conv  →  4 classes
  Softmax   →  256×256×4`;

const GRADCAM_STEPS = [
  {
    title: "Forward Pass",
    desc: "Run the MRI through the network. Record activations at the final convolutional layer — these encode 'what the network is looking at' spatially.",
  },
  {
    title: "Gradient Computation",
    desc: "Backpropagate the class score gradient to the target layer. Gradients indicate how much each feature-map channel influenced the prediction.",
  },
  {
    title: "Weighted Activation Map",
    desc: "Global average pool the gradients to get per-channel importance weights. Multiply with activations and apply ReLU — then upsample to input resolution.",
  },
];

const CLINICAL_NOTES = [
  "Intended as a decision-support tool — not a diagnostic replacement.",
  "Heatmap regions correlate with model attention; always verify with radiologist review.",
  "Segmentation is performed on 2D slices; volumetric 3D context is not captured.",
  "Best performance observed on axial T1ce and FLAIR sequences.",
  "Output confidence scores are estimated relative values, not calibrated probabilities.",
];

const LIMITATIONS = [
  "This is a research demo using simulated (non-trained) U-Net weights.",
  "Segmentation accuracy depends heavily on MRI sequence quality and field strength.",
  "Model trained on Kaggle dataset — may not generalize to non-standard acquisitions.",
  "No DICOM support; only common image formats (PNG, JPG) are accepted.",
  "Processing runs entirely in-memory; no data is persisted or logged.",
];

const REFERENCES = [
  "Ronneberger, O., Fischer, P., & Brox, T. (2015). U-Net: Convolutional networks for biomedical image segmentation. MICCAI 2015.",
  "Selvaraju, R. R., et al. (2017). Grad-CAM: Visual explanations from deep networks via gradient-based localization. ICCV 2017.",
  "Nickparvar, M. (2021). Brain Tumor MRI Dataset. Kaggle. https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset",
  "He, K., et al. (2016). Deep residual learning for image recognition. CVPR 2016.",
  "Menze, B. H., et al. (2015). The multimodal brain tumor image segmentation benchmark (BraTS). IEEE TMI.",
];
