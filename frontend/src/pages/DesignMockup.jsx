import { motion } from "framer-motion";
import { Phone, MessageCircle, Users } from "lucide-react";

const BROKER_NAME = "Tim";

// User's provided backseat POV image - white leather, mountain road through windshield
const backseatImage = "https://customer-assets.emergentagent.com/job_clientdealcard/artifacts/vfbn7ht6_ChatGPT%20Image%20Jan%206%2C%202026%2C%2002_52_05%20PM.png";

const DesignMockup = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      
      {/* FULL BACKSEAT POV BACKGROUND */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url(${backseatImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center center",
        }}
      />

      {/* Very subtle vignette for depth */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.25) 100%)",
        }}
      />

      {/* Radio/Infotainment screen overlay - hides text, looks like display */}
      <div 
        className="absolute pointer-events-none"
        style={{
          top: "28%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "200px",
          height: "80px",
          background: "linear-gradient(180deg, #0a0a0a 0%, #1a1a1a 50%, #0a0a0a 100%)",
          borderRadius: "8px",
          boxShadow: "inset 0 2px 8px rgba(0,0,0,0.8), 0 1px 2px rgba(255,255,255,0.05)",
          border: "1px solid rgba(40,40,40,0.8)",
        }}
      >
        {/* Fake radio display elements */}
        <div className="w-full h-full flex flex-col items-center justify-center p-2">
          {/* Display line indicators */}
          <div className="w-3/4 h-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent rounded mb-2 opacity-40" />
          <div className="w-1/2 h-0.5 bg-gradient-to-r from-transparent via-gray-600 to-transparent rounded mb-2 opacity-30" />
          <div className="flex gap-4 mt-1">
            <div className="w-1.5 h-1.5 rounded-full bg-vest-orange/40" />
            <div className="w-1.5 h-1.5 rounded-full bg-gray-600/40" />
            <div className="w-1.5 h-1.5 rounded-full bg-gray-600/40" />
          </div>
        </div>
      </div>

      {/* Orange ambient lighting on edges */}
      <div className="absolute left-0 top-[15%] bottom-[15%] w-0.5 bg-gradient-to-b from-transparent via-vest-orange/30 to-transparent" />
      <div className="absolute right-0 top-[15%] bottom-[15%] w-0.5 bg-gradient-to-b from-transparent via-vest-orange/30 to-transparent" />

      {/* Content */}
      <motion.div 
        className="relative z-10 w-full max-w-md mx-auto flex flex-col min-h-screen px-5 py-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header - Small at very top */}
        <header className="text-center mb-2">
          <h1 className="font-heading text-2xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            The VEST
          </h1>
          <p className="text-white/95 text-xs font-body drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
            A better way to buy a car.
          </p>
        </header>

        {/* SPACER - Let the windshield/mountain view show */}
        <div className="flex-1 min-h-[140px]" />

        {/* Value Proposition - First box, moved up to show gear shifter below */}
        <div 
          className="rounded-lg px-4 py-2.5 mb-5"
          style={{ 
            backgroundColor: "#000000",
            border: "1px solid rgba(255, 255, 255, 0.15)",
          }}
        >
          <h2 className="font-heading text-sm font-semibold text-white mb-1">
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

        {/* SPACER - Show gear shifter area */}
        <div className="h-8" />

        {/* Just Researching */}
        <button
          className="w-full text-left rounded-md px-3 py-2 mb-5 transition-all duration-200 active:scale-[0.98]"
          style={{ 
            backgroundColor: "#000000",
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

        {/* SPACER */}
        <div className="h-5" />

        {/* Start My Search */}
        <button
          className="w-full text-left rounded-md px-3 py-2 mb-5 transition-all duration-200 active:scale-[0.98]"
          style={{ 
            backgroundColor: "#000000",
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

        {/* SPACER */}
        <div className="h-5" />

        {/* I'm Ready for Numbers - ORANGE */}
        <button
          className="w-full text-left rounded-md px-3 py-2.5 mb-5 transition-all duration-200 active:scale-[0.98]"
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

        {/* SPACER */}
        <div className="h-5" />

        {/* Action Buttons Row */}
        <div className="flex gap-3 mb-5">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "#000000",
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
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "#000000",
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
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "#000000",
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

        {/* SPACER */}
        <div className="h-3" />

        {/* Footer - Bright orange text with black box */}
        <footer className="text-center">
          <div 
            className="inline-block px-4 py-2 rounded-md"
            style={{ 
              backgroundColor: "#000000",
              border: "1px solid rgba(255, 107, 0, 0.4)",
            }}
          >
            <p className="font-mono text-xs tracking-wider text-vest-orange font-semibold">
              "Built by InVested Partners"
            </p>
            <p className="font-mono text-xs tracking-wider text-vest-orange font-semibold">
              aka The VEST
            </p>
          </div>
        </footer>
      </motion.div>
    </div>
  );
};

export default DesignMockup;
