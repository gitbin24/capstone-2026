# 진로 기반 학습 코치 웹앱

대학생을 위한 AI 진로 코칭 + 학습 관리 앱입니다.

## 빠른 시작

### 1. API 키 설정

```bash
# backend/.env 파일 생성
cp backend/.env.example backend/.env
# backend/.env 파일에서 ANTHROPIC_API_KEY 값 수정
```

### 2. 실행

**Windows:**
```
start.bat 더블클릭
```

**수동 실행:**
```bash
# 백엔드 (터미널 1)
cd backend
npm install
node server.js

# 프론트엔드 (터미널 2)
cd frontend
npm install
npm run dev
```

### 3. 접속

브라우저에서 **http://localhost:5173** 접속

---

## 기능

| 화면 | 기능 |
|------|------|
| 🏠 홈 | 월별 캘린더, 학습 계획 등록, 오늘 할 일 관리 |
| 💬 챗봇 | Claude AI 진로 코칭 대화 (스트리밍) |
| 📅 시간표 | 학기별 시간표 등록 및 조회 |
| 👤 마이페이지 | 이름, 학과, 진로 목표 설정 |
| 📁 파일 | 강의계획서, 성적표 등 파일 업로드 |

## 기술 스택

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Database**: SQLite (node:sqlite 내장)
- **AI**: Anthropic Claude claude-opus-4-7 API (스트리밍)
