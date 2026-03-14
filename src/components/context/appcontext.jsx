/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { CASES, USERS } from "../data/mockdata";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser]             = useState(null);
  const [cases, setCases]           = useState(CASES);
  const [activeView, setActiveView] = useState("dashboard");
  const [selectedCase, setSelectedCase] = useState(null);

  const login  = (u)  => { setUser(u); setActiveView("dashboard"); };
  const logout = ()   => { setUser(null); setActiveView("dashboard"); setSelectedCase(null); };

  const fileComplaint = (data) => {
     const newCase = {
      id: `CASE-2026-${String(cases.length + 1).padStart(3, "0")}`,
      clientId:    user.id,
      clientName:  user.name,
      status:      "pending",
      priority:    data.priority || "medium",
      filedDate:   new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString().split("T")[0],
      timeline: [{ date: new Date().toISOString().split("T")[0], event: "Complaint filed by client", by: "client" }],
      lawyerNote:  null,
      nextHearing: null,
      ...data,
    };
    setCases((p) => [newCase, ...p]);
    return newCase;
  };

  const updateCaseStatus = (caseId, update) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id !== caseId ? c : {
          ...c, ...update,
          lastUpdated: new Date().toISOString().split("T")[0],
          timeline: [...c.timeline, {
            date:  new Date().toISOString().split("T")[0],
            event: update.timelineEvent || "Case updated by lawyer",
            by:    "lawyer",
          }],
        }
      )
    );
  };

  const clientCases = user?.role === "client"
    ? cases.filter((c) => c.clientId === user.id)
    : cases;

  return (
    <AppContext.Provider value={{
      user, login, logout,
      cases, clientCases,
      fileComplaint, updateCaseStatus,
      activeView, setActiveView,
      selectedCase, setSelectedCase,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
