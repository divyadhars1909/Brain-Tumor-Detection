import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileImage, Brain, Loader2, Download, AlertCircle, X, CheckCircle2 } from "lucide-react";
import { useAnalyzeMri } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const { mutate, isPending, data, error, reset } = useAnalyzeMri({
    mutation: {
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: err.message || "Failed to process the MRI image.",
        });
      }
    }
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles?.length > 0) {
      const selected = acceptedFiles[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      reset(); // clear previous results
    }
  }, [reset]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg'] },
    maxFiles: 1,
    disabled: isPending
  });

  const handleAnalyze = () => {
    if (!file) return;
    mutate({ data: { image: file } });
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
    reset();
  };

  const handleDownloadReport = () => {
    toast({
      title: "Generating Report",
      description: "Preparing diagnostic PDF report...",
    });
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Diagnostic Segmentation</h1>
        <p className="text-muted-foreground mt-2">Upload an MRI sequence to generate an AI-powered multi-class segmentation mask and explainability heatmaps.</p>
      </header>

      {/* Upload & Action Section */}
      <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
        {!preview ? (
          <div 
            {...getRootProps()} 
            className={`
              border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300
              ${isDragActive ? "border-primary bg-primary/10 scale-[0.99]" : "border-white/10 hover:border-primary/50 hover:bg-white/5"}
            `}
          >
            <input {...getInputProps()} />
            <div className="w-20 h-20 rounded-full bg-background border border-white/5 flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:scale-110 transition-transform duration-500">
              <UploadCloud className={`w-10 h-10 ${isDragActive ? "text-primary" : "text-muted-foreground group-hover:text-primary transition-colors"}`} />
            </div>
            <h3 className="font-display text-2xl mb-2 text-foreground">Drag & Drop MRI Sequence</h3>
            <p className="text-muted-foreground max-w-md mx-auto">Supports standard image formats (PNG, JPEG). High resolution axial T1ce or FLAIR recommended.</p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="relative w-48 h-48 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex-shrink-0 group/preview">
              <img src={preview} alt="MRI Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={clearSelection}
                  className="bg-destructive text-white p-2 rounded-full hover:scale-110 transition-transform"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {isPending && (
                <div className="absolute inset-0 bg-primary/20 backdrop-blur-sm flex flex-col items-center justify-center border border-primary/50">
                  <motion.div
                    animate={{ top: ["0%", "100%", "0%"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-primary shadow-[0_0_15px_rgba(0,240,255,1)]"
                  />
                </div>
              )}
            </div>
            
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <h3 className="font-display text-xl text-foreground flex items-center gap-2 justify-center md:justify-start">
                  <FileImage className="w-5 h-5 text-primary" />
                  {file.name}
                </h3>
                <p className="text-muted-foreground mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready for analysis</p>
              </div>
              
              <button
                onClick={handleAnalyze}
                disabled={isPending || !!data}
                className={`
                  w-full md:w-auto px-8 py-4 rounded-xl font-bold tracking-wide flex items-center justify-center gap-3 transition-all duration-300
                  ${isPending 
                    ? "bg-muted text-muted-foreground cursor-not-allowed" 
                    : !!data 
                      ? "bg-green-500/20 text-green-400 border border-green-500/30 cursor-default"
                      : "bg-gradient-to-r from-primary to-cyan-400 text-background hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:scale-[1.02]"}
                `}
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing Pipeline...
                  </>
                ) : !!data ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Analysis Complete
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5" />
                    Run AI Segmentation
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4 flex items-start gap-3 text-destructive">
          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold">Analysis Failed</h4>
            <p className="text-sm opacity-90">{error.message}</p>
          </div>
        </motion.div>
      )}

      {/* Results Section */}
      <AnimatePresence>
        {data && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Diagnostic Results</h2>
              <button 
                onClick={handleDownloadReport}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Export Report
              </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Model Confidence</p>
                  <p className="text-3xl font-display font-bold text-foreground">
                    {(data.confidenceScore * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="w-32 h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${data.confidenceScore * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-primary to-secondary"
                  />
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Tumor Detection</p>
                  <p className="text-3xl font-display font-bold text-foreground">
                    {data.tumorDetected ? "Positive" : "Negative"}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-lg border font-bold ${data.tumorDetected ? "bg-destructive/10 border-destructive/30 text-destructive" : "bg-green-500/10 border-green-500/30 text-green-400"}`}>
                  {data.tumorDetected ? "DETECTED" : "CLEAR"}
                </div>
              </div>
            </div>

            {/* Image Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: "Original Input", src: data.originalImage, desc: "T1ce/FLAIR MRI" },
                { title: "Segmentation Mask", src: data.segmentedImage, desc: "Raw model output" },
                { title: "AI Overlay", src: data.overlayImage, desc: "Mask superimposed" },
                { title: "Grad-CAM XAI", src: data.gradcamImage, desc: "Attention heatmap" },
              ].map((img, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.2 + (i * 0.1) }}
                  className="glass-panel rounded-2xl p-4 flex flex-col"
                >
                  <div className="flex justify-between items-center mb-4 px-2">
                    <h4 className="font-display font-semibold text-lg">{img.title}</h4>
                    <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded-md">{img.desc}</span>
                  </div>
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-square w-full border border-white/5 flex items-center justify-center">
                    <img 
                      src={`data:image/png;base64,${img.src}`} 
                      alt={img.title}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Region Legend */}
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-display font-semibold text-lg mb-4">Region Volumetrics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {data.segments.map((seg, i) => (
                  <div key={i} className="bg-background rounded-xl p-4 border border-white/5 flex flex-col justify-between">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: seg.color, boxShadow: `0 0 10px ${seg.color}` }} />
                      <span className="text-sm font-medium text-muted-foreground">{seg.label}</span>
                    </div>
                    <p className="text-2xl font-display font-bold">{seg.percentage.toFixed(1)}%</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
