import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

function parseDateOfBirth(value) {
  if (value === null || value === undefined || value === '') return null;

  let isoDate;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    isoDate = value;
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [day, month, year] = value.split('/');
    isoDate = `${year}-${month}-${day}`;
  } else {
    return undefined;
  }

  const date = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) {
    return undefined;
  }
  return date;
}

router.get('/', requireAuth, requireRole(['student', 'faculty', 'admin', 'parent']), async (req, res) => {
  try {
    if (req.user.role === 'student') {
      const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user.id } });
      return res.json(profile || {});
    }
    // For non-student roles, return basic user info
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, email: true, role: true } });
    return res.json(user || {});
  } catch (e) {
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/update', requireAuth, requireRole(['student']), async (req, res) => {
  try {
    console.log("Update request body:", req.body);  // 👈 log the incoming data
    console.log("User ID:", req.user.id);           // 👈 log the logged in user

    const { name, college, department, year, dob, additional_details } = req.body || {};
    const parsedDob = parseDateOfBirth(dob);
    if (parsedDob === undefined) {
      return res.status(400).json({ error: 'Invalid date of birth. Use YYYY-MM-DD.' });
    }

    const existing = await prisma.studentProfile.findUnique({ where: { userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Profile not found' });

    const updated = await prisma.studentProfile.update({
      where: { id: existing.id },
      data: { name, college, department, year, dob: parsedDob, additional_details },
    });

    return res.json(updated);
  } catch (e) {
    console.error("Update profile error:", e);   // 👈 show full error in terminal
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});


export default router;


