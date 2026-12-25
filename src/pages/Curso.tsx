import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, FileText, Award } from 'lucide-react';
import { Course } from '../data/cursos';
import { VideoPlayer } from '../components/VideoPlayer';
import { CertificateModal } from '../components/CertificateModal';
import { Duvidas } from '../components/Duvidas';

interface CursoProps {
  courses: Course[];
  completedLessons: string[];
  onToggleComplete: (lessonId: string) => void;
  userId: string | null;
  isAdmin: boolean;
}

export function Curso({
  courses,
  completedLessons,
  onToggleComplete,
  userId,
  isAdmin,
}: CursoProps) {
  const { slug } = useParams<{ slug: string }>();
  const course = courses.find((c) => c.id === slug);

  const [lessonIndex, setLessonIndex] = useState(0);
  const [certOpen, setCertOpen] = useState(false);

    useEffect(() => {
    const i = course?.lessons.findIndex((l) => !completedLessons.includes(l.id)) ?? 0;
    setLessonIndex(Math.max(0, i));
    window.scrollTo(0, 0);
  }, [slug]);

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-gold-300 mb-3">
          Curso não encontrado
        </h2>
        <p className="text-sm text-amber-100/70 mb-6">
          O curso que você tentou acessar não existe.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 gold-gradient text-espresso-950 font-semibold px-5 py-2.5 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para os cursos
        </Link>
      </div>
    );
  }

  const safeIndex = Math.min(lessonIndex, Math.max(0, course.lessons.length - 1));
  const lesson = course.lessons[safeIndex];

  if (!lesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-amber-100/70 mb-4">Este curso ainda não tem aulas.</p>
        <Link to="/" className="text-gold-300">Voltar para os cursos</Link>
      </div>
    );
  }

  const certificateProfessor = lesson.professor?.trim() || course.professor;
  const isDone = completedLessons.includes(lesson.id);

  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < course.lessons.length - 1;

  const totalLessons = course.lessons.length;
  const doneInCourse = course.lessons.filter((l) =>
    completedLessons.includes(l.id)
  ).length;
  const percent = Math.round((doneInCourse / totalLessons) * 100);

  function handlePrevLesson() {
    if (hasPrev) {
      setLessonIndex(safeIndex - 1);
    }
  }

  function handleNextLesson() {
    if (!isDone) {
      onToggleComplete(lesson.id);
    }
    if (hasNext) {
      setLessonIndex(safeIndex + 1);
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-gold-300 hover:text-gold-400 transition mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para todos os cursos
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gold-300">
            {course.name}
          </h1>
          <p className="text-sm text-amber-100/70">{course.professor}</p>
        </div>

        <div className="w-full sm:w-72 bg-espresso-900 border border-gold-500/20 rounded-xl p-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-amber-100/75">Seu progresso</span>
            <span className="text-gold-400 font-semibold">
              {percent}% concluído ({doneInCourse}/{totalLessons})
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-espresso-800 overflow-hidden">
            <div
              className="h-full gold-gradient transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          {percent === 100 && (
            <button
              type="button"
              onClick={() => setCertOpen(true)}
              className="w-full mt-2 px-3 py-1.5 rounded-lg text-xs font-bold gold-gradient text-espresso-950 hover:brightness-110 transition inline-flex items-center justify-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5" /> Emitir certificado
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <VideoPlayer youtubeId={lesson.youtubeId} title={lesson.title} />

          <div className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="text-xs uppercase tracking-wider text-gold-400 font-semibold">
                  {lesson.module} • {lesson.duration}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-amber-50">
                  {lesson.title}
                </h2>
                <p className="text-sm text-amber-100/70">{lesson.desc}</p>

                {lesson.materialUrl && (
                  <a
                    href={lesson.materialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 self-start mt-1 px-4 py-2 rounded-xl text-xs font-semibold bg-espresso-950 border border-gold-500/30 text-gold-300 hover:border-gold-400 transition"
                  >
                    <FileText className="w-4 h-4" />
                    {lesson.materialLabel || 'Baixar material de apoio (PDF / Cifra)'}
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(lesson.id)}
                className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                  isDone
                    ? 'gold-gradient text-espresso-950'
                    : 'border border-gold-500/40 bg-espresso-800 text-gold-300 hover:bg-gold-500 hover:text-espresso-950'
                }`}
              >
                {isDone && <Check className="w-4 h-4" />}
                {isDone ? 'Aula concluída' : 'Marcar como concluída'}
              </button>
            </div>

            <div className="pt-4 border-t border-gold-500/15 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevLesson}
                disabled={!hasPrev}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-gold-500/30 bg-espresso-950 text-amber-100 hover:border-gold-400 transition inline-flex items-center gap-1.5 disabled:opacity-35 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-4 h-4" /> Aula anterior
              </button>

              <button
                type="button"
                onClick={handleNextLesson}
                disabled={!hasNext && isDone}
                className="px-4 py-2 rounded-xl text-sm font-semibold gold-gradient text-espresso-950 hover:brightness-110 transition inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
              >
                {hasNext ? 'Concluir e próxima aula' : 'Concluir aula'}
                {hasNext && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Duvidas key={lesson.id} lessonId={lesson.id} userId={userId} isAdmin={isAdmin} />
        </div>

        <aside className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-4 flex flex-col max-h-[600px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gold-500/15">
            <h3 className="font-semibold text-gold-300">Conteúdo do Curso</h3>
            <span className="text-xs text-amber-100/60">{totalLessons} aulas</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {course.lessons.map((item, idx) => {
              const active = idx === safeIndex;
              const completed = completedLessons.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLessonIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                    active
                      ? 'bg-espresso-800 border-gold-400'
                      : 'bg-espresso-950/60 border-gold-500/10 hover:border-gold-500/35'
                  }`}
                >
                  <div
                    className={`w-6 h-6 mt-0.5 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                      completed
                        ? 'gold-gradient text-espresso-950'
                        : 'bg-espresso-800 text-gold-300 border border-gold-500/30'
                    }`}
                  >
                    {completed ? '✓' : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-gold-400/90">
                      {item.module} • {item.duration}
                    </div>
                    <div className="text-sm font-medium text-amber-50 truncate">
                      {item.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      <CertificateModal
        isOpen={certOpen}
        onClose={() => setCertOpen(false)}
        courseName={course.name}
        professor={certificateProfessor}
      />
    </section>
  );
}