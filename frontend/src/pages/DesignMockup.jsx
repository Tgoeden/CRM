import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Users, ChevronLeft, ChevronRight } from "lucide-react";

const BROKER_NAME = "Tim";

// Three color scheme options - MORE VISIBLE backgrounds
const colorSchemes = {
  gunmetal: {
    name: "Gunmetal Steel",
    code: "#2D3134",
    description: "Dark metallic gray — like premium car interior trim",
    cardBg: "rgba(10, 10, 10, 0.88)",
    cardBorder: "rgba(255, 255, 255, 0.12)",
    overlayOpacity: 0.35,
    imageOpacity: 0.65,
  },
  titanium: {
    name: "Brushed Titanium",
    code: "#3A3D40",
    description: "Industrial metallic — high contrast with controls",
    cardBg: "rgba(5, 5, 5, 0.88)",
    cardBorder: "rgba(255, 255, 255, 0.14)",
    overlayOpacity: 0.30,
    imageOpacity: 0.70,
  },
  carbon: {
    name: "Carbon Fiber Dark",
    code: "#1E2124",
    description: "Subtle & sophisticated — keeps the dark luxury feel",
    cardBg: "rgba(12, 12, 12, 0.85)",
    cardBorder: "rgba(255, 255, 255, 0.10)",
    overlayOpacity: 0.40,
    imageOpacity: 0.60,
  },
};

const schemeOrder = ["gunmetal", "titanium", "carbon"];

// Car interior background images - showing full dashboard
const carInteriorImages = {
  primary: "https://images.unsplash.com/photo-1605025515515-b1a48c392b6a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjd8MHwxfHNlYXJjaHwyfHxjYXIlMjBpbnRlcmlvciUyMGRhc2hib2FyZCUyMG5pZ2h0JTIwZGlnaXRhbCUyMHNjcmVlbiUyMGluZm90YWlubWVudHxlbnwwfHx8fDE3Njk2MzY2MjB8MA&ixlib=rb-4.1.0&q=85",
  dashboard: "https://images.unsplash.com/photo-1699423957878-bff709d3dd4a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjd8MHwxfHNlYXJjaHwzfHxjYXIlMjBpbnRlcmlvciUyMGRhc2hib2FyZCUyMG5pZ2h0JTIwZGlnaXRhbCUyMHNjcmVlbiUyMGluZm90YWlubWVudHxlbnwwfHx8fDE3Njk2MzY2MjB8MA&ixlib=rb-4.1.0&q=85",
  steering: "https://images.unsplash.com/photo-1616188974062-ae91eb810327?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODh8MHwxfHNlYXJjaHw0fHxjYXIlMjBkYXNoYm9hcmQlMjBjb2NrcGl0JTIwdmlldyUyMHN0ZWVyaW5nJTIwd2hlZWx8ZW58MHx8fHwxNzY5NjM2NjAxfDA&ixlib=rb-4.1.0&q=85",
};

