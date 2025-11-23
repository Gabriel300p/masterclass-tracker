import React from 'react';
import { Course } from '@/types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { 
  BookOpen, Clock, Flame, 
  ArrowRight, Activity, PlayCircle
} from 'lucide-react';

interface OverviewProps {
  courses: Course[];
  onCourseClick: (courseId: number) => void;
}

const Overview: React.FC<OverviewProps> = ({ courses, onCourseClick }) => {
  // Stats Calculations
  const completedCourses = courses.filter(c => c.status === 'completed');
  const inProgressCourses = courses.filter(c => c.status === 'progress');
  const todoCourses = courses.filter(c => c.status === 'todo');
  
  // Calculate total duration from lessons if available, otherwise use course duration
  const totalDuration = courses.reduce((acc: number, curr: Course) => {
    if (curr.lessons && curr.lessons.length > 0) {
      return acc + curr.lessons.reduce((lAcc, l) => lAcc + (l.completed ? (l.duration || 0) : 0), 0);
    }
    // Fallback to course duration * progress %
    const progress = curr.progress || (curr.status === 'completed' ? 100 : curr.status === 'progress' ? 30 : 0);
    return acc + ((curr.duration_hours || 0) * 60 * (progress / 100));
  }, 0);

  const totalLearnedHours = Math.round(totalDuration / 60);


  const activeCourse = inProgressCourses.length > 0 
    ? inProgressCourses.sort((a, b) => (a.priority || 99) - (b.priority || 99))[0] 
    : todoCourses[0];

  const nextUpCourses = todoCourses
    .sort((a, b) => (a.priority || 99) - (b.priority || 99))
    .slice(0, 3);

  // Chart Data - Categories
  const categoryData = courses.reduce((acc, curr) => {
    const existing = acc.find(i => i.name === curr.category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: curr.category, value: 1 });
    }
    return acc;
  }, [] as { name: string; value: number }[])
  .sort((a, b) => b.value - a.value)
  .slice(0, 5);

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  // Mock Activity Data (since we don't have daily logs yet)
  const activityData = [
    { name: 'Seg', hours: 1.5 },
    { name: 'Ter', hours: 2.2 },
    { name: 'Qua', hours: 0.8 },
    { name: 'Qui', hours: 3.0 },
    { name: 'Sex', hours: 1.2 },
    { name: 'Sáb', hours: 4.5 },
    { name: 'Dom', hours: 2.0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Row */}
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface p-4 rounded-xl border border-border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">Cursos Completos</p>
              <h3 className="text-2xl font-bold text-foreground">{completedCourses.length}<span className="text-sm text-text-secondary font-normal">/{courses.length}</span></h3>
            </div>
          </div>

          <div className="bg-surface p-4 rounded-xl border border-border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-lg">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">Horas Estudadas</p>
              <h3 className="text-2xl font-bold text-foreground">{totalLearnedHours}h</h3>
            </div>
          </div>

          <div className="bg-surface p-4 rounded-xl border border-border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 text-orange-500 rounded-lg">
              <Flame size={24} />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">Sequência Atual</p>
              <h3 className="text-2xl font-bold text-foreground">3 Dias</h3>
            </div>
          </div>

          <div className="bg-surface p-4 rounded-xl border border-border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-500/10 text-green-500 rounded-lg">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">Média Diária</p>
              <h3 className="text-2xl font-bold text-foreground">1.2h</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Active Course & Activity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Course Card */}
          {activeCourse ? (
            <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-primary/10"></div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">
                    Em Progresso
                  </span>
                  <button className="text-text-secondary hover:text-primary transition-colors">
                    <ArrowRight size={20} />
                  </button>
                </div>

                <h3 className="text-2xl font-bold text-foreground mb-2">{activeCourse.name}</h3>
                <p className="text-text-secondary mb-6">{activeCourse.instructor}</p>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Progresso</span>
                    <span className="font-medium text-foreground">{activeCourse.progress || 0}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                      style={{ width: `${activeCourse.progress || 0}%` }}
                    >
                      <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] skew-x-12"></div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => onCourseClick(activeCourse.id)}
                    className="flex-1 bg-primary text-white py-2.5 rounded-xl font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
                  >
                    <PlayCircle size={18} /> Continuar
                  </button>
                  <button 
                    onClick={() => onCourseClick(activeCourse.id)}
                    className="px-4 py-2.5 rounded-xl border border-border text-text-secondary hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                  >
                    Detalhes
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface rounded-2xl border border-border p-8 text-center">
              <p className="text-text-secondary">Nenhum curso em andamento. Comece um novo!</p>
            </div>
          )}

          {/* Activity Chart */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Activity size={20} className="text-primary" />
                Atividade Semanal
              </h3>
              <select className="bg-secondary/50 border border-border rounded-lg text-xs px-2 py-1 text-text-secondary focus:outline-none">
                <option>Esta Semana</option>
                <option>Semana Passada</option>
              </select>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'var(--color-secondary)', opacity: 0.4 }}
                    contentStyle={{ 
                      backgroundColor: 'var(--color-surface)', 
                      borderColor: 'var(--color-border)', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    itemStyle={{ color: 'var(--color-text)' }}
                  />
                  <Bar 
                    dataKey="hours" 
                    fill="var(--color-primary)" 
                    radius={[4, 4, 0, 0]} 
                    barSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column - Categories & Next Up */}
        <div className="space-y-8">
          {/* Categories */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Categorias</h3>
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--color-surface)', 
                      borderColor: 'var(--color-border)', 
                      borderRadius: '8px' 
                    }}
                    itemStyle={{ color: 'var(--color-text)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <span className="block text-2xl font-bold text-foreground">{courses.length}</span>
                  <span className="text-xs text-text-secondary uppercase">Cursos</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              {categoryData.map((cat, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <span className="text-text-secondary">{cat.name}</span>
                  </div>
                  <span className="font-medium text-foreground">{cat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Next Up */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-4">Próximos da Lista</h3>
            <div className="space-y-4">
              {nextUpCourses.map(course => (
                <div key={course.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors cursor-pointer group border border-transparent hover:border-border">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-text-secondary group-hover:text-primary transition-colors">
                    <PlayCircle size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">{course.name}</h4>
                    <p className="text-xs text-text-secondary truncate">{course.instructor}</p>
                  </div>
                </div>
              ))}
              {nextUpCourses.length === 0 && (
                <p className="text-sm text-text-secondary text-center py-4">Lista vazia. Adicione novos cursos!</p>
              )}
            </div>
            <button className="w-full mt-4 py-2 text-sm text-primary font-medium hover:bg-primary/5 rounded-lg transition-colors">
              Ver Todos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;