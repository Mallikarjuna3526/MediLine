const express = require('express');
const { validationResult } = require('express-validator');
const prisma = require('../config/db');
const { authenticate, authorize, requireApprovedDoctor } = require('../middleware/auth');
const { appointmentValidation } = require('../validators');
const { createAuditLog, createNotification, generateTimeSlots, formatResponse } = require('../utils/helpers');

const router = express.Router();

// GET /api/appointments - List appointments (filtered by role)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    if (req.user.role === 'PATIENT') {
      where.patientId = req.user.patient?.id;
    } else if (req.user.role === 'DOCTOR') {
      where.doctorId = req.user.doctor?.id;
    }

    if (status) where.status = status;
    if (date) {
      const d = new Date(date);
      where.date = { gte: new Date(d.setHours(0, 0, 0, 0)), lte: new Date(d.setHours(23, 59, 59, 999)) };
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          patient: { include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true, email: true, phone: true } } } },
          doctor: { include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } }, department: { select: { name: true } } } },
        },
        orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
        skip,
        take: parseInt(limit),
      }),
      prisma.appointment.count({ where }),
    ]);

    res.json(formatResponse({ appointments }, 'Success', { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) }));
  } catch (err) {
    next(err);
  }
});

// GET /api/appointments/slots/:doctorId - Get available slots
router.get('/slots/:doctorId', authenticate, async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'Date is required.' });

    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.doctorId },
      include: { schedules: true },
    });

    if (!doctor || doctor.status !== 'APPROVED') {
      return res.status(404).json({ success: false, message: 'Doctor not found or not available.' });
    }

    const requestDate = new Date(date);
    const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const dayOfWeek = dayNames[requestDate.getDay()];

    const schedule = doctor.schedules.find(s => s.dayOfWeek === dayOfWeek && s.isActive);
    if (!schedule) {
      return res.json(formatResponse({ slots: [], message: 'Doctor is not available on this day.' }));
    }

    const allSlots = generateTimeSlots(schedule.startTime, schedule.endTime, schedule.slotDuration);

    // Get existing appointments for that date
    const startOfDay = new Date(requestDate); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(requestDate); endOfDay.setHours(23, 59, 59, 999);

    const bookedAppointments = await prisma.appointment.findMany({
      where: {
        doctorId: req.params.doctorId,
        date: { gte: startOfDay, lte: endOfDay },
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      select: { startTime: true, endTime: true },
    });

    const bookedTimes = new Set(bookedAppointments.map(a => a.startTime));

    const availableSlots = allSlots.map(slot => ({
      ...slot,
      isBooked: bookedTimes.has(slot.startTime),
    }));

    res.json(formatResponse({ slots: availableSlots, schedule }));
  } catch (err) {
    next(err);
  }
});

// POST /api/appointments - Book appointment
router.post('/', authenticate, authorize('PATIENT'), appointmentValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { doctorId, date, startTime, endTime, type, reason } = req.body;

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { user: { select: { firstName: true, lastName: true } } },
    });

    if (!doctor || doctor.status !== 'APPROVED') {
      return res.status(404).json({ success: false, message: 'Doctor not found or not accepting appointments.' });
    }

    // Check for conflicts
    const appointmentDate = new Date(date);
    const startOfDay = new Date(appointmentDate); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDate); endOfDay.setHours(23, 59, 59, 999);

    const conflict = await prisma.appointment.findFirst({
      where: {
        doctorId,
        date: { gte: startOfDay, lte: endOfDay },
        startTime,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    if (conflict) {
      return res.status(409).json({ success: false, message: 'This time slot is already booked.' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user.patient.id,
        doctorId,
        date: appointmentDate,
        startTime,
        endTime,
        type: type || 'consultation',
        reason,
      },
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });

    // Notify doctor
    await createNotification(
      doctor.userId,
      'APPOINTMENT',
      'New Appointment Request',
      `${req.user.firstName} ${req.user.lastName} has booked an appointment for ${appointmentDate.toLocaleDateString()} at ${startTime}.`
    );

    await createAuditLog(req.user.id, 'CREATE', 'Appointment', appointment.id, `Booked with Dr. ${doctor.user.firstName} ${doctor.user.lastName}`);

    res.status(201).json(formatResponse({ appointment }, 'Appointment booked successfully.'));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/appointments/:id - Update appointment status
router.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const { status, notes, cancelReason } = req.body;

    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Verify access
    const isPatient = req.user.patient?.id === appointment.patientId;
    const isDoctor = req.user.doctor?.id === appointment.doctorId;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isPatient && !isDoctor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    // Status transition rules
    if (status === 'CONFIRMED' && !isDoctor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Only doctors can confirm appointments.' });
    }
    if (status === 'COMPLETED' && !isDoctor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Only doctors can mark appointments as completed.' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (notes) updateData.notes = notes;
    if (cancelReason) updateData.cancelReason = cancelReason;

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        patient: { include: { user: { select: { id: true, firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { id: true, firstName: true, lastName: true } }, department: { select: { name: true } } } },
      },
    });

    // Send notifications
    if (status === 'CONFIRMED') {
      await createNotification(appointment.patient.userId, 'APPOINTMENT', 'Appointment Confirmed',
        `Your appointment with Dr. ${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName} has been confirmed.`);
    } else if (status === 'CANCELLED') {
      const notifyUserId = isDoctor ? appointment.patient.userId : appointment.doctor.userId;
      await createNotification(notifyUserId, 'APPOINTMENT', 'Appointment Cancelled',
        `An appointment on ${appointment.date.toLocaleDateString()} at ${appointment.startTime} has been cancelled.`);
    }

    await createAuditLog(req.user.id, 'UPDATE', 'Appointment', appointment.id, `Status changed to ${status}`);

    res.json(formatResponse({ appointment: updated }, 'Appointment updated successfully.'));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/appointments/:id
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const appointment = await prisma.appointment.findUnique({ where: { id: req.params.id } });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });

    const isPatient = req.user.patient?.id === appointment.patientId;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isPatient && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (!['PENDING', 'CANCELLED'].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: 'Only pending or cancelled appointments can be deleted.' });
    }

    await prisma.appointment.delete({ where: { id: req.params.id } });
    await createAuditLog(req.user.id, 'DELETE', 'Appointment', req.params.id);

    res.json(formatResponse(null, 'Appointment deleted successfully.'));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
