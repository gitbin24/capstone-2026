const express = require('express');
const router = express.Router();
const db = require('../database');

// Study Plans
router.get('/plans', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM study_plans ORDER BY start_date').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/plans', (req, res) => {
  const { title, start_date, end_date, color } = req.body;
  if (!title || !start_date || !end_date) {
    return res.status(400).json({ error: '필수 항목이 누락되었습니다.' });
  }
  try {
    const result = db.prepare(
      'INSERT INTO study_plans (title, start_date, end_date, color) VALUES (?, ?, ?, ?)'
    ).run(title, start_date, end_date, color || '#4ade80');
    const row = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/plans/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM study_plans WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Todos
router.get('/todos', (req, res) => {
  const { date } = req.query;
  try {
    const rows = date
      ? db.prepare('SELECT * FROM todos WHERE date = ? ORDER BY created_at').all(date)
      : db.prepare('SELECT * FROM todos ORDER BY date, created_at').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/todos', (req, res) => {
  const { title, date, subject } = req.body;
  if (!title || !date) {
    return res.status(400).json({ error: '필수 항목이 누락되었습니다.' });
  }
  try {
    const result = db.prepare(
      'INSERT INTO todos (title, date, subject) VALUES (?, ?, ?)'
    ).run(title, date, subject || '');
    const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/todos/:id', (req, res) => {
  const { completed, title } = req.body;
  try {
    const updates = [];
    const params = [];
    if (completed !== undefined) { updates.push('completed = ?'); params.push(completed ? 1 : 0); }
    if (title !== undefined) { updates.push('title = ?'); params.push(title); }
    if (updates.length === 0) return res.status(400).json({ error: '변경 사항이 없습니다.' });
    params.push(req.params.id);
    db.prepare(`UPDATE todos SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/todos/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
