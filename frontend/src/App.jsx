import React, { useState } from 'react';
import BottomNav from './components/BottomNav';
import MainScreen from './pages/MainScreen';
import ChatBot from './pages/ChatBot';
import Timetable from './pages/Timetable';
import MyPage from './pages/MyPage';
import FileUpload from './pages/FileUpload';

const PAGES = {
  main: MainScreen,
  chat: ChatBot,
  timetable: Timetable,
  mypage: MyPage,
  files: FileUpload,
};

// ChatBot uses its own dark background so we skip the global wrapper for it
const DARK_PAGES = new Set(['chat']);

export default function App() {
  const [activeTab, setActiveTab] = useState('main');
  const Page = PAGES[activeTab];

  return (
    <div style={{
      height: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      background: DARK_PAGES.has(activeTab) ? '#0f172a' : '#f9fafb',
      overflow: 'hidden',
    }}>
      {/* Page content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Page />
      </div>

      {/* Bottom navigation */}
      <BottomNav active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
