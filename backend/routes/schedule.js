const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { semester } = req.query;
  try {
    const query = semester
      ? 'SELECT * FROM timetable WHERE semester = ? ORDER BY day_of_week, start_time'
      : 'SELECT * FROM timetable ORDER BY semester, day_of_week, start_time';
    const rows = semester
      ? db.prepare(query).all(semester)
      : db.prepare(query).all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/semesters', (req, res) => {
  try {
    const rows = db.prepare(
      'SELECT DISTINCT semester FROM timetable ORDER BY semester DESC'
    ).all();
    res.json(rows.map(r => r.semester));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  const { semester, subject_name, color, day_of_week, start_time, end_time, location } = req.body;
  if (!semester || !subject_name || day_of_week === undefined || !start_time || !end_time) {
    return res.status(400).json({ error: '필수 항목이 누락되었습니다.' });
  }
  try {
    const result = db.prepare(
      'INSERT INTO timetable (semester, subject_name, color, day_of_week, start_time, end_time, location) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(semester, subject_name, color || '#4ade80', day_of_week, start_time, end_time, location || '');
    const row = db.prepare('SELECT * FROM timetable WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM timetable WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
