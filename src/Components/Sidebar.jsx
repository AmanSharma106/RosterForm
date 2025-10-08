import React from "react";
import backIcon from "../Assets/back.png";

export default function Sidebar({
  sidebarOpen,
  setSidebarOpen,
  activeSidebar,
  setActiveSidebar,
  sidebarItems,
}) {
  return (
    <>
      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
        {/* Close Button */}
        <button
          className="sidebar-back-btn"
          onClick={() => setSidebarOpen(false)}
          aria-label="Back to dashboard"
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            background: "none",
            border: "none",
            cursor: "pointer",
            zIndex: 250,
          }}
        >
          <img src={backIcon} alt="Back" style={{ width: 28, height: 28 }} />
        </button>

        {/* Sidebar Items */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            marginTop: "60px",
          }}
        >
          <nav>
            {sidebarItems.map((item) => (
              <div
                key={item}
                className={`sidebar-item ${
                  activeSidebar === item ? "active" : ""
                }`}
                onClick={() => setActiveSidebar(item)}
              >
                {item}
              </div>
            ))}
          </nav>
        </div>

        {/* Profile Button at Bottom */}
        <div className="profile-section">
          <button className="profile-btn">Profile</button>
        </div>
      </aside>

      {/* Overlay */}
      <div
        className={`sidebar-overlay${sidebarOpen ? " active" : ""}`}
        onClick={() => setSidebarOpen(false)}
      ></div>
    </>
  );
}