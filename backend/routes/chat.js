const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const db = require('../database');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT_BASE = `당신은 대학생을 위한 친근하고 전문적인 진로 코칭 AI 어시스턴트입니다.

주요 역할:
1. 진로 탐색 및 목표 설정 지원
2. 학습 계획 및 시간 관리 조언
3. 취업/대학원 준비 전략 제공
4. 학과 연계 진출 분야 안내
5. 자기계발 및 스펙 관리 방법 제안
6. 면접, 자기소개서 작성 도움

대화 원칙:
- 항상 따뜻하고 격려하는 톤 유지
- 구체적이고 실행 가능한 조언 제공
- 학생의 상황을 고려한 맞춤형 답변
- 한국어로 대화
- 필요시 단계별 계획 제시`;

router.get('/history', (req, res) => {
  try {
    const messages = db.prepare(
      'SELECT role, content, created_at FROM chat_messages ORDER BY created_at ASC LIMIT 100'
    ).all();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/history', (req, res) => {
  try {
    db.prepare('DELETE FROM chat_messages').run();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stream', async (req, res) => {
  const { message, history } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: '메시지가 필요합니다.' });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();

  let systemPrompt = SYSTEM_PROMPT_BASE;
  if (profile) {
    const profileInfo = [];
    if (profile.name) profileInfo.push(`학생 이름: ${profile.name}`);
    if (profile.department) profileInfo.push(`전공/학과: ${profile.department}`);
    if (profile.career_goal) profileInfo.push(`진로 목표: ${profile.career_goal}`);
    if (profileInfo.length > 0) {
      systemPrompt += `\n\n학생 정보:\n${profileInfo.join('\n')}`;
    }
  }

  const apiMessages = Array.isArray(history)
    ? history.slice(-20).map(m => ({ role: m.role, content: m.content }))
    : [];
  apiMessages.push({ role: 'user', content: message });

  let fullResponse = '';

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: apiMessages,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        fullResponse += event.delta.text;
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();

    // Persist both messages
    const insert = db.prepare('INSERT INTO chat_messages (role, content) VALUES (?, ?)');
    insert.run('user', message);
    insert.run('assistant', fullResponse);
  } catch (err) {
    console.error('Claude API error:', err.message);
    res.write(`data: ${JSON.stringify({ error: '응답 생성 중 오류가 발생했습니다.' })}\n\n`);
    res.end();
  }
});

module.exports = router;
