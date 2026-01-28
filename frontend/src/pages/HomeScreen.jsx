import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Phone, MessageCircle, Users } from "lucide-react";

const BROKER_PHONE = "970-405-8228";
const BROKER_NAME = "Tim";

const HomeScreen = () => {
  const navigate = useNavigate();

  const handleCall = () => {
    window.location.href = `tel:${BROKER_PHONE}`;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  return (
    <div className="min-h-screen bg-vest-black flex flex-col">
      {/* Main Content Container - Mobile first, centered on desktop */}
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen px-6 py-8">
        <motion.div
          className="flex-1 flex flex-col"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header / Branding */}
          <motion.header variants={itemVariants} className="text-center mb-8">
            <h1 
              className="font-heading text-4xl md:text-5xl font-bold text-white tracking-tight"
              data-testid="brand-title"
            >
              The VEST
            </h1>
            <p className="text-vest-gray mt-2 text-base font-body">
              A better way to buy a car.
            </p>
          </motion.header>

          {/* Value Proposition Card */}
          <motion.div 
            variants={itemVariants}
            className="value-card mb-6"
            data-testid="value-proposition-card"
          >
            <h2 className="font-heading text-xl md:text-2xl font-semibold text-white mb-4">
              You're in control of this deal.
            </h2>
            <ul className="space-y-2 text-vest-gray font-body text-sm">
              <li className="flex items-center gap-2">
                <span className="text-vest-orange">•</span>
                Move at your pace
              </li>
              <li className="flex items-center gap-2">
                <span className="text-vest-orange">•</span>
                No pressure
              </li>
              <li className="flex items-center gap-2">
                <span className="text-vest-orange">•</span>
                Real answers when you're ready
              </li>
            </ul>
          </motion.div>

          {/* Entry Path Buttons */}
          <motion.div variants={itemVariants} className="space-y-4 mb-8">
            {/* Just Researching */}
            <button
              onClick={() => navigate("/just-researching")}
              className="entry-button entry-button-secondary text-left"
              data-testid="just-researching-btn"
            >
              <span className="font-heading text-lg font-semibold text-vest-orange block">
                Just Researching
              </span>
              <span className="text-vest-gray text-sm font-body">
                Learn how this works – no pressure
              </span>
            </button>

            {/* Start My Search */}
            <button
              onClick={() => navigate("/start-my-search")}
              className="entry-button entry-button-secondary text-left"
              data-testid="start-my-search-btn"
            >
              <span className="font-heading text-lg font-semibold text-vest-orange block">
                Start My Search
              </span>
              <span className="text-vest-gray text-sm font-body">
                Tell me what you're looking for
              </span>
            </button>

            {/* I'm Ready for Numbers - Primary CTA */}
            <button
              onClick={() => navigate("/ready-for-numbers")}
              className="entry-button entry-button-primary text-left"
              data-testid="ready-for-numbers-btn"
            >
              <span className="font-heading text-xl font-bold text-white block">
                I'm Ready for Numbers
              </span>
              <span className="text-white/80 text-sm font-body">
                Get real answers from {BROKER_NAME}
              </span>
            </button>
          </motion.div>

          {/* Action Buttons Row */}
          <motion.div variants={itemVariants} className="flex gap-3 mb-8">
            {/* Call Tim */}
            <button
              onClick={handleCall}
              className="action-button flex items-center justify-center gap-2"
              data-testid="call-tim-btn"
            >
              <Phone size={16} className="text-vest-orange" />
              <span className="font-heading text-sm font-semibold text-vest-orange">
                Call {BROKER_NAME}
              </span>
            </button>

            {/* Message Tim */}
            <button
              onClick={() => navigate("/message")}
              className="action-button flex items-center justify-center gap-2"
              data-testid="message-tim-btn"
            >
              <MessageCircle size={16} className="text-vest-orange" />
              <span className="font-heading text-sm font-semibold text-vest-orange">
                Message {BROKER_NAME}
              </span>
            </button>

            {/* Help Someone Buy Smarter (Referral) */}
            <button
              onClick={() => {/* Referral flow - Step 6 */}}
              className="action-button flex flex-col items-center justify-center"
              data-testid="referral-btn"
            >
              <Users size={16} className="text-vest-orange mb-1" />
              <span className="font-heading text-xs font-semibold text-vest-orange text-center leading-tight">
                Help Someone<br />Buy Smarter
              </span>
            </button>
          </motion.div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Footer / Attribution */}
          <motion.footer 
            variants={itemVariants}
            className="text-center py-4"
            data-testid="footer"
          >
            <p className="font-mono text-xs text-vest-gray/60 tracking-wider">
              Built by InVested Partners
            </p>
            <p className="font-mono text-xs text-vest-gray/60 tracking-wider">
              aka The VEST
            </p>
          </motion.footer>
        </motion.div>
      </div>
    </div>
  );
};

export default HomeScreen;
