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
        <div className="flex-1 min-h-[180px]" />

        {/* Value Proposition - First box, positioned after windshield view */}
        <div 
          className="rounded-lg px-4 py-2.5 mb-4 backdrop-blur-md"
          style={{ 
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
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
        <div className="h-6" />

        {/* Just Researching */}
        <button
          className="w-full text-left rounded-md px-3 py-2 mb-4 backdrop-blur-md transition-all duration-200 active:scale-[0.98]"
          style={{ 
            backgroundColor: "rgba(0, 0, 0, 0.35)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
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
        <div className="h-4" />

        {/* Start My Search */}
        <button
          className="w-full text-left rounded-md px-3 py-2 mb-4 backdrop-blur-md transition-all duration-200 active:scale-[0.98]"
          style={{ 
            backgroundColor: "rgba(0, 0, 0, 0.35)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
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
        <div className="h-4" />

        {/* I'm Ready for Numbers - ORANGE */}
        <button
          className="w-full text-left rounded-md px-3 py-2.5 mb-4 transition-all duration-200 active:scale-[0.98]"
          style={{ 
            backgroundColor: "rgba(255, 107, 0, 0.9)",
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
        <div className="h-4" />

        {/* Action Buttons Row */}
        <div className="flex gap-3 mb-4">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded px-2 py-1.5 backdrop-blur-md transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.35)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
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
              backgroundColor: "rgba(0, 0, 0, 0.35)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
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
              backgroundColor: "rgba(0, 0, 0, 0.35)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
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

        {/* Footer - Bright with transparent box */}
        <footer className="text-center">
          <div 
            className="inline-block px-4 py-2 rounded-md backdrop-blur-md"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              border: "1px solid rgba(255, 107, 0, 0.3)",
            }}
          >
            <p className="font-mono text-xs tracking-wider text-vest-orange font-semibold">
              Built by InVested Partners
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
