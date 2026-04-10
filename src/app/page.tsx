"use client";

import React, { useState, useTransition, useRef, useEffect } from 'react';
import { submitQuery } from './actions';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPending]);

  const handleAction = async (inputQuery: string) => {
    if (!inputQuery.trim() || isPending) return;

    setHistory(prev => [inputQuery, ...prev].slice(0, 5));
    setMessages(prev => [...prev, { role: 'user', content: inputQuery }]);
    setQuery('');

    startTransition(async () => {
      const res = await submitQuery(inputQuery);
      if (res.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: `System Error: ${res.error}` }]);
      } else if (res.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: res.response || '' }]);
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAction(query);
  };

  return (
    <div className="dashboard-container">
      {/* Top Navigation */}
      <header className="top-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span className="silver-text" style={{ fontSize: '1.2rem', fontWeight: 800 }}>SILVER HORIZON</span>
          <div className="input-pill" style={{ height: '35px', width: '300px', background: 'rgba(255,255,255,0.03)' }}>
            <span style={{ fontSize: '0.8rem', opacity: 0.4 }}>🔍</span>
            <input type="text" placeholder="Global Search..." style={{ fontSize: '0.8rem' }} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '1.1rem', opacity: 0.6 }}>
          <span>🔔</span>
          <span>⚙️</span>
          <div className="avatar" style={{ width: '32px', height: '32px' }}>A</div>
        </div>
      </header>

      <main className="main-content">
        {/* Left Sidebar: Activity & Discovery */}
        <aside className="sidebar left-sidebar glass-panel">
          <h2 className="sidebar-title">Activity</h2>
          <div className="list-item">
            <div className="avatar">L</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '0.85rem' }}>System Link</p>
              <p style={{ fontSize: '0.7rem', opacity: 0.4 }}>Active Now</p>
            </div>
            <div className="status-dot"></div>
          </div>
          <div className="list-item">
            <div className="avatar">N</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '0.85rem' }}>Neural Node</p>
              <p style={{ fontSize: '0.7rem', opacity: 0.4 }}>2m ago</p>
            </div>
          </div>

          <h2 className="sidebar-title" style={{ marginTop: '40px' }}>Suggestions</h2>
          {['Logic Pro', 'Data Mesh', 'Silver Core'].map(item => (
            <div key={item} className="list-item" style={{ fontSize: '0.9rem', opacity: 0.7 }}>
              <span>✨</span> {item}
            </div>
          ))}
        </aside>

        {/* Center: Chat Interface */}
        <section style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div className="avatar" style={{ background: 'var(--silver-gradient)' }}>AI</div>
              <div>
                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>Cortex Prime</p>
                <p style={{ fontSize: '0.7rem', color: '#4ade80' }}>Connected to Cluster</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '20px', opacity: 0.5 }}>
              <span>📞</span>
              <span>📹</span>
              <span>ℹ️</span>
            </div>
          </div>

          <div className="chat-viewport">
            {messages.length === 0 && !isPending && (
              <div style={{ margin: 'auto', textAlign: 'center', opacity: 0.5 }}>
                <h1 className="silver-text" style={{ fontSize: '2.5rem' }}>Intelligence Portal</h1>
                <p>Awaiting your transmission...</p>
              </div>
            )}
            
            {messages.map((msg, i) => (
              <div key={i} className={`message-bubble ${msg.role === 'user' ? 'msg-user' : 'msg-ai'}`}>
                {msg.role === 'assistant' && <p className="silver-text" style={{ fontSize: '0.7rem', marginBottom: '8px', textTransform: 'uppercase' }}>Intelligence</p>}
                <div style={{ color: msg.role === 'user' ? '#fff' : 'rgba(255,255,255,0.85)' }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {isPending && (
              <div className="message-bubble msg-ai pulse">
                 <p className="silver-text" style={{ fontSize: '0.7rem', marginBottom: '8px' }}>Processing Transmission...</p>
                 <div style={{ display: 'flex', gap: '4px' }}>
                    <div style={{ width: '4px', height: '4px', background: '#fff', borderRadius: '50%' }}></div>
                    <div style={{ width: '4px', height: '4px', background: '#fff', borderRadius: '50%' }}></div>
                    <div style={{ width: '4px', height: '4px', background: '#fff', borderRadius: '50%' }}></div>
                 </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="footer-input">
            <form onSubmit={handleSubmit} className="input-pill">
              <span style={{ cursor: 'pointer', opacity: 0.4 }}>📎</span>
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Compose a message..." 
                disabled={isPending}
              />
              <div style={{ display: 'flex', gap: '15px', paddingRight: '10px' }}>
                <span style={{ cursor: 'pointer', opacity: 0.4 }}>🎙️</span>
                <span style={{ cursor: 'pointer', opacity: 0.4 }}>😊</span>
                <button 
                  type="submit" 
                  disabled={isPending || !query.trim()}
                  className="silver-text" 
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 800 }}
                >
                  SEND
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Right Sidebar: Recent Threads */}
        <aside className="sidebar right-sidebar glass-panel">
          <h2 className="sidebar-title">Recent Threads</h2>
          {history.length === 0 ? (
             <p style={{ fontSize: '0.8rem', opacity: 0.3 }}>No recent activity</p>
          ) : (
            history.map((item, i) => (
              <div key={i} className="list-item" onClick={() => handleAction(item)}>
                <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.7rem' }}>Q</div>
                <p style={{ fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item}</p>
              </div>
            ))
          )}

          <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '15px', border: '1px solid var(--border)' }}>
             <p className="silver-text" style={{ fontSize: '0.8rem', fontWeight: 700 }}>System Status</p>
             <p style={{ fontSize: '0.7rem', opacity: 0.4, marginTop: '5px' }}>Optimal Performance</p>
             <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '10px' }}>
                <div style={{ width: '85%', height: '100%', background: 'var(--silver-gradient)', borderRadius: '2px' }}></div>
             </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
