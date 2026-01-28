import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Users, ChevronLeft, ChevronRight } from "lucide-react";

const BROKER_NAME = "Tim";

// Three color scheme options
const colorSchemes = {
  gunmetal: {
    name: "Gunmetal Steel",
    code: "#2D3134",
    description: "Dark metallic gray — like premium car interior trim",
    cardBg: "rgba(10, 10, 10, 0.85)",
    cardBorder: "rgba(255, 255, 255, 0.08)",
    cardHover: "rgba(23, 23, 23, 0.9)",
  },
  titanium: {
    name: "Brushed Titanium",
    code: "#3A3D40",
    description: "Industrial metallic — high contrast with controls",
    cardBg: "rgba(5, 5, 5, 0.9)",
    cardBorder: "rgba(255, 255, 255, 0.1)",
    cardHover: "rgba(20, 20, 20, 0.95)",
  },
  carbon: {
    name: "Carbon Fiber Dark",
    code: "#1E2124",
    description: "Subtle & sophisticated — keeps the dark luxury feel",
    cardBg: "rgba(15, 15, 15, 0.85)",
    cardBorder: "rgba(255, 255, 255, 0.06)",
    cardHover: "rgba(30, 30, 30, 0.9)",
  },
};

const schemeOrder = ["gunmetal", "titanium", "carbon"];

// Car interior background image
const carInteriorImage = "https://images.unsplash.com/photo-1618866157430-b4d2e6a8800b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBpbnRlcmlvciUyMGRhc2hib2FyZCUyMGRhcmt8ZW58MHx8fHwxNzY5NjM2MzUwfDA&ixlib=rb-4.1.0&q=85";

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
    <div className="min-h-screen bg-vest-black">
      {/* Scheme Selector Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-white/10">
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
          className="min-h-screen pt-24 relative"
          style={{ backgroundColor: scheme.code }}
        >
          {/* Car Interior Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
            style={{ 
              backgroundImage: `url(${carInteriorImage})`,
              backgroundPosition: "center 30%",
            }}
          />
          
          {/* Gradient overlay to blend image with color */}
          <div 
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${scheme.code}ee 0%, ${scheme.code}dd 30%, ${scheme.code}ee 100%)`
            }}
          />

          {/* SVG Car Interior Elements Overlay */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* Windshield reflection line */}
            <svg className="absolute top-0 left-0 w-full h-32 opacity-10" viewBox="0 0 400 100" preserveAspectRatio="none">
              <path d="M0,100 Q200,20 400,100" fill="none" stroke="white" strokeWidth="0.5"/>
              <path d="M0,80 Q200,10 400,80" fill="none" stroke="white" strokeWidth="0.3"/>
            </svg>

            {/* Air vent patterns - top */}
            <div className="absolute top-28 left-4 right-4 flex justify-between opacity-15">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex flex-col gap-1">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="w-8 h-0.5 bg-white/50 rounded-full" />
                  ))}
                </div>
              ))}
            </div>

            {/* Steering wheel arc - bottom */}
            <svg className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-48 opacity-10" viewBox="0 0 300 150">
              <ellipse cx="150" cy="150" rx="140" ry="140" fill="none" stroke="white" strokeWidth="8"/>
              <ellipse cx="150" cy="150" rx="120" ry="120" fill="none" stroke="white" strokeWidth="2"/>
              {/* Spokes */}
              <line x1="150" y1="10" x2="150" y2="60" stroke="white" strokeWidth="3"/>
              <line x1="40" y1="100" x2="80" y2="120" stroke="white" strokeWidth="3"/>
              <line x1="260" y1="100" x2="220" y2="120" stroke="white" strokeWidth="3"/>
            </svg>

            {/* Dashboard horizontal line */}
            <div className="absolute top-44 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            
            {/* Ambient lighting strips */}
            <div className="absolute bottom-32 left-0 w-1 h-40 bg-gradient-to-t from-vest-orange/20 to-transparent" />
            <div className="absolute bottom-32 right-0 w-1 h-40 bg-gradient-to-t from-vest-orange/20 to-transparent" />
          </div>

          {/* Content */}
          <div className="relative z-10 w-full max-w-md mx-auto flex flex-col min-h-screen px-6 py-8 pt-4">
            {/* Header */}
            <header className="text-center mb-6">
              <h1 className="font-heading text-4xl font-bold text-white tracking-tight drop-shadow-lg">
                The VEST
              </h1>
              <p className="text-white/70 mt-2 text-base font-body">
                A better way to buy a car.
              </p>
            </header>

            {/* Value Proposition Card */}
            <div 
              className="rounded-xl p-5 mb-5 backdrop-blur-sm"
              style={{ 
                backgroundColor: scheme.cardBg,
                border: `1px solid ${scheme.cardBorder}`,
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
                className="w-full text-left rounded-xl p-4 backdrop-blur-sm transition-all duration-200 active:scale-[0.98]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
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
                className="w-full text-left rounded-xl p-4 backdrop-blur-sm transition-all duration-200 active:scale-[0.98]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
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
                  boxShadow: "0 0 20px rgba(255, 107, 0, 0.4)",
                }}
              >
                <span className="font-heading text-xl font-bold text-white block">
                  I'm Ready for Numbers
                </span>
                <span className="text-white/80 text-sm font-body">
                  Get real answers from {BROKER_NAME}
                </span>
              </button>
            </div>

            {/* Action Buttons Row */}
            <div className="flex gap-2 mb-6">
              <button
                className="flex-1 flex items-center justify-center gap-2 rounded-lg p-3 backdrop-blur-sm transition-all duration-200 active:scale-[0.97]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                }}
              >
                <Phone size={14} className="text-vest-orange" />
                <span className="font-heading text-xs font-semibold text-vest-orange">
                  Call {BROKER_NAME}
                </span>
              </button>

              <button
                className="flex-1 flex items-center justify-center gap-2 rounded-lg p-3 backdrop-blur-sm transition-all duration-200 active:scale-[0.97]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
                }}
              >
                <MessageCircle size={14} className="text-vest-orange" />
                <span className="font-heading text-xs font-semibold text-vest-orange">
                  Message {BROKER_NAME}
                </span>
              </button>

              <button
                className="flex-1 flex flex-col items-center justify-center rounded-lg p-3 backdrop-blur-sm transition-all duration-200 active:scale-[0.97]"
                style={{ 
                  backgroundColor: scheme.cardBg,
                  border: `1px solid ${scheme.cardBorder}`,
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
              <p className="font-mono text-xs text-white/40 tracking-wider">
                Built by InVested Partners
              </p>
              <p className="font-mono text-xs text-white/40 tracking-wider">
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
