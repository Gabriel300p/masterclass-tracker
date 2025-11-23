import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, lessons, notes } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const courseId = parseInt(id);
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
      with: {
        lessons: {
          orderBy: (lessons, { asc }) => [asc(lessons.order)],
        },
        notes: {
          orderBy: (notes, { desc }) => [desc(notes.createdAt)],
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Transform notes to expected structure
    const formattedNotes = {
      daily: course.notes.filter(n => n.type === 'daily').map(n => ({ id: n.id, text: n.content, date: n.createdAt, type: 'daily' })),
      quotes: course.notes.filter(n => n.type === 'quote').map(n => ({ id: n.id, text: n.content, date: n.createdAt, type: 'quote' })),
      takeaways: course.notes.filter(n => n.type === 'takeaway').map(n => ({ id: n.id, text: n.content, date: n.createdAt, type: 'takeaway' })),
    };

    return NextResponse.json({
      ...course,
      notes: formattedNotes,
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    return NextResponse.json({ error: 'Failed to fetch course' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const courseId = parseInt(id);
    const body = await request.json();
    
    // Filter out fields that shouldn't be updated directly or map them
    const { lessons: _lessons, notes: _notes, ...updateData } = body;

    const [updatedCourse] = await db.update(courses)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(courses.id, courseId))
      .returning();

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error('Error updating course:', error);
    return NextResponse.json({ error: 'Failed to update course' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const courseId = parseInt(id);
    await db.delete(courses).where(eq(courses.id, courseId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting course:', error);
    return NextResponse.json({ error: 'Failed to delete course' }, { status: 500 });
  }
}
