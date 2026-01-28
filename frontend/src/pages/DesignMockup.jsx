import { motion } from "framer-motion";
import { Phone, MessageCircle, Users } from "lucide-react";

const BROKER_NAME = "Tim";

// Car interior background - prominent dashboard view
const carInteriorImage = "https://images.unsplash.com/photo-1605025515515-b1a48c392b6a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjd8MHwxfHNlYXJjaHwyfHxjYXIlMjBpbnRlcmlvciUyMGRhc2hib2FyZCUyMG5pZ2h0JTIwZGlnaXRhbCUyMHNjcmVlbiUyMGluZm90YWlubWVudHxlbnwwfHx8fDE3Njk2MzY2MjB8MA&ixlib=rb-4.1.0&q=85";

const DesignMockup = () => {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* FULL CAR INTERIOR BACKGROUND - Maximum visibility */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url(${carInteriorImage})`,
          backgroundSize: "cover",
        }}
      />

      {/* Very subtle dark overlay just for text readability */}
      <div 
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.2) 70%, rgba(0,0,0,0.4) 100%)",
        }}
      />

      {/* Content */}
      <motion.div 
        className="relative z-10 w-full max-w-md mx-auto flex flex-col min-h-screen px-5 py-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header - Compact */}
        <header className="text-center mb-4">
          <h1 className="font-heading text-3xl font-bold text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            The VEST
          </h1>
          <p className="text-white/90 mt-1 text-sm font-body drop-shadow-lg">
            A better way to buy a car.
          </p>
        </header>

        {/* Value Proposition - Compact */}
        <div 
          className="rounded-lg px-4 py-3 mb-4 backdrop-blur-sm"
          style={{ 
            backgroundColor: "rgba(0, 0, 0, 0.65)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <h2 className="font-heading text-base font-semibold text-white mb-2">
            You're in control of this deal.
          </h2>
          <ul className="space-y-1 text-white/85 font-body text-xs">
            <li className="flex items-center gap-2">
              <span className="text-vest-orange text-xs">•</span>
              Move at your pace
            </li>
            <li className="flex items-center gap-2">
              <span className="text-vest-orange text-xs">•</span>
              No pressure
            </li>
            <li className="flex items-center gap-2">
              <span className="text-vest-orange text-xs">•</span>
              Real answers when you're ready
            </li>
          </ul>
        </div>

        {/* Entry Path Buttons - Compact */}
        <div className="space-y-2 mb-4">
          {/* Just Researching */}
          <button
            className="w-full text-left rounded-lg px-4 py-2.5 backdrop-blur-sm transition-all duration-200 active:scale-[0.98]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <span className="font-heading text-base font-semibold text-vest-orange">
              Just Researching
            </span>
            <span className="text-white/70 text-xs font-body ml-2">
              – no pressure
            </span>
          </button>

          {/* Start My Search */}
          <button
            className="w-full text-left rounded-lg px-4 py-2.5 backdrop-blur-sm transition-all duration-200 active:scale-[0.98]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <span className="font-heading text-base font-semibold text-vest-orange">
              Start My Search
            </span>
            <span className="text-white/70 text-xs font-body ml-2">
              – tell me what you want
            </span>
          </button>

          {/* I'm Ready for Numbers - ORANGE */}
          <button
            className="w-full text-left rounded-lg px-4 py-3 transition-all duration-200 active:scale-[0.98]"
            style={{ 
              backgroundColor: "#FF6B00",
              boxShadow: "0 0 25px rgba(255, 107, 0, 0.5)",
            }}
          >
            <span className="font-heading text-lg font-bold text-white">
              I'm Ready for Numbers
            </span>
            <span className="text-white/90 text-xs font-body block">
              Get real answers from {BROKER_NAME}
            </span>
          </button>
        </div>

        {/* Action Buttons - Compact Row */}
        <div className="flex gap-2 mb-4">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-md px-2 py-2 backdrop-blur-sm transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <Phone size={12} className="text-vest-orange" />
            <span className="font-heading text-xs font-semibold text-vest-orange">
              Call {BROKER_NAME}
            </span>
          </button>

          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-md px-2 py-2 backdrop-blur-sm transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <MessageCircle size={12} className="text-vest-orange" />
            <span className="font-heading text-xs font-semibold text-vest-orange">
              Message {BROKER_NAME}
            </span>
          </button>

          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-md px-2 py-2 backdrop-blur-sm transition-all duration-200 active:scale-[0.97]"
            style={{ 
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <Users size={12} className="text-vest-orange" />
            <span className="font-heading text-xs font-semibold text-vest-orange text-center">
              Share
            </span>
          </button>
        </div>

        {/* Spacer - Let background show */}
        <div className="flex-1 min-h-[120px]" />

        {/* Footer - Minimal */}
        <footer className="text-center py-2">
          <p className="font-mono text-[10px] text-white/60 tracking-wider drop-shadow">
            Built by InVested Partners aka The VEST
          </p>
        </footer>
      </motion.div>
    </div>
  );
};

export default DesignMockup;
