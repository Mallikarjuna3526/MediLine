const prisma = require('../config/db');

const createAuditLog = async (userId, action, entity, entityId = null, details = null, ipAddress = null) => {
  try {
    await prisma.auditLog.create({
      data: { userId, action, entity, entityId, details, ipAddress },
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

const createNotification = async (userId, type, title, message, metadata = null) => {
  try {
    await prisma.notification.create({
      data: { userId, type, title, message, metadata },
    });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

const generateTimeSlots = (startTime, endTime, duration) => {
  const slots = [];
  let [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const endMinutes = endH * 60 + endM;

  while (startH * 60 + startM + duration <= endMinutes) {
    const slotStart = `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`;
    startM += duration;
    if (startM >= 60) { startH += Math.floor(startM / 60); startM = startM % 60; }
    const slotEnd = `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`;
    slots.push({ startTime: slotStart, endTime: slotEnd });
  }
  return slots;
};

const formatResponse = (data, message = 'Success', meta = null) => {
  const response = { success: true, message, data };
  if (meta) response.meta = meta;
  return response;
};

module.exports = { createAuditLog, createNotification, generateTimeSlots, formatResponse };
