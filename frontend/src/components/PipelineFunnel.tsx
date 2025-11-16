import React from 'react';
import './PipelineFunnel.css';

interface FunnelStage {
  label: string;
  count: number;
  color: string;
  percentage?: number;
}

interface PipelineFunnelProps {
  stages?: FunnelStage[];
}

export default function PipelineFunnel({ stages }: PipelineFunnelProps) {
  // Default test data
  const defaultStages: FunnelStage[] = [
    { label: 'New', count: 0, color: '#E8E8E8' },
    { label: 'Contacted', count: 2, color: '#B3D9FF' },
    { label: 'Replied', count: 0, color: '#E6CCFF' },
    { label: 'Scheduled', count: 1, color: '#B3E5FC' },
    { label: 'Called', count: 0, color: '#C8E6C9' },
    { label: 'Proposal', count: 0, color: '#FFF9C4' },
    { label: 'Closed Won', count: 0, color: '#C8E6C9' },
    { label: 'Closed Lost', count: 0, color: '#FFCCCC' },
  ];

  const funnelStages = stages || defaultStages;
  const totalStages = funnelStages.length;

  return (
    <div className="pipeline-funnel-container">
      <h2 className="funnel-title">Pipeline Funnel</h2>

      <div className="funnel-chart">
        {funnelStages.map((stage, index) => {
          // Calculate width: starts at 100%, decreases to 10% at the bottom
          const startWidth = 100;
          const endWidth = 10;
          const widthPercent = startWidth - ((startWidth - endWidth) / (totalStages - 1)) * index;

          return (
            <div key={index} className="funnel-stage-wrapper">
              <div
                className="funnel-stage"
                style={{
                  background: stage.color,
                  width: `${widthPercent}%`,
                } as React.CSSProperties}
              >
                <div className="funnel-stage-content">
                  <span className="stage-label">{stage.label}</span>
                  <span className="stage-count">{stage.count}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div className="funnel-stats">
        <div className="stat">
          <span className="stat-label">Total Prospects</span>
          <span className="stat-value">
            {funnelStages.reduce((sum, s) => sum + s.count, 0)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Conversion Rate</span>
          <span className="stat-value">
            {funnelStages.length > 0 && funnelStages[0].count > 0
              ? ((funnelStages[funnelStages.length - 1].count / funnelStages[0].count) * 100).toFixed(1)
              : '0'}
            %
          </span>
        </div>
      </div>
    </div>
  );
}
