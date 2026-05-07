const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create departments
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { name: 'Cardiology' },
      update: {},
      create: { name: 'Cardiology', description: 'Heart and cardiovascular system', icon: 'heart' },
    }),
    prisma.department.upsert({
      where: { name: 'Dermatology' },
      update: {},
      create: { name: 'Dermatology', description: 'Skin, hair, and nails', icon: 'scan' },
    }),
    prisma.department.upsert({
      where: { name: 'Neurology' },
      update: {},
      create: { name: 'Neurology', description: 'Brain and nervous system', icon: 'brain' },
    }),
    prisma.department.upsert({
      where: { name: 'Orthopedics' },
      update: {},
      create: { name: 'Orthopedics', description: 'Bones, joints, and muscles', icon: 'bone' },
    }),
    prisma.department.upsert({
      where: { name: 'Pediatrics' },
      update: {},
      create: { name: 'Pediatrics', description: 'Children and adolescents', icon: 'baby' },
    }),
    prisma.department.upsert({
      where: { name: 'General Medicine' },
      update: {},
      create: { name: 'General Medicine', description: 'General health and wellness', icon: 'stethoscope' },
    }),
  ]);

  const hashedPassword = await bcrypt.hash('Admin@123', 12);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@medilink.com' },
    update: {},
    create: {
      email: 'admin@medilink.com',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
      phone: '+1234567890',
    },
  });

  // Create sample doctor
  const doctorPassword = await bcrypt.hash('Doctor@123', 12);
  const doctorUser = await prisma.user.upsert({
    where: { email: 'dr.sarah@medilink.com' },
    update: {},
    create: {
      email: 'dr.sarah@medilink.com',
      password: doctorPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'DOCTOR',
      phone: '+1987654321',
    },
  });

  await prisma.doctor.upsert({
    where: { userId: doctorUser.id },
    update: {},
    create: {
      userId: doctorUser.id,
      specialization: 'Cardiology',
      qualification: 'MD, FACC',
      experience: 12,
      licenseNumber: 'MED-2024-001',
      bio: 'Board-certified cardiologist with over 12 years of experience in treating cardiovascular diseases.',
      consultationFee: 150,
      status: 'APPROVED',
      departmentId: departments[0].id,
      rating: 4.8,
      totalReviews: 124,
    },
  });

  // Create second doctor
  const doctor2User = await prisma.user.upsert({
    where: { email: 'dr.michael@medilink.com' },
    update: {},
    create: {
      email: 'dr.michael@medilink.com',
      password: doctorPassword,
      firstName: 'Michael',
      lastName: 'Chen',
      role: 'DOCTOR',
      phone: '+1122334455',
    },
  });

  await prisma.doctor.upsert({
    where: { userId: doctor2User.id },
    update: {},
    create: {
      userId: doctor2User.id,
      specialization: 'Neurology',
      qualification: 'MD, PhD Neuroscience',
      experience: 8,
      licenseNumber: 'MED-2024-002',
      bio: 'Neurologist specializing in headache disorders and neurodegenerative diseases.',
      consultationFee: 200,
      status: 'APPROVED',
      departmentId: departments[2].id,
      rating: 4.6,
      totalReviews: 87,
    },
  });

  // Create sample patient
  const patientPassword = await bcrypt.hash('Patient@123', 12);
  const patientUser = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      password: patientPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'PATIENT',
      phone: '+1555666777',
    },
  });

  await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      dateOfBirth: new Date('1990-05-15'),
      gender: 'MALE',
      bloodGroup: 'O+',
      address: '123 Main Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      emergencyName: 'Jane Doe',
      emergencyPhone: '+1555888999',
    },
  });

  // Create doctor schedules
  const doctor = await prisma.doctor.findUnique({ where: { userId: doctorUser.id } });
  const daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

  for (const day of daysOfWeek) {
    await prisma.doctorSchedule.upsert({
      where: { doctorId_dayOfWeek: { doctorId: doctor.id, dayOfWeek: day } },
      update: {},
      create: {
        doctorId: doctor.id,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '17:00',
        slotDuration: 30,
      },
    });
  }

  console.log('Seeding complete!');
  console.log('Admin: admin@medilink.com / Admin@123');
  console.log('Doctor: dr.sarah@medilink.com / Doctor@123');
  console.log('Patient: john@example.com / Patient@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
