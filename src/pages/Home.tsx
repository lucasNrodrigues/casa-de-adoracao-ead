import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Course, WHATSAPP_GROUP } from '../data/cursos';

interface HomeProps {
  courses: Course[];
  completedLessons: string[];
  onOpenEnroll: () => void;
}

export function Home({ courses, completedLessons, onOpenEnroll }: HomeProps) {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const categories = ['Todos', ...Array.from(new Set(courses.map((c) => c.category)))];

  const filteredCourses =
    activeFilter === 'Todos'
      ? courses
      : courses.filter((c) => c.category === activeFilter);

  const emAndamento = courses.find((c) => {
  const feitas = c.lessons.filter((l) => completedLessons.includes(l.id)).length;
  return feitas > 0 && feitas < c.lessons.length;
});

  return (
    <>
      <section className="relative overflow-hidden border-b border-gold-500/15">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.14),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(179,142,34,0.12),transparent_40%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-xs font-medium tracking-wider uppercase mb-4">
              Venha descobrir o seu talento!
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight mb-3">
              Reino de Sacerdotes,{" "}
              <span className="gold-text">aprenda a louvar com excelência</span>
            </h1>
            <p className="text-amber-100/75 text-sm sm:text-base max-w-xl">
              Escolha um curso abaixo para assistir às videoaulas e acompanhar o
              seu progresso.
            </p>

            {emAndamento && (
              <Link
                to={`/curso/${emAndamento.id}`}
                className="inline-block mt-4 gold-gradient text-espresso-950 font-bold px-5 py-2.5 rounded-full text-sm"
              >
                Continuar o curso de {emAndamento.name}
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            <div className="bg-espresso-900 border border-gold-500/20 rounded-xl px-4 py-3">
              <div className="text-amber-100/60 text-[11px] uppercase tracking-wider">
                Modalidade
              </div>
              <div className="font-semibold text-gold-300">
                Semipresencial / EAD
              </div>
            </div>
            <div className="bg-espresso-900 border border-gold-500/20 rounded-xl px-4 py-3">
              <div className="text-amber-100/60 text-[11px] uppercase tracking-wider">
                Local
              </div>
              <div className="font-semibold text-amber-50">
                Major Sales - RN
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="cursos" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-gold-300">
              Nossos Cursos
            </h2>
            <p className="text-sm text-amber-100/70">
              Cada curso abre em sua própria página com playlist de aulas.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isActive = cat === activeFilter;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                    isActive
                      ? "gold-gradient text-espresso-950 border-transparent"
                      : "bg-espresso-900 text-amber-100/80 border-gold-500/20 hover:border-gold-400"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const doneCount = course.lessons.filter((l) =>
              completedLessons.includes(l.id),
            ).length;
            return (
              <Link
                key={course.id}
                to={`/curso/${course.id}`}
                className="group rounded-2xl p-6 border border-gold-500/20 bg-espresso-900 hover:border-gold-400 hover:shadow-lg hover:shadow-gold-500/10 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-gold-500/10 text-gold-300 border border-gold-500/20">
                      {course.category}
                    </span>
                    <span className="text-xs text-amber-100/60">
                      {course.lessons.length}{" "}
                      {course.lessons.length === 1 ? "aula" : "aulas"}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-amber-50 mb-1 group-hover:text-gold-300 transition">
                    {course.name}
                  </h3>
                  <p className="text-xs text-gold-400/90 mb-2">
                    {course.professor}
                  </p>
                  <p className="text-sm text-amber-100/70 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gold-500/15 flex items-center justify-between text-xs">
                  <span className="text-amber-100/60">
                    {doneCount}/{course.lessons.length} concluídas
                  </span>
                  <span className="text-gold-300 font-semibold inline-flex items-center gap-1">
                    Abrir curso <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-2xl border border-gold-500/25 bg-gradient-to-r from-espresso-900 to-espresso-800 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-xs uppercase tracking-widest text-gold-400 font-semibold mb-1">
              Inscrições Abertas
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-50">
              Quer tirar dúvidas ou garantir sua vaga?
            </h3>
            <p className="text-sm text-amber-100/75 mt-1">
              Igreja Casa de Adoração em Major Sales, com aulas presenciais e
              online.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <button
              onClick={onOpenEnroll}
              className="gold-gradient text-espresso-950 font-bold px-6 py-3 rounded-full hover:brightness-110 transition"
            >
              Falar no WhatsApp
            </button>
            <a
              href={WHATSAPP_GROUP}
              target="_blank"
              rel="noreferrer"
              className="border border-gold-500/40 text-gold-300 font-bold px-6 py-3 rounded-full hover:border-gold-400 transition"
            >
              Entrar no grupo
            </a>
          </div>
        </div>
      </section>
    </>
  );
}