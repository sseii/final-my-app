// src/routes/friends.js
const express = require('express');
const { prisma } = require('../db/client');

const router = express.Router();

/**
 * 친구 요청 보내기
 * POST /friends/request
 * body: { userId: number, friendId: number }
 */
router.post('/request', async (req, res) => {
  try {
    const { userId, friendId } = req.body;

    if (!userId || !friendId) {
      return res.status(400).json({ message: 'userId, friendId가 필요합니다.' });
    }

    if (userId === friendId) {
      return res.status(400).json({ message: '자기 자신에게는 친구 요청을 보낼 수 없습니다.' });
    }

    // 유저 존재 확인
    const [user, friend] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.user.findUnique({ where: { id: friendId } }),
    ]);

    if (!user || !friend) {
      return res.status(404).json({ message: 'userId 또는 friendId에 해당하는 유저가 없습니다.' });
    }

    // 이미 친구거나 요청이 있는지 확인 (양방향)
    const exists = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId, friendId },
          { userId: friendId, friendId: userId },
        ],
      },
    });

    if (exists) {
      return res.status(400).json({ message: '이미 친구 관계 또는 친구 요청이 존재합니다.' });
    }

    const friendship = await prisma.friendship.create({
      data: {
        userId,
        friendId,
        status: 'PENDING',
      },
    });

    return res.status(201).json(friendship);
  } catch (err) {
    console.error('친구 요청 오류', err);
    return res.status(500).json({ message: '서버 오류' });
  }
});

/**
 * 친구 수락
 * POST /friends/accept
 * body: { friendshipId: number }
 * (추후에는 userId + friendId 기반으로 바꿔도 됨)
 */
router.post('/accept', async (req, res) => {
  try {
    const { friendshipId } = req.body;

    if (!friendshipId) {
      return res.status(400).json({ message: 'friendshipId가 필요합니다.' });
    }

    const friendship = await prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: 'ACCEPTED' },
    });

    return res.json(friendship);
  } catch (err) {
    console.error('친구 수락 오류', err);
    return res.status(500).json({ message: '서버 오류' });
  }
});

/**
 * 친구 목록 조회
 * GET /friends/list/:userId
 * → status가 ACCEPTED인 친구들만 반환
 */
router.get('/list/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    const friendships = await prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [
          { userId },
          { friendId: userId },
        ],
      },
      include: {
        user: true,
        friend: true,
      },
    });

    // userId 기준에서 "상대방"만 추려내기
    const friends = friendships.map((f) =>
      f.userId === userId ? f.friend : f.user
    );

    return res.json(friends);
  } catch (err) {
    console.error('친구 목록 조회 오류', err);
    return res.status(500).json({ message: '서버 오류' });
  }
});

// ⭐ 수동 친구 등록
// POST /friends/manual
// body: { ownerId, name, nickname?, gender?, birthdate?, memo? }
router.post('/manual', async (req, res) => {
  try {
    const { ownerId, name, nickname, gender, birthdate, memo } = req.body;

    if (!ownerId || !name) {
      return res.status(400).json({ message: 'ownerId와 name은 필수입니다.' });
    }

    // owner(등록한 회원) 존재 확인
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) {
      return res.status(404).json({ message: 'ownerId에 해당하는 유저가 없습니다.' });
    }

    const manualFriend = await prisma.manualFriend.create({
      data: {
        ownerId,
        name,
        nickname: nickname || null,
        gender: gender || null,
        birthdate: birthdate || null,
        memo: memo || null,
      },
    });

    return res.status(201).json(manualFriend);
  } catch (err) {
    console.error('수동 친구 등록 오류', err);
    return res.status(500).json({ message: '서버 오류' });
  }
});

// ⭐ 수동 친구 목록 조회
// GET /friends/manual/:ownerId
router.get('/manual/:ownerId', async (req, res) => {
  try {
    const ownerId = Number(req.params.ownerId);

    const manualFriends = await prisma.manualFriend.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(manualFriends);
  } catch (err) {
    console.error('수동 친구 목록 조회 오류', err);
    return res.status(500).json({ message: '서버 오류' });
  }
});

// ⭐ 수동 친구 삭제
// DELETE /friends/manual/:id
router.delete('/manual/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.manualFriend.delete({ where: { id } });

    return res.status(204).send(); // 내용 없는 성공
  } catch (err) {
    console.error('수동 친구 삭제 오류', err);
    return res.status(500).json({ message: '서버 오류' });
  }
});

module.exports = router;