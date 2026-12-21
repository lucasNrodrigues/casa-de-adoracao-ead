import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Music, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';

export interface Teacher {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
}

const FALLBACK_TEACHERS: Teacher[] = [
  {
    id: 'prof-1',
    name: 'Equipe de Violão',
    role: 'Violão & Harmonia',
    bio: 'Base rítmica, acordes e acompanhamento para ministério de louvor.',
    photoUrl: '',
  },
  {
    id: 'prof-2',
    name: 'Equipe de Teclado',
    role: 'Teclado & Arranjos',
    bio: 'Pads, inversões e dinâmica para cultos e ensaios.',
    photoUrl: '',
  },
];

export function Sobre() {
  const [teachers, setTeachers] = useState<Teacher[]>(FALLBACK_TEACHERS);

  useEffect(() => {
    window.scrollTo(0, 0);

    supabase
      .from('teachers')
      .select('*')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setTeachers(
            data.map((row) => ({
              id: row.id,
              name: row.name,
              role: row.role,
              bio: row.bio || '',
              photoUrl: row.photo_url || '',
            }))
          );
        }
      });
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gold-300 hover:text-gold-400 transition mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para os cursos
        </Link>

        <div className="rounded-2xl border border-gold-500/20 bg-espresso-900 p-6 sm:p-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-xs font-semibold uppercase tracking-wider">
            Sobre a Plataforma
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-amber-50">
            Casa de Adoração — <span className="gold-text">Reino de Sacerdotes</span>
          </h1>
          <p className="text-sm sm:text-base text-amber-100/75 leading-relaxed max-w-3xl">
            Este portal EAD foi criado para acompanhar os alunos da nossa escola de música em
            Major Sales - RN, unindo aulas em vídeo, materiais de apoio (cifras e PDFs),
            progresso sincronizado por conta e emissão de certificado ao concluir 100% do curso.
          </p>

          <div className="flex flex-wrap gap-3 pt-2 text-xs text-amber-100/80">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-espresso-950 border border-gold-500/20">
              <MapPin className="w-3.5 h-3.5 text-gold-400" /> Major Sales - RN
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-espresso-950 border border-gold-500/20">
              <Music className="w-3.5 h-3.5 text-gold-400" /> Semipresencial / EAD
            </span>
          </div>
        </div>
      </div>

      {/* Mural de Professores */}
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-gold-300">
            Mural de Professores
          </h2>
          <p className="text-sm text-amber-100/70">
            Quem conduz as aulas e acompanha o desenvolvimento musical da turma.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.map((teacher) => (
            <article
              key={teacher.id}
              className="rounded-2xl border border-gold-500/20 bg-espresso-900 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] w-full bg-espresso-950 flex items-center justify-center overflow-hidden">
                {teacher.photoUrl ? (
                  <img
                    src={teacher.photoUrl}
                    alt={teacher.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display text-3xl font-bold text-gold-400/70">
                    {teacher.name
                      .split(' ')
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')}
                  </span>
                )}
              </div>

              <div className="p-5 space-y-1.5">
                <div className="text-xs uppercase tracking-wider text-gold-400 font-semibold">
                  {teacher.role}
                </div>
                <h3 className="font-display text-lg font-bold text-amber-50">
                  {teacher.name}
                </h3>
                {teacher.bio && (
                  <p className="text-sm text-amber-100/70 leading-relaxed">
                    {teacher.bio}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}