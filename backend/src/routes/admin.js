const express = require('express');
const prisma = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { departmentValidation } = require('../validators');
const { validationResult } = require('express-validator');
const { formatResponse, createAuditLog } = require('../utils/helpers');

const router = express.Router();

// ── Users Management ─────────────────────────────────────

// GET /api/admin/users
router.get('/users', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const { role, search, isActive, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (role) where.role = role;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, email: true, firstName: true, lastName: true, phone: true,
          role: true, avatar: true, isActive: true, lastLogin: true, createdAt: true,
          doctor: { select: { id: true, status: true, specialization: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.user.count({ where }),
    ]);

    res.json(formatResponse({ users }, 'Success', {
      total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)),
    }));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive },
      select: { id: true, email: true, firstName: true, lastName: true, isActive: true, role: true },
    });
    await createAuditLog(req.user.id, isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', 'User', req.params.id);
    res.json(formatResponse({ user }, `User ${isActive ? 'activated' : 'deactivated'}.`));
  } catch (err) {
    next(err);
  }
});

// ── Doctor Approvals ─────────────────────────────────────

// GET /api/admin/doctor-approvals
router.get('/doctor-approvals', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { status: 'PENDING_APPROVAL' },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, createdAt: true } },
        department: { select: { name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json(formatResponse({ doctors }));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/doctors/:id/approve
router.patch('/doctors/:id/approve', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'SUSPENDED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be APPROVED or SUSPENDED.' });
    }

    const doctor = await prisma.doctor.update({
      where: { id: req.params.id },
      data: { status },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });

    const { createNotification } = require('../utils/helpers');
    await createNotification(
      doctor.user.id,
      'APPROVAL',
      status === 'APPROVED' ? 'Profile Approved' : 'Profile Suspended',
      status === 'APPROVED'
        ? 'Your doctor profile has been approved. You can now accept appointments.'
        : 'Your doctor profile has been suspended. Please contact support.'
    );

    await createAuditLog(req.user.id, `DOCTOR_${status}`, 'Doctor', req.params.id, `Dr. ${doctor.user.firstName} ${doctor.user.lastName}`);

    res.json(formatResponse({ doctor }, `Doctor ${status.toLowerCase()}.`));
  } catch (err) {
    next(err);
  }
});

// ── Departments ──────────────────────────────────────────

// GET /api/admin/departments
router.get('/departments', authenticate, async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      include: { _count: { select: { doctors: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(formatResponse({ departments }));
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/departments
router.post('/departments', authenticate, authorize('ADMIN'), departmentValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { name, description, icon } = req.body;
    const department = await prisma.department.create({ data: { name, description, icon } });
    res.status(201).json(formatResponse({ department }, 'Department created.'));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/departments/:id
router.delete('/departments/:id', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    await prisma.department.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json(formatResponse(null, 'Department deactivated.'));
  } catch (err) {
    next(err);
  }
});

// ── Notifications ────────────────────────────────────────

// GET /api/admin/notifications (actually for all roles)
router.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = await prisma.notification.count({ where: { userId: req.user.id, isRead: false } });
    res.json(formatResponse({ notifications, unreadCount }));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/notifications/read-all
router.patch('/notifications/read-all', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    res.json(formatResponse(null, 'All notifications marked as read.'));
  } catch (err) {
    next(err);
  }
});

// ── Audit Logs ───────────────────────────────────────────

// GET /api/admin/audit-logs
router.get('/audit-logs', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        include: { user: { select: { firstName: true, lastName: true, email: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.auditLog.count(),
    ]);

    res.json(formatResponse({ logs }, 'Success', {
      total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)),
    }));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
