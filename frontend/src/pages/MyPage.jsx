import React, { useState, useEffect } from 'react';
import { api } from '../api';

const ACCENT = '#4ade80';

const CAREER_PRESETS = [
  '소프트웨어 엔지니어', '데이터 사이언티스트', 'UX/UI 디자이너',
  '프로덕트 매니저', '대학원 진학', '공무원', '경영 컨설턴트',
  '의사/약사', '교사/교수', '스타트업 창업',
];

function Avatar({ name }) {
  const initials = name ? name.slice(0, 2) : '?';
  return (
    <div style={{
      width: 80, height: 80,
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 28, fontWeight: 700, color: '#fff',
      boxShadow: '0 4px 16px rgba(74,222,128,0.4)',
      margin: '0 auto',
    }}>
      {initials}
    </div>
  );
}

export default function MyPage() {
  const [profile, setProfile] = useState({ name: '', department: '', career_goal: '' });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', department: '', career_goal: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const p = await api.getProfile();
      setProfile(p);
      setForm(p);
    } catch {}
  }

  async function saveProfile() {
    try {
      const updated = await api.updateProfile(form);
      setProfile(updated);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { alert(e.message); }
  }

  const isEmpty = !profile.name && !profile.department && !profile.career_goal;

  return (
    <div style={{ flex: 1, overflow: 'auto', paddingBottom: 80, background: '#0f172a' }}>
      {/* Profile card */}
      <div style={{ background: '#1e293b', marginBottom: 12 }}>
        <div style={{
          background: 'linear-gradient(135deg, #0f2a1a 0%, #0a2d1f 100%)',
          padding: '32px 20px 24px',
          textAlign: 'center',
        }}>
          <Avatar name={profile.name} />
          {profile.name ? (
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginTop: 12 }}>{profile.name}</h2>
          ) : (
            <h2 style={{ fontSize: 16, fontWeight: 600, color: '#64748b', marginTop: 12 }}>이름을 설정해주세요</h2>
          )}
          {profile.department && (
            <p style={{ color: '#94a3b8', fontSize: 14, marginTop: 4 }}>📚 {profile.department}</p>
          )}
          {profile.career_goal && (
            <div style={{
              display: 'inline-block',
              marginTop: 8,
              background: '#1e293b',
              borderRadius: 20,
              padding: '4px 14px',
              fontSize: 13,
              color: '#4ade80',
              fontWeight: 600,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}>🎯 {profile.career_goal}</div>
          )}
        </div>
      </div>

      {/* Info section */}
      <div style={{ background: '#1e293b', margin: '0 12px 12px', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 16px 12px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9' }}>내 정보</h3>
          {!editing && (
            <button onClick={() => { setEditing(true); setForm(profile); }} style={{
              background: '#0f2a1a', color: ACCENT, border: `1px solid ${ACCENT}`,
              borderRadius: 8, padding: '6px 14px', fontSize: 13, cursor: 'pointer', fontWeight: 600,
            }}>수정</button>
          )}
        </div>

        {editing ? (
          <div style={{ padding: '0 16px 16px' }}>
            <label style={labelStyle}>이름</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="이름을 입력하세요"
              style={inputStyle}
            />

            <label style={labelStyle}>학과 / 전공</label>
            <input
              value={form.department}
              onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
              placeholder="예: 컴퓨터공학과 3학년"
              style={inputStyle}
            />

            <label style={labelStyle}>진로 목표</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              {CAREER_PRESETS.map(c => (
                <button
                  key={c}
                  onClick={() => setForm(f => ({ ...f, career_goal: c }))}
                  style={{
                    padding: '6px 12px', borderRadius: 20,
                    border: form.career_goal === c ? 'none' : '1px solid #334155',
                    background: form.career_goal === c ? ACCENT : '#0f172a',
                    color: form.career_goal === c ? '#0f172a' : '#94a3b8',
                    fontSize: 12, cursor: 'pointer',
                    fontWeight: form.career_goal === c ? 600 : 400,
                  }}
                >{c}</button>
              ))}
            </div>
            <input
              value={form.career_goal}
              onChange={e => setForm(f => ({ ...f, career_goal: e.target.value }))}
              placeholder="직접 입력 또는 위에서 선택"
              style={inputStyle}
            />

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button onClick={() => setEditing(false)} style={{
                flex: 1, padding: 12, background: '#334155', color: '#cbd5e1',
                border: 'none', borderRadius: 12, fontSize: 14, cursor: 'pointer', fontWeight: 600,
              }}>취소</button>
              <button onClick={saveProfile} style={{
                flex: 2, padding: 12, background: ACCENT, color: '#0f172a',
                border: 'none', borderRadius: 12, fontSize: 14, cursor: 'pointer', fontWeight: 700,
              }}>저장</button>
            </div>
          </div>
        ) : (
          <div style={{ padding: '0 16px 16px' }}>
            {isEmpty ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: '#64748b' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>👤</div>
                <p style={{ fontSize: 14 }}>프로필 정보를 입력하면<br />AI가 더 맞춤화된 조언을 제공합니다</p>
                <button onClick={() => setEditing(true)} style={{
                  marginTop: 12, background: ACCENT, color: '#0f172a', border: 'none',
                  borderRadius: 10, padding: '10px 24px', fontSize: 14, cursor: 'pointer', fontWeight: 600,
                }}>프로필 설정하기</button>
              </div>
            ) : (
              <>
                <InfoRow icon="📝" label="이름" value={profile.name || '-'} />
                <InfoRow icon="📚" label="학과/전공" value={profile.department || '-'} />
                <InfoRow icon="🎯" label="진로 목표" value={profile.career_goal || '-'} />
              </>
            )}
          </div>
        )}
      </div>

      {/* Tips */}
      <div style={{ margin: '0 12px', background: '#1e293b', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '14px 16px' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 12 }}>💡 오늘의 진로 팁</h3>
          {[
            '매일 30분씩 관심 분야 관련 책을 읽어보세요',
            '링크드인 프로필을 완성하고 네트워크를 쌓아가세요',
            '방학을 활용해 인턴십이나 현장 실습을 경험해보세요',
            '진로 관련 커뮤니티나 동아리 활동에 참여해보세요',
          ].map((tip, i) => (
            <div key={i} style={{
              display: 'flex', gap: 10, padding: '10px 0',
              borderBottom: i < 3 ? '1px solid #334155' : 'none',
              alignItems: 'flex-start',
            }}>
              <span style={{ color: ACCENT, fontSize: 16, flexShrink: 0 }}>✓</span>
              <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.5 }}>{tip}</p>
            </div>
          ))}
        </div>
      </div>

      {saved && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: '#1e293b', color: '#f1f5f9', padding: '10px 20px',
          borderRadius: 20, fontSize: 14, zIndex: 999,
          boxShadow: '0 4px 16px rgba(0,0,0,0.5)', border: '1px solid #334155',
        }}>✓ 저장되었습니다</div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid #334155' }}>
      <span style={{ fontSize: 16, width: 20, flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 14, color: '#e2e8f0', fontWeight: 500 }}>{value}</div>
      </div>
    </div>
  );
}

const labelStyle = { fontSize: 13, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 };
const inputStyle = {
  width: '100%', padding: '10px 12px',
  border: '1px solid #334155', borderRadius: 10,
  fontSize: 14, color: '#f1f5f9', outline: 'none',
  marginBottom: 14, background: '#0f172a',
};