const DesignMockup = () => {
  const [currentScheme, setCurrentScheme] = useState(0);
  const scheme = colorSchemes[schemeOrder[currentScheme]];

  const nextScheme = () => {
    setCurrentScheme((prev) => (prev + 1) % 3);
  };

  const prevScheme = () => {
    setCurrentScheme((prev) => (prev - 1 + 3) % 3);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Scheme Selector Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={prevScheme}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            data-testid="prev-scheme-btn"
          >
            <ChevronLeft size={20} className="text-white" />
          </button>
          
          <div className="text-center">
            <div className="flex items-center gap-2 justify-center">
              <div 
                className="w-6 h-6 rounded border border-white/20"
                style={{ backgroundColor: scheme.code }}
              />
              <span className="font-heading text-lg font-semibold text-white">
                {scheme.name}
              </span>
            </div>
            <p className="text-vest-gray text-xs mt-1">{scheme.description}</p>
          </div>

          <button
            onClick={nextScheme}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            data-testid="next-scheme-btn"
          >
            <ChevronRight size={20} className="text-white" />
          </button>
        </div>

        {/* Scheme Indicators */}
        <div className="flex justify-center gap-2 pb-2">
          {schemeOrder.map((key, idx) => (
            <button
              key={key}
              onClick={() => setCurrentScheme(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentScheme 
                  ? "bg-vest-orange w-6" 
                  : "bg-white/30 hover:bg-white/50"
              }`}
              data-testid={`scheme-indicator-${key}`}
            />
          ))}
        </div>
      </div>

      {/* Main Content with Car Interior Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScheme}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen pt-24 relative overflow-hidden"
          style={{ backgroundColor: scheme.code }}
        >
          {/* LAYER 1: Main car interior image - TOP (dashboard with infotainment) */}
          <div 
            className="absolute inset-0 bg-cover bg-no-repeat"
            style={{ 
              backgroundImage: `url(${carInteriorImages.primary})`,
              backgroundPosition: "center top",
              backgroundSize: "cover",
              opacity: scheme.imageOpacity,
            }}
          />

          {/* LAYER 2: Secondary dashboard image for depth */}
          <div 
            className="absolute inset-0 bg-cover bg-no-repeat mix-blend-screen"
            style={{ 
              backgroundImage: `url(${carInteriorImages.dashboard})`,
              backgroundPosition: "center center",
              backgroundSize: "cover",
              opacity: 0.35,
            }}
          />

          {/* LAYER 3: Color tint overlay - lighter to show more background */}
          <div 
            className="absolute inset-0"
            style={{
              backgroundColor: scheme.code,
              opacity: scheme.overlayOpacity,
            }}
          />

          {/* LAYER 4: Vignette effect for depth */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at center, transparent 30%, ${scheme.code} 100%)`,
            }}
          />

          {/* LAYER 5: Top ambient glow (like dashboard lights) */}
          <div 
            className="absolute top-0 left-0 right-0 h-40 pointer-events-none"
            style={{
              background: `linear-gradient(180deg, rgba(255,107,0,0.08) 0%, transparent 100%)`,
            }}
          />

          {/* LAYER 6: Side ambient lighting (orange accent like car ambient lights) */}
          <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-gradient-to-b from-transparent via-vest-orange/30 to-transparent" />
          <div className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-gradient-to-b from-transparent via-vest-orange/30 to-transparent" />

          {/* Content */}
          <div className="relative z-10 w-full max-w-md mx-auto flex flex-col min-h-screen px-6 py-8 pt-4">
            {/* Header */}
            <header className="text-center mb-6">
              <h1 className="font-heading text-4xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                The VEST
              </h1>
              <p className="text-white/80 mt-2 text-base font-body drop-shadow-lg">
                A better way to buy a car.
              </p>
            </header>

            {/* Value Proposition Card */}
            <div 
              className="rounded-xl p-5 mb-5 backdrop-blur-md shadow-2xl"
              style={{ 
                backgroundColor: scheme.cardBg,
                border: `1px solid ${scheme.cardBorder}`,
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              }}
            >
              <h2 className="font-heading text-xl font-semibold text-white mb-3">
                You're in control of this deal.
              </h2>
              <ul className="space-y-2 text-white/80 font-body text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-vest-orange">•</span>
                  Move at your pace
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-vest-orange">•</span>
                  No pressure
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-vest-orange">•</span>
                  Real answers when you're ready
                </li>
              </ul>
            </div>

            {/* Entry Path Buttons */}
            <div className="space-y-3 mb-6">
              {/* Just Researching */}
              <button
                className="w-full text-left rounded-xl p-4 backdrop-blur-md transition-all duration-200 active:scale-[0.98] shadow-xl"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <span className="font-heading text-lg font-semibold text-vest-orange block">
                  Just Researching
                </span>
                <span className="text-white/60 text-sm font-body">
                  Learn how this works – no pressure
                </span>
              </button>

              {/* Start My Search */}
              <button
                className="w-full text-left rounded-xl p-4 backdrop-blur-md transition-all duration-200 active:scale-[0.98] shadow-xl"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <span className="font-heading text-lg font-semibold text-vest-orange block">
                  Start My Search
                </span>
                <span className="text-white/60 text-sm font-body">
                  Tell me what you're looking for
                </span>
              </button>

              {/* I'm Ready for Numbers - ORANGE (unchanged) */}
              <button
                className="w-full text-left rounded-xl p-4 transition-all duration-200 active:scale-[0.98]"
                style={{ 
                  backgroundColor: "#FF6B00",
                  boxShadow: "0 0 30px rgba(255, 107, 0, 0.5), 0 4px 20px rgba(0,0,0,0.3)",
                }}
              >
                <span className="font-heading text-xl font-bold text-white block">
                  I'm Ready for Numbers
                </span>
                <span className="text-white/90 text-sm font-body">
                  Get real answers from {BROKER_NAME}
                </span>
              </button>
            </div>

            {/* Action Buttons Row */}
            <div className="flex gap-2 mb-6">
              <button
                className="flex-1 flex items-center justify-center gap-2 rounded-lg p-3 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
                }}
              >
                <Phone size={14} className="text-vest-orange" />
                <span className="font-heading text-xs font-semibold text-vest-orange">
                  Call {BROKER_NAME}
                </span>
              </button>

              <button
                className="flex-1 flex items-center justify-center gap-2 rounded-lg p-3 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
                }}
              >
                <MessageCircle size={14} className="text-vest-orange" />
                <span className="font-heading text-xs font-semibold text-vest-orange">
                  Message {BROKER_NAME}
                </span>
              </button>

              <button
                className="flex-1 flex flex-col items-center justify-center rounded-lg p-3 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
                }}
              >
                <Users size={14} className="text-vest-orange mb-1" />
                <span className="font-heading text-[10px] font-semibold text-vest-orange text-center leading-tight">
                  Help Someone<br />Buy Smarter
                </span>
              </button>
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Footer */}
            <footer className="text-center py-4">
              <p className="font-mono text-xs text-white/50 tracking-wider drop-shadow">
                Built by InVested Partners
              </p>
              <p className="font-mono text-xs text-white/50 tracking-wider drop-shadow">
                aka The VEST
              </p>
            </footer>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default DesignMockup;
