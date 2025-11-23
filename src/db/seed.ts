import { config } from 'dotenv';
config({ path: '.env.local' });

async function seed() {
  const { db } = await import('./index');
  const { courses, lessons } = await import('./schema');
  const { coursesData } = await import('../data/courses');

  console.log('Seeding database...');

  // Clear existing data
  await db.delete(lessons);
  await db.delete(courses);

  for (const courseData of coursesData) {
    const [insertedCourse] = await db.insert(courses).values({
      name: courseData.name,
      instructor: courseData.instructor,
      category: courseData.category,
      description: courseData.description,
      status: courseData.status,
      priority: courseData.priority,
      totalLessons: courseData.lessonsCount || 0,
      totalDuration: Math.round((courseData.duration_hours || 0) * 60), // Convert hours to minutes
    }).returning();

    // Generate lessons
    const count = courseData.lessonsCount || 0;
    if (count > 0) {
      const lessonsToInsert = [];
      
      if (courseData.lessonsData && courseData.lessonsData.length > 0) {
        // Use provided detailed lesson data
        courseData.lessonsData.forEach((lesson, index) => {
           lessonsToInsert.push({
            courseId: insertedCourse.id,
            title: lesson.title,
            duration: lesson.duration,
            order: index + 1,
            completed: false,
          });
        });
      } else {
        // Generate dummy lessons
        for (let i = 1; i <= count; i++) {
          lessonsToInsert.push({
            courseId: insertedCourse.id,
            title: `Lesson ${i}: Introduction to ${courseData.name.split(' ').slice(0, 3).join(' ')}...`,
            duration: Math.round(((courseData.duration_hours || 0) * 60) / count), // Approximate duration per lesson
            order: i,
            completed: false,
          });
        }
      }
      
      if (lessonsToInsert.length > 0) {
        await db.insert(lessons).values(lessonsToInsert);
      }
    }
  }

  console.log('Seeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
