import React, { useState, useEffect } from 'react';
import { analyzeIncident, generateOpsReport } from '../services/gemini';

export default function OpsDashboard() {
  const [incidents, setIncidents] = useState([
    {
      id: 1,
      reporter: 'Staff_A4',
      location: 'Block 104 - Stairs',
      description: 'Major soda spill near seat 12. Floor is extremely slippery.',
      severity: 'Low',
      category: 'Facilities',
      status: 'Resolved',
      time: '17:15',
      aiActions: ['Send janitorial volunteer team', 'Deploy safety cones']
    },
    {
      id: 2,
      reporter: 'Guard_GateC',
      location: 'Gate C Entrance',
      description: 'Gate reader failure causing major bottleneck. Fans are starting to push.',
      severity: 'Medium',
      category: 'Crowd Control',
      status: 'Dispatched',
      time: '17:35',
      aiActions: ['Activate backup readers', 'Re-route crowd to Gate D', 'Send volunteer marshals']
    }
  ]);

  const [newIncidentDesc, setNewIncidentDesc] = useState('');
  const [newIncidentLoc, setNewIncidentLoc] = useState('Block 115');
  const [newIncidentReporter, setNewIncidentReporter] = useState('Vol_Staff_9');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Operations stats
  const [metrics, setMetrics] = useState({
    totalFans: 68420,
    attendanceRate: 91,
    powerUsage: 4.8,
    recycleRate: 74,
    activeIncidents: 1
  });

  const [aiReport, setAiReport] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Calculate active incidents
  useEffect(() => {
    const activeCount = incidents.filter(inc => inc.status !== 'Resolved').length;
    setMetrics(prev => ({ ...prev, activeIncidents: activeCount }));
  }, [incidents]);

  const handleAddIncident = async () => {
    if (!newIncidentDesc.trim()) return;

    setIsAnalyzing(true);
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Build default placeholder incident
    const newInc = {
      id: Date.now(),
      reporter: newIncidentReporter,
      location: newIncidentLoc,
      description: newIncidentDesc,
      status: 'Pending',
      time: timeNow,
      severity: 'Low',
      category: 'Other',
      aiActions: [],
      broadcastMessage: ''
    };

    try {
      // Call GenAI to analyze the incident report
      const analysis = await analyzeIncident(newIncidentDesc);
      newInc.severity = analysis.severity;
      newInc.category = analysis.category;
      newInc.aiActions = analysis.recommendedActions;
      newInc.broadcastMessage = analysis.broadcastMessage;
      newInc.modelUsed = analysis.modelUsed;
    } catch (err) {
      console.error('Error generating AI analysis:', err);
    } finally {
      setIncidents(prev => [newInc, ...prev]);
      setNewIncidentDesc('');
      setIsAnalyzing(false);
    }
  };

  const handleUpdateStatus = (id, newStatus) => {
    setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: newStatus } : inc));
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const report = await generateOpsReport(metrics);
      setAiReport(report.summary);
    } catch (err) {
      console.error(err);
      setAiReport('Failed to generate report.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  useEffect(() => {
    handleGenerateReport();
  }, []);

  return (
    <div className="dashboard-grid" style={{ width: '100%' }}>
      {/* LEFT: Incident Center & Dispatch */}
      <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Log New Incident */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🚨</span> Operational Incident Dispatcher
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Input staff reports to auto-categorize, prioritize, and generate dispatch blueprints using GenAI
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Reporter Unit</label>
              <input type="text" className="input-field" value={newIncidentReporter} onChange={(e) => setNewIncidentReporter(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Location/Section</label>
              <input type="text" className="input-field" value={newIncidentLoc} onChange={(e) => setNewIncidentLoc(e.target.value)} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Incident Details</label>
            <textarea
              className="input-field"
              rows="3"
              style={{ resize: 'none' }}
              placeholder="e.g. 'A fan collapsed near the Block 115 escalator, unconscious but breathing.'"
              value={newIncidentDesc}
              onChange={(e) => setNewIncidentDesc(e.target.value)}
            />
          </div>

          <button onClick={handleAddIncident} className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={isAnalyzing}>
            {isAnalyzing ? 'GenAI Analyzing...' : '🚀 Dispatch with GenAI'}
          </button>
        </div>

        {/* Incidents Table / List */}
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Active & Logged Incidents ({incidents.length})</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', maxHeight: '400px', paddingRight: '4px' }}>
            {incidents.map((inc) => (
              <div key={inc.id} style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-glass)',
                borderRadius: 'var(--radius-sm)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className={`badge ${
                      inc.severity === 'High' ? 'badge-danger' : 
                      inc.severity === 'Medium' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {inc.severity} Severity
                    </span>
                    <span className="badge badge-info">{inc.category}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 {inc.location}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>⏱️ {inc.time}</span>
                </div>

                <p style={{ fontSize: '0.9rem', color: '#fff', lineHeight: '1.4' }}>
                  <strong>Report:</strong> "{inc.description}"
                </p>

                {inc.aiActions && inc.aiActions.length > 0 && (
                  <div style={{ background: 'rgba(79, 70, 229, 0.03)', border: '1px solid rgba(79, 70, 229, 0.1)', borderRadius: '6px', padding: '10px 12px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--accent-teal)', display: 'block', marginBottom: '6px' }}>
                      ⚙️ GenAI Dispatch Instructions ({inc.modelUsed || 'Heuristics'}):
                    </span>
                    <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {inc.aiActions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                    {inc.broadcastMessage && (
                      <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '0.75rem', color: 'var(--text-primary)' }}>
                        <strong>📢 Draft Broadcast:</strong> "{inc.broadcastMessage}"
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Reporter: {inc.reporter}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleUpdateStatus(inc.id, 'Dispatched')} className={`btn ${inc.status === 'Dispatched' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                      Dispatch
                    </button>
                    <button onClick={() => handleUpdateStatus(inc.id, 'Resolved')} className={`btn ${inc.status === 'Resolved' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                      Resolve
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT: Operations Intelligence & Analytics */}
      <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* KPI Panel */}
        <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📊</span> Live Stadium Metrics
            </h2>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Attendance Rate</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '4px 0', color: 'var(--accent-teal)' }}>{metrics.attendanceRate}%</div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{metrics.totalFans.toLocaleString()} Fans</span>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Recycle Rate</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '4px 0', color: 'var(--status-success)' }}>{metrics.recycleRate}%</div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Eco-Cup Rebate Active</span>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Grid Power Usage</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '4px 0', color: 'var(--status-warning)' }}>{metrics.powerUsage} MW</div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Optimized LED Grid</span>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Active Alerts</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '4px 0', color: 'var(--status-danger)' }}>{metrics.activeIncidents}</div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Requires staff dispatch</span>
          </div>
        </div>

        {/* Live Crowd Density Map */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Stadium Zone Density Heatmap</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Grid simulation of fan concentrations by sector</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid var(--status-success)', padding: '12px', borderRadius: '4px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>North Zone</div>
              <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--status-success)', marginTop: '4px' }}>42% (Low)</div>
            </div>
            <div style={{ background: 'rgba(245, 158, 11, 0.2)', border: '1px solid var(--status-warning)', padding: '12px', borderRadius: '4px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>East Zone</div>
              <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--status-warning)', marginTop: '4px' }}>78% (Mid)</div>
            </div>
            <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--status-danger)', padding: '12px', borderRadius: '4px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>South Zone</div>
              <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--status-danger)', marginTop: '4px' }}>96% (Peak)</div>
            </div>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid var(--status-success)', padding: '12px', borderRadius: '4px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>West Zone</div>
              <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--status-success)', marginTop: '4px' }}>35% (Low)</div>
            </div>
          </div>
        </div>

        {/* GenAI Operations Advisory Report */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>💡 GenAI Advisory Center</h3>
            <button onClick={handleGenerateReport} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }} disabled={isGeneratingReport}>
              🔄 Refresh
            </button>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.2)',
            border: '1px solid var(--border-glass)',
            borderRadius: 'var(--radius-sm)',
            padding: '16px',
            flex: 1,
            overflowY: 'auto',
            fontSize: '0.88rem',
            lineHeight: '1.5',
            color: 'var(--text-secondary)',
            whiteSpace: 'pre-wrap'
          }}>
            {isGeneratingReport ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
                <div className="pulse-dot" style={{ backgroundColor: 'var(--accent-teal)' }}></div>
                <span>Gemini API generating operational summary...</span>
              </div>
            ) : (
              aiReport
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
