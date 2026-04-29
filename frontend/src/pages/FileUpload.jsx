import React, { useState, useEffect, useRef } from 'react';
import { api, formatFileSize } from '../api';

const ACCENT = '#4ade80';

const FILE_TYPES = [
  { value: 'syllabus', label: '📄 강의계획서', color: '#60a5fa' },
  { value: 'transcript', label: '📊 성적표', color: '#f472b6' },
  { value: 'report', label: '📝 과제/리포트', color: '#fb923c' },
  { value: 'other', label: '📎 기타', color: '#a78bfa' },
];

function getMimeIcon(mime) {
  if (mime.includes('pdf')) return '📕';
  if (mime.includes('word') || mime.includes('document')) return '📘';
  if (mime.includes('excel') || mime.includes('spreadsheet')) return '📗';
  if (mime.includes('image')) return '🖼️';
  if (mime.includes('text')) return '📄';
  return '📎';
}

function getTypeLabel(type) {
  return FILE_TYPES.find(t => t.value === type)?.label || '📎 기타';
}

function getTypeColor(type) {
  return FILE_TYPES.find(t => t.value === type)?.color || '#a78bfa';
}

export default function FileUpload() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedType, setSelectedType] = useState('syllabus');
  const [filter, setFilter] = useState('all');
  const [progress, setProgress] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => { loadFiles(); }, []);

  async function loadFiles() {
    try { setFiles(await api.getFiles()); } catch {}
  }

  async function handleUpload(fileList) {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setProgress('업로드 중...');

    for (const file of Array.from(fileList)) {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('file_type', selectedType);
      try {
        const uploaded = await api.uploadFile(fd);
        setFiles(prev => [uploaded, ...prev]);
      } catch (e) {
        alert(`${file.name} 업로드 실패: ${e.message}`);
      }
    }

    setUploading(false);
    setProgress(null);
  }

  async function handleDelete(id) {
    if (!window.confirm('파일을 삭제하시겠습니까?')) return;
    try {
      await api.deleteFile(id);
      setFiles(prev => prev.filter(f => f.id !== id));
    } catch (e) { alert(e.message); }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  }

  const filtered = filter === 'all' ? files : files.filter(f => f.file_type === filter);

  const stats = FILE_TYPES.map(t => ({
    ...t,
    count: files.filter(f => f.file_type === t.value).length,
  }));

  return (
    <div style={{ flex: 1, overflow: 'auto', paddingBottom: 80, background: '#0f172a' }}>
      {/* Header */}
      <div style={{ background: '#1e293b', padding: '16px 16px 12px', borderBottom: '1px solid #334155' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 12 }}>📁 파일 업로드</h2>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {stats.map(s => (
            <div key={s.value} style={{
              flexShrink: 0,
              background: '#0f172a',
              borderRadius: 10,
              padding: '8px 12px',
              textAlign: 'center',
              border: '1px solid #334155',
              minWidth: 70,
            }}>
              <div style={{ fontSize: 18, marginBottom: 2 }}>{s.label.split(' ')[0]}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.count}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>
                {s.label.split(' ').slice(1).join(' ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upload area */}
      <div style={{ margin: '12px 12px 0', background: '#1e293b', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '14px 16px' }}>
          <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 10 }}>파일 종류 선택</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {FILE_TYPES.map(t => (
              <button key={t.value} onClick={() => setSelectedType(t.value)}
                style={{
                  padding: '7px 14px', borderRadius: 20, fontSize: 13,
                  border: selectedType === t.value ? 'none' : '1px solid #334155',
                  background: selectedType === t.value ? t.color : '#0f172a',
                  color: selectedType === t.value ? '#fff' : '#94a3b8',
                  cursor: 'pointer', fontWeight: selectedType === t.value ? 600 : 400,
                }}>{t.label}</button>
            ))}
          </div>

          {/* Drop zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragOver ? ACCENT : '#334155'}`,
              borderRadius: 14,
              padding: '32px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragOver ? '#0f2a1a' : '#0f172a',
              transition: 'all 0.2s',
            }}
          >
            {uploading ? (
              <div>
                <div style={{ fontSize: 36, marginBottom: 8 }}>⏳</div>
                <p style={{ color: '#4ade80', fontWeight: 600, fontSize: 15 }}>{progress}</p>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 40, marginBottom: 10 }}>📤</div>
                <p style={{ fontSize: 15, fontWeight: 600, color: '#cbd5e1', marginBottom: 4 }}>
                  파일을 여기에 드래그하거나 클릭하여 업로드
                </p>
                <p style={{ fontSize: 13, color: '#64748b' }}>
                  PDF, Word, Excel, 이미지 (최대 20MB)
                </p>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={e => handleUpload(e.target.files)}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.txt"
          />
        </div>
      </div>

      {/* File list */}
      <div style={{ margin: '12px 12px 0', background: '#1e293b', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>업로드된 파일</h3>
          <span style={{ fontSize: 13, color: '#64748b' }}>총 {filtered.length}개</span>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #334155', paddingInline: 16 }}>
          {[{ value: 'all', label: '전체' }, ...FILE_TYPES.map(t => ({ value: t.value, label: t.label.split(' ').slice(1).join(' ') }))].map(f => (
            <button key={f.value} onClick={() => setFilter(f.value)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '8px 10px', fontSize: 13,
              color: filter === f.value ? ACCENT : '#64748b',
              fontWeight: filter === f.value ? 700 : 400,
              borderBottom: filter === f.value ? `2px solid ${ACCENT}` : '2px solid transparent',
              marginBottom: -1, whiteSpace: 'nowrap',
            }}>{f.label}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📂</div>
            <p style={{ fontSize: 14 }}>업로드된 파일이 없습니다</p>
          </div>
        ) : (
          <div style={{ padding: '8px 0' }}>
            {filtered.map(file => (
              <div key={file.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 16px',
                borderBottom: '1px solid #334155',
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: `${getTypeColor(file.file_type)}25`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, flexShrink: 0,
                }}>{getMimeIcon(file.mime_type || '')}</div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 14, fontWeight: 600, color: '#e2e8f0',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{file.original_name}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 3, alignItems: 'center' }}>
                    <span style={{
                      fontSize: 11, padding: '2px 8px', borderRadius: 10,
                      background: `${getTypeColor(file.file_type)}25`,
                      color: getTypeColor(file.file_type), fontWeight: 600,
                    }}>
                      {FILE_TYPES.find(t => t.value === file.file_type)?.label.split(' ').slice(1).join(' ') || '기타'}
                    </span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>{formatFileSize(file.file_size || 0)}</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>{file.created_at?.slice(0, 10)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <a href={`/api/files/download/${file.id}`} download style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: '#0f2a1a', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, textDecoration: 'none',
                    color: ACCENT,
                  }}>⬇</a>
                  <button onClick={() => handleDelete(file.id)} style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: '#2a0f0f', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, color: '#f87171',
                  }}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
