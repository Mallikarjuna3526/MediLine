const express = require('express');
const prisma = require('../config/db');
const { authenticate, authorize, requireApprovedDoctor } = require('../middleware/auth');
const { scheduleValidation } = require('../validators');
const { validationResult } = require('express-validator');
const { formatResponse } = require('../utils/helpers');

const router = express.Router();

// GET /api/doctors - List approved doctors
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { department, specialization, search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { status: 'APPROVED' };

    if (department) where.departmentId = department;
    if (specialization) where.specialization = { contains: specialization, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { specialization: { contains: search, mode: 'insensitive' } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [doctors, total] = await Promise.all([
      prisma.doctor.findMany({
        where,
        include: {
          user: { select: { id: true, firstName: true, lastName: true, avatar: true, email: true, phone: true } },
          department: { select: { id: true, name: true } },
          _count: { select: { appointments: true } },
        },
        orderBy: { rating: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.doctor.count({ where }),
    ]);

    res.json(formatResponse({ doctors }, 'Success', {
      total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)),
    }));
  } catch (err) {
    next(err);
  }
});

// ─── Schedule routes (MUST be before /:id to avoid matching "schedule" as an ID) ───

// GET /api/doctors/schedule/me - Get my schedule
router.get('/schedule/me', authenticate, authorize('DOCTOR'), async (req, res, next) => {
  try {
    const schedules = await prisma.doctorSchedule.findMany({
      where: { doctorId: req.user.doctor.id },
      orderBy: { dayOfWeek: 'asc' },
    });
    res.json(formatResponse({ schedules }));
  } catch (err) {
    next(err);
  }
});

// POST /api/doctors/schedule - Create/update schedule
router.post('/schedule', authenticate, authorize('DOCTOR'), requireApprovedDoctor, scheduleValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { dayOfWeek, startTime, endTime, slotDuration } = req.body;
    const doctorId = req.user.doctor.id;

    const schedule = await prisma.doctorSchedule.upsert({
      where: { doctorId_dayOfWeek: { doctorId, dayOfWeek } },
      update: { startTime, endTime, slotDuration: slotDuration || 30, isActive: true },
      create: { doctorId, dayOfWeek, startTime, endTime, slotDuration: slotDuration || 30 },
    });

    res.json(formatResponse({ schedule }, 'Schedule updated successfully.'));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/doctors/schedule/:dayOfWeek - Remove schedule day
router.delete('/schedule/:dayOfWeek', authenticate, authorize('DOCTOR'), async (req, res, next) => {
  try {
    const doctorId = req.user.doctor.id;
    await prisma.doctorSchedule.update({
      where: { doctorId_dayOfWeek: { doctorId, dayOfWeek: req.params.dayOfWeek } },
      data: { isActive: false },
    });
    res.json(formatResponse(null, 'Schedule removed.'));
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/:id - Doctor detail
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, avatar: true, email: true, phone: true } },
        department: true,
        schedules: { where: { isActive: true }, orderBy: { dayOfWeek: 'asc' } },
      },
    });

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    res.json(formatResponse({ doctor }));
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/:id/patients - Doctor's patients
router.get('/:id/patients', authenticate, authorize('DOCTOR', 'ADMIN'), async (req, res, next) => {
  try {
    const doctorId = req.user.role === 'DOCTOR' ? req.user.doctor.id : req.params.id;

    const appointments = await prisma.appointment.findMany({
      where: { doctorId },
      select: { patientId: true },
      distinct: ['patientId'],
    });

    const patientIds = appointments.map(a => a.patientId);

    const patients = await prisma.patient.findMany({
      where: { id: { in: patientIds } },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, avatar: true } },
        _count: { select: { appointments: true, medicalRecords: true, prescriptions: true } },
      },
    });

    res.json(formatResponse({ patients }));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
