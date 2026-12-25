import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Pendente {
  id: string;
  author_name: string;
  question: string;
  lessons: { title: string; course_id: string };
}

export function DuvidasPendentes({ isAdmin }: { isAdmin: boolean }) {
  const [lista, setLista] = useState<Pendente[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    supabase
      .from('questions')
      .select('id, author_name, question, lessons(title, course_id)')
      .is('answer', null)
      .order('created_at')
      .then(({ data, error }) => {
        if (error) return console.error(error);
        setLista(data as unknown as Pendente[]);
      });
  }, [isAdmin]);

  if (!isAdmin || lista.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h2 className="font-display text-xl font-bold text-gold-300 mb-3">
        Dúvidas sem resposta ({lista.length})
      </h2>
      <ul className="space-y-2">
        {lista.map((d) => (
          <li key={d.id} className="text-sm text-amber-50">
            <Link to={`/curso/${d.lessons.course_id}`} className="text-gold-400 underline">
              {d.lessons.title}
            </Link>
            : {d.author_name} perguntou "{d.question}"
          </li>
        ))}
      </ul>
    </section>
  );
}