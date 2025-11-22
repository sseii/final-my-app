// src/routes/reports.js
const express = require('express');
const { prisma } = require('../db/client');

const router = express.Router();

/**
 * 관계 리포트 생성
 * POST /reports/relationship
 */
router.post('/relationship', async (req, res) => {
  try {
    const {
      ownerId,
      targetId,
      originalScore,
      finalScore,
      stressScore,
      summary,
      details,
    } = req.body;

    if (!ownerId || !targetId || !summary) {
      return res.status(400).json({ message: 'ownerId, targetId, summary는 필수입니다.' });
    }

    if (ownerId === targetId) {
      return res.status(400).json({ message: '자기 자신에 대한 리포트는 생성할 수 없습니다.' });
    }

    const report = await prisma.relationshipReport.create({
      data: {
        ownerId,
        targetId,
        originalScore,
        finalScore,
        stressScore,
        summary,
        details,
      },
    });

    res.status(201).json(report);
  } catch (err) {
    console.error('관계 리포트 생성 오류', err);
    res.status(500).json({ message: '서버 오류' });
  }
});

/**
 * 특정 유저의 관계 리포트 목록 조회
 * GET /reports/relationship/user/:ownerId
 */
router.get('/relationship/user/:ownerId', async (req, res) => {
  try {
    const ownerId = Number(req.params.ownerId);

    const reports = await prisma.relationshipReport.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      include: {
        target: true,
      },
    });

    res.json(reports);
  } catch (err) {
    console.error('관계 리포트 목록 조회 오류', err);
    res.status(500).json({ message: '서버 오류' });
  }
});

/**
 * 주간 리포트 생성
 * POST /reports/weekly
 */
router.post('/weekly', async (req, res) => {
  try {
    const { ownerId, weekStart, weekEnd, summary, stats } = req.body;

    if (!ownerId || !weekStart || !weekEnd || !summary) {
      return res.status(400).json({ message: 'ownerId, weekStart, weekEnd, summary는 필수입니다.' });
    }

    const report = await prisma.weeklyReport.create({
      data: {
        ownerId,
        weekStart: new Date(weekStart),
        weekEnd: new Date(weekEnd),
        summary,
        stats,
      },
    });

    res.status(201).json(report);
  } catch (err) {
    console.error('주간 리포트 생성 오류', err);
    res.status(500).json({ message: '서버 오류' });
  }
});

/**
 * 특정 유저의 주간 리포트 목록 조회
 * GET /reports/weekly/user/:ownerId
 */
router.get('/weekly/user/:ownerId', async (req, res) => {
  try {
    const ownerId = Number(req.params.ownerId);

    const reports = await prisma.weeklyReport.findMany({
      where: { ownerId },
      orderBy: { weekStart: 'desc' },
    });

    res.json(reports);
  } catch (err) {
    console.error('주간 리포트 목록 조회 오류', err);
    res.status(500).json({ message: '서버 오류' });
  }
});

module.exports = router;
