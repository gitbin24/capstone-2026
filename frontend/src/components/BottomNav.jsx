import React from 'react';

const TABS = [
  {
    id: 'main',
    label: '홈',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#4ade80' : '#9ca3af'}>
        <path d="M3 9.5L12 3l9 6.5V21a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
        <path d="M9 22V12h6v10" fill="white"/>
      </svg>
    ),
  },
  {
    id: 'chat',
    label: '챗봇',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#4ade80' : '#9ca3af'}>
        <path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z"/>
        <path d="M8 10h8M8 14h5" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      </svg>
    ),
  },
  {
    id: 'timetable',
    label: '시간표',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#4ade80' : '#9ca3af'} strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <path d="M3 9h18M9 4v5M15 4v5"/>
        <path d="M7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2zM7 17h2v2H7zM11 17h2v2h-2z"/>
      </svg>
    ),
  },
  {
    id: 'mypage',
    label: '마이',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#4ade80' : '#9ca3af'}>
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" opacity="0.9"/>
      </svg>
    ),
  },
  {
    id: 'files',
    label: '파일',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#4ade80' : '#9ca3af'} strokeWidth="2">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
        <path d="M14 2v6h6M9 13h6M9 17h4"/>
      </svg>
    ),
  },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      height: 60,
      background: '#1e293b',
      borderTop: '1px solid #334155',
      display: 'flex',
      zIndex: 100,
      boxShadow: '0 -2px 10px rgba(0,0,0,0.3)',
    }}>
      {TABS.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: active === tab.id ? '#4ade80' : '#9ca3af',
            fontSize: 11,
            fontWeight: active === tab.id ? 600 : 400,
            transition: 'color 0.15s',
            padding: '4px 0 2px',
          }}
        >
          {tab.icon(active === tab.id)}
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
