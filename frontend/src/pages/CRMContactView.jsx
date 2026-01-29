import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Car,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Activity,
  RefreshCw,
  Loader2,
  ChevronRight
} from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Status badge colors
const STATUS_COLORS = {
  RESEARCHING: { bg: "bg-blue-500/20", text: "text-blue-400", label: "Researching" },
  SEARCHING: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Searching" },
  READY: { bg: "bg-green-500/20", text: "text-green-400", label: "Ready for Numbers" },
};

const TIMELINE_LABELS = {
  ASAP: "ASAP",
  WITHIN_2_WEEKS: "Within 2 Weeks",
  WITHIN_30_DAYS: "Within 30 Days",
  ONE_TO_THREE_MONTHS: "1-3 Months",
  JUST_EXPLORING: "Just Exploring",
};

const VEHICLE_TYPE_LABELS = {
  car: "Car",
  truck: "Truck",
  suv: "SUV",
  van: "Van",
  sports: "Sports Car",
  luxury: "Luxury",
  other: "Other",
};

const BUDGET_LABELS = {
  "under20k": "Under $20,000",
  "20k-35k": "$20,000 - $35,000",
  "35k-50k": "$35,000 - $50,000",
  "50k-75k": "$50,000 - $75,000",
  "75kplus": "$75,000+",
};

