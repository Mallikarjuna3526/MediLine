const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const prisma = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../validators');
const { createAuditLog, formatResponse } = require('../utils/helpers');

const router = express.Router();

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

// POST /api/auth/register
router.post('/register', registerValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { firstName, lastName, email, password, role, phone,
      specialization, qualification, experience, licenseNumber, consultationFee, departmentId } = req.body;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userRole = role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';

    const user = await prisma.user.create({
      data: {
        firstName, lastName, email,
        password: hashedPassword,
        role: userRole,
        phone: phone || null,
        ...(userRole === 'PATIENT' && {
          patient: { create: {} },
        }),
        ...(userRole === 'DOCTOR' && {
          doctor: {
            create: {
              specialization: specialization || 'General Medicine',
              qualification: qualification || 'MD',
              experience: experience || 0,
              licenseNumber: licenseNumber || `LIC-${Date.now()}`,
              consultationFee: consultationFee || 0,
              departmentId: departmentId || null,
              status: 'PENDING_APPROVAL',
            },
          },
        }),
      },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        role: true, avatar: true, createdAt: true,
        patient: { select: { id: true } },
        doctor: { select: { id: true, status: true, specialization: true } },
      },
    });

    const { accessToken, refreshToken } = generateTokens(user.id);
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });

    await createAuditLog(user.id, 'REGISTER', 'User', user.id, `New ${userRole} registration`);

    res.status(201).json(formatResponse({ user, accessToken, refreshToken }, 'Account created successfully.'));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', loginValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        patient: { select: { id: true } },
        doctor: { select: { id: true, status: true, specialization: true } },
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const { accessToken, refreshToken } = generateTokens(user.id);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, lastLogin: new Date() },
    });

    await createAuditLog(user.id, 'LOGIN', 'User', user.id, null, req.ip);

    const { password: _, resetToken: __, resetExpires: ___, ...safeUser } = user;

    res.json(formatResponse({ user: safeUser, accessToken, refreshToken }, 'Login successful.'));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'Refresh token is required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, refreshToken: true, isActive: true },
    });

    if (!user || user.refreshToken !== refreshToken || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }

    const tokens = generateTokens(user.id);
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    res.json(formatResponse(tokens, 'Token refreshed.'));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { refreshToken: null },
    });
    await createAuditLog(req.user.id, 'LOGOUT', 'User', req.user.id);
    res.json(formatResponse(null, 'Logged out successfully.'));
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        phone: true, role: true, avatar: true, createdAt: true,
        patient: true,
        doctor: { include: { department: { select: { id: true, name: true } } } },
      },
    });
    res.json(formatResponse({ user }));
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { firstName, lastName, phone, currentPassword, newPassword,
      dateOfBirth, gender, bloodGroup, address, city, state, zipCode,
      emergencyName, emergencyPhone, allergies, conditions,
      bio, consultationFee, experience } = req.body;

    const updateData = {};
    if (firstName) updateData.firstName = firstName.trim();
    if (lastName) updateData.lastName = lastName.trim();
    if (phone !== undefined) updateData.phone = phone;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required.' });
      }
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
      updateData.password = await bcrypt.hash(newPassword, 12);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, avatar: true },
    });

    // Update patient profile
    if (req.user.role === 'PATIENT' && req.user.patient) {
      const patientData = {};
      if (dateOfBirth) patientData.dateOfBirth = new Date(dateOfBirth);
      if (gender) patientData.gender = gender;
      if (bloodGroup !== undefined) patientData.bloodGroup = bloodGroup;
      if (address !== undefined) patientData.address = address;
      if (city !== undefined) patientData.city = city;
      if (state !== undefined) patientData.state = state;
      if (zipCode !== undefined) patientData.zipCode = zipCode;
      if (emergencyName !== undefined) patientData.emergencyName = emergencyName;
      if (emergencyPhone !== undefined) patientData.emergencyPhone = emergencyPhone;
      if (allergies !== undefined) patientData.allergies = allergies;
      if (conditions !== undefined) patientData.conditions = conditions;

      if (Object.keys(patientData).length > 0) {
        await prisma.patient.update({ where: { userId: req.user.id }, data: patientData });
      }
    }

    // Update doctor profile
    if (req.user.role === 'DOCTOR' && req.user.doctor) {
      const doctorData = {};
      if (bio !== undefined) doctorData.bio = bio;
      if (consultationFee !== undefined) doctorData.consultationFee = parseFloat(consultationFee);
      if (experience !== undefined) doctorData.experience = parseInt(experience);

      if (Object.keys(doctorData).length > 0) {
        await prisma.doctor.update({ where: { userId: req.user.id }, data: doctorData });
      }
    }

    res.json(formatResponse({ user: updatedUser }, 'Profile updated successfully.'));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });

    const user = await prisma.user.findUnique({ where: { email } });
    // Always return success to prevent email enumeration
    if (!user) {
      return res.json(formatResponse(null, 'If an account exists, a reset link has been sent.'));
    }

    const resetToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetExpires: new Date(Date.now() + 3600000) },
    });

    // In production, send email here
    console.log(`Password reset token for ${email}: ${resetToken}`);

    res.json(formatResponse(null, 'If an account exists, a reset link has been sent.'));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    const user = await prisma.user.findFirst({
      where: { id: decoded.userId, resetToken: token, resetExpires: { gt: new Date() } },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword, resetToken: null, resetExpires: null, refreshToken: null },
    });

    res.json(formatResponse(null, 'Password has been reset successfully.'));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
