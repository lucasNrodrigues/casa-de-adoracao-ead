import { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { supabase } from "./lib/supabase";
import { COURSES, Course, Lesson } from "./data/cursos";
import { Navbar } from "./components/Navbar";
import { EnrollModal } from "./components/EnrollModal";
import { AdminModal } from "./components/AdminModal";
import { StudentAuthModal } from "./components/StudentAuthModal";
import { Agenda } from "./components/Agenda";
import { Home } from "./pages/Home";
import { Curso } from "./pages/Curso";
import { Sobre } from "./components/Sobre";
import { RedefinirSenha } from "./pages/RedefinirSenha";
import { DuvidasPendentes } from "./components/DuvidasPendentes";
import { Perfil } from "./pages/Perfil";

const PROGRESS_KEY = "casa_adoracao_completed_lessons";

function readLocalProgress(): string[] {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function App() {
  const [courses, setCourses] = useState<Course[]>(COURSES);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] =
    useState<string[]>(readLocalProgress);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const loadCourses = useCallback(async () => {
    const [{ data: courseRows }, { data: lessonRows }] = await Promise.all([
      supabase
        .from("courses")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("lessons")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

    if (!courseRows || courseRows.length === 0) return;

    const lessonsByCourse = new Map<string, Lesson[]>();
    for (const row of lessonRows || []) {
      const list = lessonsByCourse.get(row.course_id) || [];
      list.push({
        id: row.id,
        module: row.module,
        title: row.title,
        duration: row.duration,
        youtubeId: row.youtube_id,
        desc: row.description,
        professor: row.professor || "",
        materialUrl: row.material_url || "",
        materialLabel: row.material_label || "",
      });
      lessonsByCourse.set(row.course_id, list);
    }

    const merged: Course[] = courseRows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      professor: row.professor,
      description: row.description,
      lessons: lessonsByCourse.get(row.id) || [],
    }));

    setCourses(merged);
  }, []);

  const loadProgress = useCallback(async (uid: string) => {
    const { data, error } = await supabase
      .from("student_progress")
      .select("lesson_id")
      .eq("user_id", uid);

    if (error || !data) return;
    setCompletedLessons(data.map((row) => row.lesson_id));
  }, []);

  useEffect(() => {
    loadCourses();

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setUserId(user?.id ?? null);
      setUserEmail(user?.email ?? null);
      if (user) loadProgress(user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const user = session?.user ?? null;
        setUserId(user?.id ?? null);
        setUserEmail(user?.email ?? null);
        if (user) {
          loadProgress(user.id);
        } else {
          setCompletedLessons(readLocalProgress());
        }
      },
    );

    const channel = supabase
      .channel("escola-musica-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "courses" },
        () => {
          loadCourses();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lessons" },
        () => {
          loadCourses();
        },
      )
      .subscribe();

    return () => {
      listener.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [loadCourses, loadProgress]);

  // Verifica se o usuário logado é admin
  useEffect(() => {
    setIsAdmin(false);
    if (!userId) return;

    let ativo = true;
    supabase.rpc("is_admin").then(({ data }) => {
      if (ativo) setIsAdmin(data === true);
    });
    return () => {
      ativo = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedLessons));
    }
  }, [completedLessons, userId]);

  async function handleToggleComplete(lessonId: string) {
    const alreadyDone = completedLessons.includes(lessonId);

    setCompletedLessons((prev) =>
      alreadyDone ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );

    if (!userId) return;

    if (alreadyDone) {
      await supabase
        .from("student_progress")
        .delete()
        .eq("user_id", userId)
        .eq("lesson_id", lessonId);
    } else {
      await supabase
        .from("student_progress")
        .upsert(
          { user_id: userId, lesson_id: lessonId },
          { onConflict: "user_id,lesson_id" },
        );
    }
  }

  async function handleLogoutStudent() {
    setUserId(null);
    setUserEmail(null);
    await supabase.auth.signOut({ scope: "local" });
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar
          onOpenEnroll={() => setEnrollOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
          userEmail={userEmail}
          onOpenAuth={() => setAuthOpen(true)}
          onLogout={handleLogoutStudent}
          isAdmin={isAdmin}
        />

        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <Home
                    courses={courses}
                    completedLessons={completedLessons}
                    onOpenEnroll={() => setEnrollOpen(true)}
                  />
                  <Agenda courses={courses} isAdmin={isAdmin} />
                  <DuvidasPendentes isAdmin={isAdmin} />
                </>
              }
            />
            <Route
              path="/curso/:slug"
              element={
                <Curso
                  courses={courses}
                  completedLessons={completedLessons}
                  onToggleComplete={handleToggleComplete}
                  userId={userId}
                  isAdmin={isAdmin}
                />
              }
            />
            <Route path="/sobre" element={<Sobre />} />
            <Route path="/redefinir-senha" element={<RedefinirSenha />} />

            <Route
              path="/perfil"
              element={
                <Perfil
                  userId={userId}
                  userEmail={userEmail}
                  courses={courses}
                  completedLessons={completedLessons}
                  onLogout={handleLogoutStudent}
                  onOpenAuth={() => setAuthOpen(true)}
                />
              }
            />
          </Routes>
        </main>

        <footer className="border-t border-gold-500/15 bg-espresso-950 py-6 text-center text-xs text-amber-100/50">
          © {new Date().getFullYear()} Casa de Adoração, Reino de Sacerdotes |
          Escola de Música, Major Sales
        </footer>

        <EnrollModal isOpen={enrollOpen} onClose={() => setEnrollOpen(false)} />

        <StudentAuthModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
        />

        <AdminModal
          isOpen={adminOpen && isAdmin}
          onClose={() => setAdminOpen(false)}
          courses={courses}
          onReloadCourses={loadCourses}
        />
      </div>
    </BrowserRouter>
  );
}
