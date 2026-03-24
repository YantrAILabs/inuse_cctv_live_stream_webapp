import React, { useState, useEffect } from 'react';
import './index.css';

const VM_IP = window.location.hostname === 'localhost' ? '127.0.0.1' : '34.173.119.48';
const API_URL = window.location.hostname === 'localhost' ? '/api/v3/paths/list' : `http://${VM_IP}:9997/v3/paths/list`;
const WEBRTC_URL = `http://${VM_IP}:8889`;

function App() {
  const [streams, setStreams] = useState([]);
  const [activeStreamIds, setActiveStreamIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  // Fetch active streams from MediaMTX API
  useEffect(() => {
    const fetchStreams = async () => {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();
        const availableStreams = data.items.map(item => ({
          id: item.name,
          name: item.name,
          active: true 
        }));
        setStreams(availableStreams);
        
        // Initialize activeStreamIds if empty
        if (activeStreamIds.size === 0) {
          setActiveStreamIds(new Set(availableStreams.map(s => s.id)));
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching streams:", error);
        setLoading(false);
      }
    };

    fetchStreams();
    const interval = setInterval(fetchStreams, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const toggleStream = (id) => {
    const newActiveIds = new Set(activeStreamIds);
    if (newActiveIds.has(id)) {
      newActiveIds.delete(id);
    } else {
      newActiveIds.add(id);
    }
    setActiveStreamIds(newActiveIds);
  };

  return (
    <div className="app">
      {/* Sidebar for Stream Management */}
      <aside className="sidebar">
        <h2 style={{ marginBottom: '1rem' }}>CCTV Admin</h2>
        <div className="stream-toggle-list">
          <h3>Stream Sources</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Toggle streams to show in grid
          </p>
          {streams.length === 0 && <p>Searching for streams...</p>}
          {streams.map(stream => (
            <div key={stream.id} className="stream-toggle-item">
              <span>{stream.name}</span>
              <input 
                type="checkbox" 
                checked={activeStreamIds.has(stream.id)}
                onChange={() => toggleStream(stream.id)}
              />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Backend: {VM_IP}<br />
          Status: <span style={{ color: 'var(--success)' }}>Connected</span>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="main-content">
        <header className="header glass">
          <h1>Live CCTV Mirror</h1>
          <div className="badge badge-live">Live Feed</div>
        </header>

        <section className="grid-container">
          {Array.from(activeStreamIds).map(id => (
            <div key={id} className="stream-card">
              <div className="video-wrapper">
                {/* MediaMTX WebRTC Player Integration */}
                <iframe 
                  src={`${WEBRTC_URL}/${id}`} 
                  title={id}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  allow="autoplay; fullscreen"
                />
              </div>
              <div className="stream-info">
                <span>{id || 'Unnamed Stream'}</span>
                <span className="badge badge-live">LIVE</span>
              </div>
            </div>
          ))}
          {activeStreamIds.size === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', marginTop: '20vh' }}>
              <p>No streams selected or available.</p>
              <p style={{ color: 'var(--text-secondary)' }}>Send a stream to start.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
