import React, { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import "../global.css";
import sidebarIcon from "../Assets/sidebar.png";
import cognizantLogo from "../Assets/cognizant-logo.png";
import logoutIcon from "../Assets/logout.png";
import Sidebar from "./Sidebar";
import LeaveManagement from "./LeaveManagement";
import EmployeList from "./EmployeList";
import Settings from "./Settings";
import Report from "./Report";

const sidebarItems = [
  "Roster Form",
  "Employee List",
  "Report",
  "Leave Management",
  "Shift Assignment",
  "Settings",
];

const routeMap = {
  "Roster Form": "/",
  "Employee List": "/employe-list",
  "Report": "/report",
  "Leave Management": "/leave-management",
  "Shift Assignment": "/shift-assignment",
  "Settings": "/settings",
};

const pageTitles = {
  "/": "Roster Form Dashboard",
  "/leave-management": "Leave Management",
  "/employe-list": "Employee List",
  "/report": "Report",
  "/shift-assignment": "Shift Assignment",
  "/settings": "Settings",
};

const offshoreEmployees = [
  { name: "Siva", shifts: ["Morning Shift", "Evening Shift", "Evening Shift", "Morning Shift", "Morning Shift"] },
  { name: "Aman", shifts: ["Morning Shift", "Evening Shift", "Evening Shift", "Evening Shift", "Evening Shift"] },
  { name: "Chandini", shifts: [] },
];

const onshoreEmployees = [
  { name: "Venkat", shifts: [] },
  { name: "Prabhakar", shifts: [] },
];

export default function Dashboard({ username, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeSidebar, setActiveSidebar] = useState("Roster Form");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customRange, setCustomRange] = useState(null);

  const today = new Date();
  const currentTitle = pageTitles[location.pathname] || "Dashboard";

  useEffect(() => {
    const matchedItem = Object.keys(routeMap).find(key => routeMap[key] === location.pathname);
    if (matchedItem) setActiveSidebar(matchedItem);
  }, [location.pathname]);

  const getStartOfWeek = (date) => {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
  };

  const [currentWeekStart, setCurrentWeekStart] = useState(getStartOfWeek(new Date()));

  const getWeekDays = (start, end) => {
    const days = [];
    let current = new Date(start);
    while (current <= end) {
      days.push({
        date: current.getDate(),
        day: current.toLocaleDateString("en-US", { weekday: "short" }),
        fullDate: new Date(current),
      });
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  const defaultEnd = new Date(currentWeekStart);
  defaultEnd.setDate(defaultEnd.getDate() + 6);

  const days = customRange
    ? getWeekDays(customRange.startDate, customRange.endDate)
    : getWeekDays(currentWeekStart, defaultEnd);

  const goToPreviousWeek = () => {
    const prev = new Date(currentWeekStart);
    prev.setDate(prev.getDate() - 7);
    setCurrentWeekStart(prev);
    setCustomRange(null);
  };

  const goToNextWeek = () => {
    const next = new Date(currentWeekStart);
    next.setDate(next.getDate() + 7);
    setCurrentWeekStart(next);
    setCustomRange(null);
  };

  const goToToday = () => {
    setCurrentWeekStart(getStartOfWeek(new Date()));
    setCustomRange(null);
  };

  const handleSidebarClick = (item) => {
    setActiveSidebar(item);
    navigate(routeMap[item] || "/");
  };

  return (
    <div className={`dashboard-container${sidebarOpen ? " sidebar-open" : ""}`}>
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeSidebar={activeSidebar}
        setActiveSidebar={handleSidebarClick}
        sidebarItems={sidebarItems}
      />

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      <main className="main-content">
        <header className="dashboard-header">
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <button
              aria-label="Open sidebar"
              style={{ background: "transparent", border: "none", cursor: "pointer" }}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              <img src={sidebarIcon} alt="Open Sidebar" style={{ width: "28px" }} />
            </button>
            <div className="dashboard-title">{currentTitle}</div>
          </div>
          <div className="welcome">Welcome {username}!</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img src={cognizantLogo} alt="Cognizant Logo" style={{ height: "28px" }} />
            <button className="logout-btn icon" onClick={onLogout}>
              <img src={logoutIcon} alt="Logout" style={{ width: "28px" }} />
            </button>
          </div>
        </header>

        <Routes>
          <Route
            path="/"
            element={
              <>
                <section className="dashboard-controls">
                  <button className="toggle-btn" onClick={() => setShowDatePicker(true)}>
                    Toggle Week/Month
                  </button>
                  <div className="status-filter-group">
                    {["Offshore", "Onshore", "All"].map((status) => (
                      <button
                        key={status}
                        className={`status-filter-btn ${statusFilter === status ? "active" : ""}`}
                        onClick={() => setStatusFilter(status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </section>

                <div className="month-header">
                  <div className="month-title">
                    {days[0].fullDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </div>
                  <button className="today-btn" onClick={goToToday}>Today</button>
                </div>

                {showDatePicker && (
                  <div className="date-picker-modal">
                    <DateRange
                      ranges={[{
                        startDate: customRange?.startDate || new Date(),
                        endDate: customRange?.endDate || new Date(),
                        key: 'selection'
                      }]}
                      onChange={(ranges) => {
                        const { startDate, endDate } = ranges.selection;
                        const diffDays = Math.abs((endDate - startDate) / (1000 * 60 * 60 * 24));
                        if (diffDays <= 6) {
                          setCustomRange({ startDate, endDate });
                        } else {
                          alert("Please select a range within 7 days.");
                        }
                      }}
                    />
                    <button onClick={() => setShowDatePicker(false)}>OK</button>
                  </div>
                )}

                <section className="roster-table">
                  <div className="table-header">
                    <div>Employee Names</div>
                    <button className="nav-arrow" onClick={goToPreviousWeek}>{'<'}</button>
                    {days.map((d) => (
                      <div key={d.date} className={`date-cell ${d.fullDate.toDateString() === today.toDateString() ? "today" : ""}`}>
                        <div>{d.date}</div>
                        <div>{d.day}</div>
                      </div>
                    ))}
                    <button className="nav-arrow" onClick={goToNextWeek}>{'>'}</button>
                  </div>

                  {(statusFilter === "Offshore" || statusFilter === "All") && (
                    <>
                      <div className="employee-type-label">OffShore Employees</div>
                      {offshoreEmployees.map((emp) => (
                        <React.Fragment key={emp.name}>
                          <div className="employee-name">{emp.name}</div>
                          <div></div>
                          {days.map((_, i) => (
                            <div className="shift-cell" key={i}>
                              {emp.shifts[i] || ""}
                            </div>
                          ))}
                          <div></div>
                        </React.Fragment>
                      ))}
                    </>
                  )}

                  {(statusFilter === "Onshore" || statusFilter === "All") && (
                    <>
                      <div className="employee-type-label">OnShore Employees</div>
                      {onshoreEmployees.map((emp) => (
                        <React.Fragment key={emp.name}>
                          <div className="employee-name">{emp.name}</div>
                          <div></div>
                          {days.map((_, i) => (
                            <div className="shift-cell" key={i}></div>
                          ))}
                          <div></div>
                        </React.Fragment>
                      ))}
                    </>
                  )}
                </section>
              </>
            }
          />
          <Route path="/leave-management" element={<LeaveManagement />} />
          <Route path="/employe-list" element={<EmployeList />} />
          <Route path="/report" element={<Report />} />
          <Route path="/settings" element={<Settings />} />
          {/* Add other routes as needed */}
        </Routes>
      </main>
    </div>
  );
}