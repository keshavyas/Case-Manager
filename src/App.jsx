import { useState } from "react";
import { AppProvider, useApp } from "./components/context/appcontext";
import LoginPage       from "./components/auth/LoginPage";
import Sidebar         from "./components/layout/Sidebar";
import Navbar          from "./components/layout/Navbar";
import LawyerDashboard from "./components/lawyer/LawyerDashboard";
import CaseList        from "./components/lawyer/CaseList";
import CaseDetail      from "./components/lawyer/CaseDetail";
import CaseCharts      from "./components/lawyer/CaseCharts";
import ClientDashboard from "./components/client/ClientDashboard";
import FileComplaint   from "./components/client/FileComplaint";
import { Separator }   from "@/components/ui/separator";
import "./index.css";

function AppInner() {
  const { user, activeView, setActiveView } = useApp();
  const [detailCase, setDetailCase] = useState(null);

  if (!user) return <LoginPage />;

  const openCase = (c) => { setDetailCase(c); setActiveView("case-detail"); };
  const closeCase = () => { setDetailCase(null); setActiveView("cases"); };

  const renderContent = () => {
    if (activeView === "case-detail" && detailCase)
      return <CaseDetail caseData={detailCase} onBack={closeCase} />;

    if (user.role === "lawyer") {
      if (activeView === "dashboard") return <LawyerDashboard onSelectCase={openCase} />;
      if (activeView === "cases")     return <CaseList onSelectCase={openCase} />;
      if (activeView === "analytics") return (
        <div className="max-w-[1000px] space-y-6">
          <div>
            <h1 className="text-[24px] font-display font-semibold anim anim-1">Analytics</h1>
            <p className="text-muted-foreground text-sm mt-1 anim anim-1">Overview of case distribution and trends.</p>
          </div>
          <Separator />
          <CaseCharts />
        </div>
      );
    }

    if (user.role === "client") {
      if (activeView === "dashboard") return (
        <ClientDashboard
          onFileComplaint={() => setActiveView("file")}
          onSelectCase={openCase}
          onViewCases={() => setActiveView("cases")}
        />
      );
      if (activeView === "file")  return <FileComplaint onSuccess={() => setActiveView("cases")} />;
      if (activeView === "cases") return <CaseList onSelectCase={openCase} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar />
        <main className="flex-1 p-6 md:p-8 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}