import { useState, useEffect, useRef } from "react";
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
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Activity,
  RefreshCw,
  Loader2,
  MessageCircle,
  Send,
  PhoneCall,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL =
  (process.env.REACT_APP_BACKEND_URL || process.env.VITE_BACKEND_URL || "").replace(/\/$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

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
  under20k: "Under $20,000",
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
  const [messages, setMessages] = useState([]);
  const [callLogs, setCallLogs] = useState([]);
  const [commSummary, setCommSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("details"); // "details" | "messages" | "activity"

  // Message reply state
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchContactData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactId]);

  useEffect(() => {
    if (activeTab === "messages") scrollToBottom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, activeTab]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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
      setActivities(activityRes.data || []);

      // Fetch messages
      const messagesRes = await axios.get(`${API}/messages/${contactId}`);
      setMessages(messagesRes.data || []);

      // Fetch call logs
      const callsRes = await axios.get(`${API}/calls/${contactId}`);
      setCallLogs(callsRes.data || []);

      // Fetch communication summary
      const summaryRes = await axios.get(`${API}/contacts/${contactId}/communication-summary`);
      setCommSummary(summaryRes.data || null);
    } catch (error) {
      console.error("Error fetching contact data:", error);
      toast.error("Failed to load contact details");
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    const token = localStorage.getItem("vest_broker_token");
    if (!token) {
      toast.error("Please log in to send messages");
      return;
    }

    setSendingReply(true);
    try {
      await axios.post(
        `${API}/messages/broker`,
        {
          contact_id: contactId,
          content: replyMessage.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setReplyMessage("");
      toast.success("Message sent to client");

      // Refresh messages
      const messagesRes = await axios.get(`${API}/messages/${contactId}`);
      setMessages(messagesRes.data || []);

      // Refresh summary
      const summaryRes = await axios.get(`${API}/contacts/${contactId}/communication-summary`);
      setCommSummary(summaryRes.data || null);
    } catch (error) {
      console.error("Error sending reply:", error);
      toast.error("Failed to send message");
    } finally {
      setSendingReply(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Section component
  const Section = ({ icon: Icon, title, children, highlight = false, badge = null }) => (
    <div
      className={`rounded-xl p-4 mb-4 ${
        highlight ? "border-vest-orange/30 bg-vest-orange/5" : "border-white/10 bg-white/5"
      }`}
      style={{
        border: `1px solid ${
          highlight ? "rgba(255,107,0,0.3)" : "rgba(255,255,255,0.1)"
        }`,
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon size={16} className={highlight ? "text-vest-orange" : "text-vest-gray"} />
        <h3 className={`font-heading text-sm font-semibold ${highlight ? "text-vest-orange" : "text-white"}`}>
          {title}
        </h3>
        {badge !== null && badge !== undefined && (
          <span className="ml-auto px-2 py-0.5 rounded-full bg-vest-orange text-white text-xs font-medium">
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );

  // Info row component
  const InfoRow = ({ label, value, highlight = false }) => (
    <div className="flex justify-between items-start py-1.5 border-b border-white/5 last:border-0">
      <span className="text-vest-gray text-xs">{label}</span>
      <span
        className={`text-sm font-medium ${highlight ? "text-vest-orange" : "text-white"} text-right max-w-[60%]`}
      >
        {value || "—"}
      </span>
    </div>
  );

  // Tab button component
  const TabButton = ({ id, label, icon: Icon, badge = null }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg transition-all ${
        activeTab === id ? "bg-vest-orange text-white" : "bg-white/5 text-vest-gray hover:bg-white/10"
      }`}
      data-testid={`tab-${id}`}
      type="button"
    >
      <Icon size={16} />
      <span className="text-xs font-medium">{label}</span>
      {typeof badge === "number" && badge > 0 && (
        <span
          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
            activeTab === id ? "bg-white text-vest-orange" : "bg-vest-orange text-white"
          }`}
        >
          {badge}
        </span>
      )}
    </button>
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          {/* Header */}
          <header className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/crm")}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                data-testid="back-btn"
                type="button"
              >
                <ArrowLeft size={20} className="text-vest-orange" />
              </button>
              <div>
                <h1 className="font-heading text-xl font-bold text-white">{contact.name}</h1>
                <div
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {statusConfig.label}
                </div>
              </div>
            </div>
            <button
              onClick={fetchContactData}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              data-testid="refresh-btn"
              type="button"
            >
              <RefreshCw size={18} className="text-vest-gray" />
            </button>
          </header>

          {/* Communication Summary Banner */}
          {commSummary && commSummary.has_pending_response && (
            <div className="mb-4 p-3 rounded-lg bg-vest-orange/10 border border-vest-orange/30 flex items-center gap-3">
              <AlertCircle size={18} className="text-vest-orange flex-shrink-0" />
              <div className="flex-1">
                <p className="text-vest-orange text-sm font-medium">
                  {commSummary.unread_client_messages} message
                  {commSummary.unread_client_messages !== 1 ? "s" : ""} awaiting response
                </p>
                <p className="text-vest-orange/70 text-xs">Click Messages tab to respond</p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            <TabButton id="details" label="Details" icon={User} />
            <TabButton
              id="messages"
              label="Messages"
              icon={MessageCircle}
              badge={commSummary?.unread_client_messages || 0}
            />
            <TabButton id="activity" label="Activity" icon={Activity} />
          </div>

          {/* DETAILS TAB */}
          {activeTab === "details" && (
            <>
              <Section icon={User} title="Contact Information">
                <InfoRow label="Name" value={contact.name} />
                <InfoRow label="Phone" value={contact.phone} highlight />
                <InfoRow label="Email" value={contact.email} />
                <InfoRow
                  label="Entry Path"
                  value={contact.entry_path
                    ?.replace(/-/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                />
                <InfoRow label="CRM Tag" value={contact.crm_tag} />
                <InfoRow label="Created" value={formatDate(contact.created_at)} />
              </Section>

              {commSummary && (
                <Section icon={MessageCircle} title="Communication Stats">
                  <InfoRow label="Total Messages" value={commSummary.total_messages} />
                  <InfoRow label="Client Messages" value={commSummary.client_messages} />
                  <InfoRow label="Broker Responses" value={commSummary.broker_responses} />
                  <InfoRow label="Call Attempts" value={commSummary.total_calls} highlight />
                </Section>
              )}

              {checklist ? (
                <>
                  <Section icon={MapPin} title="Address">
                    <InfoRow label="Street" value={checklist.street_address} />
                    <InfoRow label="City" value={checklist.city} />
                    <InfoRow label="State" value={checklist.state} />
                    <InfoRow label="ZIP" value={checklist.zip_code} />
                  </Section>

                  <Section icon={Car} title="Vehicle Preferences" highlight>
                    <InfoRow label="Condition" value={checklist.vehicle_condition} highlight />
                    <InfoRow
                      label="Types"
                      value={checklist.vehicle_types
                        ?.map((t) => VEHICLE_TYPE_LABELS[t] || t)
                        .join(", ")}
                    />
                    <InfoRow label="Specific Vehicle" value={checklist.specific_vehicle} />
                    <InfoRow
                      label="Timeline"
                      value={TIMELINE_LABELS[checklist.timeline] || checklist.timeline}
                      highlight
                    />
                  </Section>

                  <Section icon={DollarSign} title="Budget & Payment" highlight>
                    <InfoRow
                      label="Budget Range"
                      value={BUDGET_LABELS[checklist.budget_range] || checklist.budget_range}
                      highlight
                    />
                    <InfoRow
                      label="Expected Payment"
                      value={checklist.payment_expectation ? `$${checklist.payment_expectation}/mo` : "—"}
                    />
                    <InfoRow label="Money Down" value={checklist.money_down ? `$${checklist.money_down}` : "—"} />
                  </Section>

                  <Section icon={Car} title="Trade-In">
                    <InfoRow
                      label="Has Trade-In"
                      value={checklist.has_trade_in ? "Yes" : "No"}
                      highlight={checklist.has_trade_in}
                    />
                    {checklist.has_trade_in && (
                      <>
                        <InfoRow
                          label="Vehicle"
                          value={
                            [checklist.trade_in_year, checklist.trade_in_make, checklist.trade_in_model, checklist.trade_in_trim]
                              .filter(Boolean)
                              .join(" ") || "—"
                          }
                        />
                        <InfoRow
                          label="Condition"
                          value={
                            checklist.trade_in_condition
                              ? checklist.trade_in_condition.charAt(0).toUpperCase() + checklist.trade_in_condition.slice(1)
                              : "—"
                          }
                        />
                        <InfoRow label="Needs Repairs" value={checklist.trade_in_needs} />
                        <InfoRow
                          label="Est. Payoff"
                          value={checklist.trade_in_payoff ? `$${checklist.trade_in_payoff}` : "—"}
                          highlight
                        />
                        <InfoRow label="Lender" value={checklist.trade_in_lender} />
                      </>
                    )}
                  </Section>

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
            </>
          )}

          {/* MESSAGES TAB */}
          {activeTab === "messages" && (
            <div className="flex flex-col" style={{ minHeight: "400px" }}>
              <div
                className="flex-1 rounded-xl border border-white/10 bg-black/30 overflow-hidden"
                style={{ maxHeight: "500px" }}
              >
                <div className="p-3 border-b border-white/10 bg-white/5">
                  <h3 className="font-heading text-sm font-semibold text-white flex items-center gap-2">
                    <MessageCircle size={14} className="text-vest-orange" />
                    Conversation Thread
                  </h3>
                  <p className="text-vest-gray/60 text-[10px] mt-1">Messages are logged • Stage shown for each message</p>
                </div>

                <div className="p-4 overflow-y-auto" style={{ maxHeight: "380px" }}>
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <MessageCircle size={32} className="text-vest-gray/30 mb-3" />
                      <p className="text-vest-gray text-sm">No messages yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg, idx) => (
                        <motion.div
                          key={msg.id || idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className={`flex ${msg.message_type === "CLIENT_MESSAGE" ? "justify-start" : "justify-end"}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-xl px-4 py-3 ${
                              msg.message_type === "CLIENT_MESSAGE"
                                ? "bg-white/10 border border-white/10 text-white"
                                : "bg-vest-orange text-white"
                            }`}
                          >
                            <div
                              className={`text-[10px] font-medium mb-1 ${
                                msg.message_type === "CLIENT_MESSAGE" ? "text-vest-orange" : "text-white/80"
                              }`}
                            >
                              {msg.message_type === "CLIENT_MESSAGE" ? contact.name : "Tim (You)"}
                            </div>

                            <p className="text-sm leading-relaxed">{msg.content}</p>

                            <div
                              className={`flex items-center gap-2 mt-2 text-[10px] ${
                                msg.message_type === "CLIENT_MESSAGE" ? "text-vest-gray/60" : "text-white/60"
                              }`}
                            >
                              <Clock size={10} />
                              <span>{formatDate(msg.created_at)}</span>
                              <span className="mx-1">•</span>
                              <span>Stage: {msg.deal_stage}</span>

                              {msg.message_type === "CLIENT_MESSAGE" && msg.is_read && (
                                <>
                                  <span className="mx-1">•</span>
                                  <CheckCircle size={10} className="text-green-400" />
                                  <span className="text-green-400">Read</span>
                                </>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handleSendReply} className="mt-4">
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <textarea
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Type your response to the client..."
                      rows={2}
                      className="w-full bg-black/50 border border-white/10 text-white placeholder:text-vest-gray/50 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-vest-orange/50 transition-colors"
                      data-testid="broker-reply-input"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!replyMessage.trim() || sendingReply}
                    className={`p-3 rounded-xl transition-all duration-300 ${
                      replyMessage.trim() && !sendingReply
                        ? "bg-vest-orange text-white hover:bg-vest-orange-hover shadow-[0_0_15px_rgba(255,107,0,0.3)]"
                        : "bg-white/5 text-vest-gray cursor-not-allowed"
                    }`}
                    data-testid="send-reply-btn"
                  >
                    {sendingReply ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                  </button>
                </div>
                <p className="text-vest-gray/40 text-[10px] mt-2 font-mono">
                  Response will be delivered in-app • Does NOT advance deal stage
                </p>
              </form>

              {callLogs.length > 0 && (
                <Section icon={PhoneCall} title="Call Log" badge={callLogs.length}>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {callLogs.map((call, idx) => (
                      <div
                        key={call.id || idx}
                        className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0"
                      >
                        <Phone size={14} className="text-vest-orange" />
                        <div className="flex-1">
                          <p className="text-white text-sm">Call Attempted</p>
                          <p className="text-vest-gray/60 text-xs">
                            {formatDate(call.created_at)} • Stage: {call.deal_stage}
                          </p>
                        </div>
                        <span className="text-[10px] px-2 py-1 rounded bg-yellow-500/20 text-yellow-400">
                          Initiated
                        </span>
                      </div>
                    ))}
                  </div>
                </Section>
              )}
            </div>
          )}

          {/* ACTIVITY TAB */}
          {activeTab === "activity" && (
            <Section icon={Activity} title="Activity Log">
              {activities.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {activities.map((activity, idx) => (
                    <div key={activity.id || idx} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
                      <div className="w-2 h-2 rounded-full bg-vest-orange mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-white text-sm">{activity.action?.replace(/_/g, " ")}</p>
                        {activity.details && <p className="text-vest-gray text-xs">{activity.details}</p>}
                        <p className="text-vest-gray/50 text-xs mt-0.5">{formatDate(activity.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-vest-gray text-sm">No activity yet</p>
              )}
            </Section>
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

export default CRMContactView;
