import React, { useState, useEffect } from 'react';
import { api, formatDate } from '../api';

const DAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
const ACCENT = '#4ade80';

const PLAN_COLORS = ['#4ade80', '#60a5fa', '#f472b6', '#fb923c', '#a78bfa', '#34d399', '#f87171', '#fbbf24'];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfWeek(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function MainScreen() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [plans, setPlans] = useState([]);
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [planForm, setPlanForm] = useState({ title: '', start_date: '', end_date: '', color: ACCENT });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    if (selectedDate) loadTodos(selectedDate);
  }, [selectedDate]);

  async function loadPlans() {
    try { setPlans(await api.getPlans()); } catch {}
  }

  async function loadTodos(date) {
    try { setTodos(await api.getTodos(date)); } catch {}
  }

  async function addTodo() {
    if (!newTodo.trim()) return;
    setLoading(true);
    try {
      const t = await api.addTodo({ title: newTodo.trim(), date: selectedDate });
      setTodos(prev => [...prev, t]);
      setNewTodo('');
    } catch {} finally { setLoading(false); }
  }

  async function toggleTodo(todo) {
    try {
      const updated = await api.updateTodo(todo.id, { completed: !todo.completed });
      setTodos(prev => prev.map(t => t.id === todo.id ? updated : t));
    } catch {}
  }

  async function deleteTodo(id) {
    try {
      await api.deleteTodo(id);
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch {}
  }

  async function addPlan() {
    if (!planForm.title || !planForm.start_date || !planForm.end_date) return;
    try {
      const p = await api.addPlan(planForm);
      setPlans(prev => [...prev, p]);
      setShowPlanForm(false);
      setPlanForm({ title: '', start_date: '', end_date: '', color: ACCENT });
    } catch {}
  }

  async function deletePlan(id) {
    try {
      await api.deletePlan(id);
      setPlans(prev => prev.filter(p => p.id !== id));
    } catch {}
  }

  function prevMonth() {
    if (currentMonth === 0) { setCurrentYear(y => y - 1); setCurrentMonth(11); }
    else setCurrentMonth(m => m - 1);
  }
  function nextMonth() {
    if (currentMonth === 11) { setCurrentYear(y => y + 1); setCurrentMonth(0); }
    else setCurrentMonth(m => m + 1);
  }

  // Build calendar grid
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfWeek(currentYear, currentMonth);
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function getPlansForDate(dateStr) {
    return plans.filter(p => p.start_date <= dateStr && p.end_date >= dateStr);
  }

  const todayStr = formatDate(today);

  return (
    <div style={{ flex: 1, overflow: 'auto', paddingBottom: 80, background: '#0f172a' }}>
      {/* Header */}
      <div style={{ background: '#1e293b', padding: '16px 20px 12px', borderBottom: '1px solid #334155' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <button onClick={prevMonth} style={navBtnStyle}>‹</button>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>
            {currentYear}년 {currentMonth + 1}월
          </h2>
          <button onClick={nextMonth} style={navBtnStyle}>›</button>
        </div>
      </div>

      {/* Calendar */}
      <div style={{ background: '#1e293b', margin: '12px 12px 0', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        {/* Day headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: '1px solid #334155' }}>
          {DAYS_KO.map((d, i) => (
            <div key={d} style={{
              textAlign: 'center', padding: '10px 0 8px',
              fontSize: 12, fontWeight: 600,
              color: i === 0 ? '#f87171' : i === 6 ? '#60a5fa' : '#94a3b8'
            }}>{d}</div>
          ))}
        </div>

        {/* Date grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
          {cells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} style={{ minHeight: 60, borderBottom: '1px solid #1e293b' }} />;
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate;
            const dayPlans = getPlansForDate(dateStr);
            const col = idx % 7;

            return (
              <div
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                style={{
                  minHeight: 60,
                  padding: '6px 4px 4px',
                  borderBottom: '1px solid #0f172a',
                  cursor: 'pointer',
                  background: isSelected ? '#1a3a2a' : 'transparent',
                  transition: 'background 0.1s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 2 }}>
                  <span style={{
                    width: 24, height: 24,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: '50%',
                    fontSize: 13, fontWeight: isToday ? 700 : 400,
                    background: isToday ? ACCENT : 'transparent',
                    color: isToday ? '#0f172a' : col === 0 ? '#f87171' : col === 6 ? '#60a5fa' : '#cbd5e1',
                  }}>{day}</span>
                </div>
                {/* Plan dots */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center' }}>
                  {dayPlans.slice(0, 3).map(p => (
                    <div key={p.id} style={{
                      width: 6, height: 6,
                      borderRadius: '50%',
                      background: p.color,
                    }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Study Plans */}
      <div style={{ margin: '12px 12px 0', background: '#1e293b', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>📌 학습 계획</h3>
          <button onClick={() => setShowPlanForm(v => !v)} style={{
            background: ACCENT, color: '#0f172a', border: 'none',
            borderRadius: 8, padding: '4px 12px', fontSize: 13, cursor: 'pointer', fontWeight: 600
          }}>+ 추가</button>
        </div>

        {showPlanForm && (
          <div style={{ padding: '0 16px 16px', borderTop: '1px solid #334155' }}>
            <input
              placeholder="계획 제목"
              value={planForm.title}
              onChange={e => setPlanForm(f => ({ ...f, title: e.target.value }))}
              style={inputStyle}
            />
            <div style={{ display: 'flex', gap: 8, margin: '8px 0' }}>
              <input type="date" value={planForm.start_date}
                onChange={e => setPlanForm(f => ({ ...f, start_date: e.target.value }))}
                style={{ ...inputStyle, flex: 1, margin: 0 }} />
              <span style={{ alignSelf: 'center', color: '#94a3b8' }}>~</span>
              <input type="date" value={planForm.end_date}
                onChange={e => setPlanForm(f => ({ ...f, end_date: e.target.value }))}
                style={{ ...inputStyle, flex: 1, margin: 0 }} />
            </div>
            <div style={{ display: 'flex', gap: 8, margin: '8px 0' }}>
              {PLAN_COLORS.map(c => (
                <button key={c} onClick={() => setPlanForm(f => ({ ...f, color: c }))}
                  style={{
                    width: 24, height: 24, borderRadius: '50%', background: c, border: planForm.color === c ? '3px solid #f1f5f9' : 'none',
                    cursor: 'pointer', flexShrink: 0
                  }} />
              ))}
            </div>
            <button onClick={addPlan} style={{
              width: '100%', padding: '10px', background: ACCENT, color: '#0f172a',
              border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600
            }}>저장</button>
          </div>
        )}

        {plans.length === 0 ? (
          <p style={{ padding: '0 16px 16px', color: '#64748b', fontSize: 14 }}>등록된 학습 계획이 없습니다.</p>
        ) : (
          <div style={{ padding: '0 16px 16px' }}>
            {plans.map(p => (
              <div key={p.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 0', borderBottom: '1px solid #334155'
              }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{p.start_date} ~ {p.end_date}</div>
                </div>
                <button onClick={() => deletePlan(p.id)} style={delBtnStyle}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Today's Todos */}
      <div style={{ margin: '12px 12px 0', background: '#1e293b', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '14px 16px 10px' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>
            📋 {selectedDate === todayStr ? '오늘' : selectedDate} 할 일
          </h3>
        </div>

        <div style={{ padding: '0 16px 8px', display: 'flex', gap: 8 }}>
          <input
            placeholder="할 일 추가..."
            value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            style={{ ...inputStyle, flex: 1, margin: 0 }}
          />
          <button onClick={addTodo} disabled={loading} style={{
            background: ACCENT, color: '#0f172a', border: 'none',
            borderRadius: 10, padding: '10px 14px', cursor: 'pointer', fontSize: 14, fontWeight: 600
          }}>추가</button>
        </div>

        <div style={{ padding: '4px 16px 16px' }}>
          {todos.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 14 }}>할 일이 없습니다.</p>
          ) : (
            todos.map(todo => (
              <div key={todo.id} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0',
                borderBottom: '1px solid #334155'
              }}>
                <button onClick={() => toggleTodo(todo)} style={{
                  width: 22, height: 22, borderRadius: '50%',
                  border: `2px solid ${todo.completed ? ACCENT : '#475569'}`,
                  background: todo.completed ? ACCENT : 'transparent',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {todo.completed && <span style={{ color: '#0f172a', fontSize: 12 }}>✓</span>}
                </button>
                <span style={{
                  flex: 1, fontSize: 14, color: todo.completed ? '#64748b' : '#e2e8f0',
                  textDecoration: todo.completed ? 'line-through' : 'none'
                }}>{todo.title}</span>
                <button onClick={() => deleteTodo(todo.id)} style={delBtnStyle}>✕</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '10px 12px',
  border: '1px solid #334155', borderRadius: 10,
  fontSize: 14, color: '#f1f5f9',
  background: '#0f172a',
  outline: 'none', marginTop: 8,
};

const navBtnStyle = {
  background: 'none', border: 'none', cursor: 'pointer',
  fontSize: 24, color: '#94a3b8', padding: '2px 8px',
  borderRadius: 8,
};

const delBtnStyle = {
  background: 'none', border: 'none', cursor: 'pointer',
  color: '#475569', fontSize: 14, padding: 4, flexShrink: 0,
};
