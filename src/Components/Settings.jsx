
import React, { useState } from 'react';

function Settings() {
  const [name, setName] = useState('');
  const [theme, setTheme] = useState('light');
  const [notifications, setNotifications] = useState(true);

  const handleSave = () => {
    alert('Settings saved!');
    // You can later store these in localStorage or backend
  };

  return (
    <div className="settings-container">
      <h2>Settings</h2>

      <div className="settings-group">
        <label>Update Name:</label>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="settings-group">
        <label>Theme:</label>
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <div className="settings-group">
        <label>
          <input
            type="checkbox"
            checked={notifications}
            onChange={() => setNotifications(!notifications)}
          />
                 </label>
      </div>

      <button onClick={handleSave}>Save Settings</button>
    </div>
  );
}

export default Settings;