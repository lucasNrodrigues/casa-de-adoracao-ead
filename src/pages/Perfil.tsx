import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  KeyRound,
  LogOut,
  PlayCircle,
  Save,
  User,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Course } from '../data/cursos';

const AVATARS_BUCKET = 'avatars';

interface PerfilProps {
  userId: string | null;
  userEmail: string | null;
  courses: Course[];
  completedLessons: string[];
  onLogout: () => Promise<void>;
  onOpenAuth: () => void;
}

export function Perfil({
  userId,
  userEmail,
  courses,
  completedLessons,
  onLogout,
  onOpenAuth,
}: PerfilProps) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [mainInstrument, setMainInstrument] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    async function loadProfile() {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, phone, main_instrument, avatar_url')
        .eq('id', userId)
        .maybeSingle();

      if (!active) return;

      if (data && !error) {
        setFullName(data.full_name || '');
        setPhone(data.phone || '');
        setMainInstrument(data.main_instrument || '');
        setAvatarUrl(data.avatar_url || '');
        setLoading(false);
        return;
      }

      const { data: authData } = await supabase.auth.getUser();
      if (!active) return;

      const meta = authData.user?.user_metadata || {};
      setFullName(meta.full_name || '');
      setPhone(meta.phone || '');
      setMainInstrument(meta.main_instrument || '');
      setAvatarUrl(meta.avatar_url || '');
      setLoading(false);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [userId]);

  if (!userId) {
    return (
      <section className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-8 space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-espresso-800 border border-gold-500/30 flex items-center justify-center">
            <User className="w-7 h-7 text-gold-300" />
          </div>
          <h1 className="font-display text-2xl font-bold text-gold-300">
            Acesse seu perfil
          </h1>
          <p className="text-sm text-amber-100/70">
            Entre na sua conta de aluno para editar seus dados e acompanhar seu progresso em qualquer dispositivo.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="gold-gradient text-espresso-950 font-bold px-6 py-2.5 rounded-full hover:brightness-110 transition"
          >
            Entrar ou criar conta
          </button>
        </div>
      </section>
    );
  }

  async function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${userId}/avatar-${Date.now()}.${ext}`;

    setUploading(true);
    setProfileError(null);
    setProfileMsg(null);

    const { error: uploadError } = await supabase.storage
      .from(AVATARS_BUCKET)
      .upload(filePath, file, { upsert: true });

    setUploading(false);
    e.target.value = '';

    if (uploadError) {
      setProfileError(
        `Não foi possível enviar a foto (${uploadError.message}). Verifique o bucket "avatars" no Supabase.`
      );
      return;
    }

    const { data: publicData } = supabase.storage
      .from(AVATARS_BUCKET)
      .getPublicUrl(filePath);

    setAvatarUrl(publicData.publicUrl);
    setProfileMsg('Foto carregada! Clique em "Salvar perfil" para confirmar.');
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;

    setSaving(true);
    setProfileMsg(null);
    setProfileError(null);

    const cleanName = fullName.trim() || null;
    const cleanPhone = phone.trim() || null;
    const cleanInstrument = mainInstrument.trim() || null;
    const cleanAvatar = avatarUrl.trim() || null;

    const payload = {
      id: userId,
      full_name: cleanName,
      phone: cleanPhone,
      main_instrument: cleanInstrument,
      avatar_url: cleanAvatar,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' });

    if (!error) {
      await supabase.auth.updateUser({
        data: {
          full_name: cleanName,
          phone: cleanPhone,
          main_instrument: cleanInstrument,
          avatar_url: cleanAvatar,
        },
      });
      setSaving(false);
      setProfileMsg('Perfil atualizado com sucesso!');
      return;
    }

    const { error: metaError } = await supabase.auth.updateUser({
      data: {
        full_name: cleanName,
        phone: cleanPhone,
        main_instrument: cleanInstrument,
        avatar_url: cleanAvatar,
      },
    });

    setSaving(false);

    if (metaError) {
      console.error('Erro ao salvar perfil:', error, metaError);
      setProfileError(
        `Erro ao salvar (${error.code || 'Supabase'}): ${error.message}`
      );
      return;
    }

    setProfileMsg(
      'Dados salvos na sua conta! A tabela profiles ainda está fora do cache do Supabase (PGRST205), mas nada se perdeu.'
    );
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPassMsg(null);
    setPassError(null);

    if (newPassword !== confirmPassword) {
      setPassError('As senhas não conferem.');
      return;
    }

    setSavingPass(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPass(false);

    if (error) {
      setPassError('Não foi possível alterar a senha. Tente novamente.');
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    setPassMsg('Senha alterada com sucesso!');
  }

  async function handleLogoutClick() {
    await onLogout();
    navigate('/');
  }

  const totalLessonsAll = courses.reduce((acc, c) => acc + c.lessons.length, 0);
  const doneLessonsAll = courses.reduce(
    (acc, c) => acc + c.lessons.filter((l) => completedLessons.includes(l.id)).length,
    0
  );
  const overallPercent =
    totalLessonsAll > 0 ? Math.round((doneLessonsAll / totalLessonsAll) * 100) : 0;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gold-300 hover:text-gold-400 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para os cursos
        </Link>

        <button
          type="button"
          onClick={handleLogoutClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-espresso-900 border border-gold-500/25 text-amber-100/80 hover:border-red-400/50 hover:text-red-300 transition"
        >
          <LogOut className="w-3.5 h-3.5" /> Sair da conta
        </button>
      </div>

      <div className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="relative shrink-0">
          <div className="w-24 h-24 rounded-full bg-espresso-950 border-2 border-gold-400/60 overflow-hidden flex items-center justify-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName || 'Foto do aluno'}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-gold-400/70" />
            )}
          </div>

          <label
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full gold-gradient text-espresso-950 flex items-center justify-center cursor-pointer shadow-lg hover:brightness-110 transition"
            title="Trocar foto"
          >
            <Camera className="w-4 h-4" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleAvatarUpload}
            />
          </label>
        </div>

        <div className="text-center sm:text-left flex-1 min-w-0">
          <h1 className="font-display text-2xl font-bold text-gold-300 truncate">
            {fullName || 'Aluno(a)'}
          </h1>
          <p className="text-sm text-amber-100/70 truncate">{userEmail}</p>
          {mainInstrument && (
            <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-espresso-950 border border-gold-500/30 text-gold-300">
              {mainInstrument}
            </span>
          )}
        </div>

        <div className="w-full sm:w-52 bg-espresso-950 border border-gold-500/15 rounded-xl p-4 text-center">
          <div className="text-xs text-amber-100/65 mb-1">Progresso geral</div>
          <div className="text-2xl font-bold text-gold-400">{overallPercent}%</div>
          <div className="text-[11px] text-amber-100/50 mt-0.5">
            {doneLessonsAll} de {totalLessonsAll} aulas concluídas
          </div>
          <div className="w-full h-1.5 rounded-full bg-espresso-800 overflow-hidden mt-2.5">
            <div
              className="h-full gold-gradient transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-gold-300">
              Dados pessoais
            </h2>

            {loading ? (
              <p className="text-sm text-amber-100/60">Carregando seus dados...</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-amber-100/80 mb-1">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Seu nome"
                      className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-amber-100/80 mb-1">
                      WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(84) 99999-9999"
                      className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-amber-100/80 mb-1">
                    Instrumento / Foco principal
                  </label>
                  <select
                    value={mainInstrument}
                    onChange={(e) => setMainInstrument(e.target.value)}
                    className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                  >
                    <option value="">Selecione...</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {profileError && <p className="text-xs text-red-400">{profileError}</p>}
                {profileMsg && (
                  <p className="text-xs text-gold-400 font-medium">{profileMsg}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold gold-gradient text-espresso-950 hover:brightness-110 transition disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Salvando...' : uploading ? 'Enviando foto...' : 'Salvar perfil'}
                  </button>
                </div>
              </>
            )}
          </form>

          <form
            onSubmit={handleChangePassword}
            className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-gold-300" />
              <h2 className="font-display text-lg font-bold text-gold-300">
                Alterar senha
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nova senha (mín. 6 caracteres)"
                className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
              />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirmar nova senha"
                className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
              />
            </div>

            {passError && <p className="text-xs text-red-400">{passError}</p>}
            {passMsg && <p className="text-xs text-gold-400 font-medium">{passMsg}</p>}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPass}
                className="px-5 py-2 rounded-xl text-sm font-semibold border border-gold-500/40 bg-espresso-800 text-gold-300 hover:bg-gold-500 hover:text-espresso-950 transition disabled:opacity-60"
              >
                {savingPass ? 'Atualizando...' : 'Atualizar senha'}
              </button>
            </div>
          </form>
        </div>

        <aside className="bg-espresso-900 border border-gold-500/20 rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="font-display text-lg font-bold text-gold-300">
            Meus cursos
          </h2>

          <div className="space-y-3">
            {courses.map((course) => {
              const total = course.lessons.length;
              const done = course.lessons.filter((l) =>
                completedLessons.includes(l.id)
              ).length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              return (
                <Link
                  key={course.id}
                  to={`/curso/${course.id}`}
                  className="block rounded-xl bg-espresso-950/70 border border-gold-500/15 p-3.5 hover:border-gold-400/60 transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-amber-50 truncate">
                      {course.name}
                    </span>
                    {pct === 100 ? (
                      <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                    ) : (
                      <PlayCircle className="w-4 h-4 text-gold-300/70 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-amber-100/60 mb-1.5">
                    <span>
                      {done}/{total} aulas
                    </span>
                    <span className="text-gold-400 font-semibold">{pct}%</span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-espresso-800 overflow-hidden">
                    <div
                      className="h-full gold-gradient transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}