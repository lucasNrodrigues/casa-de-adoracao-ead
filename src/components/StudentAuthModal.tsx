import { useState, FormEvent } from "react";
import { X, LogIn, UserPlus } from "lucide-react";
import { supabase } from "../lib/supabase";

interface StudentAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function StudentAuthModal({
  isOpen,
  onClose,
  onSuccess,
}: StudentAuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      setLoading(false);
      if (error) {
        setErrorMsg("E-mail ou senha inválidos.");
        return;
      }

      setPassword("");
      onSuccess?.();
      onClose();
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      setLoading(false);
      if (error) {
        setErrorMsg(
          error.message.includes("already registered")
            ? "Este e-mail já está cadastrado. Tente entrar."
            : "Não foi possível criar a conta. Use uma senha com pelo menos 6 caracteres.",
        );
        return;
      }

      setPassword("");
      if (data.session) {
        onSuccess?.();
        onClose();
      } else {
        setSuccessMsg(
          "Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login.",
        );
        setMode("login");
      }
    }
  }

  async function recuperarSenha() {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!email.trim()) return setErrorMsg("Digite seu e-mail primeiro.");

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });

    if (error)
      return setErrorMsg("Não foi possível enviar o e-mail. Tente mais tarde.");
    setSuccessMsg("Se o e-mail estiver cadastrado, você receberá um link.");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-espresso-900 border border-gold-500/30 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-xl font-bold text-gold-300">
              {mode === "login" ? "Área do Aluno" : "Criar Conta"}
            </h3>
            <p className="text-xs text-amber-100/70">
              {mode === "login"
                ? "Entre para salvar e acompanhar seu progresso em qualquer aparelho."
                : "Cadastre-se para salvar suas aulas concluídas e emitir certificados."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-amber-100/60 hover:text-gold-300 transition"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alternar Entrar / Criar conta */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-espresso-950 border border-gold-500/20 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
              mode === "login"
                ? "gold-gradient text-espresso-950"
                : "text-amber-100/70 hover:text-gold-300"
            }`}
          >
            <LogIn className="w-3.5 h-3.5" /> Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
              mode === "signup"
                ? "gold-gradient text-espresso-950"
                : "text-amber-100/70 hover:text-gold-300"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Criar conta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs text-amber-100/80 mb-1">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Maria Clara Oliveira"
                className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-amber-100/80 mb-1">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
            />
          </div>

          <div>
            <label className="block text-xs text-amber-100/80 mb-1">
              Senha
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
            />
          </div>

          {mode === "login" && (
            <button
              type="button"
              onClick={recuperarSenha}
              className="text-xs text-gold-300"
            >
              Esqueci minha senha
            </button>
          )}

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
          {successMsg && <p className="text-xs text-gold-400">{successMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full gold-gradient text-espresso-950 font-bold py-2.5 rounded-xl hover:brightness-110 transition disabled:opacity-60"
          >
            {loading
              ? "Aguarde..."
              : mode === "login"
                ? "Entrar"
                : "Criar minha conta"}
          </button>
        </form>
      </div>
    </div>
  );
}
