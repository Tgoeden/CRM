import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// Placeholder page - Flow implementation in Step 2
const JustResearching = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-vest-black flex flex-col">
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col"
        >
          {/* Header with Back Button */}
          <header className="flex items-center gap-4 mb-8">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-lg bg-vest-carbon border border-white/5 hover:bg-vest-surface transition-colors"
              data-testid="back-btn"
            >
              <ArrowLeft size={20} className="text-white" />
            </button>
            <div>
              <h1 
                className="font-heading text-2xl font-bold text-white"
                data-testid="page-title"
              >
                Just Researching
              </h1>
              <p className="text-vest-gray text-sm">
                Learn how this works – no pressure
              </p>
            </div>
          </header>

          {/* Placeholder Content */}
          <div className="value-card flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-vest-gray font-body text-lg mb-2">
                Journey flow coming in Step 2
              </p>
              <p className="text-vest-gray/60 font-mono text-xs">
                Status: Researching
              </p>
            </div>
          </div>

          {/* Footer */}
          <footer className="text-center py-4 mt-8">
            <p className="font-mono text-xs text-vest-gray/60 tracking-wider">
              Built by InVested Partners aka The VEST
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};

export default JustResearching;
