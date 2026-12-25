import { useState, FormEvent } from 'react';
import { supabase } from '../lib/supabase';

export function RedefinirSenha() {
  const [senha, setSenha] = useState('');
  const [msg, setMsg] = useState('');

  async function salvar(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: senha });
    setMsg(error ? 'Não foi possível salvar. Peça um novo link.' : 'Senha alterada!');
  }

  return (
    <form onSubmit={salvar} className="max-w-sm mx-auto px-4 py-16 flex flex-col gap-3">
      <h1 className="font-display text-xl text-gold-300">Nova senha</h1>
      <input
        type="password" required minLength={6} value={senha}
        onChange={(e) => setSenha(e.target.value)}
        placeholder="Mínimo de 6 caracteres"
        className="bg-espresso-950 border border-gold-500/25 rounded-xl px-3 py-2 text-amber-50"
      />
      <button type="submit" className="gold-gradient text-espresso-950 font-bold rounded-xl py-2">
        Salvar senha
      </button>
      <p className="text-sm text-gold-400">{msg}</p>
    </form>
  );
}