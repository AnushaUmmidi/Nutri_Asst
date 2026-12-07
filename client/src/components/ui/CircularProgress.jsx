import React from 'react';

const CircularProgress = ({
  value = 0,
  max = 100,
  size = 112,
  strokeWidth = 9,
  color = '#246B50',
  trackColor = '#E8F0E5',
  label,
  sublabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const offset = circumference * (1 - pct);

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 360ms ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: 8,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: size > 100 ? '1.18rem' : '0.95rem', color: '#123D32' }}>
            {label ?? `${Math.round(pct * 100)}%`}
          </span>
          {sublabel && (
            <span style={{ fontSize: '0.72rem', color: '#718078' }}>{sublabel}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CircularProgress;
