const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'image/jpeg', 'image/png', 'image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('지원하지 않는 파일 형식입니다.'));
    }
  },
});

router.get('/', (req, res) => {
  try {
    const rows = db.prepare(
      'SELECT * FROM uploaded_files ORDER BY created_at DESC'
    ).all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '파일이 없습니다.' });
  const { file_type } = req.body;
  try {
    const result = db.prepare(
      'INSERT INTO uploaded_files (filename, original_name, file_type, file_size, mime_type) VALUES (?, ?, ?, ?, ?)'
    ).run(
      req.file.filename,
      req.file.originalname,
      file_type || 'other',
      req.file.size,
      req.file.mimetype
    );
    const row = db.prepare('SELECT * FROM uploaded_files WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM uploaded_files WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: '파일을 찾을 수 없습니다.' });
    const filePath = path.join(UPLOAD_DIR, row.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    db.prepare('DELETE FROM uploaded_files WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/download/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM uploaded_files WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: '파일을 찾을 수 없습니다.' });
    const filePath = path.join(UPLOAD_DIR, row.filename);
    res.download(filePath, row.original_name);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
