export interface Note {
  id?: number;
  text: string; // mapped from content
  date: string; // mapped from createdAt
  type?: 'daily' | 'quote' | 'takeaway';
}

export interface CourseNotes {
  daily: Note[];
  quotes: Note[];
  takeaways: Note[];
}

export interface Lesson {
  id: number;
  courseId: number;
  title: string;
  duration: number;
  completed: boolean;
  order: number;
}

export interface Course {
  id: number;
  name: string;
  instructor: string;
  category: string;
  lessonsCount?: number; // mapped from totalLessons or lessons.length
  duration_hours?: number; // mapped from totalDuration
  description: string | null;
  status: 'todo' | 'progress' | 'completed';
  priority: number | null;
  order_recommendation?: number;
  startDate?: string | null;
  endDate?: string | null;
  notes?: CourseNotes; // Constructed from notes array
  rating?: string;
  coverImage?: string | null;
  progress?: number;
  lessons?: Lesson[];
  lessonsData?: { title: string; duration: number }[]; // For seeding
}
