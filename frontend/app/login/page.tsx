"use client";

import React, { useState } from 'react';

export default function Login() {
  const [role, setRole] = useState("Analyst");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("genai_role", role);
    window.location.href = "/";
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--background)' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="glow-text-primary" style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>GenAI CyberGuard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Secure Access Portal</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Select Role</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--surface-border)',
                color: 'var(--text-main)',
                borderRadius: '8px',
                outline: 'none'
              }}
            >
              <option value="Admin" style={{ color: 'black' }}>Admin (Full Access & Tuning)</option>
              <option value="Analyst" style={{ color: 'black' }}>Analyst (Monitoring Only)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Demo Password</label>
            <input 
              type="password" 
              value="********"
              readOnly
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--surface-border)',
                color: 'var(--text-muted)',
                borderRadius: '8px',
                outline: 'none',
                cursor: 'not-allowed'
              }}
            />
          </div>

          <button 
            type="submit"
            style={{
              width: '100%',
              padding: '0.75rem',
              background: 'var(--primary)',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            Access Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
