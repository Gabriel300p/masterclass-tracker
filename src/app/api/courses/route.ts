import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, lessons } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allCourses = await db.query.courses.findMany({
      with: {
        lessons: true,
      },
      orderBy: (courses, { desc }) => [desc(courses.updatedAt)],
    });

    // Calculate progress for each course
    const coursesWithProgress = allCourses.map(course => {
      const totalLessons = course.lessons.length;
      const completedLessons = course.lessons.filter(l => l.completed).length;
      const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
      
      return {
        ...course,
        progress,
        lessonsCount: totalLessons, // Use actual lesson count
      };
    });

    return NextResponse.json(coursesWithProgress);
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, instructor, category, description, totalLessons, coverImage } = body;

    const [newCourse] = await db.insert(courses).values({
      name,
      instructor,
      category,
      description,
      totalLessons: totalLessons || 0,
      coverImage,
      status: 'todo',
    }).returning();

    // Optionally create placeholder lessons
    if (totalLessons > 0) {
      const lessonValues = Array.from({ length: totalLessons }).map((_, i) => ({
        courseId: newCourse.id,
        title: `Lesson ${i + 1}`,
        order: i + 1,
        completed: false,
      }));
      
      await db.insert(lessons).values(lessonValues);
    }

    return NextResponse.json(newCourse);
  } catch (error) {
    console.error('Error creating course:', error);
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 });
  }
}
