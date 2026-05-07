const express = require('express');
const prisma = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { formatResponse } = require('../utils/helpers');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', authenticate, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    let stats = {};

    if (role === 'PATIENT') {
      const patientId = req.user.patient?.id;
      const [totalAppointments, upcoming, completed, prescriptions, records] = await Promise.all([
        prisma.appointment.count({ where: { patientId } }),
        prisma.appointment.count({ where: { patientId, status: { in: ['PENDING', 'CONFIRMED'] }, date: { gte: new Date() } } }),
        prisma.appointment.count({ where: { patientId, status: 'COMPLETED' } }),
        prisma.prescription.count({ where: { patientId, isActive: true } }),
        prisma.medicalRecord.count({ where: { patientId } }),
      ]);

      stats = { totalAppointments, upcoming, completed, activePrescriptions: prescriptions, medicalRecords: records };
    }

    else if (role === 'DOCTOR') {
      const doctorId = req.user.doctor?.id;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

      const [totalPatients, todayAppointments, pendingAppointments, totalAppointments, completedAppointments, totalEarnings] = await Promise.all([
        prisma.appointment.findMany({ where: { doctorId }, select: { patientId: true }, distinct: ['patientId'] }).then(r => r.length),
        prisma.appointment.count({ where: { doctorId, date: { gte: today, lt: tomorrow }, status: { in: ['CONFIRMED', 'PENDING'] } } }),
        prisma.appointment.count({ where: { doctorId, status: 'PENDING' } }),
        prisma.appointment.count({ where: { doctorId } }),
        prisma.appointment.count({ where: { doctorId, status: 'COMPLETED' } }),
        prisma.doctor.findUnique({ where: { id: doctorId }, select: { consultationFee: true } }).then(async (doc) => {
          const completed = await prisma.appointment.count({ where: { doctorId, status: 'COMPLETED' } });
          return (doc?.consultationFee || 0) * completed;
        }),
      ]);

      stats = { totalPatients, todayAppointments, pendingAppointments, totalAppointments, completedAppointments, totalEarnings };
    }

    else if (role === 'ADMIN') {
      const [totalUsers, totalPatients, totalDoctors, pendingDoctors, totalAppointments, pendingAppointments,
        completedAppointments, activeDepartments] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: 'PATIENT' } }),
        prisma.user.count({ where: { role: 'DOCTOR' } }),
        prisma.doctor.count({ where: { status: 'PENDING_APPROVAL' } }),
        prisma.appointment.count(),
        prisma.appointment.count({ where: { status: 'PENDING' } }),
        prisma.appointment.count({ where: { status: 'COMPLETED' } }),
        prisma.department.count({ where: { isActive: true } }),
      ]);

      stats = { totalUsers, totalPatients, totalDoctors, pendingDoctors, totalAppointments, pendingAppointments, completedAppointments, activeDepartments };
    }

    res.json(formatResponse({ stats }));
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/recent-appointments
router.get('/recent-appointments', authenticate, async (req, res, next) => {
  try {
    const where = {};
    if (req.user.role === 'PATIENT') where.patientId = req.user.patient?.id;
    else if (req.user.role === 'DOCTOR') where.doctorId = req.user.doctor?.id;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true, avatar: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true, avatar: true } }, department: { select: { name: true } } } },
      },
      orderBy: { date: 'desc' },
      take: 10,
    });

    res.json(formatResponse({ appointments }));
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/chart-data
router.get('/chart-data', authenticate, async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const where = { createdAt: { gte: sixMonthsAgo } };
    if (req.user.role === 'PATIENT') where.patientId = req.user.patient?.id;
    else if (req.user.role === 'DOCTOR') where.doctorId = req.user.doctor?.id;

    const appointments = await prisma.appointment.findMany({
      where,
      select: { date: true, status: true, createdAt: true },
      orderBy: { date: 'asc' },
    });

    // Group by month
    const monthlyData = {};
    appointments.forEach(apt => {
      const month = apt.date.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthlyData[month]) monthlyData[month] = { month, total: 0, completed: 0, cancelled: 0 };
      monthlyData[month].total++;
      if (apt.status === 'COMPLETED') monthlyData[month].completed++;
      if (apt.status === 'CANCELLED') monthlyData[month].cancelled++;
    });

    res.json(formatResponse({ chartData: Object.values(monthlyData) }));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
