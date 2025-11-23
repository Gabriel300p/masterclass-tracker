import React from 'react';
import { Course } from '@/types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarViewProps {
  courses: Course[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ courses }) => {
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString('pt-BR', { month: 'long' });
  const currentYear = currentDate.getFullYear();

  // Simple calendar logic for current month
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  
  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }

  // Get events from courses
  const getEventsForDay = (day: number) => {
    if (!day) return [];
    const events = [];

    // Add course start dates
    courses.forEach(course => {
      if (course.startDate) {
        const startDate = new Date(course.startDate);
        if (startDate.getDate() === day && startDate.getMonth() === currentDate.getMonth() && startDate.getFullYear() === currentYear) {
          events.push({ type: 'start', title: `Início: ${course.name}`, color: 'bg-green-500' });
        }
      }
    });

    // Keep some mock events for visual fullness if no real events
    if (events.length === 0) {
      if (day % 3 === 0) {
        events.push({ type: 'study', title: 'Estudar 1h', color: 'bg-blue-500' });
      }
      if (day % 7 === 0) {
        events.push({ type: 'deadline', title: 'Meta Semanal', color: 'bg-orange-500' });
      }
    }
    
    return events;
  };

  return (
    <div className="bg-surface rounded-xl border border-border shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-6 border-b border-border flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <CalendarIcon size={20} />
          </div>
          <h2 className="text-xl font-bold text-foreground capitalize">{currentMonth} {currentYear}</h2>
        </div>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-secondary rounded-lg text-text-secondary transition-colors border border-transparent hover:border-border">
            <ChevronLeft size={20} />
          </button>
          <button className="p-2 hover:bg-secondary rounded-lg text-text-secondary transition-colors border border-transparent hover:border-border">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 border-b border-border bg-secondary/30">
        {days.map(day => (
          <div key={day} className="py-3 text-center text-xs font-semibold uppercase tracking-wider text-text-secondary">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-[140px] divide-x divide-border border-b border-border">
        {calendarDays.map((day, index) => {
          const isToday = day === currentDate.getDate();
          const events = day ? getEventsForDay(day) : [];
          
          return (
            <div key={index} className={`p-2 relative group transition-colors hover:bg-secondary/30 ${!day ? 'bg-secondary/10' : ''} border-b border-border`}>
              {day && (
                <>
                  <div className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium mb-2 ${isToday ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-text-secondary'}`}>
                    {day}
                  </div>
                  
                  <div className="space-y-1.5">
                    {events.map((event, idx) => (
                      <div key={idx} className="px-2 py-1 rounded text-[10px] font-medium text-white truncate shadow-sm hover:opacity-90 cursor-pointer transition-opacity" style={{ backgroundColor: event.color === 'bg-blue-500' ? 'var(--color-primary)' : event.color === 'bg-orange-500' ? '#f97316' : '#22c55e' }}>
                        {event.title}
                      </div>
                    ))}
                  </div>

                  {/* Add Event Button (Hover) */}
                  <button className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-secondary text-text-secondary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-white">
                    +
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;