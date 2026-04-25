import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api';

const ACCENT = '#4ade80';

// Minimal markdown-like renderer
function renderText(text) {
  const lines = text.split('\n');
  const result = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('### ')) {
      result.push(<h4 key={i} style={{ color: '#e2e8f0', fontWeight: 700, marginBottom: 4 }}>{line.slice(4)}</h4>);
    } else if (line.startsWith('## ')) {
      result.push(<h3 key={i} style={{ color: '#f1f5f9', fontWeight: 700, marginBottom: 4 }}>{line.slice(3)}</h3>);
    } else if (line.startsWith('**') && line.endsWith('**')) {
      result.push(<p key={i} style={{ color: '#e2e8f0', fontWeight: 700, marginBottom: 2 }}>{line.slice(2, -2)}</p>);
    } else if (line.startsWith('- ') || line.startsWith('• ')) {
      result.push(
        <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 2 }}>
          <span style={{ color: ACCENT, flexShrink: 0 }}>•</span>
          <span style={{ color: '#e2e8f0' }}>{processInline(line.slice(2))}</span>
        </div>
      );
    } else if (line === '') {
      result.push(<div key={i} style={{ height: 6 }} />);
    } else {
      result.push(<p key={i} style={{ color: '#e2e8f0', marginBottom: 2, lineHeight: 1.6 }}>{processInline(line)}</p>);
    }
    i++;
  }
  return result;
}

function processInline(text) {
  // Bold **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} style={{ color: '#f1f5f9' }}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 12,
      paddingInline: 16,
    }}>
      {!isUser && (
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, marginRight: 8, flexShrink: 0, alignSelf: 'flex-end',
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: '78%',
        padding: isUser ? '10px 14px' : '12px 16px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser
          ? 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)'
          : '#1e293b',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }}>
        {isUser ? (
          <p style={{ color: '#fff', fontSize: 14, lineHeight: 1.5 }}>{msg.content}</p>
        ) : (
          <div style={{ fontSize: 14 }}>
            {msg.content ? renderText(msg.content) : (
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: '50%', background: ACCENT,
                    animation: `bounce 1.2s infinite ${i * 0.2}s`,
                  }} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const QUICK_REPLIES = [
  '진로 목표를 어떻게 설정하나요?',
  '학습 계획 세우는 방법 알려주세요',
  '취업 준비 어떻게 해야 하나요?',
  '자격증 추천해주세요',
];

export default function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [showQuick, setShowQuick] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadHistory() {
    try {
      const history = await api.getChatHistory();
      if (history.length > 0) {
        setMessages(history);
        setShowQuick(false);
      }
    } catch {}
  }

  async function sendMessage(text) {
    const msg = text || input.trim();
    if (!msg || isStreaming) return;
    setInput('');
    setShowQuick(false);
    setIsStreaming(true);

    const userMsg = { role: 'user', content: msg };
    const placeholderMsg = { role: 'assistant', content: '' };

    setMessages(prev => [...prev, userMsg, placeholderMsg]);

    const history = messages.map(m => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
      });

      if (!res.ok) throw new Error('서버 오류');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              accumulated += parsed.text;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: 'assistant', content: accumulated };
                return updated;
              });
            }
          } catch {}
        }
      }
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: 'assistant', content: '죄송합니다. 오류가 발생했습니다. 다시 시도해주세요.' };
        return updated;
      });
    } finally {
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  }

  async function clearChat() {
    if (!window.confirm('대화 내용을 삭제하시겠습니까?')) return;
    try {
      await api.clearChatHistory();
      setMessages([]);
      setShowQuick(true);
    } catch {}
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: '#0f172a',
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <div style={{
        background: '#0f172a',
        padding: '16px 20px 14px',
        borderBottom: '1px solid #1e293b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: 'linear-gradient(135deg, #4ade80, #22c55e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>🤖</div>
          <div>
            <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 16 }}>진로 코칭 AI</div>
            <div style={{ color: ACCENT, fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: ACCENT, display: 'inline-block' }} />
              온라인
            </div>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} style={{
            background: '#1e293b', color: '#64748b', border: 'none',
            borderRadius: 8, padding: '6px 12px', fontSize: 12, cursor: 'pointer',
          }}>초기화</button>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', paddingTop: 16 }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 24px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎓</div>
            <h2 style={{ color: '#f1f5f9', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>안녕하세요!</h2>
            <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6 }}>
              진로 코칭 AI입니다.<br />
              학습 계획, 진로 고민, 취업 전략 등<br />
              무엇이든 물어보세요!
            </p>
          </div>
        )}

        {messages.map((msg, i) => <Message key={i} msg={msg} />)}

        {/* Quick Replies */}
        {showQuick && messages.length === 0 && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUICK_REPLIES.map(q => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                style={{
                  background: '#1e293b',
                  color: '#94a3b8',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  padding: '12px 16px',
                  fontSize: 13,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                }}
              >
                💡 {q}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} style={{ height: 8 }} />
      </div>

      {/* Input */}
      <div style={{
        background: '#0f172a',
        borderTop: '1px solid #1e293b',
        padding: '12px 16px',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        flexShrink: 0,
        marginBottom: 60,
      }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <textarea
            ref={inputRef}
            rows={1}
            placeholder="메시지를 입력하세요..."
            value={input}
            onChange={e => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            disabled={isStreaming}
            style={{
              flex: 1,
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: 16,
              padding: '10px 14px',
              color: '#f1f5f9',
              fontSize: 14,
              outline: 'none',
              resize: 'none',
              lineHeight: 1.5,
              maxHeight: 120,
              overflowY: 'auto',
              fontFamily: 'inherit',
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={isStreaming || !input.trim()}
            style={{
              width: 42, height: 42,
              borderRadius: '50%',
              background: isStreaming || !input.trim()
                ? '#1e293b'
                : 'linear-gradient(135deg, #4ade80, #22c55e)',
              border: 'none',
              cursor: isStreaming || !input.trim() ? 'default' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
              transition: 'background 0.2s',
            }}
          >
            {isStreaming ? (
              <div style={{ width: 16, height: 16, border: '2px solid #4ade80', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
