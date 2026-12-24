import { useState, useEffect, useCallback, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { Course } from '../data/cursos';

interface Evento {
  id: string;
  course_id: string;
  starts_at: string;
  location: string;
}

const campo =
  'bg-espresso-950 border border-gold-500/25 rounded-xl px-3 py-2 text-sm text-amber-50';

export function Agenda({ courses, isAdmin }: { courses: Course[]; isAdmin: boolean }) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [curso, setCurso] = useState('');
  const [data, setData] = useState('');
  const [local, setLocal] = useState('');
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .gte('starts_at', new Date().toISOString())
      .order('starts_at');
    if (error) return setErro('Não foi possível carregar a agenda.');
    setEventos(data);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    const { error } = await supabase.from('events').insert({
      course_id: curso,
      starts_at: new Date(data).toISOString(),
      location: local.trim(),
    });
    if (error) return setErro('Não foi possível salvar a aula.');
    setData('');
    carregar();
  }

  async function apagar(id: string) {
    if (!window.confirm('Apagar esta aula da agenda?')) return;
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) return setErro('Não foi possível apagar.');
    carregar();
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h2 className="font-display text-xl font-bold text-gold-300 mb-4">Aulas presenciais</h2>

      {eventos.length === 0 && (
        <p className="text-sm text-amber-100/60">Nenhuma aula marcada por enquanto.</p>
      )}

      <ul className="divide-y divide-gold-500/15">
        {eventos.map((ev) => (
          <li key={ev.id} className="py-3 flex justify-between gap-3 text-sm">
            <div>
              <div className="font-semibold text-amber-50">
                {courses.find((c) => c.id === ev.course_id)?.name}
              </div>
              <div className="text-amber-100/70">
                {new Date(ev.starts_at).toLocaleString('pt-BR', {
                  weekday: 'long', day: '2-digit', month: '2-digit',
                  hour: '2-digit', minute: '2-digit',
                })}, {ev.location}
              </div>
            </div>
            {isAdmin && (
              <button type="button" onClick={() => apagar(ev.id)} className="text-red-400 text-xs">
                Apagar
              </button>
            )}
          </li>
        ))}
      </ul>

      {isAdmin && (
        <form onSubmit={salvar} className="mt-4 grid gap-2 sm:grid-cols-4">
          <select required value={curso} onChange={(e) => setCurso(e.target.value)} className={campo}>
            <option value="">Escolha o curso</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input type="datetime-local" required value={data}
            onChange={(e) => setData(e.target.value)} className={campo} />
          <input required placeholder="Local" value={local}
            onChange={(e) => setLocal(e.target.value)} className={campo} />
          <button type="submit" className="gold-gradient text-espresso-950 font-bold rounded-xl py-2 text-sm">
            Marcar aula
          </button>
        </form>
      )}

      {erro && <p className="mt-2 text-xs text-red-400">{erro}</p>}
    </section>
  );
}