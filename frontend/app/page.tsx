"use client";

import React, { useEffect, useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import KPICards from '@/components/KPICards';
import LiveFeed from '@/components/LiveFeed';
import GANHub from '@/components/GANHub';
import AnomalyChart from '@/components/AnomalyChart';
import ModelTuning from '@/components/ModelTuning';
import Analytics from '@/components/Analytics';
import GeoMap from '@/components/GeoMap';
import SystemHealth from '@/components/SystemHealth';
import NetworkGraph from '@/components/NetworkGraph';
import MLMetrics from '@/components/MLMetrics';
import RulesEngine from '@/components/RulesEngine';
import BatchEvaluator from '@/components/BatchEvaluator';
import AIPipeline from '@/components/AIPipeline';
import { Sun, Moon } from 'lucide-react';

export default function Home() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const ws = useRef<WebSocket | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("genai_role");
    if (!storedRole) {
      window.location.href = "/login";
      return;
    }
    setRole(storedRole);

    const storedTheme = localStorage.getItem("genai_theme") as 'dark' | 'light';
    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.setAttribute('data-theme', storedTheme);
    }

    fetch('http://localhost:8000/api/transactions?limit=20')
      .then(res => res.json())
      .then(data => {
        if(data.transactions) setTransactions(data.transactions.reverse());
      })
      .catch(err => console.error(err));

    const connectWS = () => {
      ws.current = new WebSocket('ws://localhost:8000/ws/transactions');
      ws.current.onmessage = (event) => {
        const txn = JSON.parse(event.data);
        setTransactions(prev => [...prev, txn].slice(-50));
      };
      ws.current.onclose = () => setTimeout(connectWS, 3000);
    };

    connectWS();
    return () => ws.current?.close();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("genai_role");
    window.location.href = "/login";
  };

  const exportPDF = async () => {
    if (!dashboardRef.current) return;
    const canvas = await html2canvas(dashboardRef.current, { backgroundColor: '#0a0a0f', scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('GenAI_CyberGuard_Report.pdf');
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem("genai_theme", newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  if (!role) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Authenticating...</div>;

  return (
    <div className="container" ref={dashboardRef} style={{ padding: '2rem' }}>
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="glow-text-primary" style={{ fontSize: '2rem', fontWeight: 'bold' }}>GenAI CyberGuard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time Hybrid GAN + VAE Fraud Detection Framework</p>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <button onClick={toggleTheme} style={{ background: 'transparent', border: '1px solid var(--surface-border)', color: 'var(--text-main)', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={exportPDF} style={{ background: 'transparent', border: '1px solid var(--accent)', color: 'var(--accent)', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
            Export PDF Report
          </button>
          <div style={{ textAlign: 'right' }}>
            <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: 'bold' }}>Logged in as: {role}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status: <span style={{ color: 'var(--primary)' }}>Active</span></span>
          </div>
          <button onClick={handleLogout} style={{ background: 'rgba(248, 113, 113, 0.1)', border: '1px solid rgba(248, 113, 113, 0.3)', color: 'var(--danger)', padding: '0.5rem 1rem', borderRadius: '4px', fontSize: '0.875rem', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </header>

      <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <KPICards transactions={transactions} />
        
        <div className="grid-dashboard">
          <div className="col-span-8"><GeoMap transactions={transactions} /></div>
          <div className="col-span-4"><SystemHealth /></div>
        </div>

        <div className="grid-dashboard">
          <div className="col-span-6"><NetworkGraph transactions={transactions} /></div>
          <div className="col-span-6"><MLMetrics /></div>
        </div>

        <div className="grid-dashboard">
          <div className="col-span-12"><AIPipeline /></div>
        </div>

        <div className="grid-dashboard">
          <div className="col-span-8"><AnomalyChart transactions={transactions} /></div>
          <div className="col-span-4">
            {role === "Admin" ? <ModelTuning /> : <div className="glass-panel" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Admin access required to tune GenAI Models.</div>}
          </div>
        </div>

        <LiveFeed transactions={transactions} />

        <div className="grid-dashboard">
          <div className="col-span-6">
            {role === "Admin" ? <RulesEngine /> : <div className="glass-panel" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Admin access required for Rules Engine.</div>}
          </div>
          <div className="col-span-6">
            <Analytics />
          </div>
        </div>
        
        <div className="grid-dashboard">
          <div className="col-span-12">
            {role === "Admin" ? <BatchEvaluator /> : <div className="glass-panel" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Admin access required for Offline Batch Evaluation.</div>}
          </div>
        </div>
        
        <div className="grid-dashboard">
          <div className="col-span-12">
            {role === "Admin" ? <GANHub /> : <div className="glass-panel" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Admin access required for GAN Hub.</div>}
          </div>
        </div>
      </main>
    </div>
  );
}
