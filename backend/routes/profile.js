const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(profile || { id: 1, name: '', department: '', career_goal: '' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/', (req, res) => {
  const { name, department, career_goal } = req.body;
  try {
    db.prepare(
      'UPDATE profile SET name = ?, department = ?, career_goal = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1'
    ).run(name || '', department || '', career_goal || '');
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
