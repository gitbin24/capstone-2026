import React, { useState, useEffect } from 'react';
import { api } from '../api';

const ACCENT = '#4ade80';
const DAYS = ['월', '화', '수', '목', '금', '토'];
const DAY_FULL = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

const COLORS = [
  '#4ade80', '#60a5fa', '#f472b6', '#fb923c',
  '#a78bfa', '#34d399', '#f87171', '#fbbf24',
  '#06b6d4', '#e879f9',
];

const TIMES = [];
for (let h = 9; h <= 21; h++) {
  TIMES.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 21) TIMES.push(`${String(h).padStart(2, '0')}:30`);
}

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function getCurrentSemester() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  return month >= 3 && month <= 8 ? `${year}-1` : `${year}-2`;
}

export default function Timetable() {
  const [semester, setSemester] = useState(getCurrentSemester());
  const [semesters, setSemesters] = useState([getCurrentSemester()]);
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    subject_name: '', color: COLORS[0], day_of_week: 0,
    start_time: '09:00', end_time: '10:30', location: '',
  });

  useEffect(() => {
    loadSemesters();
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [semester]);

  async function loadSemesters() {
    try {
      const list = await api.getSemesters();
      const current = getCurrentSemester();
      const all = list.includes(current) ? list : [current, ...list];
      setSemesters(all);
    } catch {}
  }

  async function loadSubjects() {
    try { setSubjects(await api.getSchedule(semester)); } catch {}
  }

  async function addSubject() {
    if (!form.subject_name.trim()) return;
    try {
      await api.addSchedule({ ...form, semester });
      await loadSubjects();
      if (!semesters.includes(semester)) {
        setSemesters(prev => [semester, ...prev]);
      }
      setShowModal(false);
      setForm({ subject_name: '', color: COLORS[0], day_of_week: 0, start_time: '09:00', end_time: '10:30', location: '' });
    } catch (e) { alert(e.message); }
  }

  async function deleteSubject(id) {
    if (!window.confirm('삭제하시겠습니까?')) return;
    try {
      await api.deleteSchedule(id);
      setSubjects(prev => prev.filter(s => s.id !== id));
    } catch {}
  }

  // Build grid: timeIndex -> dayIndex -> subject
  const BASE_MIN = 9 * 60;
  const SLOT_HEIGHT = 44; // px per 30 minutes

  // For each day, sort subjects by start time
  const subjectsByDay = Array.from({ length: 6 }, (_, d) =>
    subjects.filter(s => s.day_of_week === d).sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time))
  );

  const totalHeight = TIMES.length * (SLOT_HEIGHT / 2);

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#0f172a' }}>
      {/* Header */}
      <div style={{ background: '#1e293b', padding: '14px 16px 12px', borderBottom: '1px solid #334155', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>📅 시간표</h2>
          <button onClick={() => setShowModal(true)} style={{
            background: ACCENT, color: '#0f172a', border: 'none',
            borderRadius: 10, padding: '7px 16px', fontSize: 14, cursor: 'pointer', fontWeight: 600,
          }}>+ 과목 추가</button>
        </div>

        {/* Semester selector */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {semesters.map(s => (
            <button key={s} onClick={() => setSemester(s)} style={{
              flexShrink: 0,
              padding: '6px 14px', borderRadius: 20,
              border: semester === s ? 'none' : '1px solid #334155',
              background: semester === s ? ACCENT : '#0f172a',
              color: semester === s ? '#0f172a' : '#94a3b8',
              fontSize: 13, cursor: 'pointer', fontWeight: semester === s ? 600 : 400,
            }}>{s}</button>
          ))}
          {/* New semester input */}
          <input
            placeholder="새 학기 (예: 2025-1)"
            style={{
              flexShrink: 0, padding: '6px 12px', borderRadius: 20,
              border: '1px dashed #475569', fontSize: 13, color: '#cbd5e1',
              outline: 'none', width: 150, background: '#0f172a',
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                const val = e.target.value.trim();
                if (!semesters.includes(val)) setSemesters(prev => [...prev, val]);
                setSemester(val);
                e.target.value = '';
              }
            }}
          />
        </div>
      </div>

      {/* Timetable grid */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        <div style={{ display: 'flex', minWidth: 500 }}>
          {/* Time column */}
          <div style={{ width: 46, flexShrink: 0, borderRight: '1px solid #334155', background: '#1e293b' }}>
            <div style={{ height: 36, borderBottom: '1px solid #334155' }} />
            {TIMES.filter((_, i) => i % 2 === 0).map(t => (
              <div key={t} style={{
                height: SLOT_HEIGHT,
                display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end',
                paddingRight: 6, paddingTop: 4,
                borderBottom: '1px solid #1e293b',
                fontSize: 11, color: '#64748b',
              }}>{t}</div>
            ))}
          </div>

          {/* Day columns */}
          {DAYS.map((day, dayIdx) => (
            <div key={day} style={{ flex: 1, borderRight: '1px solid #334155', minWidth: 0 }}>
              {/* Day header */}
              <div style={{
                height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: '#cbd5e1',
                borderBottom: '1px solid #334155', background: '#1e293b',
                position: 'sticky', top: 0, zIndex: 2,
              }}>{day}</div>

              {/* Grid cells + subjects */}
              <div style={{ position: 'relative', height: SLOT_HEIGHT * 13 }}>
                {/* Background lines */}
                {Array.from({ length: 13 }, (_, i) => (
                  <div key={i} style={{
                    position: 'absolute', top: i * SLOT_HEIGHT, left: 0, right: 0,
                    height: SLOT_HEIGHT, borderBottom: '1px solid #1a2332',
                    background: i % 2 === 0 ? '#0f172a' : '#111827',
                  }} />
                ))}
                {/* Half-hour lines */}
                {Array.from({ length: 12 }, (_, i) => (
                  <div key={`h${i}`} style={{
                    position: 'absolute', top: i * SLOT_HEIGHT + SLOT_HEIGHT / 2, left: 0, right: 0,
                    height: 1, background: '#1e293b',
                  }} />
                ))}

                {/* Subject blocks */}
                {subjectsByDay[dayIdx].map(s => {
                  const startMin = timeToMinutes(s.start_time);
                  const endMin = timeToMinutes(s.end_time);
                  const top = ((startMin - BASE_MIN) / 30) * (SLOT_HEIGHT / 2);
                  const height = Math.max(((endMin - startMin) / 30) * (SLOT_HEIGHT / 2), 20);

                  return (
                    <div
                      key={s.id}
                      onClick={() => deleteSubject(s.id)}
                      title={`${s.subject_name}\n${s.start_time}~${s.end_time}${s.location ? '\n' + s.location : ''}\n(클릭하여 삭제)`}
                      style={{
                        position: 'absolute',
                        top: top + 2,
                        left: 2, right: 2,
                        height: height - 4,
                        background: s.color,
                        borderRadius: 8,
                        padding: '4px 6px',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        zIndex: 1,
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.subject_name}
                      </div>
                      {height > 32 && (
                        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.85)', lineHeight: 1.2 }}>
                          {s.start_time}~{s.end_time}
                        </div>
                      )}
                      {height > 50 && s.location && (
                        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>📍{s.location}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      {subjects.length > 0 && (
        <div style={{ background: '#1e293b', borderTop: '1px solid #334155', padding: '8px 16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[...new Map(subjects.map(s => [s.subject_name, s])).values()].map(s => (
              <div key={s.subject_name} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} />
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{s.subject_name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'flex-end', zIndex: 200,
        }} onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div style={{
            background: '#1e293b', width: '100%', borderRadius: '20px 20px 0 0',
            padding: '20px 20px 40px', maxHeight: '85vh', overflow: 'auto',
            border: '1px solid #334155',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#f1f5f9' }}>과목 추가</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            <label style={labelStyle}>과목명</label>
            <input
              value={form.subject_name}
              onChange={e => setForm(f => ({ ...f, subject_name: e.target.value }))}
              placeholder="예: 데이터구조론"
              style={modalInputStyle}
            />

            <label style={labelStyle}>요일</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {DAYS.map((d, i) => (
                <button key={d} onClick={() => setForm(f => ({ ...f, day_of_week: i }))}
                  style={{
                    flex: 1, padding: '8px 0', borderRadius: 10,
                    border: form.day_of_week === i ? 'none' : '1px solid #334155',
                    background: form.day_of_week === i ? ACCENT : '#0f172a',
                    color: form.day_of_week === i ? '#0f172a' : '#94a3b8',
                    fontWeight: form.day_of_week === i ? 700 : 400,
                    cursor: 'pointer', fontSize: 14,
                  }}>{d}</button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>시작 시간</label>
                <select value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} style={modalInputStyle}>
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>종료 시간</label>
                <select value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} style={modalInputStyle}>
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <label style={labelStyle}>강의실</label>
            <input
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder="예: 공학관 201호"
              style={modalInputStyle}
            />

            <label style={labelStyle}>색상</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  style={{
                    width: 32, height: 32, borderRadius: '50%', background: c,
                    border: form.color === c ? '3px solid #f1f5f9' : '3px solid transparent',
                    cursor: 'pointer',
                  }} />
              ))}
            </div>

            <button onClick={addSubject} style={{
              width: '100%', padding: 14, background: ACCENT, color: '#0f172a',
              border: 'none', borderRadius: 14, fontSize: 16, cursor: 'pointer', fontWeight: 700,
            }}>저장</button>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = { fontSize: 13, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 };
const modalInputStyle = {
  width: '100%', padding: '10px 12px',
  border: '1px solid #334155', borderRadius: 10,
  fontSize: 14, color: '#f1f5f9', outline: 'none',
  marginBottom: 16, background: '#0f172a',
  appearance: 'auto',
};