const CRMContactView = () => {
  const navigate = useNavigate();
  const { contactId } = useParams();
  const [contact, setContact] = useState(null);
  const [checklist, setChecklist] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContactData();
  }, [contactId]);

  const fetchContactData = async () => {
    setLoading(true);
    try {
      // Fetch contact
      const contactRes = await axios.get(`${API}/contacts/${contactId}`);
      setContact(contactRes.data);

      // Fetch checklist (may not exist)
      try {
        const checklistRes = await axios.get(`${API}/checklist/${contactId}`);
        setChecklist(checklistRes.data);
      } catch (e) {
        setChecklist(null);
      }

      // Fetch activity log
      const activityRes = await axios.get(`${API}/contacts/${contactId}/activity`);
      setActivities(activityRes.data);
    } catch (error) {
      console.error("Error fetching contact data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Section component
  const Section = ({ icon: Icon, title, children, highlight = false }) => (
    <div 
      className={`rounded-xl p-4 mb-4 ${highlight ? 'border-vest-orange/30 bg-vest-orange/5' : 'border-white/10 bg-white/5'}`}
      style={{ border: `1px solid ${highlight ? 'rgba(255,107,0,0.3)' : 'rgba(255,255,255,0.1)'}` }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon size={16} className={highlight ? "text-vest-orange" : "text-vest-gray"} />
        <h3 className={`font-heading text-sm font-semibold ${highlight ? "text-vest-orange" : "text-white"}`}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );

  // Info row component
  const InfoRow = ({ label, value, highlight = false }) => (
    <div className="flex justify-between items-start py-1.5 border-b border-white/5 last:border-0">
      <span className="text-vest-gray text-xs">{label}</span>
      <span className={`text-sm font-medium ${highlight ? "text-vest-orange" : "text-white"} text-right max-w-[60%]`}>
        {value || "—"}
      </span>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-vest-black flex items-center justify-center">
        <Loader2 size={40} className="text-vest-orange animate-spin" />
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="min-h-screen bg-vest-black flex items-center justify-center">
        <p className="text-vest-gray">Contact not found</p>
      </div>
    );
  }

  const statusConfig = STATUS_COLORS[contact.status] || STATUS_COLORS.RESEARCHING;

  return (
    <div className="min-h-screen bg-vest-black">
      <div className="w-full max-w-2xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <header className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/crm")}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                data-testid="back-btn"
              >
                <ArrowLeft size={20} className="text-vest-orange" />
              </button>
              <div>
                <h1 className="font-heading text-xl font-bold text-white">{contact.name}</h1>
                <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {statusConfig.label}
                </div>
              </div>
            </div>
            <button
              onClick={fetchContactData}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              data-testid="refresh-btn"
            >
              <RefreshCw size={18} className="text-vest-gray" />
            </button>
          </header>

          {/* Contact Info */}
          <Section icon={User} title="Contact Information">
            <InfoRow label="Name" value={contact.name} />
            <InfoRow label="Phone" value={contact.phone} highlight />
            <InfoRow label="Email" value={contact.email} />
            <InfoRow label="Entry Path" value={contact.entry_path?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} />
            <InfoRow label="CRM Tag" value={contact.crm_tag} />
            <InfoRow label="Created" value={formatDate(contact.created_at)} />
          </Section>

          {/* A2 Checklist */}
          {checklist ? (
            <>
              {/* Address */}
              <Section icon={MapPin} title="Address">
                <InfoRow label="Street" value={checklist.street_address} />
                <InfoRow label="City" value={checklist.city} />
                <InfoRow label="State" value={checklist.state} />
                <InfoRow label="ZIP" value={checklist.zip_code} />
              </Section>

              {/* Vehicle Preferences */}
              <Section icon={Car} title="Vehicle Preferences" highlight>
                <InfoRow label="Condition" value={checklist.vehicle_condition} highlight />
                <InfoRow 
                  label="Types" 
                  value={checklist.vehicle_types?.map(t => VEHICLE_TYPE_LABELS[t] || t).join(", ")} 
                />
                <InfoRow label="Specific Vehicle" value={checklist.specific_vehicle} />
                <InfoRow label="Timeline" value={TIMELINE_LABELS[checklist.timeline] || checklist.timeline} highlight />
              </Section>

              {/* Budget & Payment */}
              <Section icon={DollarSign} title="Budget & Payment" highlight>
                <InfoRow label="Budget Range" value={BUDGET_LABELS[checklist.budget_range] || checklist.budget_range} highlight />
                <InfoRow label="Expected Payment" value={checklist.payment_expectation ? `$${checklist.payment_expectation}/mo` : "—"} />
                <InfoRow label="Money Down" value={checklist.money_down ? `$${checklist.money_down}` : "—"} />
              </Section>

              {/* Trade-In */}
              <Section icon={Car} title="Trade-In">
                <InfoRow label="Has Trade-In" value={checklist.has_trade_in ? "Yes" : "No"} highlight={checklist.has_trade_in} />
                {checklist.has_trade_in && (
                  <>
                    <InfoRow 
                      label="Vehicle" 
                      value={[checklist.trade_in_year, checklist.trade_in_make, checklist.trade_in_model, checklist.trade_in_trim].filter(Boolean).join(" ") || "—"} 
                    />
                    <InfoRow label="Condition" value={checklist.trade_in_condition?.charAt(0).toUpperCase() + checklist.trade_in_condition?.slice(1)} />
                    <InfoRow label="Needs Repairs" value={checklist.trade_in_needs} />
                    <InfoRow label="Est. Payoff" value={checklist.trade_in_payoff ? `$${checklist.trade_in_payoff}` : "—"} highlight />
                    <InfoRow label="Lender" value={checklist.trade_in_lender} />
                  </>
                )}
              </Section>

              {/* Special Requests & Comments */}
              {(checklist.special_requests || checklist.comments) && (
                <Section icon={FileText} title="Notes & Comments">
                  {checklist.special_requests && (
                    <div className="mb-3">
                      <p className="text-vest-gray text-xs mb-1">Special Requests</p>
                      <p className="text-white text-sm bg-black/30 rounded-lg p-3">{checklist.special_requests}</p>
                    </div>
                  )}
                  {checklist.comments && (
                    <div>
                      <p className="text-vest-gray text-xs mb-1">Additional Comments</p>
                      <p className="text-white text-sm bg-black/30 rounded-lg p-3">{checklist.comments}</p>
                    </div>
                  )}
                </Section>
              )}
            </>
          ) : (
            <Section icon={FileText} title="A2 Checklist">
              <p className="text-vest-gray text-sm">No checklist submitted yet</p>
            </Section>
          )}

          {/* Activity Log */}
          <Section icon={Activity} title="Activity Log">
            {activities.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {activities.map((activity, idx) => (
                  <div 
                    key={activity.id || idx}
                    className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0"
                  >
                    <div className="w-2 h-2 rounded-full bg-vest-orange mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-white text-sm">{activity.action?.replace(/_/g, ' ')}</p>
                      {activity.details && (
                        <p className="text-vest-gray text-xs">{activity.details}</p>
                      )}
                      <p className="text-vest-gray/50 text-xs mt-0.5">
                        {formatDate(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-vest-gray text-sm">No activity yet</p>
            )}
          </Section>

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

export default CRMContactView;
