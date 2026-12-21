import { Link, useNavigate, useLocation } from "react-router-dom";

interface NavbarProps {
  onOpenEnroll: () => void;
  onOpenAdmin: () => void;
  userEmail: string | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function Navbar({
  onOpenEnroll,
  onOpenAdmin,
  userEmail,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  function handleGoHome() {
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleGoCursos() {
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
    <header className="sticky top-0 z-40 border-b border-gold-500/20 bg-espresso-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleGoHome}
          className="flex items-center gap-3 text-left"
        >
          <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-espresso-950 font-display font-bold text-lg shadow-lg shadow-gold-500/20">
            CA
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-gold-300 text-sm sm:text-base tracking-wide">
              Casa de Adoração
            </div>
            <div className="text-[11px] text-amber-100/60 tracking-widest uppercase">
              Escola de Música
            </div>
          </div>
        </button>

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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/35 bg-espresso-900 text-gold-300 hover:bg-espresso-800 transition"
          >
            Admin
          </button>

          <button
            type="button"
            onClick={onOpenEnroll}
            className="gold-gradient text-espresso-950 font-semibold text-xs sm:text-sm px-4 py-2 rounded-full hover:brightness-110 transition shadow-md shadow-gold-500/20"
          >
            Inscreva-se
          </button>
          {userEmail ? (
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/25 bg-espresso-950 text-amber-100/80 hover:border-gold-400 hover:text-gold-300 transition"
              title={userEmail}
            >
              Sair
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border border-gold-500/25 bg-espresso-950 text-amber-100 hover:border-gold-400 hover:text-gold-300 transition"
            >
              Entrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
