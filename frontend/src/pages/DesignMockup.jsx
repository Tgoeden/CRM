import { motion } from "framer-motion";
import { Phone, MessageCircle, Users } from "lucide-react";

const BROKER_NAME = "Tim";

// Layered background images for full cockpit experience
const images = {
  // Mountain road through windshield - top area
  mountainRoad: "https://images.unsplash.com/photo-1765478423047-a87c7454ee51?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwyfHx3aW5kaW5nJTIwbW91bnRhaW4lMjByb2FkJTIwc2NlbmljJTIwZHJpdmV8ZW58MHx8fHwxNzY5NjM3MTYxfDA&ixlib=rb-4.1.0&q=85",
  // White leather interior with steering wheel - bottom area
  whiteLeatherInterior: "https://images.pexels.com/photos/7762718/pexels-photo-7762718.jpeg",
  // Dashboard controls - middle
  dashboard: "https://images.unsplash.com/photo-1605025515515-b1a48c392b6a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjd8MHwxfHNlYXJjaHwyfHxjYXIlMjBpbnRlcmlvciUyMGRhc2hib2FyZCUyMG5pZ2h0JTIwZGlnaXRhbCUyMHNjcmVlbiUyMGluZm90YWlubWVudHxlbnwwfHx8fDE3Njk2MzY2MjB8MA&ixlib=rb-4.1.0&q=85",
};

const DesignMockup = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      
      {/* LAYER 1: Mountain Road - Top portion (windshield view) */}
      <div 
        className="absolute top-0 left-0 right-0 h-[45%] bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url(${images.mountainRoad})`,
          backgroundPosition: "center bottom",
        }}
      />
      
      {/* Windshield frame effect - dark edges */}
      <div 
        className="absolute top-0 left-0 right-0 h-[45%] pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 120% 100% at 50% 100%, transparent 50%, rgba(0,0,0,0.7) 100%),
            linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 30%)
          `,
        }}
      />

      {/* LAYER 2: Dashboard/Controls - Middle section */}
      <div 
        className="absolute top-[35%] left-0 right-0 h-[35%] bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url(${images.dashboard})`,
          backgroundPosition: "center center",
        }}
      />

      {/* LAYER 3: White Leather Interior - Bottom portion */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-[50%] bg-cover bg-top bg-no-repeat"
        style={{ 
          backgroundImage: `url(${images.whiteLeatherInterior})`,
          backgroundPosition: "center top",
        }}
      />

      {/* Blend layer between dashboard and leather */}
      <div 
        className="absolute top-[40%] left-0 right-0 h-[25%] pointer-events-none"
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.4) 50%, transparent 100%)",
        }}
      />

      {/* Subtle overall vignette */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)",
        }}
      />

      {/* Orange ambient lighting strips on sides */}
      <div className="absolute left-0 top-[30%] bottom-[30%] w-0.5 bg-gradient-to-b from-transparent via-vest-orange/40 to-transparent" />
      <div className="absolute right-0 top-[30%] bottom-[30%] w-0.5 bg-gradient-to-b from-transparent via-vest-orange/40 to-transparent" />

      {/* Content */}
      <motion.div 
        className="relative z-10 w-full max-w-md mx-auto flex flex-col min-h-screen px-5 py-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header - Compact */}
        <header className="text-center mb-3">
          <h1 className="font-heading text-3xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            The VEST
          </h1>
          <p className="text-white/95 mt-1 text-sm font-body drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
            A better way to buy a car.
          </p>
        </header>

        {/* Value Proposition - Compact */}
        <div 
          className="rounded-lg px-4 py-2.5 mb-3 backdrop-blur-md"
          style={{ 
            backgroundColor: "rgba(0, 0, 0, 0.55)",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
        >
          <h2 className="font-heading text-sm font-semibold text-white mb-1.5">
            You're in control of this deal.
          </h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-0.5 text-white/90 font-body text-xs">
            <li className="flex items-center gap-1.5">
              <span className="text-vest-orange">•</span>
              Move at your pace
            </li>
            <li className="flex items-center gap-1.5">
              <span className="text-vest-orange">•</span>
              No pressure
            </li>
            <li className="flex items-center gap-1.5">
              <span className="text-vest-orange">•</span>
              Real answers
            </li>
          </ul>
        </div>

        {/* Entry Path Buttons - Very Compact */}
        <div className="space-y-2 mb-3">
          {/* Just Researching */}
          <button
            className="w-full text-left rounded-md px-3 py-2 backdrop-blur-md transition-all duration-200 active:scale-[0.98]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
            data-testid="just-researching-btn"
          >
            <span className="font-heading text-sm font-semibold text-vest-orange">
              Just Researching
            </span>
            <span className="text-white/70 text-xs font-body ml-2">
              – no pressure
            </span>
          </button>

          {/* Start My Search */}
          <button
            className="w-full text-left rounded-md px-3 py-2 backdrop-blur-md transition-all duration-200 active:scale-[0.98]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
            data-testid="start-my-search-btn"
          >
            <span className="font-heading text-sm font-semibold text-vest-orange">
              Start My Search
            </span>
            <span className="text-white/70 text-xs font-body ml-2">
              – tell me what you want
            </span>
          </button>

          {/* I'm Ready for Numbers - ORANGE */}
          <button
            className="w-full text-left rounded-md px-3 py-2.5 transition-all duration-200 active:scale-[0.98]"
            style={{ 
              backgroundColor: "#FF6B00",
              boxShadow: "0 0 25px rgba(255, 107, 0, 0.5)",
            }}
            data-testid="ready-for-numbers-btn"
          >
            <span className="font-heading text-base font-bold text-white">
              I'm Ready for Numbers
            </span>
            <span className="text-white/90 text-xs font-body block">
              Get real answers from {BROKER_NAME}
            </span>
          </button>
        </div>

        {/* Action Buttons - Compact Row */}
        <div className="flex gap-2 mb-3">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
            data-testid="call-tim-btn"
          >
            <Phone size={11} className="text-vest-orange" />
            <span className="font-heading text-[11px] font-semibold text-vest-orange">
              Call {BROKER_NAME}
            </span>
          </button>

          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
            data-testid="message-tim-btn"
          >
            <MessageCircle size={11} className="text-vest-orange" />
            <span className="font-heading text-[11px] font-semibold text-vest-orange">
              Message {BROKER_NAME}
            </span>
          </button>

          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
            data-testid="referral-btn"
          >
            <Users size={11} className="text-vest-orange" />
            <span className="font-heading text-[11px] font-semibold text-vest-orange">
              Share
            </span>
          </button>
        </div>

        {/* Large spacer - Let steering wheel & seats show */}
        <div className="flex-1 min-h-[200px]" />

        {/* Footer - Minimal, positioned over white leather */}
        <footer className="text-center py-2">
          <p 
            className="font-mono text-[10px] tracking-wider drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
            style={{ color: "rgba(50, 50, 50, 0.9)" }}
          >
            Built by InVested Partners aka The VEST
          </p>
        </footer>
      </motion.div>
    </div>
  );
};

export default DesignMockup;
