import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, User, Phone, Mail, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StartMySearch = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("form"); // "form" | "success"
  const [loading, setLoading] = useState(false);
  const [contactId, setContactId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: ""
  });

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
        entry_path: "start-my-search"
      });
      
      setContactId(response.data.id);
      localStorage.setItem("vest_contact_id", response.data.id);
      localStorage.setItem("vest_contact_name", response.data.name);
      setStep("success");
      toast.success("Welcome aboard! Let's find your car.");
    } catch (error) {
      console.error("Error creating contact:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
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
              <h1 className="font-heading text-xl font-bold text-white" data-testid="page-title">
                Start My Search
              </h1>
              <p className="text-vest-gray text-xs">
                Tell me what you're looking for
              </p>
            </div>
          </header>

          {step === "form" ? (
            <>
              {/* Info Card */}
              <div 
                className="rounded-2xl p-5 mb-6"
                style={{ 
                  background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
                  border: "1px solid rgba(100,100,100,0.2)",
                  boxShadow: "0 6px 0 #000, 0 8px 16px rgba(0,0,0,0.4)",
                }}
              >
                <h2 className="font-heading text-lg font-semibold text-white mb-2">
                  Let's get started
                </h2>
                <p className="text-white/70 text-sm font-body">
                  Enter your info below so I can reach you with options. 
                  No spam, no pressure – just the cars you want to see.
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
                      <span className="font-heading text-base font-bold text-white">Let's Go</span>
                      <ArrowRight size={18} className="text-white" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Success State */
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
                  <span className="text-4xl">🚗</span>
                </div>

                <h2 className="font-heading text-2xl font-bold text-white mb-2">
                  You're In!
                </h2>
                <p className="text-vest-gray text-sm font-body mb-8 max-w-xs">
                  I've got your info and I'm ready to help you find the perfect car. 
                  I'll be in touch soon!
                </p>

                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/ready-for-numbers")}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 transition-all duration-100 active:translate-y-1"
                    style={{ 
                      background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
                      boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
                    }}
                    data-testid="ready-for-numbers-btn"
                  >
                    <span className="font-heading text-base font-bold text-white">I'm Ready for Numbers</span>
                    <ArrowRight size={18} className="text-white" />
                  </button>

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
                </div>
              </motion.div>
            </div>
          )}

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

export default StartMySearch;
