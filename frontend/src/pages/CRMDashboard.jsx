import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  Users, 
  Search,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  LogOut,
  UserPlus,
  Settings,
  MessageCircle,
  Bell
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Status badge colors
const STATUS_COLORS = {
  RESEARCHING: { bg: "bg-blue-500/20", text: "text-blue-400", label: "Researching", icon: Search },
  SEARCHING: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Searching", icon: Clock },
  READY: { bg: "bg-green-500/20", text: "text-green-400", label: "Ready", icon: CheckCircle },
};

const CRMDashboard = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [broker, setBroker] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("vest_broker_token");
    const brokerInfo = localStorage.getItem("vest_broker_info");
    
    if (!token) {
      navigate("/crm/login");
      return;
    }

    // Verify token is still valid
    try {
      const response = await axios.get(`${API}/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBroker(response.data);
      fetchData();
    } catch (error) {
      // Token invalid, redirect to login
      localStorage.removeItem("vest_broker_token");
      localStorage.removeItem("vest_broker_info");
      navigate("/crm/login");
    }
  };

  const fetchData = async () => {
    setLoading(true);
    const token = localStorage.getItem("vest_broker_token");
    try {
      const [contactsRes, tasksRes, notifCountRes] = await Promise.all([
        axios.get(`${API}/contacts`),
        axios.get(`${API}/tasks?status=pending`),
        axios.get(`${API}/notifications/count`, {
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => ({ data: { unread_count: 0 } }))
      ]);
      setContacts(contactsRes.data || []);
      setTasks(tasksRes.data || []);
      setNotificationCount(notifCountRes.data?.unread_count || 0);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("vest_broker_token");
    localStorage.removeItem("vest_broker_info");
    toast.success("Logged out successfully");
    navigate("/crm/login");
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredContacts = filter === "all" 
    ? contacts 
    : contacts.filter(c => c.status === filter);

  const statusCounts = {
    all: contacts.length,
    RESEARCHING: contacts.filter(c => c.status === "RESEARCHING").length,
    SEARCHING: contacts.filter(c => c.status === "SEARCHING").length,
    READY: contacts.filter(c => c.status === "READY").length,
  };

  if (loading && !broker) {
    return (
      <div className="min-h-screen bg-vest-black flex items-center justify-center">
        <Loader2 size={40} className="text-vest-orange animate-spin" />
      </div>
    );
  }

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
            <div>
              <h1 className="font-heading text-2xl font-bold text-white">CRM Dashboard</h1>
              <p className="text-vest-gray text-sm">
                Welcome, {broker?.name || "Broker"}
                {broker?.role === "MASTER_OWNER" && (
                  <span className="ml-2 px-2 py-0.5 bg-vest-orange/20 text-vest-orange text-xs rounded">
                    Master
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Notification Bell */}
              {notificationCount > 0 && (
                <div className="relative">
                  <button
                    className="p-2 rounded-lg bg-vest-orange/20 hover:bg-vest-orange/30 transition-colors"
                    data-testid="notifications-btn"
                  >
                    <Bell size={18} className="text-vest-orange" />
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-vest-orange text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {notificationCount}
                    </span>
                  </button>
                </div>
              )}
              {broker?.role === "MASTER_OWNER" && (
                <button
                  onClick={() => navigate("/crm/manage-brokers")}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  title="Manage Brokers"
                  data-testid="manage-brokers-btn"
                >
                  <UserPlus size={18} className="text-vest-orange" />
                </button>
              )}
              <button
                onClick={fetchData}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                data-testid="refresh-btn"
              >
                <RefreshCw size={18} className="text-vest-gray" />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                title="Logout"
                data-testid="logout-btn"
              >
                <LogOut size={18} className="text-vest-gray" />
              </button>
            </div>
          </header>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {[
              { key: "all", label: "All", count: statusCounts.all, color: "text-white" },
              { key: "READY", label: "Ready", count: statusCounts.READY, color: "text-green-400" },
              { key: "SEARCHING", label: "Searching", count: statusCounts.SEARCHING, color: "text-yellow-400" },
              { key: "RESEARCHING", label: "Research", count: statusCounts.RESEARCHING, color: "text-blue-400" },
            ].map(stat => (
              <button
                key={stat.key}
                onClick={() => setFilter(stat.key)}
                className={`p-3 rounded-xl text-center transition-all ${
                  filter === stat.key 
                    ? "bg-vest-orange/20 border-vest-orange" 
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
                style={{ border: `1px solid ${filter === stat.key ? 'rgba(255,107,0,0.5)' : 'rgba(255,255,255,0.1)'}` }}
                data-testid={`filter-${stat.key}`}
              >
                <p className={`font-heading text-xl font-bold ${stat.color}`}>{stat.count}</p>
                <p className="text-vest-gray text-[10px] font-mono uppercase">{stat.label}</p>
              </button>
            ))}
          </div>

          {/* Pending Tasks */}
          {tasks.length > 0 && (
            <div className="mb-6 p-4 rounded-xl bg-vest-orange/10 border border-vest-orange/30">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={16} className="text-vest-orange" />
                <h3 className="font-heading text-sm font-semibold text-vest-orange">
                  Pending Tasks ({tasks.length})
                </h3>
              </div>
              <div className="space-y-2">
                {tasks.slice(0, 3).map(task => (
                  <div 
                    key={task.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-black/30"
                  >
                    <div>
                      <p className="text-white text-sm">{task.title}</p>
                      <p className="text-vest-gray text-xs">{task.task_type?.replace(/_/g, ' ')}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      task.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/60'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contacts List */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Users size={16} className="text-vest-gray" />
              <h3 className="font-heading text-sm font-semibold text-white">
                Contacts ({filteredContacts.length})
              </h3>
            </div>

            {filteredContacts.length > 0 ? (
              <div className="space-y-2">
                {filteredContacts.map(contact => {
                  const statusConfig = STATUS_COLORS[contact.status] || STATUS_COLORS.RESEARCHING;
                  const StatusIcon = statusConfig.icon;
                  
                  return (
                    <button
                      key={contact.id}
                      onClick={() => navigate(`/crm/contact/${contact.id}`)}
                      className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-left"
                      data-testid={`contact-${contact.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${statusConfig.bg}`}>
                          <StatusIcon size={18} className={statusConfig.text} />
                        </div>
                        <div>
                          <p className="text-white font-medium">{contact.name}</p>
                          <p className="text-vest-gray text-xs">{contact.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <span className={`text-xs font-medium ${statusConfig.text}`}>
                            {statusConfig.label}
                          </span>
                          <p className="text-vest-gray/50 text-[10px]">
                            {formatDate(contact.created_at)}
                          </p>
                        </div>
                        <ChevronRight size={16} className="text-vest-gray" />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-vest-gray">
                <Users size={40} className="mx-auto mb-2 opacity-30" />
                <p>No contacts found</p>
              </div>
            )}
          </div>

          {/* Back to Deal Card */}
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
            data-testid="back-home-btn"
          >
            <span className="text-vest-gray text-sm">Back to Deal Card</span>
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

export default CRMDashboard;
