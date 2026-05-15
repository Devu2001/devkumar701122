"use client";

import React, { useCallback, useState } from 'react';
import ReactFlow, { Background, Controls, Edge, MarkerType, Node } from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes: Node[] = [
  { id: '1', position: { x: 50, y: 150 }, data: { label: 'Raw Data Stream' }, style: { background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--surface-border)' } },
  { id: '2', position: { x: 250, y: 50 }, data: { label: 'GAN Synthesizer' }, style: { background: 'rgba(96, 165, 250, 0.1)', color: 'var(--accent)', border: '1px solid var(--accent)' } },
  { id: '3', position: { x: 250, y: 250 }, data: { label: 'VAE Anomaly Detector' }, style: { background: 'rgba(74, 222, 128, 0.1)', color: 'var(--primary)', border: '1px solid var(--primary)' } },
  { id: '4', position: { x: 450, y: 150 }, data: { label: 'Decision Engine' }, style: { background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--surface-border)' } },
  { id: '5', position: { x: 650, y: 150 }, data: { label: 'Action: BLOCK / ALLOW' }, style: { background: 'rgba(248, 113, 113, 0.1)', color: 'var(--danger)', border: '1px solid var(--danger)' } },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: 'var(--accent)' }, markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent)' } },
  { id: 'e1-3', source: '1', target: '3', animated: true, style: { stroke: 'var(--primary)' }, markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--primary)' } },
  { id: 'e2-4', source: '2', target: '4', animated: true, style: { stroke: 'var(--accent)' }, markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent)' } },
  { id: 'e3-4', source: '3', target: '4', animated: true, style: { stroke: 'var(--primary)' }, markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--primary)' } },
  { id: 'e4-5', source: '4', target: '5', animated: true, style: { stroke: 'var(--danger)' }, markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--danger)' } },
];

export default function AIPipeline() {
  const [nodes] = useState<Node[]>(initialNodes);
  const [edges] = useState<Edge[]>(initialEdges);

  return (
    <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>AI Architecture Flow</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>Live representation of the Hybrid GAN + VAE detection pipeline.</p>
      
      <div style={{ flex: 1, borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--surface-border)' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          attributionPosition="bottom-right"
        >
          <Background color="var(--surface-border)" gap={16} />
          <Controls style={{ fill: 'var(--text-main)', backgroundColor: 'var(--surface)' }} />
        </ReactFlow>
      </div>
    </div>
  );
}
