// src/routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const { prisma } = require('../db/client');

const router = express.Router();

// 회원가입
router.post('/register', async (req, res) => {
  try {
    const { email, password, nickname, birthdate, gender } = req.body;

    if (!email || !password || !nickname) {
      return res.status(400).json({ message: 'email, password, nickname은 필수입니다.' });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({ message: '이미 가입된 이메일입니다.' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        nickname,
        birthdate: birthdate || null,
        gender: gender || null,
      },
    });

    res.status(201).json({
      id: user.id,
      email: user.email,
      nickname: user.nickname,
    });
  } catch (err) {
    console.error('회원가입 오류', err);
    res.status(500).json({ message: '서버 오류' });
  }
});

module.exports = router;
