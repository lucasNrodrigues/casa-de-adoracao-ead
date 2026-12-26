import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { X, Plus, Trash2, LogOut, Upload, BookOpen, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Course, Lesson, extractYoutubeId } from '../data/cursos';
import type * as Sobre from '../components/Sobre';

// Coloque aqui os e-mails autorizados a acessar o painel do Admin (sempre em minúsculas)
const ADMIN_EMAILS = ['lr3988506@gmail.com'];
const TEACHERS_BUCKET = 'teachers';
const COURSE_CATEGORIES = ['Cordas', 'Percussão', 'Teclas', 'Voz', 'Base'];

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  onReloadCourses: () => Promise<void>;
  onReloadTeachers?: () => Promise<void>;
  initialCourseId?: string;
}

function slugifyCourseId(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function AdminModal({
  isOpen,
  onClose,
  courses,
  onReloadCourses,
  onReloadTeachers,
  initialCourseId,
}: AdminModalProps) {
  const [activeTab, setActiveTab] = useState<'courses' | 'teachers'>('courses');

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Estado dos cursos
  const [selectedId, setSelectedId] = useState<string>(courses[0]?.id || 'violao');
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<Course | null>(null);
  const [originalLessonIds, setOriginalLessonIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estado dos professores
  const [teachers, setTeachers] = useState<Sobre.Teacher[]>([]);
  const [originalTeacherIds, setOriginalTeacherIds] = useState<string[]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [savingTeachers, setSavingTeachers] = useState(false);

  const isAdmin = Boolean(
    sessionEmail && ADMIN_EMAILS.includes(sessionEmail.toLowerCase())
  );

  const loadTeachersDraft = async () => {
    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error || !data) return;

    const mapped: Sobre.Teacher[] = data.map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      bio: row.bio || '',
      photoUrl: row.photo_url || '',
    }));

    setTeachers(mapped);
    setOriginalTeacherIds(mapped.map((t) => t.id));
  };

  useEffect(() => {
    if (!isOpen) return;

    supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user?.email ?? null);
    });

    loadTeachersDraft();

    return () => listener.subscription.unsubscribe();
  }, [isOpen]);

    useEffect(() => {
    if (!isOpen) {
      setIsCreating(false);
      return;
    }
    if (isCreating || courses.length === 0) return;

    const targetId = initialCourseId || selectedId || courses[0].id;
    const found = courses.find((c) => c.id === targetId) || courses[0];
    setSelectedId(found.id);
    setDraft(structuredClone(found));
    setOriginalLessonIds(found.lessons.map((l) => l.id));
  }, [isOpen, initialCourseId, courses, isCreating]);

  // esconde a notificação depois de 4 segundos
  useEffect(() => {
    if (!statusMsg) return;
    const timer = setTimeout(() => setStatusMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [statusMsg]);

  if (!isOpen) return null;
  
  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setAuthLoading(false);
    if (error) {
      setErrorMsg('E-mail ou senha inválidos.');
      return;
    }
    setPassword('');
  }

  async function handleLogout() {
    setSessionEmail(null);
    setDraft(null);
    setIsCreating(false);
    await supabase.auth.signOut({ scope: 'local' });
    setStatusMsg(null);
    setErrorMsg(null);
  }

  function handleSelectCourse(id: string) {
    setIsCreating(false);
    setSelectedId(id);
    const found = courses.find((c) => c.id === id);
    if (found) {
      setDraft(structuredClone(found));
      setOriginalLessonIds(found.lessons.map((l) => l.id));
      setStatusMsg(null);
      setErrorMsg(null);
    }
  }

  function handleStartNewCourse() {
    const baseId = `curso-${Date.now()}`;
    setIsCreating(true);
    setSelectedId('');
    setOriginalLessonIds([]);
    setStatusMsg(null);
    setErrorMsg(null);
    setDraft({
      id: baseId,
      name: '',
      category: courses[0]?.category || 'Cordas',
      professor: '',
      description: '',
      lessons: [
        {
          id: `${baseId}-aula-1`,
          module: 'Módulo 01',
          title: 'Aula 1',
          duration: '10 min',
          youtubeId: '5qap5aO4i9A',
          desc: 'Descrição da aula.',
          professor: '',
          materialUrl: undefined,
          materialLabel: undefined,
        },
      ],
    });
  }

  function handleLessonChange(index: number, field: keyof Lesson, value: string) {
    if (!draft) return;
    const nextLessons = [...draft.lessons];
    const current = nextLessons[index];

    if (field === 'youtubeId') {
      const extracted = extractYoutubeId(value);
      nextLessons[index] = { ...current, youtubeId: extracted || value.trim() };
    } else {
      nextLessons[index] = { ...current, [field]: value };
    }

    setDraft({ ...draft, lessons: nextLessons });
  }

  function handleAddLesson() {
    if (!draft) return;
    const newLesson: Lesson = {
      id: `${draft.id}-${Date.now()}`,
      module: 'Módulo 01',
      title: `Aula ${draft.lessons.length + 1}`,
      duration: '10 min',
      youtubeId: '5qap5aO4i9A',
      desc: 'Descrição da aula.',
      professor: '',
      materialUrl: undefined,
      materialLabel: undefined,
    };
    setDraft({ ...draft, lessons: [...draft.lessons, newLesson] });
  }

  function handleRemoveLesson(index: number) {
    if (!draft || draft.lessons.length <= 1) return;
    setDraft({
      ...draft,
      lessons: draft.lessons.filter((_, i) => i !== index),
    });
  }

  async function handleSaveCourse(e: FormEvent) {
    e.preventDefault();
    if (!draft || !isAdmin) return;

    const cleanedName = draft.name.trim();
    if (!cleanedName) return;

    let courseId = draft.id;
    if (isCreating) {
      const baseSlug = slugifyCourseId(cleanedName) || `curso-${Date.now()}`;
      const existingIds = new Set(courses.map((c) => c.id));
      courseId = existingIds.has(baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-4)}`
        : baseSlug;
    }

    const lessonsToSave = draft.lessons;

    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    const { error: courseError } = await supabase.from('courses').upsert({
      id: courseId,
      name: cleanedName,
      category: draft.category.trim() || 'Geral',
      professor: draft.professor.trim() || 'Equipe da Escola',
      description: draft.description.trim(),
    });

    if (courseError) {
      setSaving(false);
      setErrorMsg('Erro ao salvar curso. Verifique as permissões no Supabase.');
      return;
    }

    const currentIds = new Set(lessonsToSave.map((l) => l.id));
    const removedIds = originalLessonIds.filter((id) => !currentIds.has(id));

    if (removedIds.length > 0) {
      await supabase.from('lessons').delete().in('id', removedIds);
    }

    const lessonRows = lessonsToSave.map((lesson, idx) => ({
      id: isCreating ? `${courseId}-aula-${idx + 1}-${Date.now().toString().slice(-3)}` : lesson.id,
      course_id: courseId,
      module: lesson.module,
      title: lesson.title.trim() || `Aula ${idx + 1}`,
      duration: lesson.duration || '10 min',
      youtube_id: extractYoutubeId(lesson.youtubeId) || lesson.youtubeId.trim(),
      description: lesson.desc || '',
      professor: lesson.professor?.trim() || null,
      material_url: lesson.materialUrl?.trim() || null,
      material_label: lesson.materialLabel?.trim() || null,
      sort_order: idx,
    }));

    const { error: lessonsError } = await supabase.from('lessons').upsert(lessonRows);

    setSaving(false);
    if (lessonsError) {
      setErrorMsg('Curso salvo, mas houve erro ao salvar as aulas.');
      return;
    }

    const wasCreating = isCreating;
    setIsCreating(false);
    setSelectedId(courseId);
    setOriginalLessonIds(lessonRows.map((l) => l.id));
    await onReloadCourses();
    setStatusMsg(
      wasCreating
        ? 'Novo curso criado e publicado no banco!'
        : 'Alterações publicadas no banco para todos os alunos.'
    );
  }

  function handleAddTeacher() {
    setTeachers((prev) => [
      ...prev,
      {
        id: `prof-${Date.now()}`,
        name: '',
        role: '',
        bio: '',
        photoUrl: '',
      },
    ]);
  }

  function handleTeacherChange(index: number, field: keyof Sobre.Teacher, value: string) {
    setTeachers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  function handleRemoveTeacher(index: number) {
    setTeachers((prev) => prev.filter((_, i) => i !== index));
  }

  async function handlePhotoUpload(index: number, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;

    const teacher = teachers[index];
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${teacher.id}-${Date.now()}.${ext}`;

    setUploadingId(teacher.id);
    setErrorMsg(null);
    setStatusMsg(null);

    const { error: uploadError } = await supabase.storage
      .from(TEACHERS_BUCKET)
      .upload(filePath, file, { upsert: true });

    setUploadingId(null);
    e.target.value = '';

    if (uploadError) {
      setErrorMsg('Falha no upload da foto. Confira o bucket "teachers" e as policies.');
      return;
    }

    const { data: publicData } = supabase.storage
      .from(TEACHERS_BUCKET)
      .getPublicUrl(filePath);

    handleTeacherChange(index, 'photoUrl', publicData.publicUrl);
    setStatusMsg('Foto enviada! Clique em "Salvar mural" pra publicar.');
  }

  async function handleSaveTeachers(e: FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;

    setSavingTeachers(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const validTeachers = teachers.filter((t) => t.name.trim().length > 0);
    const currentIds = new Set(validTeachers.map((t) => t.id));
    const removedIds = originalTeacherIds.filter((id) => !currentIds.has(id));

    if (removedIds.length > 0) {
      await supabase.from('teachers').delete().in('id', removedIds);
    }

    if (validTeachers.length > 0) {
      const rows = validTeachers.map((t, idx) => ({
        id: t.id,
        name: t.name.trim(),
        role: t.role.trim() || 'Professor(a)',
        bio: t.bio.trim(),
        photo_url: t.photoUrl.trim(),
        sort_order: idx,
      }));

      const { error } = await supabase.from('teachers').upsert(rows);
      if (error) {
        setSavingTeachers(false);
        setErrorMsg('Erro ao salvar o mural de professores.');
        return;
      }
    }

    setSavingTeachers(false);
    setOriginalTeacherIds(validTeachers.map((t) => t.id));
    setTeachers(validTeachers);
    await onReloadTeachers?.();
    setStatusMsg('Mural de professores atualizado!');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      {statusMsg && (
        <div
          role="status"
          className="fixed top-4 left-4 right-4 z-[60] mx-auto max-w-sm rounded-xl gold-gradient text-espresso-950 text-sm font-bold text-center px-4 py-3 shadow-2xl"
        >
          ✓ {statusMsg}
        </div>
      )}
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-espresso-900 border border-gold-500/30 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-xl font-bold text-gold-300">
              Painel do Admin
            </h3>
            <p className="text-xs text-amber-100/70">
              {isAdmin
                ? `Logado como ${sessionEmail}`
                : "Acesso restrito a administradores cadastrados no Supabase."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sessionEmail && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-espresso-800 text-amber-100/80 hover:text-gold-300"
              >
                <LogOut className="w-3.5 h-3.5" /> Sair
              </button>
            )}
            <button
              onClick={onClose}
              className="text-amber-100/60 hover:text-gold-300 transition"
              aria-label="Fechar painel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!isAdmin ? (
          <form onSubmit={handleLogin} className="space-y-4">
            {sessionEmail && (
              <p className="text-xs text-amber-300/90 bg-espresso-950 border border-gold-500/20 rounded-xl p-3">
                Você está logado como <strong>{sessionEmail}</strong>, mas essa
                conta não tem permissão de admin. Entre com a conta de
                administrador.
              </p>
            )}
            <div>
              <label className="block text-xs text-amber-100/80 mb-1">
                E-mail do admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
              />
            </div>
            {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full gold-gradient text-espresso-950 font-bold py-2.5 rounded-xl hover:brightness-110 transition disabled:opacity-60"
            >
              {authLoading ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>
        ) : (
          <>
            {/* Abas */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-espresso-950 border border-gold-500/20 mb-5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("courses");
                  setStatusMsg(null);
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
                  activeTab === "courses"
                    ? "gold-gradient text-espresso-950"
                    : "text-amber-100/75 hover:text-gold-300"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Cursos e Aulas
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("teachers");
                  setStatusMsg(null);
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
                  activeTab === "teachers"
                    ? "gold-gradient text-espresso-950"
                    : "text-amber-100/75 hover:text-gold-300"
                }`}
              >
                <Users className="w-3.5 h-3.5" /> Professores
              </button>
            </div>

            {activeTab === "courses" && draft && (
              <>
                <div className="flex flex-wrap gap-2 mb-5">
                  {courses.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCourse(c.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        !isCreating && c.id === selectedId
                          ? "gold-gradient text-espresso-950 border-transparent"
                          : "bg-espresso-950 text-amber-100/80 border-gold-500/20 hover:border-gold-400"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleStartNewCourse}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border border-dashed transition inline-flex items-center gap-1 ${
                      isCreating
                        ? "gold-gradient text-espresso-950 border-transparent"
                        : "border-gold-400 text-gold-300 hover:bg-gold-500 hover:text-espresso-950"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" /> Novo curso
                  </button>
                </div>

                <form onSubmit={handleSaveCourse} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-amber-100/80 mb-1">
                        Nome do curso
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Flauta ou Teoria"
                        value={draft.name}
                        onChange={(e) =>
                          setDraft({ ...draft, name: e.target.value })
                        }
                        className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-amber-100/80 mb-1">
                        Categoria
                      </label>
                      <select
                        value={draft.category}
                        onChange={(e) =>
                          setDraft({ ...draft, category: e.target.value })
                        }
                        className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                      >
                        {COURSE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-amber-100/80 mb-1">
                        Professor(a)
                      </label>
                      <input
                        type="text"
                        placeholder="Professor(a) do curso (opcional)"
                        value={draft.professor ?? ""}
                        onChange={(e) =>
                          setDraft({ ...draft, professor: e.target.value })
                        }
                        className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-amber-100/80 mb-1">
                      Descrição
                    </label>
                    <textarea
                      rows={2}
                      value={draft.description}
                      onChange={(e) =>
                        setDraft({ ...draft, description: e.target.value })
                      }
                      className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div className="pt-2 border-t border-gold-500/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gold-300">
                        Aulas ({draft.lessons.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleAddLesson}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-espresso-800 border border-gold-500/30 text-gold-300 hover:bg-gold-500 hover:text-espresso-950 transition"
                      >
                        <Plus className="w-3.5 h-3.5" /> Adicionar aula
                      </button>
                    </div>

                    {draft.lessons.map((lesson, idx) => (
                      <div
                        key={lesson.id}
                        className="rounded-xl bg-espresso-950/80 border border-gold-500/15 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-gold-400 font-semibold">
                            Aula {idx + 1}
                          </span>
                          {draft.lessons.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveLesson(idx)}
                              className="text-red-400/80 hover:text-red-300 p-1"
                              title="Remover aula"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            placeholder="Título da aula"
                            value={lesson.title}
                            onChange={(e) =>
                              handleLessonChange(idx, "title", e.target.value)
                            }
                            className="bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                          />
                          <input
                            type="text"
                            placeholder="Link ou ID do YouTube"
                            value={lesson.youtubeId}
                            onChange={(e) =>
                              handleLessonChange(
                                idx,
                                "youtubeId",
                                e.target.value,
                              )
                            }
                            className="bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Professor desta aula (opcional)"
                          value={lesson.professor || ""}
                          onChange={(e) =>
                            handleLessonChange(idx, "professor", e.target.value)
                          }
                          className="w-full bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            placeholder="Nome do material (ex: Cifra da aula PDF)"
                            value={lesson.materialLabel || ""}
                            onChange={(e) =>
                              handleLessonChange(
                                idx,
                                "materialLabel",
                                e.target.value,
                              )
                            }
                            className="bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                          />
                          <input
                            type="url"
                            placeholder="Link do Drive / PDF / Cifra"
                            value={lesson.materialUrl || ""}
                            onChange={(e) =>
                              handleLessonChange(
                                idx,
                                "materialUrl",
                                e.target.value,
                              )
                            }
                            className="bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-400">{errorMsg}</p>
                  )}
                  {statusMsg && (
                    <p className="text-xs text-gold-400 font-medium">
                      {statusMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-gold-500/15">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl text-sm text-amber-100/80 bg-espresso-800 hover:bg-espresso-700 transition"
                    >
                      Fechar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 rounded-xl text-sm font-bold gold-gradient text-espresso-950 hover:brightness-110 transition disabled:opacity-60"
                    >
                      {saving
                        ? "Salvando..."
                        : isCreating
                          ? "Criar curso no Supabase"
                          : "Salvar no Supabase"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === "teachers" && (
              <form onSubmit={handleSaveTeachers} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gold-300">
                    Mural de Professores ({teachers.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddTeacher}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-espresso-800 border border-gold-500/30 text-gold-300 hover:bg-gold-500 hover:text-espresso-950 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar professor
                  </button>
                </div>

                {teachers.length === 0 && (
                  <p className="text-xs text-amber-100/60 bg-espresso-950/60 border border-gold-500/15 rounded-xl p-4">
                    Nenhum professor cadastrado ainda. Clique em "Adicionar
                    professor" para montar o mural.
                  </p>
                )}

                <div className="space-y-3">
                  {teachers.map((teacher, idx) => (
                    <div
                      key={teacher.id}
                      className="rounded-xl bg-espresso-950/80 border border-gold-500/15 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-xl bg-espresso-900 border border-gold-500/25 overflow-hidden flex items-center justify-center shrink-0">
                            {teacher.photoUrl ? (
                              <img
                                src={teacher.photoUrl}
                                alt={teacher.name || "Professor"}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xs font-bold text-gold-400/70">
                                FOTO
                              </span>
                            )}
                          </div>

                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-espresso-800 border border-gold-500/30 text-gold-300 hover:border-gold-400 transition">
                            <Upload className="w-3.5 h-3.5" />
                            {uploadingId === teacher.id
                              ? "Enviando..."
                              : "Enviar foto"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingId === teacher.id}
                              onChange={(e) => handlePhotoUpload(idx, e)}
                            />
                          </label>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveTeacher(idx)}
                          className="text-red-400/80 hover:text-red-300 p-1"
                          title="Remover professor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder="Nome do professor"
                          value={teacher.name}
                          onChange={(e) =>
                            handleTeacherChange(idx, "name", e.target.value)
                          }
                          className="bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                        />
                        <input
                          type="text"
                          placeholder="Função / Instrumento (ex: Violão)"
                          value={teacher.role}
                          onChange={(e) =>
                            handleTeacherChange(idx, "role", e.target.value)
                          }
                          className="bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                        />
                      </div>

                      <input
                        type="text"
                        placeholder="Mini bio (opcional)"
                        value={teacher.bio}
                        onChange={(e) =>
                          handleTeacherChange(idx, "bio", e.target.value)
                        }
                        className="w-full bg-espresso-900 border border-gold-500/20 rounded-lg px-3 py-1.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
                      />
                    </div>
                  ))}
                </div>

                {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
                {statusMsg && (
                  <p className="text-xs text-gold-400 font-medium">
                    {statusMsg}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gold-500/15">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-sm text-amber-100/80 bg-espresso-800 hover:bg-espresso-700 transition"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    disabled={savingTeachers || Boolean(uploadingId)}
                    className="px-5 py-2 rounded-xl text-sm font-bold gold-gradient text-espresso-950 hover:brightness-110 transition disabled:opacity-60"
                  >
                    {savingTeachers ? "Salvando..." : "Salvar mural"}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}