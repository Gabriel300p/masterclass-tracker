'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Course } from '@/types';
import CourseCard from './CourseCard';
import CourseModal from './CourseModal';
import TimelineView from './TimelineView';
import TrackerView from './TrackerView';
import CalendarView from './CalendarView';
import Overview from './Overview';
import { LayoutGrid, List, Calendar as CalendarIcon, Activity, Search, Filter, Home } from 'lucide-react';

const SidebarItem = ({ icon, active, onClick, tooltip }: { icon: React.ReactNode, active: boolean, onClick: () => void, tooltip: string }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all duration-300 group relative flex items-center justify-center ${active ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'text-text-secondary hover:bg-secondary hover:text-foreground'}`}
  >
    {icon}
    <span className="absolute left-14 bg-surface text-foreground text-xs font-medium px-2 py-1 rounded border border-border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
      {tooltip}
    </span>
  </button>
);

const Dashboard: React.FC = () => {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingLessonId, setUpdatingLessonId] = useState<number | null>(null);

  // Fetch courses
  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['courses'],
    queryFn: async () => {
      const res = await fetch('/api/courses');
      if (!res.ok) throw new Error('Failed to fetch courses');
      return res.json();
    },
  });

  // Fetch single course details when modal is open
  const { data: selectedCourseDetails, isLoading: isLoadingDetails } = useQuery<Course>({
    queryKey: ['course', selectedCourseId],
    queryFn: async () => {
      if (!selectedCourseId) return null;
      const res = await fetch(`/api/courses/${selectedCourseId}`);
      if (!res.ok) throw new Error('Failed to fetch course');
      return res.json();
    },
    enabled: !!selectedCourseId && isModalOpen,
  });

  const courseFromList = courses.find(c => c.id === selectedCourseId);
  const displayCourse = selectedCourseDetails || courseFromList || null;

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course', selectedCourseId] });
    },
  });

  const toggleLessonMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: number; completed: boolean }) => {
      setUpdatingLessonId(id);
      const res = await fetch(`/api/lessons/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });
      if (!res.ok) throw new Error('Failed to toggle lesson');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course', selectedCourseId] });
    },
    onSettled: () => {
      setUpdatingLessonId(null);
    }
  });

  const addNoteMutation = useMutation({
    mutationFn: async ({ id, type, text }: { id: number; type: string; text: string }) => {
      const res = await fetch(`/api/courses/${id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, content: text }),
      });
      if (!res.ok) throw new Error('Failed to add note');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course', selectedCourseId] });
    },
  });

  const handleCourseClick = (courseOrId: Course | number) => {
    if (typeof courseOrId === 'number') {
      setSelectedCourseId(courseOrId);
    } else {
      setSelectedCourseId(courseOrId.id);
    }
    setIsModalOpen(true);
  };

  const handleUpdateStatus = (courseId: number, status: 'todo' | 'progress' | 'completed') => {
    updateStatusMutation.mutate({ id: courseId, status });
  };

  const handleToggleLesson = (lessonId: number, completed: boolean) => {
    toggleLessonMutation.mutate({ id: lessonId, completed });
  };

  const handleAddNote = (courseId: number, type: 'daily' | 'quote' | 'takeaway', text: string) => {
    addNoteMutation.mutate({ id: courseId, type, text });
  };

  // Filter courses
  const filteredCourses = courses.filter(course => 
    course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.instructor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen text-white">Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-8 bg-surface border-r border-border z-20">
        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold text-xl mb-12 shadow-lg shadow-primary/20">
          M
        </div>
        
        <nav className="flex flex-col gap-6 w-full px-2">
          <SidebarItem icon={<Home size={22} />} active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} tooltip="Visão Geral" />
          <SidebarItem icon={<LayoutGrid size={22} />} active={activeTab === 'courses'} onClick={() => setActiveTab('courses')} tooltip="Meus Cursos" />
          <SidebarItem icon={<CalendarIcon size={22} />} active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} tooltip="Calendário" />
          <SidebarItem icon={<List size={22} />} active={activeTab === 'timeline'} onClick={() => setActiveTab('timeline')} tooltip="Linha do Tempo" />
          <SidebarItem icon={<Activity size={22} />} active={activeTab === 'tracker'} onClick={() => setActiveTab('tracker')} tooltip="Estatísticas" />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="pl-20 min-h-screen">
        <div className="max-w-7xl mx-auto p-8">
          
          {/* Header */}
          <header className="flex justify-between items-center mb-10 animate-in fade-in-50 slide-in-from-top-5 duration-500">
            <div>
              <h1 className="text-3xl font-bold text-foreground tracking-tight">
                {activeTab === 'overview' && 'Visão Geral'}
                {activeTab === 'courses' && 'Meus Cursos'}
                {activeTab === 'calendar' && 'Calendário de Estudos'}
                {activeTab === 'timeline' && 'Sua Jornada'}
                {activeTab === 'tracker' && 'Estatísticas & Progresso'}
              </h1>
              <p className="text-text-secondary mt-1">
                {activeTab === 'overview' && 'Bem-vindo de volta! Aqui está o resumo do seu progresso.'}
                {activeTab === 'courses' && 'Gerencie seus cursos e continue aprendendo.'}
                {activeTab === 'calendar' && 'Organize seus horários e metas.'}
                {activeTab === 'timeline' && 'Visualize sua evolução cronológica.'}
                {activeTab === 'tracker' && 'Acompanhe suas métricas e conquistas.'}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Buscar cursos..." 
                  className="bg-surface border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="p-2.5 bg-surface border border-border rounded-xl hover:bg-secondary text-text-secondary hover:text-foreground transition-colors">
                <Filter size={20} />
              </button>
              <div className="w-10 h-10 rounded-full bg-linear-to-r from-blue-500 to-purple-500 border-2 border-surface shadow-lg"></div>
            </div>
          </header>

          {/* Content Views */}
          <div className="animate-in fade-in duration-500">
            {activeTab === 'overview' && <Overview courses={courses} onCourseClick={handleCourseClick} />}
            
            {activeTab === 'courses' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    onClick={handleCourseClick} 
                  />
                ))}
              </div>
            )}

            {activeTab === 'calendar' && <CalendarView courses={courses} />}
            {activeTab === 'timeline' && <TimelineView courses={courses} />}
            {activeTab === 'tracker' && <TrackerView courses={courses} />}
          </div>
        </div>
      </main>

      {/* Course Modal */}
      <CourseModal 
        course={displayCourse} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onUpdateStatus={handleUpdateStatus}
        onAddNote={handleAddNote} 
        onToggleLesson={handleToggleLesson}
        isUpdating={updateStatusMutation.isPending || toggleLessonMutation.isPending || addNoteMutation.isPending}
        updatingLessonId={updatingLessonId}
        isLoadingDetails={isLoadingDetails}
      />
    </div>
  );
};

export default Dashboard;