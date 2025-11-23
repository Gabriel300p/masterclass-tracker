import React from 'react';
import { Course } from '@/types';
import { CheckCircle2, Circle, Clock, Calendar, ArrowDown } from 'lucide-react';

interface TimelineViewProps {
  courses: Course[];
}

const TimelineView: React.FC<TimelineViewProps> = ({ courses }) => {
  // Sort courses: Completed (by date desc), In Progress, then Todo (by order)
  const sortedCourses = [...courses].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return -1;
    if (a.status !== 'completed' && b.status === 'completed') return 1;
    if (a.status === 'progress' && b.status !== 'progress') return -1;
    if (a.status !== 'progress' && b.status === 'progress') return 1;
    return (a.order_recommendation || 0) - (b.order_recommendation || 0);
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="text-green-500" size={14} />;
      case 'progress': return <Clock className="text-blue-500" size={14} />;
      default: return <Circle className="text-text-secondary" size={14} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Concluído';
      case 'progress': return 'Em Progresso';
      default: return 'Planejado';
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-foreground">Sua Jornada de Aprendizado</h2>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <ArrowDown size={16} />
          <span>Ordem Recomendada</span>
        </div>
      </div>

      <div className="relative pl-8 border-l-2 border-border space-y-8 ml-4">
        {sortedCourses.map((course) => (
          <div key={course.id} className="relative group">
            
            {/* Icon/Dot */}
            <div className={`absolute -left-[43px] top-6 flex items-center justify-center w-8 h-8 rounded-full border-4 border-background shadow z-10 ${course.status === 'completed' ? 'bg-green-500 text-white' : course.status === 'progress' ? 'bg-blue-500 text-white' : 'bg-surface border-border text-text-secondary'}`}>
              {course.status === 'completed' ? <CheckCircle2 size={14} /> : course.status === 'progress' ? <Clock size={14} /> : <Circle size={14} />}
            </div>
            
            {/* Card */}
            <div className="w-full p-5 bg-surface rounded-xl border border-border shadow-sm hover:shadow-md transition-all hover:border-primary/30">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getStatusColor(course.status)}`}>
                  {getStatusLabel(course.status)}
                </span>
                {course.startDate && (
                  <span className="text-xs text-text-secondary flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(course.startDate).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
              
              <h3 className="text-lg font-bold text-foreground mb-1">{course.name}</h3>
              <p className="text-sm text-text-secondary mb-3">{course.instructor}</p>
              
              {course.description && (
                <p className="text-sm text-text-secondary line-clamp-2 mb-3">
                  {course.description}
                </p>
              )}

              <div className="flex items-center gap-4 text-xs text-text-secondary">
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {course.duration_hours}h
                </span>
                <span>•</span>
                <span>{course.lessonsCount || course.lessons?.length || 0} aulas</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimelineView;