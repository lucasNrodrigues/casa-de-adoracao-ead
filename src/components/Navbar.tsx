import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

interface NavbarProps {
  isAdmin: boolean;
  onOpenEnroll: () => void;
  onOpenAdmin: () => void;
  userEmail: string | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function Navbar({
  isAdmin,
  onOpenEnroll,
  onOpenAdmin,
  userEmail,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleGoHome() {
    setMenuOpen(false);
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleGoCursos() {
    setMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document
          .getElementById("cursos")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      document.getElementById("cursos")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gold-500/20 bg-espresso-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleGoHome}
          className="flex items-center gap-2 sm:gap-3 text-left min-w-0 shrink"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full gold-gradient flex items-center justify-center text-espresso-950 font-display font-bold text-xs sm:text-lg shadow-lg shadow-gold-500/20 shrink-0">
            CA
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-display font-bold text-gold-300 text-xs sm:text-base tracking-normal sm:tracking-wide truncate">
              Casa de Adoração
            </div>
            <div className="hidden sm:block text-[11px] text-amber-100/60 tracking-widest uppercase">
              Escola de Música
            </div>
          </div>
        </button>

        {/* Menu no PC */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-amber-100/80">
          <button
            type="button"
            onClick={handleGoHome}
            className="hover:text-gold-400 transition"
          >
            Início
          </button>
          <button
            type="button"
            onClick={handleGoCursos}
            className="hover:text-gold-400 transition"
          >
            Cursos
          </button>
          <Link to="/sobre" className="hover:text-gold-400 transition">
            Sobre
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden sm:inline-flex px-3 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/35 bg-espresso-900 text-gold-300 hover:bg-espresso-800 transition whitespace-nowrap"
            >
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={onOpenEnroll}
            className="gold-gradient text-espresso-950 font-semibold text-xs sm:text-sm px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full hover:brightness-110 transition shadow-md shadow-gold-500/20 whitespace-nowrap"
          >
            Inscrever
          </button>

          {userEmail ? (
            <>
              <Link
                to="/perfil"
                onClick={() => setMenuOpen(false)}
                className="hidden sm:inline-flex px-3 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/35 bg-espresso-900 text-gold-300 hover:border-gold-400 transition whitespace-nowrap"
                title={userEmail}
              >
                Perfil
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/25 bg-espresso-950 text-amber-100/80 hover:border-gold-400 hover:text-gold-300 transition whitespace-nowrap"
                title={userEmail}
              >
                Sair
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/25 bg-espresso-950 text-amber-100 hover:border-gold-400 hover:text-gold-300 transition whitespace-nowrap"
            >
              Entrar
            </button>
          )}

          {/* Botão do menu no celular */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-gold-500/25 text-gold-300 hover:bg-espresso-900 transition"
            aria-label="Abrir menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Menu aberto no celular */}
      {menuOpen && (
        <div className="md:hidden border-t border-gold-500/20 bg-espresso-950 px-4 py-3 flex flex-col gap-3 text-sm text-amber-100/90">
          <button
            type="button"
            onClick={handleGoHome}
            className="text-left py-1 hover:text-gold-400 transition"
          >
            Início
          </button>
          <button
            type="button"
            onClick={handleGoCursos}
            className="text-left py-1 hover:text-gold-400 transition"
          >
            Cursos
          </button>
          <Link
            to="/sobre"
            onClick={() => setMenuOpen(false)}
            className="py-1 hover:text-gold-400 transition"
          >
            Sobre
          </Link>
          {userEmail && (
            <Link
              to="/perfil"
              onClick={() => setMenuOpen(false)}
              className="py-1 text-gold-300 font-semibold border-t border-gold-500/15 pt-2 hover:text-gold-400 transition"
            >
              Meu perfil
            </Link>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAdmin();
              }}
              className="sm:hidden text-left py-1 text-gold-300 font-semibold border-t border-gold-500/15 pt-2"
            >
              Admin
            </button>
          )}
        </div>
      )}
    </header>
  );
}