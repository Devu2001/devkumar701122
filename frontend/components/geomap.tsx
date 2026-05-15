"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from 'next/dynamic';

const Globe = dynamic(() => import('react-globe.gl'), { ssr: false });

export default function GeoMap({ transactions }: { transactions: any[] }) {
  const [arcsData, setArcsData] = useState<any[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });
  const globeEl = useRef<any>(null);

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight
      });
    }

    // Set auto-rotation
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
    }

    // Filter anomalies and create arcs heading to a central "Data Center" (e.g. New York)
    const anomalies = transactions.filter(t => t.is_anomaly && t.location_lng && t.location_lat);
    const arcs = anomalies.map(t => ({
      startLat: t.location_lat,
      startLng: t.location_lng,
      endLat: 40.7128, // NY Data Center
      endLng: -74.0060,
      color: ['rgba(255, 0, 0, 0.2)', 'rgba(255, 0, 0, 1)'] // Fade in from red
    }));
    
    setArcsData(arcs);
  }, [transactions]);

  return (
    <div className="glass-panel" style={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>Global Fraud Activity (3D)</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>Real-time anomalous transactions routing to central analysis.</p>
      
      <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden', borderRadius: '8px', background: 'radial-gradient(circle at center, rgba(10,10,20,1) 0%, rgba(0,0,5,1) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {typeof window !== 'undefined' && (
          <Globe
            ref={globeEl}
            width={dimensions.width}
            height={dimensions.height}
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
            arcsData={arcsData}
            arcColor="color"
            arcDashLength={() => Math.random()}
            arcDashGap={() => Math.random()}
            arcDashAnimateTime={() => Math.random() * 4000 + 500}
            backgroundColor="transparent"
          />
        )}
      </div>
    </div>
  );
}
