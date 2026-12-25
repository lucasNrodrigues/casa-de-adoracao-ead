import { useState, useEffect, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function RedefinirSenha() {
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const errorDesc = hashParams.get('error_description');
    if (errorDesc) {
      setIsError(true);
      setMsg('Link inválido ou expirado. Peça uma nova redefinição de senha.');
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) {
        setReady(true);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setMsg('');
    setIsError(false);

    if (senha !== confirmar) {
      setIsError(true);
      setMsg('As senhas não conferem.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setLoading(false);

    if (error) {
      setIsError(true);
      setMsg('Não foi possível salvar. Peça um novo link.');
      return;
    }

    setSenha('');
    setConfirmar('');
    setMsg('Senha alterada com sucesso!');
  }

  return (
    <form onSubmit={salvar} className="max-w-sm mx-auto px-4 py-16 flex flex-col gap-3">
      <h1 className="font-display text-xl text-gold-300">Nova senha</h1>

      {!ready && !isError && (
        <p className="text-xs text-amber-100/70">
          Validando o link de recuperação... Se demorar, abra o link direto do e-mail de novo.
        </p>
      )}

      <input
        type="password"
        required
        minLength={6}
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        placeholder="Nova senha (mínimo 6 caracteres)"
        className="bg-espresso-950 border border-gold-500/25 rounded-xl px-3 py-2 text-amber-50"
      />

      <input
        type="password"
        required
        minLength={6}
        value={confirmar}
        onChange={(e) => setConfirmar(e.target.value)}
        placeholder="Repita a nova senha"
        className="bg-espresso-950 border border-gold-500/25 rounded-xl px-3 py-2 text-amber-50"
      />

      <button
        type="submit"
        disabled={loading}
        className="gold-gradient text-espresso-950 font-bold rounded-xl py-2 disabled:opacity-60"
      >
        {loading ? 'Salvando...' : 'Salvar senha'}
      </button>

      {msg && (
        <p className={`text-sm ${isError ? 'text-red-400' : 'text-gold-400'}`}>
          {msg}
        </p>
      )}

      <Link to="/" className="text-xs text-amber-100/70 hover:text-gold-300 mt-2">
        Voltar para o início
      </Link>
    </form>
  );
}