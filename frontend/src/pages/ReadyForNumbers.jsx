import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, User, Phone, Mail, Loader2, CheckCircle } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReadyForNumbers = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("check"); // "check" | "form" | "success"
  const [loading, setLoading] = useState(false);
  const [existingContact, setExistingContact] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: ""
  });

  // Check for existing contact on mount
  useEffect(() => {
    const contactId = localStorage.getItem("vestContactId");
    if (contactId) {
      checkExistingContact(contactId);
    } else {
      setStep("form");
    }
  }, []);

  const checkExistingContact = async (contactId) => {
    try {
      const response = await axios.get(`${API}/contacts/${contactId}`);
      setExistingContact(response.data);
      setStep("confirm");
    } catch (error) {
      // Contact not found, show form
      setStep("form");
    }
  };

  const handleConfirmExisting = async () => {
    setLoading(true);
    try {
      // Advance to READY status
      await axios.patch(`${API}/contacts/${existingContact.id}`, {
        status: "READY"
      });
      
      localStorage.setItem("vestContactStatus", "READY");
      setStep("success");
      toast.success("Let's get you some numbers!");
    } catch (error) {
      console.error("Error updating contact:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.email) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/contacts`, {
        ...formData,
        entry_path: "ready-for-numbers"
      });
      
      localStorage.setItem("vestContactId", response.data.id);
      localStorage.setItem("vestContactName", response.data.name);
      localStorage.setItem("vestContactStatus", "READY");
      setStep("success");
      toast.success("You're at the front of the line!");
    } catch (error) {
      console.error("Error creating contact:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (step === "check") {
      return (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={40} className="text-vest-orange animate-spin" />
        </div>
      );
    }

    if (step === "confirm" && existingContact) {
      return (
        <div className="flex-1 flex flex-col">
          {/* Welcome Back Card */}
          <div 
            className="rounded-2xl p-5 mb-6"
            style={{ 
              background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
              border: "1px solid rgba(255,107,0,0.3)",
              boxShadow: "0 6px 0 #000, 0 0 20px rgba(255,107,0,0.15)",
            }}
          >
            <h2 className="font-heading text-lg font-semibold text-white mb-2">
              Welcome back, {existingContact.name}!
            </h2>
            <p className="text-white/70 text-sm font-body">
              Ready to get real numbers? Let's move you to the front of the line.
            </p>
          </div>

          {/* Contact Summary */}
          <div 
            className="rounded-2xl p-5 mb-6"
            style={{ 
              background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
              border: "1px solid rgba(100,100,100,0.2)",
            }}
          >
            <p className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-3">Your Info</p>
            <div className="space-y-2 text-white/80 text-sm">
              <p><span className="text-vest-orange">Name:</span> {existingContact.name}</p>
              <p><span className="text-vest-orange">Phone:</span> {existingContact.phone}</p>
              <p><span className="text-vest-orange">Email:</span> {existingContact.email}</p>
            </div>
          </div>

          <div className="flex-1" />

          {/* Confirm Button */}
          <button
            onClick={handleConfirmExisting}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 transition-all duration-100 active:translate-y-1 disabled:opacity-60"
            style={{ 
              background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
              boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
            }}
            data-testid="confirm-btn"
          >
            {loading ? (
              <Loader2 size={20} className="text-white animate-spin" />
            ) : (
              <>
                <span className="font-heading text-base font-bold text-white">Yes, I'm Ready!</span>
                <ArrowRight size={18} className="text-white" />
              </>
            )}
          </button>

          <button
            onClick={() => setStep("form")}
            className="w-full text-center py-3 mt-3"
            data-testid="not-me-btn"
          >
            <span className="text-vest-gray text-sm">Not {existingContact.name}? Enter new info</span>
          </button>
        </div>
      );
    }

    if (step === "form") {
      return (
        <>
          {/* Info Card */}
          <div 
            className="rounded-2xl p-5 mb-6"
            style={{ 
              background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
              border: "1px solid rgba(255,107,0,0.3)",
              boxShadow: "0 6px 0 #000, 0 0 20px rgba(255,107,0,0.15)",
            }}
          >
            <h2 className="font-heading text-lg font-semibold text-white mb-2">
              You're Ready for Real Numbers
            </h2>
            <p className="text-white/70 text-sm font-body">
              This puts you at the front of the line. I'll reach out with real pricing, 
              financing options, and next steps – no games, no surprises.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
            <div className="space-y-4">
              {/* Name Input */}
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  Your Name
                </label>
                <div 
                  className="flex items-center gap-3 rounded-xl px-4 py-3"
                  style={{ 
                    background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
                    border: "1px solid rgba(100,100,100,0.2)",
                    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
                  }}
                >
                  <User size={18} className="text-vest-orange" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your name"
                    className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                    data-testid="name-input"
                  />
                </div>
              </div>

              {/* Phone Input */}
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  Phone Number
                </label>
                <div 
                  className="flex items-center gap-3 rounded-xl px-4 py-3"
                  style={{ 
                    background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
                    border: "1px solid rgba(100,100,100,0.2)",
                    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
                  }}
                >
                  <Phone size={18} className="text-vest-orange" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(555) 555-5555"
                    className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                    data-testid="phone-input"
                  />
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  Email Address
                </label>
                <div 
                  className="flex items-center gap-3 rounded-xl px-4 py-3"
                  style={{ 
                    background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
                    border: "1px solid rgba(100,100,100,0.2)",
                    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
                  }}
                >
                  <Mail size={18} className="text-vest-orange" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                    data-testid="email-input"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1" />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 mt-6 transition-all duration-100 active:translate-y-1 disabled:opacity-60"
              style={{ 
                background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
                boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
              }}
              data-testid="submit-btn"
            >
              {loading ? (
                <Loader2 size={20} className="text-white animate-spin" />
              ) : (
                <>
                  <span className="font-heading text-base font-bold text-white">Get My Numbers</span>
                  <ArrowRight size={18} className="text-white" />
                </>
              )}
            </button>
          </form>
        </>
      );
    }

    if (step === "success") {
      return (
        <div className="flex-1 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ 
                background: "linear-gradient(180deg, #ff6b00 0%, #cc5200 100%)",
                boxShadow: "0 6px 0 #8a3500, 0 0 30px rgba(255,107,0,0.4)",
              }}
            >
              <CheckCircle size={40} className="text-white" />
            </div>

            <h2 className="font-heading text-2xl font-bold text-white mb-2">
              You're at the Front!
            </h2>
            <p className="text-vest-gray text-sm font-body mb-8 max-w-xs">
              I'll be reaching out shortly with real numbers – pricing, financing, 
              and everything you need to make a decision.
            </p>

            <div 
              className="rounded-2xl p-5 mb-6 text-left"
              style={{ 
                background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
                border: "1px solid rgba(100,100,100,0.2)",
              }}
            >
              <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-3">What Happens Next</p>
              <ul className="space-y-2 text-white/80 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-vest-orange mt-0.5">1.</span>
                  I review your request
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-vest-orange mt-0.5">2.</span>
                  I reach out with questions (if any)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-vest-orange mt-0.5">3.</span>
                  You get real numbers – no games
                </li>
              </ul>
            </div>

            <button
              onClick={() => navigate("/")}
              className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-3 transition-all duration-100 active:translate-y-1"
              style={{ 
                background: "linear-gradient(180deg, #2a2a2a 0%, #0a0a0a 100%)",
                boxShadow: "0 4px 0 #000, 0 6px 12px rgba(0,0,0,0.4)",
              }}
              data-testid="back-home-btn"
            >
              <span className="font-heading text-sm font-semibold text-vest-orange">Back to Home</span>
            </button>
          </motion.div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-vest-black flex flex-col">
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen px-5 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col"
        >
          {/* Header with Back Button */}
          <header className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-xl transition-all duration-100 active:translate-y-0.5"
              style={{ 
                background: "linear-gradient(180deg, #2a2a2a 0%, #0a0a0a 100%)",
                boxShadow: "0 4px 0 #000, inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
              data-testid="back-btn"
            >
              <ArrowLeft size={20} className="text-vest-orange" />
            </button>
            <div>
              <h1 className="font-heading text-xl font-bold text-vest-orange" data-testid="page-title">
                I'm Ready for Numbers
              </h1>
              <p className="text-vest-gray text-xs">
                Get real answers from Tim
              </p>
            </div>
          </header>

          {renderContent()}

          {/* Footer */}
          <footer className="text-center py-4 mt-4">
            <p className="font-mono text-[10px] text-vest-gray/50 tracking-wider">
              "Built by InVested Partners" aka The VEST
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};

export default ReadyForNumbers;
