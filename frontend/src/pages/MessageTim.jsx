import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  CheckCircle,
  MessageCircle,
  Clock,
  User,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL =
  (process.env.REACT_APP_BACKEND_URL || process.env.VITE_BACKEND_URL || "").replace(/\/$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

const MessageTim = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contactId = searchParams.get("contactId");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [contact, setContact] = useState(null);
  const [checklistRedirect, setChecklistRedirect] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (contactId) {
      fetchContact();
      fetchMessages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchContact = async () => {
    try {
      const res = await axios.get(`${API}/contacts/${contactId}`);
      setContact(res.data);
    } catch (error) {
      console.error("Error fetching contact:", error);
    }
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/messages/${contactId}`);
      const thread = Array.isArray(res.data) ? res.data : [];
      setMessages(thread);

      // Mark broker responses as read
      const unreadBrokerMessages = thread.filter(
        (m) => m.message_type === "BROKER_RESPONSE" && !m.is_read
      );
      for (const msg of unreadBrokerMessages) {
        try {
          await axios.patch(`${API}/messages/${msg.id}/read`);
        } catch (e) {
          // don't block UI if marking read fails
          console.error("Error marking message read:", e);
        }
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || !contactId) return;

    setSending(true);
    try {
      const res = await axios.post(`${API}/messages`, {
        contact_id: contactId,
        content: message.trim(),
      });

      // Check if requires checklist redirect
      if (res?.data && res.data.requires_response === false) {
        setChecklistRedirect(true);
        toast.info("To discuss pricing, please complete the checklist first.", {
          duration: 4000,
        });
      }

      setMessage("");
      setMessageSent(true);

      // Refresh messages
      await fetchMessages();

      // Auto-hide success state after 3 seconds
      setTimeout(() => setMessageSent(false), 3000);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      });
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const date = formatDate(msg.created_at);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  // No contact ID - show intro screen
  if (!contactId) {
    return (
      <div className="min-h-screen bg-vest-black flex flex-col">
        <div className="w-full max-w-md mx-auto flex flex-col min-h-screen px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex flex-col"
          >
            {/* Header */}
            <header className="flex items-center gap-4 mb-8">
              <button
                onClick={() => navigate("/")}
                className="p-2 rounded-lg bg-vest-carbon border border-white/5 hover:bg-white/10 transition-colors"
                data-testid="back-btn"
              >
                <ArrowLeft size={20} className="text-white" />
              </button>
              <div>
                <h1 className="font-heading text-2xl font-bold text-white">
                  Message Tim
                </h1>
                <p className="text-vest-gray text-sm">
                  Get started to send a message
                </p>
              </div>
            </header>

            {/* No Contact State */}
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-full bg-vest-orange/20 flex items-center justify-center mb-6">
                <MessageCircle size={32} className="text-vest-orange" />
              </div>
              <h2 className="font-heading text-xl text-white mb-3">
                Start Your Journey First
              </h2>
              <p className="text-vest-gray text-sm mb-8 max-w-xs">
                To message Tim, please start with "Start My Search" or "Ready for
                Numbers" to create your profile.
              </p>
              <button
                onClick={() => navigate("/start-my-search")}
                className="w-full max-w-xs bg-vest-orange text-white font-heading font-bold uppercase tracking-wider py-4 px-6 rounded-sm hover:bg-vest-orange-hover transition-all duration-300 shadow-[0_0_15px_rgba(255,107,0,0.4)] active:scale-[0.98]"
                data-testid="start-search-btn"
              >
                Start My Search
              </button>
            </div>

            {/* Footer */}
            <footer className="text-center py-4 mt-8">
              <p className="font-mono text-xs text-vest-gray/60 tracking-wider">
                "Built by InVested Partners" aka The VEST
              </p>
            </footer>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vest-black flex flex-col">
      <div className="w-full max-w-md mx-auto flex flex-col h-screen">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <header className="flex items-center gap-4 px-4 py-4 border-b border-white/10 bg-vest-carbon/80 backdrop-blur-sm">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              data-testid="back-btn"
            >
              <ArrowLeft size={20} className="text-vest-orange" />
            </button>
            <div className="flex-1">
              <h1 className="font-heading text-lg font-bold text-white">
                Message Tim
              </h1>
              <p className="text-vest-gray text-xs">
                Your broker will respond here
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-vest-orange/20 flex items-center justify-center">
              <User size={20} className="text-vest-orange" />
            </div>
          </header>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 size={32} className="text-vest-orange animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <MessageCircle size={28} className="text-vest-gray" />
                </div>
                <p className="text-vest-gray text-sm mb-2">No messages yet</p>
                <p className="text-vest-gray/60 text-xs max-w-[200px]">
                  Send a message to Tim and he'll respond right here.
                </p>
              </div>
            ) : (
              Object.entries(groupedMessages).map(([date, dateMessages]) => (
                <div key={date}>
                  {/* Date Separator */}
                  <div className="flex items-center justify-center mb-4">
                    <span className="px-3 py-1 rounded-full bg-white/5 text-vest-gray text-xs font-mono">
                      {date}
                    </span>
                  </div>

                  {/* Messages for this date */}
                  {dateMessages.map((msg, idx) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`flex mb-3 ${
                        msg.message_type === "CLIENT_MESSAGE"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          msg.message_type === "CLIENT_MESSAGE"
                            ? "bg-vest-orange text-white rounded-br-sm"
                            : "bg-vest-carbon border border-white/10 text-white rounded-bl-sm"
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <div
                          className={`flex items-center gap-1 mt-1 ${
                            msg.message_type === "CLIENT_MESSAGE"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          <Clock
                            size={10}
                            className={
                              msg.message_type === "CLIENT_MESSAGE"
                                ? "text-white/60"
                                : "text-vest-gray/60"
                            }
                          />
                          <span
                            className={`text-[10px] ${
                              msg.message_type === "CLIENT_MESSAGE"
                                ? "text-white/60"
                                : "text-vest-gray/60"
                            }`}
                          >
                            {formatTime(msg.created_at)}
                          </span>
                          {msg.message_type === "CLIENT_MESSAGE" &&
                            msg.is_read && (
                              <CheckCircle
                                size={10}
                                className="text-white/60 ml-1"
                              />
                            )}
                        </div>

                        {/* Deal stage indicator */}
                        {msg.deal_stage && (
                          <div
                            className={`text-[9px] mt-1 ${
                              msg.message_type === "CLIENT_MESSAGE"
                                ? "text-white/40"
                                : "text-vest-gray/40"
                            }`}
                          >
                            Stage: {msg.deal_stage}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Checklist Redirect Banner */}
          <AnimatePresence>
            {checklistRedirect && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="mx-4 mb-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={18}
                    className="text-yellow-400 flex-shrink-0 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="text-yellow-200 text-sm font-medium">
                      Ready for pricing questions?
                    </p>
                    <p className="text-yellow-200/70 text-xs mt-1">
                      Complete the checklist first so Tim can give you accurate
                      numbers.
                    </p>
                    <button
                      onClick={() =>
                        navigate(`/ready-for-numbers?contactId=${contactId}`)
                      }
                      className="mt-2 text-xs text-yellow-400 hover:text-yellow-300 font-medium underline"
                      data-testid="complete-checklist-btn"
                      type="button"
                    >
                      Complete Checklist →
                    </button>
                  </div>
                  <button
                    onClick={() => setChecklistRedirect(false)}
                    className="text-yellow-400/60 hover:text-yellow-400 text-xs"
                    type="button"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message Sent Confirmation */}
          <AnimatePresence>
            {messageSent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="mx-4 mb-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 flex items-center gap-3"
              >
                <CheckCircle size={18} className="text-green-400" />
                <div className="flex-1">
                  <p className="text-green-200 text-sm font-medium">
                    Message sent!
                  </p>
                  <p className="text-green-200/70 text-xs">
                    Tim will respond here in the app.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-white/10 bg-vest-carbon/80 backdrop-blur-sm"
          >
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  rows={1}
                  className="w-full bg-black/50 border border-white/10 text-white placeholder:text-vest-gray/50 rounded-xl px-4 py-3 pr-12 text-sm resize-none focus:outline-none focus:border-vest-orange/50 transition-colors"
                  style={{ maxHeight: "120px", minHeight: "48px" }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  data-testid="message-input"
                />
              </div>
              <button
                type="submit"
                disabled={!message.trim() || sending}
                className={`p-3 rounded-xl transition-all duration-300 ${
                  message.trim() && !sending
                    ? "bg-vest-orange text-white hover:bg-vest-orange-hover shadow-[0_0_15px_rgba(255,107,0,0.3)]"
                    : "bg-white/5 text-vest-gray cursor-not-allowed"
                }`}
                data-testid="send-message-btn"
              >
                {sending ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
            <p className="text-vest-gray/40 text-[10px] mt-2 text-center font-mono">
              Messages are logged • Tim will respond in-app
            </p>
          </form>

          {/* Footer */}
          <footer className="text-center py-2 bg-vest-carbon/50">
            <p className="font-mono text-[9px] text-vest-gray/40 tracking-wider">
              "Built by InVested Partners" aka The VEST
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};

export default MessageTim;
