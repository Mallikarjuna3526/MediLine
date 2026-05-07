const { body } = require('express-validator');

const registerValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required.')
    .isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters.'),
  body('lastName').trim().notEmpty().withMessage('Last name is required.')
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters.'),
  body('email').trim().notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters.')
    .matches(/\d/).withMessage('Password must contain a number.'),
  body('role').optional().isIn(['PATIENT', 'DOCTOR']).withMessage('Role must be PATIENT or DOCTOR.'),
  body('phone').optional().trim(),
];

const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const appointmentValidation = [
  body('doctorId').notEmpty().withMessage('Doctor is required.'),
  body('date').notEmpty().withMessage('Date is required.')
    .isISO8601().withMessage('Valid date is required.'),
  body('startTime').notEmpty().withMessage('Start time is required.')
    .matches(/^\d{2}:\d{2}$/).withMessage('Time must be in HH:MM format.'),
  body('endTime').notEmpty().withMessage('End time is required.')
    .matches(/^\d{2}:\d{2}$/).withMessage('Time must be in HH:MM format.'),
  body('type').optional().isIn(['consultation', 'follow-up', 'emergency', 'routine-checkup']),
  body('reason').optional().trim().isLength({ max: 500 }),
];

const prescriptionValidation = [
  body('patientId').notEmpty().withMessage('Patient is required.'),
  body('medications').notEmpty().withMessage('Medications are required.'),
  body('startDate').notEmpty().withMessage('Start date is required.').isISO8601(),
  body('endDate').optional().isISO8601(),
  body('instructions').optional().trim(),
  body('appointmentId').optional(),
];

const medicalRecordValidation = [
  body('patientId').notEmpty().withMessage('Patient is required.'),
  body('type').notEmpty().withMessage('Record type is required.')
    .isIn(['DIAGNOSIS', 'LAB_REPORT', 'PRESCRIPTION', 'DOCTOR_NOTE', 'IMAGING']),
  body('title').trim().notEmpty().withMessage('Title is required.')
    .isLength({ max: 200 }),
  body('description').optional().trim(),
  body('diagnosis').optional().trim(),
  body('symptoms').optional().trim(),
  body('appointmentId').optional(),
];

const scheduleValidation = [
  body('dayOfWeek').notEmpty().withMessage('Day of week is required.')
    .isIn(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']),
  body('startTime').notEmpty().withMessage('Start time is required.')
    .matches(/^\d{2}:\d{2}$/).withMessage('Time must be in HH:MM format.'),
  body('endTime').notEmpty().withMessage('End time is required.')
    .matches(/^\d{2}:\d{2}$/).withMessage('Time must be in HH:MM format.'),
  body('slotDuration').optional().isInt({ min: 10, max: 120 }).withMessage('Slot duration must be 10-120 minutes.'),
];

const departmentValidation = [
  body('name').trim().notEmpty().withMessage('Department name is required.')
    .isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
];

module.exports = {
  registerValidation, loginValidation, appointmentValidation,
  prescriptionValidation, medicalRecordValidation, scheduleValidation,
  departmentValidation,
};
