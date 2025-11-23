import { NextResponse } from 'next/server';
import { db } from '@/db';
import { notes } from '@/db/schema';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const courseId = parseInt(id);
    const body = await request.json();
    const { type, content } = body;

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const [newNote] = await db.insert(notes).values({
      courseId,
      type,
      content,
    }).returning();

    return NextResponse.json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
