const express = require('express');
const { validationResult } = require('express-validator');
const prisma = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { medicalRecordValidation, prescriptionValidation } = require('../validators');
const { formatResponse, createAuditLog } = require('../utils/helpers');

const router = express.Router();

// ── Medical Records ──────────────────────────────────────

// GET /api/medical-records
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    if (req.user.role === 'PATIENT') {
      where.patientId = req.user.patient?.id;
    } else if (req.user.role === 'DOCTOR') {
      where.doctorId = req.user.doctor?.id;
    }

    if (type) where.type = type;

    const [records, total] = await Promise.all([
      prisma.medicalRecord.findMany({
        where,
        include: {
          patient: { include: { user: { select: { firstName: true, lastName: true } } } },
          doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
          appointment: { select: { id: true, date: true, startTime: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.medicalRecord.count({ where }),
    ]);

    res.json(formatResponse({ records }, 'Success', {
      total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)),
    }));
  } catch (err) {
    next(err);
  }
});

// POST /api/medical-records
router.post('/', authenticate, authorize('DOCTOR', 'ADMIN'), medicalRecordValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { patientId, type, title, description, diagnosis, symptoms, vitalSigns, appointmentId } = req.body;

    const record = await prisma.medicalRecord.create({
      data: {
        patientId,
        doctorId: req.user.doctor?.id || req.params.doctorId,
        type, title, description, diagnosis, symptoms,
        vitalSigns: vitalSigns ? JSON.stringify(vitalSigns) : null,
        appointmentId: appointmentId || null,
      },
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });

    await createAuditLog(req.user.id, 'CREATE', 'MedicalRecord', record.id, `${type}: ${title}`);

    res.status(201).json(formatResponse({ record }, 'Medical record created.'));
  } catch (err) {
    next(err);
  }
});

// GET /api/medical-records/:id
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: req.params.id },
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } }, department: true } },
        appointment: true,
      },
    });

    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });

    // Check access
    const isPatient = req.user.patient?.id === record.patientId;
    const isDoctor = req.user.doctor?.id === record.doctorId;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isPatient && !isDoctor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json(formatResponse({ record }));
  } catch (err) {
    next(err);
  }
});

// ── Prescriptions ────────────────────────────────────────

// GET /api/medical-records/prescriptions/list
router.get('/prescriptions/list', authenticate, async (req, res, next) => {
  try {
    const where = {};

    if (req.user.role === 'PATIENT') {
      where.patientId = req.user.patient?.id;
    } else if (req.user.role === 'DOCTOR') {
      where.doctorId = req.user.doctor?.id;
    }

    const prescriptions = await prisma.prescription.findMany({
      where,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
        appointment: { select: { id: true, date: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(formatResponse({ prescriptions }));
  } catch (err) {
    next(err);
  }
});

// POST /api/medical-records/prescriptions
router.post('/prescriptions', authenticate, authorize('DOCTOR'), prescriptionValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { patientId, medications, instructions, startDate, endDate, appointmentId } = req.body;

    const prescription = await prisma.prescription.create({
      data: {
        patientId,
        doctorId: req.user.doctor.id,
        medications: typeof medications === 'string' ? medications : JSON.stringify(medications),
        instructions,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        appointmentId: appointmentId || null,
      },
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });

    await createAuditLog(req.user.id, 'CREATE', 'Prescription', prescription.id);

    res.status(201).json(formatResponse({ prescription }, 'Prescription created.'));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
