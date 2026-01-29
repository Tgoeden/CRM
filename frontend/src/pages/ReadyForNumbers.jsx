import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  User,
  Phone,
  Mail,
  MapPin,
  Car,
  DollarSign,
  Calendar,
  Loader2,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL =
  (process.env.REACT_APP_BACKEND_URL || process.env.VITE_BACKEND_URL || "").replace(/\/$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

const VEHICLE_TYPES = [
  { id: "car", label: "Car" },
  { id: "truck", label: "Truck" },
  { id: "suv", label: "SUV" },
  { id: "van", label: "Van" },
  { id: "sports", label: "Sports Car" },
  { id: "luxury", label: "Luxury" },
  { id: "other", label: "Other" },
];

const BUDGET_RANGES = [
  { id: "under20k", label: "Under $20,000" },
  { id: "20k-35k", label: "$20,000 - $35,000" },
  { id: "35k-50k", label: "$35,000 - $50,000" },
  { id: "50k-75k", label: "$50,000 - $75,000" },
  { id: "75kplus", label: "$75,000+" },
];

const TIMELINE_OPTIONS = [
  { id: "ASAP", label: "ASAP" },
  { id: "WITHIN_2_WEEKS", label: "Within 2 Weeks" },
  { id: "WITHIN_30_DAYS", label: "Within 30 Days" },
  { id: "ONE_TO_THREE_MONTHS", label: "1-3 Months" },
  { id: "JUST_EXPLORING", label: "Just Exploring" },
];

const ReadyForNumbers = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("check"); // "check" | "contact" | "checklist" | "success"
  const [loading, setLoading] = useState(false);
  const [contactId, setContactId] = useState(null);
  const [contactName, setContactName] = useState("");

  // Contact form data
  const [contactData, setContactData] = useState({
    name: "",
    phone: "",
    email: "",
  });

  // A2 Checklist form data
  const [checklistData, setChecklistData] = useState({
    street_address: "",
    city: "",
    state: "",
    zip_code: "",
    vehicle_condition: "",
    vehicle_types: [],
    budget_range: "",
    payment_expectation: "",
    money_down: "",
    timeline: "",
    has_trade_in: false,
    // Trade-in details
    trade_in_year: "",
    trade_in_make: "",
    trade_in_model: "",
    trade_in_trim: "",
    trade_in_condition: "",
    trade_in_needs: "",
    trade_in_payoff: "",
    trade_in_lender: "",
    // Optional
    specific_vehicle: "",
    has_preapproved_financing: false,
    credit_score_range: "",
    special_requests: "",
    referral_source: "",
    comments: "",
  });

  // Check for existing contact on mount
  useEffect(() => {
    // STANDARDIZE on snake_case keys used throughout step5_broker_communication
    const storedContactId = localStorage.getItem("vest_contact_id");
    const storedContactName = localStorage.getItem("vest_contact_name");

    if (storedContactId) {
      setContactId(storedContactId);
      setContactName(storedContactName || "");
      setStep("checklist");
    } else {
      setStep("contact");
    }
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    if (!contactData.name || !contactData.phone || !contactData.email) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/contacts`, {
        ...contactData,
        entry_path: "ready-for-numbers",
      });

      setContactId(response.data.id);
      setContactName(response.data.name);

      // STANDARDIZE on snake_case keys used throughout step5_broker_communication
      localStorage.setItem("vest_contact_id", response.data.id);
      localStorage.setItem("vest_contact_name", response.data.name);

      setStep("checklist");
      toast.success("Great! Now let's get your details.");
    } catch (error) {
      console.error("Error creating contact:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChecklistSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const required = [
      "street_address",
      "city",
      "state",
      "zip_code",
      "vehicle_condition",
      "budget_range",
      "timeline",
    ];

    for (const field of required) {
      if (!checklistData[field]) {
        toast.error("Please fill in all required fields");
        return;
      }
    }

    if (checklistData.vehicle_types.length === 0) {
      toast.error("Please select at least one vehicle type");
      return;
    }

    if (checklistData.payment_expectation === "") {
      toast.error("Please enter your expected payment (can be 0)");
      return;
    }

    if (checklistData.money_down === "") {
      toast.error("Please enter money down amount (can be 0)");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/checklist`, {
        contact_id: contactId,
        ...checklistData,
      });

      // STANDARDIZE on snake_case keys used throughout step5_broker_communication
      localStorage.setItem("vest_contact_status", "READY");

      setStep("success");
      toast.success("You're at the front of the line!");
    } catch (error) {
      console.error("Error submitting checklist:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleVehicleType = (typeId) => {
    setChecklistData((prev) => ({
      ...prev,
      vehicle_types: prev.vehicle_types.includes(typeId)
        ? prev.vehicle_types.filter((t) => t !== typeId)
        : [...prev.vehicle_types, typeId],
    }));
  };

  // Input field component
  const InputField = ({ icon: Icon, label, ...props }) => (
    <div>
      <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
        {label}
      </label>
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3"
        style={{
          background: "linear-gradient(180deg, #0a0a0a 0%, #151515 100%)",
          border: "1px solid rgba(100,100,100,0.2)",
          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
        }}
      >
        <Icon size={18} className="text-vest-orange flex-shrink-0" />
        <input
          className="flex-1 bg-transparent text-white font-body text-sm placeholder:text-white/30 outline-none"
          {...props}
        />
      </div>
    </div>
  );

  // Checkbox component
  const Checkbox = ({ checked, onChange, label }) => (
    <button
      type="button"
      onClick={onChange}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
        checked
          ? "bg-vest-orange/20 border-vest-orange"
          : "bg-white/5 border-white/10"
      } border`}
    >
      <div
        className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
          checked ? "bg-vest-orange border-vest-orange" : "border-white/30"
        }`}
      >
        {checked && <CheckCircle size={12} className="text-white" />}
      </div>
      <span className={`text-sm ${checked ? "text-vest-orange" : "text-white/70"}`}>
        {label}
      </span>
    </button>
  );

  // Radio option component
  const RadioOption = ({ selected, onSelect, label }) => (
    <button
      type="button"
      onClick={onSelect}
      className={`flex-1 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
        selected ? "bg-vest-orange text-white" : "bg-white/5 text-white/60 border border-white/10"
      }`}
      style={selected ? { boxShadow: "0 4px 0 #8a3500" } : {}}
    >
      {label}
    </button>
  );

  const renderContactForm = () => (
    <>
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
          Let's start with your contact info, then we'll gather a few details to get you the best numbers
          possible.
        </p>
      </div>

      <form onSubmit={handleContactSubmit} className="flex-1 flex flex-col">
        <div className="space-y-4">
          <InputField
            icon={User}
            label="Your Name"
            type="text"
            value={contactData.name}
            onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
            placeholder="Enter your name"
            data-testid="name-input"
          />
          <InputField
            icon={Phone}
            label="Phone Number"
            type="tel"
            value={contactData.phone}
            onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
            placeholder="(555) 555-5555"
            data-testid="phone-input"
          />
          <InputField
            icon={Mail}
            label="Email Address"
            type="email"
            value={contactData.email}
            onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
            placeholder="you@example.com"
            data-testid="email-input"
          />
        </div>

        <div className="flex-1" />

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 mt-6 transition-all duration-100 active:translate-y-1 disabled:opacity-60"
          style={{
            background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
            boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
          }}
          data-testid="contact-submit-btn"
        >
          {loading ? (
            <Loader2 size={20} className="text-white animate-spin" />
          ) : (
            <>
              <span className="font-heading text-base font-bold text-white">Continue</span>
              <ArrowRight size={18} className="text-white" />
            </>
          )}
        </button>
      </form>
    </>
  );

  const renderChecklist = () => (
    <form onSubmit={handleChecklistSubmit} className="flex-1 flex flex-col">
      <div
        className="rounded-2xl p-4 mb-5"
        style={{
          background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
          border: "1px solid rgba(255,107,0,0.3)",
        }}
      >
        <h2 className="font-heading text-base font-semibold text-white mb-1">
          Almost there, {contactName}!
        </h2>
        <p className="text-white/70 text-xs font-body">
          Fill out the details below so I can get you real numbers.
        </p>
      </div>

      <div className="space-y-5 overflow-y-auto flex-1 pb-4">
        {/* Address Section */}
        <div>
          <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
            <MapPin size={14} /> Address
          </p>
          <div className="space-y-3">
            <InputField
              icon={MapPin}
              label="Street Address"
              type="text"
              value={checklistData.street_address}
              onChange={(e) => setChecklistData({ ...checklistData, street_address: e.target.value })}
              placeholder="123 Main Street"
              data-testid="street-input"
            />
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  City
                </label>
                <input
                  type="text"
                  value={checklistData.city}
                  onChange={(e) => setChecklistData({ ...checklistData, city: e.target.value })}
                  placeholder="City"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="city-input"
                />
              </div>
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  State
                </label>
                <input
                  type="text"
                  value={checklistData.state}
                  onChange={(e) => setChecklistData({ ...checklistData, state: e.target.value })}
                  placeholder="CO"
                  maxLength={2}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none uppercase"
                  data-testid="state-input"
                />
              </div>
              <div>
                <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                  ZIP
                </label>
                <input
                  type="text"
                  value={checklistData.zip_code}
                  onChange={(e) => setChecklistData({ ...checklistData, zip_code: e.target.value })}
                  placeholder="80301"
                  maxLength={5}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="zip-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Condition */}
        <div>
          <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
            <Car size={14} /> Vehicle Preference
          </p>
          <p className="text-vest-gray text-xs mb-2">New or Used?</p>
          <div className="flex gap-2">
            <RadioOption
              label="New"
              selected={checklistData.vehicle_condition === "NEW"}
              onSelect={() => setChecklistData({ ...checklistData, vehicle_condition: "NEW" })}
            />
            <RadioOption
              label="Used"
              selected={checklistData.vehicle_condition === "USED"}
              onSelect={() => setChecklistData({ ...checklistData, vehicle_condition: "USED" })}
            />
            <RadioOption
              label="Either"
              selected={checklistData.vehicle_condition === "EITHER"}
              onSelect={() => setChecklistData({ ...checklistData, vehicle_condition: "EITHER" })}
            />
          </div>
        </div>

        {/* Vehicle Types */}
        <div>
          <p className="text-vest-gray text-xs mb-2">What type of vehicle? (Select all that apply)</p>
          <div className="flex flex-wrap gap-2">
            {VEHICLE_TYPES.map((type) => (
              <Checkbox
                key={type.id}
                checked={checklistData.vehicle_types.includes(type.id)}
                onChange={() => toggleVehicleType(type.id)}
                label={type.label}
              />
            ))}
          </div>
        </div>

        {/* Budget & Payment */}
        <div>
          <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
            <DollarSign size={14} /> Budget & Payment
          </p>

          <p className="text-vest-gray text-xs mb-2">Budget Range</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {BUDGET_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                onClick={() => setChecklistData({ ...checklistData, budget_range: range.id })}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  checklistData.budget_range === range.id
                    ? "bg-vest-orange text-white"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          {/* Payment & Money Down Note */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-vest-orange/10 border border-vest-orange/30 mb-3">
            <Info size={16} className="text-vest-orange flex-shrink-0 mt-0.5" />
            <p className="text-vest-orange text-xs">
              Please enter your expected monthly payment and money down. Enter 0 if you're unsure or
              flexible.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                Expected Payment
              </label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10">
                <span className="text-vest-orange">$</span>
                <input
                  type="number"
                  value={checklistData.payment_expectation}
                  onChange={(e) =>
                    setChecklistData({ ...checklistData, payment_expectation: e.target.value })
                  }
                  placeholder="0"
                  min="0"
                  className="flex-1 bg-transparent text-white text-sm outline-none"
                  data-testid="payment-input"
                />
                <span className="text-white/40 text-xs">/mo</span>
              </div>
            </div>
            <div>
              <label className="text-vest-gray text-xs font-mono uppercase tracking-wider mb-2 block">
                Money Down
              </label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10">
                <span className="text-vest-orange">$</span>
                <input
                  type="number"
                  value={checklistData.money_down}
                  onChange={(e) => setChecklistData({ ...checklistData, money_down: e.target.value })}
                  placeholder="0"
                  min="0"
                  className="flex-1 bg-transparent text-white text-sm outline-none"
                  data-testid="money-down-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div>
          <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
            <Calendar size={14} /> Timeline
          </p>
          <p className="text-vest-gray text-xs mb-2">When are you looking to buy?</p>
          <div className="flex flex-wrap gap-2">
            {TIMELINE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setChecklistData({ ...checklistData, timeline: option.id })}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  checklistData.timeline === option.id
                    ? "bg-vest-orange text-white"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trade-In */}
        <div>
          <p className="text-vest-gray text-xs mb-2">Do you have a vehicle to trade in?</p>
          <div className="flex gap-2">
            <RadioOption
              label="Yes"
              selected={checklistData.has_trade_in === true}
              onSelect={() => setChecklistData({ ...checklistData, has_trade_in: true })}
            />
            <RadioOption
              label="No"
              selected={checklistData.has_trade_in === false}
              onSelect={() => setChecklistData({ ...checklistData, has_trade_in: false })}
            />
          </div>
        </div>

        {/* Trade-In Details - Conditional */}
        {checklistData.has_trade_in && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 p-4 rounded-xl border border-vest-orange/30 bg-vest-orange/5"
          >
            <p className="text-vest-orange text-xs font-mono uppercase tracking-wider flex items-center gap-2">
              <Car size={14} /> Trade-In Details
            </p>
            <p className="text-vest-gray text-xs mb-2">
              Optional, but providing details helps us give you accurate numbers.
            </p>

            {/* Year, Make */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                  Year
                </label>
                <input
                  type="text"
                  value={checklistData.trade_in_year}
                  onChange={(e) => setChecklistData({ ...checklistData, trade_in_year: e.target.value })}
                  placeholder="2020"
                  maxLength={4}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="trade-year-input"
                />
              </div>
              <div>
                <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                  Make
                </label>
                <input
                  type="text"
                  value={checklistData.trade_in_make}
                  onChange={(e) => setChecklistData({ ...checklistData, trade_in_make: e.target.value })}
                  placeholder="Toyota"
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="trade-make-input"
                />
              </div>
            </div>

            {/* Model, Trim */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                  Model
                </label>
                <input
                  type="text"
                  value={checklistData.trade_in_model}
                  onChange={(e) => setChecklistData({ ...checklistData, trade_in_model: e.target.value })}
                  placeholder="Camry"
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="trade-model-input"
                />
              </div>
              <div>
                <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                  Trim Level
                </label>
                <input
                  type="text"
                  value={checklistData.trade_in_trim}
                  onChange={(e) => setChecklistData({ ...checklistData, trade_in_trim: e.target.value })}
                  placeholder="SE, XLE, etc."
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="trade-trim-input"
                />
              </div>
            </div>

            {/* Condition */}
            <div>
              <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                Condition
              </label>
              <select
                value={checklistData.trade_in_condition}
                onChange={(e) => setChecklistData({ ...checklistData, trade_in_condition: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                data-testid="trade-condition-select"
              >
                <option value="">Select condition...</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>

            {/* Needs anything */}
            <div>
              <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                Needs Any Repairs?
              </label>
              <input
                type="text"
                value={checklistData.trade_in_needs}
                onChange={(e) => setChecklistData({ ...checklistData, trade_in_needs: e.target.value })}
                placeholder="e.g., new tires, dent on door, etc."
                className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                data-testid="trade-needs-input"
              />
            </div>

            {/* Payoff & Lender */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                  Est. Payoff
                </label>
                <div className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10">
                  <span className="text-vest-orange text-sm">$</span>
                  <input
                    type="number"
                    value={checklistData.trade_in_payoff}
                    onChange={(e) =>
                      setChecklistData({ ...checklistData, trade_in_payoff: e.target.value })
                    }
                    placeholder="0"
                    className="flex-1 bg-transparent text-white text-sm outline-none"
                    data-testid="trade-payoff-input"
                  />
                </div>
              </div>
              <div>
                <label className="text-vest-gray text-[10px] font-mono uppercase mb-1 block">
                  Lender
                </label>
                <input
                  type="text"
                  value={checklistData.trade_in_lender}
                  onChange={(e) =>
                    setChecklistData({ ...checklistData, trade_in_lender: e.target.value })
                  }
                  placeholder="Bank, Credit Union..."
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
                  data-testid="trade-lender-input"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Optional: Specific Vehicle */}
        <div>
          <p className="text-vest-gray text-xs mb-2">Specific vehicle in mind? (Optional)</p>
          <input
            type="text"
            value={checklistData.specific_vehicle}
            onChange={(e) => setChecklistData({ ...checklistData, specific_vehicle: e.target.value })}
            placeholder="e.g., 2024 Toyota Tacoma TRD Pro"
            className="w-full px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none"
            data-testid="specific-vehicle-input"
          />
        </div>

        {/* Optional: Special Requests */}
        <div>
          <p className="text-vest-gray text-xs mb-2">Special requests or notes? (Optional)</p>
          <textarea
            value={checklistData.special_requests}
            onChange={(e) =>
              setChecklistData({ ...checklistData, special_requests: e.target.value })
            }
            placeholder="Any specific features, colors, or requirements..."
            rows={3}
            className="w-full px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white text-sm outline-none resize-none"
            data-testid="special-requests-input"
          />
        </div>

        {/* General Comments Box */}
        <div>
          <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-2 flex items-center gap-2">
            <AlertCircle size={14} /> Additional Comments
          </p>
          <p className="text-vest-gray text-xs mb-2">
            Anything else I should know? Add any info that helps me serve you better.
          </p>
          <textarea
            value={checklistData.comments}
            onChange={(e) => setChecklistData({ ...checklistData, comments: e.target.value })}
            placeholder="Additional information, questions, or anything else you'd like to share..."
            rows={4}
            className="w-full px-3 py-2.5 rounded-lg bg-[#0a0a0a] border border-vest-orange/30 text-white text-sm outline-none resize-none"
            data-testid="comments-input"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 mt-4 transition-all duration-100 active:translate-y-1 disabled:opacity-60"
        style={{
          background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
          boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
        }}
        data-testid="checklist-submit-btn"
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
  );

  const renderSuccess = () => (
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

        <h2 className="font-heading text-2xl font-bold text-white mb-2">You're at the Front!</h2>
        <p className="text-vest-gray text-sm font-body mb-8 max-w-xs">
          I've got everything I need. I'll be reaching out shortly with real numbers – pricing, financing,
          and everything you need to make a decision.
        </p>

        <div
          className="rounded-2xl p-5 mb-6 text-left"
          style={{
            background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
            border: "1px solid rgba(100,100,100,0.2)",
          }}
        >
          <p className="text-vest-orange text-xs font-mono uppercase tracking-wider mb-3">
            What Happens Next
          </p>
          <ul className="space-y-2 text-white/80 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-vest-orange mt-0.5">1.</span>I review your checklist details
            </li>
            <li className="flex items-start gap-2">
              <span className="text-vest-orange mt-0.5">2.</span>I research options that match your needs
            </li>
            <li className="flex items-start gap-2">
              <span className="text-vest-orange mt-0.5">3.</span>You get real numbers – no games, no surprises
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
              data-testid="back-btn"
            >
              <ArrowLeft size={20} className="text-vest-orange" />
            </button>
            <div>
              <h1 className="font-heading text-xl font-bold text-vest-orange" data-testid="page-title">
                I'm Ready for Numbers
              </h1>
              <p className="text-vest-gray text-xs">
                {step === "checklist" ? "Complete your details" : "Get real answers from Tim"}
              </p>
            </div>
          </header>

          {/* Content */}
          {step === "check" && (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 size={40} className="text-vest-orange animate-spin" />
            </div>
          )}
          {step === "contact" && renderContactForm()}
          {step === "checklist" && renderChecklist()}
          {step === "success" && renderSuccess()}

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