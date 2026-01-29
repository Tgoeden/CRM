import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Phone, MessageCircle, Users } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL =
  (process.env.REACT_APP_BACKEND_URL || process.env.VITE_BACKEND_URL || "").replace(/\/$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

const BROKER_PHONE = "970-405-8228";
const BROKER_NAME = "Tim";

// Approved backseat POV image - white leather, country road through windshield
const backseatImage =
  "https://customer-assets.emergentagent.com/job_clientdealcard/artifacts/galhivow_ChatGPT%20Image%20Jan%206%2C%202026%2C%2002_52_05%20PM.png";

const HomeScreen = () => {
  const navigate = useNavigate();
  const [contactId, setContactId] = useState(null);

  useEffect(() => {
    // Check for stored contact ID in localStorage
    const storedContactId = localStorage.getItem("vest_contact_id");
    if (storedContactId) {
      setContactId(storedContactId);
    }
  }, []);

  const handleCall = async () => {
    // Log the call attempt if we have a contact
    if (contactId) {
      try {
        await axios.post(`${API}/calls`, { contact_id: contactId });
      } catch (error) {
        console.error("Error logging call:", error);
        // Don't block the call if logging fails
      }
    }

    // Initiate the call
    window.location.href = `tel:${BROKER_PHONE}`;
  };

  const handleMessage = () => {
    if (contactId) {
      navigate(`/message?contactId=${contactId}`);
    } else {
      // No contact yet - navigate to message page which will prompt to start search
      navigate("/message");
    }
  };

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
          background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.2) 100%)",
        }}
      />

      {/* Text directly on the radio/infotainment screen - positioned in black area */}
      <div
        className="absolute pointer-events-none flex flex-col items-center justify-center"
        style={{
          top: "33%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "180px",
          height: "50px",
        }}
      >
        <p
          className="font-heading text-sm font-bold text-green-400 mb-1 text-center leading-tight"
          style={{ textShadow: "0 0 10px rgba(74,222,128,0.7)" }}
        >
          You're in control of this deal.
        </p>
        <div className="flex flex-wrap justify-center gap-x-2 gap-y-0 text-[8px] text-green-400/90 font-mono">
          <span>● Your pace</span>
          <span>● No pressure</span>
          <span>● Real answers</span>
        </div>
      </div>

      {/* Orange ambient lighting on edges */}
      <div className="absolute left-0 top-[15%] bottom-[15%] w-0.5 bg-gradient-to-b from-transparent via-vest-orange/25 to-transparent" />
      <div className="absolute right-0 top-[15%] bottom-[15%] w-0.5 bg-gradient-to-b from-transparent via-vest-orange/25 to-transparent" />

      {/* Content */}
      <motion.div
        className="relative z-10 w-full max-w-md mx-auto flex flex-col min-h-screen px-5 py-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <header className="text-center mb-2">
          <h1
            className="font-heading text-2xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
            data-testid="brand-title"
          >
            The VEST
          </h1>
          <p className="text-white/95 text-xs font-body drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
            A better way to buy a car.
          </p>
        </header>

        {/* SPACER - Let the windshield/mountain view and radio screen show */}
        <div className="flex-1 min-h-[280px]" />

        {/* Just Researching - Extra 3D Button */}
        <button
          onClick={() => navigate("/just-researching")}
          className="w-full text-left rounded-2xl px-5 py-4 mb-4 transition-all duration-100 active:translate-y-1.5 active:shadow-none"
          style={{
            background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 40%, #0a0a0a 100%)",
            border: "1px solid rgba(100,100,100,0.3)",
            borderTop: "1px solid rgba(120,120,120,0.4)",
            borderBottom: "none",
            boxShadow: `
              0 8px 0 #000,
              0 10px 0 rgba(30,30,30,0.8),
              0 12px 24px rgba(0,0,0,0.6),
              inset 0 2px 0 rgba(255,255,255,0.1),
              inset 0 -2px 4px rgba(0,0,0,0.4)
            `,
          }}
          data-testid="just-researching-btn"
        >
          <span className="font-heading text-base font-semibold text-vest-orange drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            Just Researching
          </span>
          <span className="text-white/60 text-xs font-body ml-2">– no pressure</span>
        </button>

        {/* SPACER */}
        <div className="h-2" />

        {/* Start My Search - Extra 3D Button */}
        <button
          onClick={() => navigate("/start-my-search")}
          className="w-full text-left rounded-2xl px-5 py-4 mb-4 transition-all duration-100 active:translate-y-1.5 active:shadow-none"
          style={{
            background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 40%, #0a0a0a 100%)",
            border: "1px solid rgba(100,100,100,0.3)",
            borderTop: "1px solid rgba(120,120,120,0.4)",
            borderBottom: "none",
            boxShadow: `
              0 8px 0 #000,
              0 10px 0 rgba(30,30,30,0.8),
              0 12px 24px rgba(0,0,0,0.6),
              inset 0 2px 0 rgba(255,255,255,0.1),
              inset 0 -2px 4px rgba(0,0,0,0.4)
            `,
          }}
          data-testid="start-my-search-btn"
        >
          <span className="font-heading text-base font-semibold text-vest-orange drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            Start My Search
          </span>
          <span className="text-white/60 text-xs font-body ml-2">– tell me what you want</span>
        </button>

        {/* SPACER */}
        <div className="h-2" />

        {/* I'm Ready for Numbers - ORANGE Extra 3D Button */}
        <button
          onClick={() => navigate("/ready-for-numbers")}
          className="w-full text-left rounded-2xl px-5 py-4.5 mb-4 transition-all duration-100 active:translate-y-1.5 active:shadow-none"
          style={{
            background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #e55d00 70%, #cc5200 100%)",
            border: "1px solid rgba(255,200,150,0.3)",
            borderTop: "1px solid rgba(255,220,180,0.4)",
            borderBottom: "none",
            boxShadow: `
              0 8px 0 #8a3500,
              0 10px 0 rgba(100,40,0,0.9),
              0 12px 30px rgba(255,107,0,0.5),
              0 16px 40px rgba(0,0,0,0.4),
              inset 0 2px 0 rgba(255,255,255,0.3),
              inset 0 -2px 6px rgba(0,0,0,0.2)
            `,
          }}
          data-testid="ready-for-numbers-btn"
        >
          <span className="font-heading text-lg font-bold text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
            I'm Ready for Numbers
          </span>
          <span className="text-white/90 text-xs font-body block mt-0.5">
            Get real answers from {BROKER_NAME}
          </span>
        </button>

        {/* SPACER */}
        <div className="h-2" />

        {/* Action Buttons Row - Extra 3D Style */}
        <div className="flex gap-3 mb-4">
          <button
            onClick={handleCall}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 transition-all duration-100 active:translate-y-1 active:shadow-none"
            style={{
              background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 40%, #0a0a0a 100%)",
              border: "1px solid rgba(100,100,100,0.3)",
              borderTop: "1px solid rgba(120,120,120,0.4)",
              boxShadow: `
                0 6px 0 #000,
                0 8px 0 rgba(30,30,30,0.8),
                0 10px 16px rgba(0,0,0,0.5),
                inset 0 2px 0 rgba(255,255,255,0.1)
              `,
            }}
            data-testid="call-tim-btn"
            type="button"
          >
            <Phone size={14} className="text-vest-orange" />
            <span className="font-heading text-xs font-semibold text-vest-orange">
              Call {BROKER_NAME}
            </span>
          </button>

          <button
            onClick={handleMessage}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 transition-all duration-100 active:translate-y-1 active:shadow-none"
            style={{
              background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 40%, #0a0a0a 100%)",
              border: "1px solid rgba(100,100,100,0.3)",
              borderTop: "1px solid rgba(120,120,120,0.4)",
              boxShadow: `
                0 6px 0 #000,
                0 8px 0 rgba(30,30,30,0.8),
                0 10px 16px rgba(0,0,0,0.5),
                inset 0 2px 0 rgba(255,255,255,0.1)
              `,
            }}
            data-testid="message-tim-btn"
            type="button"
          >
            <MessageCircle size={14} className="text-vest-orange" />
            <span className="font-heading text-xs font-semibold text-vest-orange">
              Message {BROKER_NAME}
            </span>
          </button>

          <button
            onClick={() => {
              toast.info("Share/referral flow coming next");
            }}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 transition-all duration-100 active:translate-y-1 active:shadow-none"
            style={{
              background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 40%, #0a0a0a 100%)",
              border: "1px solid rgba(100,100,100,0.3)",
              borderTop: "1px solid rgba(120,120,120,0.4)",
              boxShadow: `
                0 6px 0 #000,
                0 8px 0 rgba(30,30,30,0.8),
                0 10px 16px rgba(0,0,0,0.5),
                inset 0 2px 0 rgba(255,255,255,0.1)
              `,
            }}
            data-testid="referral-btn"
            type="button"
          >
            <Users size={14} className="text-vest-orange" />
            <span className="font-heading text-xs font-semibold text-vest-orange">Share</span>
          </button>
        </div>

        {/* SPACER */}
        <div className="h-1" />

        {/* Footer - Extra 3D style matching buttons */}
        <footer className="text-center" data-testid="footer">
          <div
            className="inline-block px-5 py-3 rounded-2xl"
            style={{
              background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 40%, #0a0a0a 100%)",
              border: "1px solid rgba(255, 107, 0, 0.2)",
              borderTop: "1px solid rgba(255, 107, 0, 0.3)",
              boxShadow: `
                0 5px 0 #000,
                0 7px 0 rgba(30,30,30,0.8),
                0 9px 14px rgba(0,0,0,0.4),
                inset 0 2px 0 rgba(255,255,255,0.05)
              `,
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

export default HomeScreen;
