import React, { useState } from 'react';
import { Course } from '@/types';
import { X, BookOpen, Clock, Calendar, CheckCircle2, PlayCircle, Circle, MessageSquare, Quote, Lightbulb, ListVideo, Loader2 } from 'lucide-react';

interface CourseModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (courseId: number, status: 'todo' | 'progress' | 'completed') => void;
  onAddNote: (courseId: number, type: 'daily' | 'quote' | 'takeaway', text: string) => void;
  onToggleLesson: (lessonId: number, completed: boolean) => void;
  isUpdating?: boolean;
  updatingLessonId?: number | null;
  isLoadingDetails?: boolean;
}

const CourseModal: React.FC<CourseModalProps> = ({ course, isOpen, onClose, onUpdateStatus, onAddNote, onToggleLesson, isUpdating = false, updatingLessonId = null, isLoadingDetails = false }) => {
  const [dailyNote, setDailyNote] = useState('');
  const [quoteNote, setQuoteNote] = useState('');
  const [takeawayNote, setTakeawayNote] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'notes' | 'lessons'>('details');
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);

  React.useEffect(() => {
    if (!isUpdating) {
      setPendingStatus(null);
    }
  }, [isUpdating]);

  if (!isOpen || !course) return null;

  const handleStatusClick = (status: 'todo' | 'progress' | 'completed') => {
    setPendingStatus(status);
    onUpdateStatus(course.id, status);
  };

  const formatDuration = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h${m > 0 ? m + 'm' : ''}`;
  };

  const handleAddNote = (type: 'daily' | 'quote' | 'takeaway') => {
    let text = '';
    if (type === 'daily') {
      text = dailyNote;
      setDailyNote('');
    } else if (type === 'quote') {
      text = quoteNote;
      setQuoteNote('');
    } else if (type === 'takeaway') {
      text = takeawayNote;
      setTakeawayNote('');
    }

    if (text.trim()) {
      onAddNote(course.id, type, text);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="bg-surface rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 border border-border" 
        onClick={e => e.stopPropagation()}
      >
        {/* Header with Cover Image or Gradient */}
        <div className="relative h-48 shrink-0">
          {course.coverImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={course.coverImage} alt={course.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-surface via-black/40 to-transparent"></div>
            </>
          ) : (
            <div className="w-full h-full bg-linear-to-br from-slate-800 to-slate-900 relative">
               <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            </div>
          )}
          
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full text-white transition-colors z-10"
          >
            <X size={20} />
          </button>

          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-md text-xs font-medium text-white border border-white/10">
                {course.category}
              </span>
              {course.status === 'completed' && (
                <span className="px-2.5 py-1 rounded-md bg-green-500/20 backdrop-blur-md text-xs font-medium text-green-400 border border-green-500/20 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Concluído
                </span>
              )}
            </div>
            <h2 className="text-3xl font-bold text-white shadow-black/50 drop-shadow-md">{course.name}</h2>
            <p className="text-white/80 font-medium text-lg mt-1">{course.instructor}</p>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border px-8">
            <button 
              onClick={() => setActiveTab('details')}
              className={`py-4 px-2 text-sm font-medium border-b-2 transition-colors mr-6 ${activeTab === 'details' ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-foreground'}`}
            >
              Detalhes do Curso
            </button>
            <button 
              onClick={() => setActiveTab('lessons')}
              className={`py-4 px-2 text-sm font-medium border-b-2 transition-colors mr-6 ${activeTab === 'lessons' ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-foreground'}`}
            >
              Aulas ({course.lessons?.length || 0})
            </button>
            <button 
              onClick={() => setActiveTab('notes')}
              className={`py-4 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'notes' ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-foreground'}`}
            >
              Anotações
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8">
            {activeTab === 'details' && (
              <div className="space-y-8">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-secondary/30 border border-border flex flex-col items-center text-center">
                    <BookOpen className="text-primary mb-2" size={24} />
                    <span className="text-2xl font-bold text-foreground">{course.lessonsCount || course.lessons?.length || 0}</span>
                    <span className="text-xs text-text-secondary uppercase tracking-wider font-medium">Aulas</span>
                  </div>
                  <div className="p-4 rounded-xl bg-secondary/30 border border-border flex flex-col items-center text-center">
                    <Clock className="text-primary mb-2" size={24} />
                    <span className="text-2xl font-bold text-foreground">{formatDuration(course.duration_hours || 0)}</span>
                    <span className="text-xs text-text-secondary uppercase tracking-wider font-medium">Duração</span>
                  </div>
                  <div className="p-4 rounded-xl bg-secondary/30 border border-border flex flex-col items-center text-center">
                    <Calendar className="text-primary mb-2" size={24} />
                    <span className="text-sm font-bold text-foreground mt-1">{course.startDate ? new Date(course.startDate).toLocaleDateString('pt-BR') : '-'}</span>
                    <span className="text-xs text-text-secondary uppercase tracking-wider font-medium mt-1">Início</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Sobre o Curso</h3>
                  <p className="text-text-secondary leading-relaxed">
                    {course.description || "Sem descrição disponível."}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Status</h3>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleStatusClick('todo')}
                      disabled={isUpdating}
                      className={`flex-1 py-3 rounded-xl border font-medium transition-all cursor-pointer flex items-center justify-center gap-2 ${course.status === 'todo' ? 'bg-primary/10 border-primary text-primary' : 'border-border text-text-secondary hover:bg-secondary'} ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {pendingStatus === 'todo' && isUpdating ? <Loader2 className="animate-spin" size={18} /> : <Circle size={18} />}
                      A Fazer
                    </button>
                    <button 
                      onClick={() => handleStatusClick('progress')}
                      disabled={isUpdating}
                      className={`flex-1 py-3 rounded-xl border font-medium transition-all cursor-pointer flex items-center justify-center gap-2 ${course.status === 'progress' ? 'bg-blue-500/10 border-blue-500 text-blue-500' : 'border-border text-text-secondary hover:bg-secondary'} ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {pendingStatus === 'progress' && isUpdating ? <Loader2 className="animate-spin" size={18} /> : <PlayCircle size={18} />}
                      Em Progresso
                    </button>
                    <button 
                      onClick={() => handleStatusClick('completed')}
                      disabled={isUpdating}
                      className={`flex-1 py-3 rounded-xl border font-medium transition-all cursor-pointer flex items-center justify-center gap-2 ${course.status === 'completed' ? 'bg-green-500/10 border-green-500 text-green-500' : 'border-border text-text-secondary hover:bg-secondary'} ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {pendingStatus === 'completed' && isUpdating ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                      Concluído
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'lessons' && (
              <div className="space-y-4">
                {isLoadingDetails ? (
                  <div className="flex flex-col items-center justify-center py-12 text-text-secondary">
                    <Loader2 className="animate-spin mb-2" size={32} />
                    <p>Carregando aulas...</p>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-foreground">Conteúdo do Curso</h3>
                      <span className="text-sm text-text-secondary">
                        {course.lessons?.filter(l => l.completed).length || 0} de {course.lessons?.length || 0} concluídas
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {course.lessons && course.lessons.length > 0 ? (
                        course.lessons.map((lesson) => (
                          <div 
                            key={lesson.id} 
                            className={`flex items-center p-4 rounded-xl border transition-all ${lesson.completed ? 'bg-green-500/5 border-green-500/20' : 'bg-surface border-border hover:border-primary/30'}`}
                          >
                            <button 
                              onClick={() => onToggleLesson(lesson.id, !lesson.completed)}
                              disabled={isUpdating}
                              className={`mr-4 p-2 rounded-full transition-colors ${lesson.completed ? 'text-green-500 bg-green-500/10 hover:bg-green-500/20' : 'text-text-secondary hover:text-primary hover:bg-primary/10'}`}
                            >
                              {updatingLessonId === lesson.id ? (
                                <Loader2 className="animate-spin" size={20} />
                              ) : lesson.completed ? (
                                <CheckCircle2 size={20} />
                              ) : (
                                <Circle size={20} />
                              )}
                            </button>
                            <div className="flex-1">
                              <h4 className={`font-medium ${lesson.completed ? 'text-text-secondary line-through' : 'text-foreground'}`}>
                                {lesson.title}
                              </h4>
                              <div className="flex items-center gap-4 mt-1 text-xs text-text-secondary">
                                <span className="flex items-center gap-1"><Clock size={12} /> {lesson.duration} min</span>
                                <span className="flex items-center gap-1"><ListVideo size={12} /> Aula {lesson.order}</span>
                              </div>
                            </div>
                            <button className="p-2 text-text-secondary hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                              <PlayCircle size={20} />
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12 text-text-secondary">
                          <p>Nenhuma aula encontrada para este curso.</p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-8">
                {/* Daily Notes */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-primary font-semibold">
                    <MessageSquare size={18} />
                    <h3>Diário de Bordo</h3>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={dailyNote}
                      onChange={e => setDailyNote(e.target.value)}
                      placeholder="O que você aprendeu hoje?"
                      className="flex-1 bg-secondary/30 border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
                      onKeyDown={e => e.key === 'Enter' && handleAddNote('daily')}
                    />
                    <button 
                      onClick={() => handleAddNote('daily')}
                      className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      Adicionar
                    </button>
                  </div>
                  <div className="space-y-2 mt-2">
                    {course.notes?.daily?.map((note, i) => (
                      <div key={i} className="p-3 bg-secondary/20 rounded-lg text-sm text-text-secondary border border-border/50">
                        <p>{note.text}</p>
                        <span className="text-[10px] opacity-60 mt-1 block">{new Date(note.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                    {(!course.notes?.daily || course.notes.daily.length === 0) && (
                      <p className="text-sm text-text-secondary italic opacity-60">Nenhuma anotação ainda.</p>
                    )}
                  </div>
                </div>

                {/* Quotes */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-orange-500 font-semibold">
                    <Quote size={18} />
                    <h3>Citações Impactantes</h3>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={quoteNote}
                      onChange={e => setQuoteNote(e.target.value)}
                      placeholder="Uma frase marcante..."
                      className="flex-1 bg-secondary/30 border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors"
                      onKeyDown={e => e.key === 'Enter' && handleAddNote('quote')}
                    />
                    <button 
                      onClick={() => handleAddNote('quote')}
                      className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
                    >
                      Adicionar
                    </button>
                  </div>
                  <div className="space-y-2 mt-2">
                    {course.notes?.quotes?.map((note, i) => (
                      <div key={i} className="p-3 bg-orange-500/5 border border-orange-500/20 rounded-lg text-sm text-text-secondary italic">
                        &quot;{note.text}&quot;
                      </div>
                    ))}
                  </div>
                </div>

                {/* Takeaways */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-purple-500 font-semibold">
                    <Lightbulb size={18} />
                    <h3>Principais Aprendizados</h3>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={takeawayNote}
                      onChange={e => setTakeawayNote(e.target.value)}
                      placeholder="Conceito chave..."
                      className="flex-1 bg-secondary/30 border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                      onKeyDown={e => e.key === 'Enter' && handleAddNote('takeaway')}
                    />
                    <button 
                      onClick={() => handleAddNote('takeaway')}
                      className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-600 transition-colors"
                    >
                      Adicionar
                    </button>
                  </div>
                  <div className="space-y-2 mt-2">
                    {course.notes?.takeaways?.map((note, i) => (
                      <div key={i} className="p-3 bg-purple-500/5 border border-purple-500/20 rounded-lg text-sm text-text-secondary">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-purple-500 mt-0.5 shrink-0" />
                          <span>{note.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseModal;