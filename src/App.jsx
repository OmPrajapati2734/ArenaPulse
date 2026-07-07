import React, { useState } from 'react';
import FanPortal from './components/FanPortal';
import OpsDashboard from './components/OpsDashboard';

function App() {
  const [activeTab, setActiveTab] = useState('fan'); // 'fan' or 'ops'

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="header glass-panel" style={{ padding: '16px 24px', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        <div className="brand-section">
          <div className="logo-icon">⚽</div>
          <div className="app-title">
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              ArenaPulse 
              <span style={{ fontSize: '0.8rem', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-teal)', border: '1px solid rgba(6, 182, 212, 0.3)', padding: '2px 8px', borderRadius: '4px' }}>
                FIFA 2026
              </span>
            </h1>
            <div className="app-subtitle">Smart Stadium Operations & Fan Portal</div>
          </div>
        </div>

        {/* Middle Stats Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
            <span className="pulse-dot"></span>
            <span style={{ color: 'var(--text-secondary)' }}>Stadium Status:</span>
            <strong style={{ color: 'var(--status-success)' }}>ACTIVE</strong>
          </div>
          <div style={{ width: '1px', height: '20px', background: 'var(--border-glass)' }}></div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Weather: <strong style={{ color: '#fff' }}>🌤️ 22°C (Clear)</strong>
          </div>
          <div style={{ width: '1px', height: '20px', background: 'var(--border-glass)' }}></div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Egress Transit: <strong style={{ color: 'var(--status-warning)' }}>BUSY (Express Shuttle Fast)</strong>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="nav-tabs">
          <button 
            className={`nav-tab-btn ${activeTab === 'fan' ? 'active' : ''}`} 
            onClick={() => setActiveTab('fan')}
          >
            <span>📣</span> Fan Experience
          </button>
          <button 
            className={`nav-tab-btn ${activeTab === 'ops' ? 'active' : ''}`} 
            onClick={() => setActiveTab('ops')}
          >
            <span>⚙️</span> Operations Hub
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', width: '100%' }}>
        {activeTab === 'fan' ? <FanPortal /> : <OpsDashboard />}
      </main>

      {/* Footer */}
      <footer className="glass-panel" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <div>
          © FIFA World Cup 2026™ Smart Stadium Operations. All rights reserved.
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span>Accessibility Standards Compliant</span>
          <span>•</span>
          <span>GenAI Powered Decision Support</span>
          <span>•</span>
          <span>Carbon Neutral Venue Operations</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
