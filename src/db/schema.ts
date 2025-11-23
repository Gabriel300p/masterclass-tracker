import { pgTable, serial, text, integer, boolean, timestamp, date, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const statusEnum = pgEnum('status', ['todo', 'progress', 'completed']);
export const noteTypeEnum = pgEnum('note_type', ['daily', 'quote', 'takeaway']);

export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  instructor: text('instructor').notNull(),
  category: text('category').notNull(),
  description: text('description'),
  status: statusEnum('status').default('todo').notNull(),
  priority: integer('priority').default(1),
  coverImage: text('cover_image'),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  totalLessons: integer('total_lessons').default(0),
  totalDuration: integer('total_duration').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const coursesRelations = relations(courses, ({ many }) => ({
  lessons: many(lessons),
  notes: many(notes),
}));

export const lessons = pgTable('lessons', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').references(() => courses.id, { onDelete: 'cascade' }).notNull(),
  title: text('title').notNull(),
  duration: integer('duration').default(0),
  completed: boolean('completed').default(false).notNull(),
  order: integer('order').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const lessonsRelations = relations(lessons, ({ one }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
}));

export const notes = pgTable('notes', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').references(() => courses.id, { onDelete: 'cascade' }).notNull(),
  type: noteTypeEnum('type').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const notesRelations = relations(notes, ({ one }) => ({
  course: one(courses, {
    fields: [notes.courseId],
    references: [courses.id],
  }),
}));

