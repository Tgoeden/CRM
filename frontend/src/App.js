import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";

import HomeScreen from "@/pages/HomeScreen";
import JustResearching from "@/pages/JustResearching";
import StartMySearch from "@/pages/StartMySearch";
import ReadyForNumbers from "@/pages/ReadyForNumbers";
import MessageTim from "@/pages/MessageTim";
import DesignMockup from "@/pages/DesignMockup";

import CRMDashboard from "@/pages/CRMDashboard";
import CRMContactView from "@/pages/CRMContactView";
import BrokerLogin from "@/pages/BrokerLogin";

function App() {
  return (
    <div className="app-container">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/mockup" element={<DesignMockup />} />
          <Route path="/just-researching" element={<JustResearching />} />
          <Route path="/start-my-search" element={<StartMySearch />} />
          <Route path="/ready-for-numbers" element={<ReadyForNumbers />} />
          <Route path="/message" element={<MessageTim />} />

          <Route path="/crm" element={<CRMDashboard />} />
          <Route path="/crm/login" element={<BrokerLogin />} />
          <Route path="/broker-login" element={<BrokerLogin />} />
          <Route path="/crm/contact/:contactId" element={<CRMContactView />} />
        </Routes>
      </BrowserRouter>

      <Toaster position="top-center" theme="dark" />
    </div>
  );
}

export default App;
