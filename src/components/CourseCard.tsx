import React from 'react';
import { Course } from '@/types';
import { Clock, BookOpen, MoreVertical, PlayCircle, CheckCircle2, Circle } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  onClick: (course: Course) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onClick }) => {
  const formatDuration = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h${m > 0 ? m + 'm' : ''}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'todo': return <Circle size={14} />;
      case 'progress': return <PlayCircle size={14} />;
      case 'completed': return <CheckCircle2 size={14} />;
      default: return <Circle size={14} />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'todo': 'A Fazer',
      'progress': 'Em Progresso',
      'completed': 'Concluído'
    };
    return labels[status] || status;
  };

  return (
    <div 
      className="group bg-(--color-surface) border border-(--color-border) rounded-xl overflow-hidden hover:shadow-lg hover:border-(--color-primary)/30 transition-all duration-300 cursor-pointer flex flex-col h-full"
      onClick={() => onClick(course)}
    >
      {/* Card Header / Image Area */}
      <div className="h-32 w-full relative overflow-hidden bg-gray-100 dark:bg-gray-800">
        {course.coverImage ? (
          <div className="w-full h-full relative">
             {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={course.coverImage} 
              alt={course.name} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-60"></div>
          </div>
        ) : (
          <div className={`w-full h-full bg-linear-to-br ${
            course.status === 'completed' ? 'from-green-500/20 to-emerald-600/20' : 
            course.status === 'progress' ? 'from-blue-500/20 to-indigo-600/20' : 
            'from-orange-500/20 to-red-600/20'
          } relative`}>
            <div className="absolute inset-0 flex items-center justify-center opacity-30">
              <BookOpen size={48} />
            </div>
          </div>
        )}
        
        <div className="absolute top-3 right-3">
          <button className="p-1.5 rounded-full bg-black/20 text-white hover:bg-black/40 backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100">
            <MoreVertical size={16} />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
          <span className="px-2 py-1 rounded-md bg-black/40 backdrop-blur-md text-xs font-medium text-white border border-white/10">
            {course.category}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-4 flex-1">
          <h3 className="text-lg font-bold text-foreground mb-1 line-clamp-2 group-hover:text-(--color-primary) transition-colors">
            {course.name}
          </h3>
          <p className="text-sm text-(--color-text-secondary) font-medium">
            {course.instructor}
          </p>
        </div>
        
        <div className="space-y-4">
          <p className="text-sm text-(--color-text-secondary) line-clamp-2 h-10">
            {course.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-(--color-border)">
            <div className="flex items-center gap-3 text-xs text-(--color-text-secondary)">
              <span className="flex items-center gap-1">
                <BookOpen size={14} /> {course.lessonsCount || course.lessons?.length || 0}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} /> {formatDuration(course.duration_hours || 0)}
              </span>
            </div>

            <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(course.status)}`}>
              {getStatusIcon(course.status)}
              {getStatusLabel(course.status)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;