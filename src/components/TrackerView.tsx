import React from 'react';
import { Course } from '@/types';
import { Flame, Trophy, Target, TrendingUp } from 'lucide-react';

interface TrackerViewProps {
  courses: Course[];
}

const TrackerView: React.FC<TrackerViewProps> = ({ courses }) => {
  const activeCourses = courses.filter(c => c.status === 'progress' || c.status === 'todo');
  
  const getProgress = (course: Course) => {
    return course.progress || 0;
  };

  const completedCourses = courses.filter(c => c.status === 'completed');
  
  // Calculate total hours from completed lessons across all courses
  const totalMinutes = courses.reduce((acc, course) => {
    if (course.lessons && course.lessons.length > 0) {
      return acc + course.lessons.filter(l => l.completed).reduce((lAcc, l) => lAcc + (l.duration || 0), 0);
    }
    // Fallback if no lessons loaded or empty
    return acc + (course.status === 'completed' ? (course.duration_hours || 0) * 60 : 0);
  }, 0);
  
  const totalHours = Math.round(totalMinutes / 60 * 10) / 10;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface p-6 rounded-xl border border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-orange-500/10 text-orange-500 rounded-lg">
                <Flame size={24} />
              </div>
              <h3 className="text-lg font-bold text-foreground">Sequência Atual</h3>
            </div>
            <p className="text-4xl font-bold text-foreground mb-2">0 Dias</p>
            <p className="text-sm text-text-secondary">Complete aulas para iniciar sua sequência!</p>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-xl border border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-yellow-500/10 text-yellow-500 rounded-lg">
                <Trophy size={24} />
              </div>
              <h3 className="text-lg font-bold text-foreground">Cursos Concluídos</h3>
            </div>
            <p className="text-4xl font-bold text-foreground mb-2">{completedCourses.length}</p>
            <p className="text-sm text-text-secondary">Total de horas estudadas: {totalHours}h</p>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-xl border border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-lg">
                <Target size={24} />
              </div>
              <h3 className="text-lg font-bold text-foreground">Meta Mensal</h3>
            </div>
            <p className="text-4xl font-bold text-foreground mb-2">3 Cursos</p>
            <p className="text-sm text-text-secondary">Faltam {Math.max(0, 3 - completedCourses.length)} cursos para sua meta.</p>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border shadow-sm p-6">
        <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
          <TrendingUp className="text-primary" size={24} />
          Progresso dos Cursos Ativos
        </h3>
        
        <div className="space-y-6">
          {activeCourses.map(course => (
            <div key={course.id} className="space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-medium text-foreground">{course.name}</h4>
                <span className="text-sm font-bold text-primary">{getProgress(course)}%</span>
              </div>
              <div className="h-3 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                  style={{ width: `${getProgress(course)}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] skew-x-12"></div>
                </div>
              </div>
              <div className="flex justify-between text-xs text-text-secondary">
                <span>{course.lessonsCount || course.lessons?.length || 0} aulas</span>
                <span>{course.duration_hours}h estimadas</span>
              </div>
            </div>
          ))}
          
          {activeCourses.length === 0 && (
            <p className="text-text-secondary text-center py-8">Nenhum curso ativo no momento.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackerView;