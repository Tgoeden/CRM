import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Lock,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff,
  Loader2,
  Shield,
  ArrowRight,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL =
  (process.env.REACT_APP_BACKEND_URL || process.env.VITE_BACKEND_URL || "").replace(/\/$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

const BrokerLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isSetup, setIsSetup] = useState(false); // True if no master exists
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    checkMasterExists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkMasterExists = async () => {
    try {
      const response = await axios.get(`${API}/auth/check-master`);
      setIsSetup(!response.data.master_exists);
    } catch (error) {
      console.error("Error checking master:", error);
      // If the API is unreachable, still allow login UI to render
      toast.error("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: any) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, {
        email: formData.email,
        password: formData.password,
      });

      // Store token and broker info (Step5 keys)
      localStorage.setItem("vest_broker_token", response.data.access_token);
      localStorage.setItem("vest_broker_info", JSON.stringify(response.data.broker));

      toast.success(`Welcome back, ${response.data.broker.name}!`);
      navigate("/crm");
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error?.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async (e: any) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/setup-master`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        password: formData.password,
      });

      // Store token and broker info (Step5 keys)
      localStorage.setItem("vest_broker_token", response.data.access_token);
      localStorage.setItem("vest_broker_info", JSON.stringify(response.data.broker));

      toast.success("Master account created! Welcome to The VEST CRM.");
      navigate("/crm");
    } catch (error: any) {
      console.error("Setup error:", error);
      toast.error(error?.response?.data?.detail || "Setup failed");
    } finally {
      setLoading(false);
    }
  };

  // Loading screen (initial check)
  if (loading && !formData.email && !formData.password) {
    return (
      <div className="min-h-screen bg-vest-black flex items-center justify-center">
        <Loader2 size={40} className="text-vest-orange animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vest-black flex flex-col">
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen px-6 py-8 justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{
                background: "linear-gradient(180deg, #ff6b00 0%, #cc5200 100%)",
                boxShadow: "0 6px 0 #8a3500, 0 0 30px rgba(255,107,0,0.3)",
              }}
            >
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-white">
              {isSetup ? "Setup Master Account" : "Broker Login"}
            </h1>
            <p className="text-vest-gray text-sm mt-2">
              {isSetup
                ? "Create your master owner account to get started"
                : "Access The VEST CRM Dashboard"}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={isSetup ? handleSetup : handleLogin} className="space-y-4">
            {/* Name (Setup only) */}
            {isSetup && (
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  Your Name *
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
                    placeholder="Tim Goeden"
                    className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                    data-testid="name-input"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                Email Address *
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
                  placeholder="tim@thevest.com"
                  className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                  data-testid="email-input"
                />
              </div>
            </div>

            {/* Phone (Setup only) */}
            {isSetup && (
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  Phone Number
                </label>
                <div
                  className="flex items
                  items-center gap-3 rounded-xl px-4 py-3"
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
                    placeholder="970-405-8228"
                    className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                    data-testid="phone-input"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                Password *
              </label>
              <div
                className="flex items-center gap-3 rounded-xl px-4 py-3"
                style={{
                  background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
                  border: "1px solid rgba(100,100,100,0.2)",
                  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
                }}
              >
                <Lock size={18} className="text-vest-orange" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={isSetup ? "Create a strong password" : "Enter your password"}
                  className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                  data-testid="password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-vest-gray hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Setup only) */}
            {isSetup && (
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  Confirm Password *
                </label>
                <div
                  className="flex items-center gap-3 rounded-xl px-4 py-3"
                  style={{
                    background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
                    border: "1px solid rgba(100,100,100,0.2)",
                    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
                  }}
                >
                  <Lock size={18} className="text-vest-orange" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, confirmPassword: e.target.value })
                    }
                    placeholder="Confirm your password"
                    className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
                    data-testid="confirm-password-input"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 mt-6 transition-all duration-100 active:translate-y-1 disabled:opacity-60"
              style={{
                background:
                  "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
                boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
              }}
              data-testid="submit-btn"
            >
              {loading ? (
                <Loader2 size={20} className="text-white animate-spin" />
              ) : (
                <>
                  <span className="font-heading text-base font-bold text-white">
                    {isSetup ? "Create Master Account" : "Login to CRM"}
                  </span>
                  <ArrowRight size={18} className="text-white" />
                </>
              )}
            </button>
          </form>

          {/* Back to Deal Card */}
          <button onClick={() => navigate("/")} className="w-full text-center py-4 mt-4">
            <span className="text-vest-gray text-sm hover:text-white transition-colors">
              ← Back to Deal Card
            </span>
          </button>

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

export default BrokerLogin;
