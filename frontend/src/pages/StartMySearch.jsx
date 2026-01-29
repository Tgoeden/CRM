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
    email: "",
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
        entry_path: "start-my-search",
      });

      setContactId(response.data.id);

      // ✅ Store using camelCase keys
      localStorage.setItem("vestContactId", response.data.id);
      localStorage.setItem("vestContactName", response.data.name);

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
          {/* Header */}
          <header className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-xl transition-all duration-100 active:translate-y-0.5"
              style={{
                background: "linear-gradient(180deg, #2a2a2a 0%, #0a0a0a 100%)",
                boxShadow: "0 4px 0 #000, inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
            >
              <ArrowLeft size={20} className="text-vest-orange" />
            </button>

            <div>
              <h1 className="font-heading text-xl font-bold text-white">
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
                <p className="text-white/70 text-sm">
                  Enter your info below so I can reach you with options. No spam,
                  no pressure – just the cars you want to see.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="text-vest-gray text-xs font-mono uppercase mb-2 block">
                      Your Name
                    </label>
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 bg-[#0f0f0f] border border-white/10">
                      <User size={18} className="text-vest-orange" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Enter your name"
                        className="flex-1 bg-transparent text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="text-vest-gray text-xs font-mono uppercase mb-2 block">
                      Phone Number
                    </label>
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 bg-[#0f0f0f] border border-white/10">
                      <Phone size={18} className="text-vest-orange" />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="(555) 555-5555"
                        className="flex-1 bg-transparent text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-vest-gray text-xs font-mono uppercase mb-2 block">
                      Email Address
                    </label>
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 bg-[#0f0f0f] border border-white/10">
                      <Mail size={18} className="text-vest-orange" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className="flex-1 bg-transparent text-white outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex-1" />

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 py-4 rounded-2xl flex items-center justify-center gap-2 bg-vest-orange text-white font-bold disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <>
                      Let's Go <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Success */
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="text-2xl font-bold text-white mb-2">
                You're In!
              </h2>
              <p className="text-vest-gray mb-8">
                I've got your info and I'm ready to help you find the perfect car.
              </p>

              <button
                onClick={() => navigate("/ready-for-numbers")}
                className="w-full mb-3 py-4 rounded-2xl bg-vest-orange text-white font-bold"
              >
                I'm Ready for Numbers
              </button>

              <button
                onClick={() => navigate("/")}
                className="w-full py-3 rounded-2xl bg-[#111] text-vest-orange font-semibold"
              >
                Back to Home
              </button>
            </div>
          )}

          {/* Footer */}
          <footer className="text-center py-4">
            <p className="text-[10px] text-vest-gray/50 tracking-wider">
              "Built by InVested Partners" aka The VEST
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};

export default StartMySearch;
