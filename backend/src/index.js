// src/index.js
const express = require('express');
const cors = require('cors');

const authRouter = require('./routes/auth');
const friendsRouter = require('./routes/friends');
const reportsRouter = require('./routes/reports');

const app = express();
app.use(cors());
app.use(express.json());

// 라우트 등록
app.use('/auth', authRouter);
app.use('/friends', friendsRouter);
app.use('/reports', reportsRouter);

const PORT = 4000;
// 0.0.0.0으로 바인딩하여 모든 네트워크 인터페이스에서 접근 가능하도록 설정
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
  console.log(`Access from network: http://<your-ip>:${PORT}`);
});
