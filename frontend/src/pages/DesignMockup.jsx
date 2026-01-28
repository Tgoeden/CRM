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

      {/* Radio/Infotainment screen - NOW WITH VALUE PROP TEXT */}
      <div 
        className="absolute pointer-events-none"
        style={{
          top: "26%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "220px",
          height: "100px",
          background: "linear-gradient(180deg, #0d0d0d 0%, #1a1a1a 30%, #151515 70%, #0a0a0a 100%)",
          borderRadius: "6px",
          boxShadow: "inset 0 2px 10px rgba(0,0,0,0.9), inset 0 -1px 3px rgba(255,255,255,0.05), 0 4px 12px rgba(0,0,0,0.5)",
          border: "1px solid rgba(50,50,50,0.6)",
        }}
      >
        {/* Value proposition text inside radio display */}
        <div className="w-full h-full flex flex-col items-center justify-center px-3 py-2">
          <p className="font-heading text-xs font-semibold text-white/90 mb-1.5 text-center">
            You're in control of this deal.
          </p>
          <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[10px] text-white/70 font-body">
            <span className="flex items-center gap-1">
              <span className="text-vest-orange text-[8px]">●</span>
              Move at your pace
            </span>
            <span className="flex items-center gap-1">
              <span className="text-vest-orange text-[8px]">●</span>
              No pressure
            </span>
            <span className="flex items-center gap-1">
              <span className="text-vest-orange text-[8px]">●</span>
              Real answers
            </span>
          </div>
          {/* Small indicator light */}
          <div className="flex gap-2 mt-2">
            <div className="w-1 h-1 rounded-full bg-vest-orange/70" />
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

        {/* SPACER - Let the windshield/mountain view and radio screen show */}
        <div className="flex-1 min-h-[260px]" />

        {/* Just Researching - 3D Button Style */}
        <button
          className="w-full text-left rounded-lg px-4 py-3 mb-5 transition-all duration-150 active:translate-y-0.5 active:shadow-inner"
          style={{ 
            backgroundColor: "#0a0a0a",
            border: "1px solid rgba(60,60,60,0.5)",
            boxShadow: "0 4px 0 #000, 0 6px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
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
        <div className="h-3" />

        {/* Start My Search - 3D Button Style */}
        <button
          className="w-full text-left rounded-lg px-4 py-3 mb-5 transition-all duration-150 active:translate-y-0.5 active:shadow-inner"
          style={{ 
            backgroundColor: "#0a0a0a",
            border: "1px solid rgba(60,60,60,0.5)",
            boxShadow: "0 4px 0 #000, 0 6px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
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
        <div className="h-3" />

        {/* I'm Ready for Numbers - ORANGE 3D Button */}
        <button
          className="w-full text-left rounded-lg px-4 py-3.5 mb-5 transition-all duration-150 active:translate-y-0.5"
          style={{ 
            backgroundColor: "#FF6B00",
            border: "1px solid rgba(255,150,100,0.3)",
            boxShadow: "0 4px 0 #cc5500, 0 6px 16px rgba(255,107,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2)",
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
        <div className="h-3" />

        {/* Action Buttons Row - 3D Style */}
        <div className="flex gap-3 mb-5">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 transition-all duration-150 active:translate-y-0.5"
            style={{ 
              backgroundColor: "#0a0a0a",
              border: "1px solid rgba(60,60,60,0.5)",
              boxShadow: "0 3px 0 #000, 0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
            data-testid="call-tim-btn"
          >
            <Phone size={12} className="text-vest-orange" />
            <span className="font-heading text-[11px] font-semibold text-vest-orange">
              Call {BROKER_NAME}
            </span>
          </button>

          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 transition-all duration-150 active:translate-y-0.5"
            style={{ 
              backgroundColor: "#0a0a0a",
              border: "1px solid rgba(60,60,60,0.5)",
              boxShadow: "0 3px 0 #000, 0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
            data-testid="message-tim-btn"
          >
            <MessageCircle size={12} className="text-vest-orange" />
            <span className="font-heading text-[11px] font-semibold text-vest-orange">
              Message {BROKER_NAME}
            </span>
          </button>

          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 transition-all duration-150 active:translate-y-0.5"
            style={{ 
              backgroundColor: "#0a0a0a",
              border: "1px solid rgba(60,60,60,0.5)",
              boxShadow: "0 3px 0 #000, 0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
            data-testid="referral-btn"
          >
            <Users size={12} className="text-vest-orange" />
            <span className="font-heading text-[11px] font-semibold text-vest-orange">
              Share
            </span>
          </button>
        </div>

        {/* SPACER */}
        <div className="h-2" />

        {/* Footer - Bright orange text with black box */}
        <footer className="text-center">
          <div 
            className="inline-block px-4 py-2 rounded-lg"
            style={{ 
              backgroundColor: "#0a0a0a",
              border: "1px solid rgba(255, 107, 0, 0.3)",
              boxShadow: "0 2px 0 #000, 0 3px 6px rgba(0,0,0,0.3)",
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
