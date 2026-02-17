import { PrismaClient } from '@prisma/client';
import { Role } from '../src/types/enums';
import { hashPassword } from '../src/utils/hash';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin
  const adminPassword = await hashPassword('Admin@123');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@lmsplatform.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@lmsplatform.com',
      password: adminPassword,
      role: Role.ADMIN,
      isVerified: true,
    },
  });
  console.log(`✅ Admin created: ${admin.email}`);

  // Create Instructors
  const instructorPassword = await hashPassword('Instructor@123');
  const instructor1 = await prisma.user.upsert({
    where: { email: 'instructor1@lmsplatform.com' },
    update: {},
    create: {
      name: 'Frau Schmidt',
      email: 'instructor1@lmsplatform.com',
      password: instructorPassword,
      role: Role.INSTRUCTOR,
      isVerified: true,
    },
  });
  console.log(`✅ Instructor 1 created: ${instructor1.email}`);

  const instructor2 = await prisma.user.upsert({
    where: { email: 'instructor2@lmsplatform.com' },
    update: {},
    create: {
      name: 'Herr Müller',
      email: 'instructor2@lmsplatform.com',
      password: instructorPassword,
      role: Role.INSTRUCTOR,
      isVerified: true,
    },
  });
  console.log(`✅ Instructor 2 created: ${instructor2.email}`);

  // Create Course
  const course = await prisma.course.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      title: 'German Level A1 — Complete Beginner Course',
      description: 'Start your German language journey from scratch. This comprehensive A1 course covers greetings, basic grammar, numbers, everyday vocabulary, and essential conversation skills. Designed for complete beginners with interactive video lessons and live sessions.',
      price: 2999,
      isActive: true,
    },
  });
  console.log(`✅ Course created: ${course.title}`);

  // Create Lessons
  const lessons = [
    { title: 'Welcome & German Alphabet', description: 'Introduction to German sounds, alphabet, and pronunciation basics.', vimeoVideoId: '123456781', order: 1, dripDays: 0 },
    { title: 'Greetings & Introductions', description: 'Learn how to greet people and introduce yourself in German.', vimeoVideoId: '123456782', order: 2, dripDays: 0 },
    { title: 'Numbers & Days of the Week', description: 'Master numbers 1-100 and days of the week in German.', vimeoVideoId: '123456783', order: 3, dripDays: 2 },
    { title: 'Articles & Noun Genders', description: 'Understanding der, die, das — the foundation of German grammar.', vimeoVideoId: '123456784', order: 4, dripDays: 3 },
    { title: 'Present Tense Verbs', description: 'Conjugating regular and irregular verbs in the present tense.', vimeoVideoId: '123456785', order: 5, dripDays: 5 },
    { title: 'Food & Ordering at a Restaurant', description: 'Essential vocabulary for food, drinks, and dining out.', vimeoVideoId: '123456786', order: 6, dripDays: 7 },
    { title: 'Directions & Transportation', description: 'Learn to ask for and give directions, use public transport.', vimeoVideoId: '123456787', order: 7, dripDays: 9 },
    { title: 'Family & Relationships', description: 'Vocabulary for family members and describing relationships.', vimeoVideoId: '123456788', order: 8, dripDays: 11 },
    { title: 'Shopping & Daily Routines', description: 'Practical vocabulary for shopping and describing your daily life.', vimeoVideoId: '123456789', order: 9, dripDays: 13 },
    { title: 'A1 Review & Exam Prep', description: 'Comprehensive review and preparation for the A1 certification exam.', vimeoVideoId: '123456790', order: 10, dripDays: 15 },
  ];

  for (const lesson of lessons) {
    await prisma.lesson.upsert({
      where: { id: `lesson-${lesson.order}` },
      update: {},
      create: {
        id: `lesson-${lesson.order}`,
        courseId: course.id,
        ...lesson,
      },
    });
  }
  console.log(`✅ ${lessons.length} lessons created`);

  // Create a sample live session
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(18, 0, 0, 0);

  await prisma.liveSession.upsert({
    where: { id: 'live-session-1' },
    update: {},
    create: {
      id: 'live-session-1',
      courseId: course.id,
      title: 'Week 1: Q&A — Alphabet & Greetings',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      scheduledAt: nextWeek,
    },
  });
  console.log('✅ Sample live session created');

  console.log('\n🎉 Seeding complete!');
  console.log('\n📋 Login credentials:');
  console.log('   Admin:      admin@lmsplatform.com / Admin@123');
  console.log('   Instructor: instructor1@lmsplatform.com / Instructor@123');
  console.log('   Instructor: instructor2@lmsplatform.com / Instructor@123');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
