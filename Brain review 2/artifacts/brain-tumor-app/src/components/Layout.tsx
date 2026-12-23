import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BrainCircuit, Activity, LayoutDashboard, Stethoscope, FlaskConical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "MRI Analysis", icon: LayoutDashboard },
    { href: "/insights", label: "Model Insights", icon: Activity },
    { href: "/research", label: "Research & Methods", icon: FlaskConical },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Background Image Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src={`${import.meta.env.BASE_URL}images/medical-bg.png`}
          alt="Abstract Medical Background"
          className="w-full h-full object-cover opacity-15 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/80" />
      </div>

      {/* Sidebar */}
      <aside className="relative z-10 w-72 flex-shrink-0 border-r border-white/5 bg-card/30 backdrop-blur-2xl flex flex-col">
        <div className="h-24 flex items-center px-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
              <BrainCircuit className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-foreground leading-tight">NeuroSight</h1>
              <p className="text-xs text-primary font-medium tracking-wide">ONCOLOGY XAI</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="block relative">
                <div
                  className={`
                    flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative z-10
                    ${isActive
                      ? "text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"}
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  {item.label}
                </div>
                {isActive && (
                  <motion.div
                    layoutId="active-nav"
                    className="absolute inset-0 bg-primary/10 border border-primary/20 rounded-2xl z-0"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/5">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <Stethoscope className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">Dr. S. Mitchell</p>
              <p className="text-xs text-muted-foreground truncate">Radiology Dept</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative z-10 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="min-h-full p-8 lg:p-12"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
