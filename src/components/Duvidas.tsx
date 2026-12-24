import { useState, useEffect, useCallback, FormEvent } from 'react';
import { supabase } from '../lib/supabase';

interface Duvida {
  id: string;
  user_id: string;
  author_name: string;
  question: string;
  answer: string | null;
}

interface Props {
  lessonId: string;
  userId: string | null;
  isAdmin: boolean;
}

const campo =
  'w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3 py-2 text-sm text-amber-50';
const botao = 'self-start gold-gradient text-espresso-950 font-bold rounded-xl px-4 py-2 text-sm';

export function Duvidas({ lessonId, userId, isAdmin }: Props) {
  const [lista, setLista] = useState<Duvida[]>([]);
  const [nome, setNome] = useState('');
  const [pergunta, setPergunta] = useState('');
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!userId) return setLista([]);
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at');
    if (error) return setErro('Não foi possível carregar as dúvidas.');
    setLista(data);
  }, [lessonId, userId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function perguntar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    const { error } = await supabase.from('questions').insert({
      lesson_id: lessonId,
      author_name: nome.trim(),
      question: pergunta.trim(),
    });
    if (error) return setErro('Não foi possível enviar sua dúvida.');
    setPergunta('');
    carregar();
  }

  async function responder(e: FormEvent, id: string) {
    e.preventDefault();
    const answer = respostas[id]?.trim();
    if (!answer) return;
    const { error } = await supabase.from('questions').update({ answer }).eq('id', id);
    if (error) return setErro('Não foi possível salvar a resposta.');
    carregar();
  }

  async function apagar(id: string) {
    if (!window.confirm('Apagar esta dúvida?')) return;
    const { error } = await supabase.from('questions').delete().eq('id', id);
    if (error) return setErro('Não foi possível apagar.');
    carregar();
  }

  if (!userId) {
    return <p className="text-sm text-amber-100/70">Entre na sua conta para ver e enviar dúvidas.</p>;
  }

  return (
    <div className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-5 space-y-4">
      <h3 className="font-semibold text-gold-300">Dúvidas sobre esta aula</h3>

      {lista.map((d) => (
        <div key={d.id} className="border-b border-gold-500/15 pb-3 text-sm space-y-1">
          <p className="text-amber-50"><strong>{d.author_name}:</strong> {d.question}</p>
          {d.answer && <p className="text-gold-300">Resposta: {d.answer}</p>}
          {isAdmin && (
            <form onSubmit={(e) => responder(e, d.id)} className="flex gap-2">
              <input placeholder="Responder" value={respostas[d.id] ?? d.answer ?? ''}
                onChange={(e) => setRespostas({ ...respostas, [d.id]: e.target.value })}
                className={campo} />
              <button type="submit" className={botao}>Salvar</button>
            </form>
          )}
          {(isAdmin || d.user_id === userId) && (
            <button type="button" onClick={() => apagar(d.id)} className="text-red-400 text-xs">
              Apagar
            </button>
          )}
        </div>
      ))}

      <form onSubmit={perguntar} className="flex flex-col gap-2">
        <input required maxLength={60} placeholder="Seu nome" value={nome}
          onChange={(e) => setNome(e.target.value)} className={campo} />
        <textarea required maxLength={500} rows={2} placeholder="Escreva sua dúvida" value={pergunta}
          onChange={(e) => setPergunta(e.target.value)} className={campo} />
        <button type="submit" className={botao}>Enviar dúvida</button>
      </form>
      {erro && <p className="text-xs text-red-400">{erro}</p>}
    </div>
  );
}