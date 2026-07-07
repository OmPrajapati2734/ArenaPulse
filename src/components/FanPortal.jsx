import React, { useState, useRef, useEffect } from 'react';
import { chatWithAI, analyzeIncident } from '../services/gemini';

export default function FanPortal() {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'model',
      text: 'Welcome to the FIFA World Cup 2026 Smart Stadium Concierge! ⚽\nI am your GenAI Assistant. Ask me anything about directions, food stands, shuttle times, accessibility, or sustainability policies. I support multiple languages!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Match details state
  const [matchMinutes, setMatchMinutes] = useState(74);
  const [matchScore, setMatchScore] = useState({ usa: 1, arg: 2 });
  const [matchEvents, setMatchEvents] = useState([
    { time: "72'", desc: "🟨 Yellow Card: McKennie (USA)" },
    { time: "54'", desc: "⚽ Goal: Messi (ARG) - Free Kick" },
    { time: "41'", desc: "⚽ Goal: Pulisic (USA) - Assist by Reyna" },
    { time: "18'", desc: "⚽ Goal: Messi (ARG) - Penalty" }
  ]);

  // Wayfinding states
  const [currentBlock, setCurrentBlock] = useState('102');
  const [destination, setDestination] = useState('Gate E (Accessibility Entrance)');
  const [routeInfo, setRouteInfo] = useState(null);

  // Selected Point of Interest (POI)
  const [selectedPOI, setSelectedPOI] = useState(null);

  // Fan Incident Reporting
  const [fanIncidentDesc, setFanIncidentDesc] = useState('');
  const [fanIncidentLoc, setFanIncidentLoc] = useState('Block 102');
  const [isReporting, setIsReporting] = useState(false);
  const [reportedStatus, setReportedStatus] = useState(null);

  const chatEndRef = useRef(null);

  // Increment match minute dynamically
  useEffect(() => {
    const timer = setInterval(() => {
      setMatchMinutes(prev => {
        if (prev >= 90) return 90;
        // Randomly add a soccer event sometimes
        if (Math.random() > 0.7) {
          const events = [
            `Shot off target by USA (Aaronson)`,
            `Foul by De Paul (ARG)`,
            `Corner Kick for USA`,
            `Substitution: Musah in for McKennie (USA)`
          ];
          const randomDesc = events[Math.floor(Math.random() * events.length)];
          setMatchEvents(prevEvents => [
            { time: `${prev + 1}'`, desc: `⏱️ ${randomDesc}` },
            ...prevEvents
          ]);
        }
        return prev + 1;
      });
    }, 15000); // every 15s simulate a minute
    return () => clearInterval(timer);
  }, []);

  // Auto scroll to chat end
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const handleSendMessage = async (textToSend) => {
    const msg = textToSend || chatInput;
    if (!msg.trim()) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage = { sender: 'user', text: msg, time: userTime };
    
    setChatHistory(prev => [...prev, userMessage]);
    if (!textToSend) setChatInput('');
    setIsTyping(true);

    try {
      const geminiHistory = chatHistory.map(h => ({
        sender: h.sender,
        text: h.text
      }));
      
      const aiReply = await chatWithAI(msg, geminiHistory);
      const modelTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      setChatHistory(prev => [...prev, {
        sender: 'model',
        text: aiReply,
        time: modelTime
      }]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickQuestion = (question) => {
    handleSendMessage(question);
  };

  const handleReportIncident = async () => {
    if (!fanIncidentDesc.trim()) return;

    setIsReporting(true);
    setReportedStatus(null);
    try {
      const result = await analyzeIncident(fanIncidentDesc);
      setReportedStatus({
        severity: result.severity,
        category: result.category,
        actions: result.recommendedActions,
        message: "Your report has been logged with Stadium Command. Response units have been briefed."
      });
      setFanIncidentDesc('');
    } catch (error) {
      console.error(error);
      setReportedStatus({
        severity: "Medium",
        category: "Safety Desk",
        actions: ["Safety marshal dispatched to check your location."],
        message: "Your report has been received. Please seek the nearest green-vest volunteer if urgent."
      });
    } finally {
      setIsReporting(false);
    }
  };

  const generateRoute = () => {
    let distance = '240 meters';
    let walkTime = '3 minutes';
    let instructions = [];
    let pathCoordinates = '';

    if (destination.includes('Gate E')) {
      instructions = [
        'Exit Section ' + currentBlock + ' and turn right onto the main outer concourse.',
        'Follow the Blue Floor Indicator line toward the West Concourse.',
        'Pass the Guest Services desk at Block 104.',
        'Gate E entrance/exit is directly ahead, offering elevator and ramp access.'
      ];
      pathCoordinates = 'M 50,50 Q 80,120 180,180';
    } else if (destination.includes('Taco Express')) {
      instructions = [
        'Walk up the stairs/ramp of Block ' + currentBlock + ' to the upper walkway.',
        'Head toward Block 108 (located near the North-East corner).',
        'Taco Express is on your left next to the fan merchandise counter.'
      ];
      pathCoordinates = 'M 50,50 Q 150,40 250,90';
    } else if (destination.includes('Shuttle Zone')) {
      instructions = [
        'Exit your seat block and proceed to the nearest stadium exit staircase.',
        'Exit the stadium building via South Gate.',
        'Follow signs marked "Bus/Shuttle Zone South" to the shuttle platform.',
        'Shuttles depart every 5 minutes from Bay 3.'
      ];
      pathCoordinates = 'M 50,50 L 150,150 L 280,260';
    } else {
      instructions = [
        'Exit your section and locate the nearest elevator behind Block 102.',
        'Take the elevator to Level 2.',
        'Walk past the catering deck; the Sensory Room (Block 212) is on the quiet corridor side.'
      ];
      pathCoordinates = 'M 50,50 C 100,20 200,280 250,220';
    }

    setRouteInfo({
      start: currentBlock,
      end: destination,
      distance,
      walkTime,
      instructions,
      path: pathCoordinates
    });
  };

  useEffect(() => {
    generateRoute();
  }, [currentBlock, destination]);

  // Points of Interest Details
  const pois = {
    missingPerson: {
      name: "Missing Persons & Reidentification Center",
      location: "Block 112 (Concourse level)",
      contact: "+1 (800) 555-2026 (Ext. 204)",
      description: "Dedicated safe space for lost children and family reunification. Registered volunteers with wristbands are stationed here to assist."
    },
    medical: {
      name: "First Aid & Medical Base Alpha",
      location: "Block 102 (Main level)",
      contact: "Dial 911 / Radio Channel 4",
      description: "Equipped with EMT personnel, defibrillators, and basic medical support. Direct connection to ambulance egress route."
    },
    guestServices: {
      name: "Guest Services & Lost & Found",
      location: "Block 104 (East entrance)",
      contact: "+1 (800) 555-2026 (Ext. 101)",
      description: "Assists with lost belongings, ticket queries, sensory bag checkout (noise-canceling headphones), and stroller storage."
    },
    security: {
      name: "Stadium Security Command Desk",
      location: "Gate F (West Annex)",
      contact: "+1 (800) 555-2026 (Ext. 999)",
      description: "Direct reporting desk for safety concerns, stadium rules enforcement, or crowd issues."
    }
  };

  return (
    <div className="dashboard-grid" style={{ width: '100%' }}>
      
      {/* LEFT COLUMN: AI Chat & Fan Safety Reporting */}
      <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Live Match Ticker */}
        <div className="glass-panel" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="pulse-dot danger"></span> LIVE MATCH TICKER
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Quarter-Finals</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', margin: '14px 0' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>🇺🇸 USA</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-teal)' }}>{matchScore.usa}</div>
            </div>
            <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: '600' }}>vs</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>🇦🇷 ARG</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-teal)' }}>{matchScore.arg}</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
            Match Time: <strong style={{ color: '#fff' }}>{matchMinutes}'</strong>
          </div>

          <div style={{ maxHeight: '80px', overflowY: 'auto', borderTop: '1px solid var(--border-glass)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {matchEvents.slice(0, 3).map((ev, i) => (
              <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                <strong style={{ color: 'var(--accent-teal)' }}>{ev.time}</strong>
                <span>{ev.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Fan Concierge */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '390px' }}>
          <div style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>💬</span> AI Fan Concierge
            </h2>
          </div>

          {/* Chat History */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '4px', marginBottom: '10px' }}>
            {chatHistory.map((chat, idx) => (
              <div key={idx} style={{
                alignSelf: chat.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: chat.sender === 'user' ? 'flex-end' : 'flex-start'
              }}>
                <div style={{
                  background: chat.sender === 'user' 
                    ? 'linear-gradient(135deg, var(--primary), #3b82f6)' 
                    : 'rgba(255, 255, 255, 0.05)',
                  border: chat.sender === 'user' ? 'none' : '1px solid var(--border-glass)',
                  padding: '10px 14px',
                  borderRadius: chat.sender === 'user' 
                    ? '14px 14px 2px 14px' 
                    : '14px 14px 14px 2px',
                  color: '#fff',
                  fontSize: '0.88rem',
                  lineHeight: '1.4',
                  whiteSpace: 'pre-wrap'
                }}>
                  {chat.text}
                </div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {chat.time}
                </span>
              </div>
            ))}
            {isTyping && (
              <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '14px', border: '1px solid var(--border-glass)' }}>
                <div className="pulse-dot" style={{ backgroundColor: 'var(--accent-teal)', width: '6px', height: '6px' }}></div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>AI Concierge is typing...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick chips */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px', marginBottom: '8px' }}>
            <button onClick={() => handleQuickQuestion('Show me concession queue wait times')} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '12px', whiteSpace: 'nowrap' }}>
              🍔 Food Wait Times
            </button>
            <button onClick={() => handleQuickQuestion('How to get back downtown? Shuttle options')} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '12px', whiteSpace: 'nowrap' }}>
              🚌 Transit Shuttles
            </button>
            <button onClick={() => handleQuickQuestion('Where is the nearest sensory room?')} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '12px', whiteSpace: 'nowrap' }}>
              ♿ Sensory Rooms
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Ask AI (e.g. 'Onde fica a saída?', 'Taco Express')"
              value={chatInput}
              style={{ padding: '8px 12px', fontSize: '0.88rem' }}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button onClick={() => handleSendMessage()} className="btn btn-primary" style={{ padding: '0 16px', fontSize: '0.85rem' }}>
              Send
            </button>
          </div>
        </div>

        {/* Fan Assistance & Incident Reporting */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>🚨 Report an Issue / Emergency</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Spill, medical assistance, security issue, or missing child
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Location/Block</label>
              <input type="text" className="input-field" style={{ padding: '8px' }} value={fanIncidentLoc} onChange={(e) => setFanIncidentLoc(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Category</label>
              <select className="input-field" style={{ padding: '8px' }}>
                <option value="facilities">Facilities (Spill/Cleaning)</option>
                <option value="medical">Medical Help</option>
                <option value="missing">Missing Person</option>
                <option value="security">Security Alert</option>
              </select>
            </div>
          </div>

          <textarea
            className="input-field"
            rows="2"
            style={{ resize: 'none', padding: '8px', fontSize: '0.85rem' }}
            placeholder="Describe the issue... (e.g. 'My 6-year-old son in red shirt went missing near Block 112')"
            value={fanIncidentDesc}
            onChange={(e) => setFanIncidentDesc(e.target.value)}
          />

          <button onClick={handleReportIncident} className="btn btn-danger" style={{ fontSize: '0.85rem', padding: '10px 16px', alignSelf: 'flex-start' }} disabled={isReporting}>
            {isReporting ? 'Submitting to Dispatch...' : '⚠️ Submit Incident to Command'}
          </button>

          {reportedStatus && (
            <div style={{ background: 'var(--status-success-bg)', border: '1px solid var(--status-success)', borderRadius: '6px', padding: '10px', fontSize: '0.8rem', color: '#fff', marginTop: '4px' }}>
              <strong>✔️ {reportedStatus.message}</strong>
              <div style={{ marginTop: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <strong>AI Classification:</strong> {reportedStatus.category} ({reportedStatus.severity} Severity)
              </div>
            </div>
          )}
        </div>

      </div>

      {/* RIGHT COLUMN: Stadium Preview & Wayfinding */}
      <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Stadium Capacity & POI Directory */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyBetween: 'space-between', gap: '8px' }}>
              <span>🏟️</span> Stadium Map & Directory
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Total Capacity: <strong>85,000 Seats</strong> | Occupancy: <strong style={{ color: 'var(--accent-teal)' }}>77,350 (91%)</strong>
            </p>
          </div>

          {/* Interactive POI grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
            <div 
              className={`glass-card-interactive glass-panel ${selectedPOI === 'missingPerson' ? 'active' : ''}`}
              style={{ padding: '12px', border: selectedPOI === 'missingPerson' ? '1px solid var(--status-danger)' : '1px solid var(--border-glass)', textAlign: 'center' }}
              onClick={() => setSelectedPOI('missingPerson')}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>👦</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#fff' }}>Missing Persons</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Block 112</div>
            </div>

            <div 
              className={`glass-card-interactive glass-panel ${selectedPOI === 'medical' ? 'active' : ''}`}
              style={{ padding: '12px', border: selectedPOI === 'medical' ? '1px solid var(--status-danger)' : '1px solid var(--border-glass)', textAlign: 'center' }}
              onClick={() => setSelectedPOI('medical')}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>🏥</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#fff' }}>First Aid Base</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Block 102</div>
            </div>

            <div 
              className={`glass-card-interactive glass-panel ${selectedPOI === 'guestServices' ? 'active' : ''}`}
              style={{ padding: '12px', border: selectedPOI === 'guestServices' ? '1px solid var(--primary)' : '1px solid var(--border-glass)', textAlign: 'center' }}
              onClick={() => setSelectedPOI('guestServices')}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>ℹ️</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#fff' }}>Guest Services</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Block 104</div>
            </div>

            <div 
              className={`glass-card-interactive glass-panel ${selectedPOI === 'security' ? 'active' : ''}`}
              style={{ padding: '12px', border: selectedPOI === 'security' ? '1px solid var(--status-warning)' : '1px solid var(--border-glass)', textAlign: 'center' }}
              onClick={() => setSelectedPOI('security')}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>🛡️</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#fff' }}>Safety Command</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Gate F</div>
            </div>
          </div>

          {/* Active POI Information Display */}
          {selectedPOI && (
            <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '14px', position: 'relative' }}>
              <button 
                onClick={() => setSelectedPOI(null)} 
                style={{ position: 'absolute', right: '12px', top: '10px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}
              >
                ✕
              </button>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--accent-teal)' }}>{pois[selectedPOI].name}</h4>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                📍 Location: <strong>{pois[selectedPOI].location}</strong>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                📞 Contact/Hotline: <strong style={{ color: 'var(--status-warning)' }}>{pois[selectedPOI].contact}</strong>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.4' }}>
                {pois[selectedPOI].description}
              </p>
            </div>
          )}

          {/* SVG Map Section */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{
              width: '280px',
              height: '210px',
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid var(--border-glass)',
              borderRadius: 'var(--radius-sm)',
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <svg width="260" height="190" viewBox="0 0 300 220">
                {/* Stadium Ring */}
                <ellipse cx="150" cy="110" rx="135" ry="95" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                <ellipse cx="150" cy="110" rx="120" ry="80" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="20" />
                
                {/* Inner pitch */}
                <rect x="90" y="70" width="120" height="80" rx="4" fill="rgba(16, 185, 129, 0.08)" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="2" />
                
                {/* Direction path */}
                {routeInfo && (
                  <path d={routeInfo.path} fill="none" stroke="var(--accent-teal)" strokeWidth="4" strokeLinecap="round" strokeDasharray="8 4" style={{ animation: 'dash 1.5s linear infinite' }} />
                )}

                {/* Gate Points */}
                <circle cx="20" cy="110" r="5" fill="#ef4444" />
                <circle cx="280" cy="110" r="5" fill="#06b6d4" />
                <circle cx="150" cy="20" r="5" fill="#f59e0b" />
                <circle cx="150" cy="200" r="5" fill="#10b981" />
                
                {/* Pins */}
                <circle cx="50" cy="50" r="6" fill="var(--primary)" />
                <text x="45" y="40" fill="#fff" fontSize="8" fontWeight="bold">Start</text>
              </svg>
            </div>

            {/* Path details */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span className="badge badge-info">👣 {routeInfo?.distance}</span>
                <span className="badge badge-success">⏳ {routeInfo?.walkTime} walk</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '150px', overflowY: 'auto' }}>
                {routeInfo?.instructions.map((inst, i) => (
                  <div key={i} style={{ fontSize: '0.8rem', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--accent-teal)', fontWeight: 'bold' }}>{i + 1}.</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{inst}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Wayfinding Inputs */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>📍 Seat Wayfinder</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>My Seat Block</label>
              <select className="input-field" value={currentBlock} onChange={(e) => setCurrentBlock(e.target.value)}>
                <option value="102">Block 102 (East Side)</option>
                <option value="115">Block 115 (North-West Side)</option>
                <option value="208">Block 208 (Upper East)</option>
                <option value="312">Block 312 (South Upper)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Destination</label>
              <select className="input-field" value={destination} onChange={(e) => setDestination(e.target.value)}>
                <option value="Gate E (Accessibility Entrance)">Gate E (Accessibility Entrance)</option>
                <option value="Taco Express (Block 108)">Taco Express Concession (Block 108)</option>
                <option value="Shuttle Zone South">Shuttle Bus Zone South</option>
                <option value="Sensory Room (Block 212)">Sensory Room (Block 212)</option>
              </select>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
