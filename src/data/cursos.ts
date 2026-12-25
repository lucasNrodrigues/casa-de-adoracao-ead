export interface Lesson {
  id: string;
  module: string;
  title: string;
  duration: string;
  youtubeId: string;
  desc: string;
  professor?: string;
  materialUrl?: string;
  materialLabel?: string;
}

export interface Course {
  id: string;
  name: string;
  category: string;
  professor: string;
  description: string;
  lessons: Lesson[];
}

export const WHATSAPP_NUMBER = "5584999999999";
export const WHATSAPP_GROUP = "https://chat.whatsapp.com/D0RWt9QqeLuD7f0RxEnY4L";

export const COURSES: Course[] = [
  {
    id: "violao",
    name: "Violão",
    category: "Cordas",
    professor: "Professores de Violão",
    description:
      "Dos primeiros acordes e afinação às batidas worship e campo harmônico para o louvor.",
    lessons: [
      {
        id: "v1",
        module: "Módulo 01",
        title: "Primeiros Acordes no Violão",
        duration: "12 min",
        youtubeId: "5qap5aO4i9A",
        desc: "Postura correta, afinação e os acordes básicos para começar a tocar.",
        materialUrl: undefined,
        materialLabel: undefined
      },
      {
        id: "v2",
        module: "Módulo 01",
        title: "Batida Worship Essencial",
        duration: "15 min",
        youtubeId: "jfKfPfyJRdk",
        desc: "Dinâmica e tempo para acompanhar músicas de adoração.",
      },
      {
        id: "v3",
        module: "Módulo 02",
        title: "Troca de Acordes sem Travar",
        duration: "10 min",
        youtubeId: "DWcJFNfaw9c",
        desc: "Exercícios práticos com metrônomo para ganhar fluidez.",
      },
    ],
  },
  {
    id: "bateria",
    name: "Bateria",
    category: "Percussão",
    professor: "Professor de Bateria",
    description:
      "Ritmo, coordenação motora, condução e dinâmica para tocar em conjunto no culto.",
    lessons: [
      {
        id: "b1",
        module: "Módulo 01",
        title: "Pegada, Baquetas e Postura",
        duration: "11 min",
        youtubeId: "5qap5aO4i9A",
        desc: "Como segurar as baquetas com leveza e evitar tensão.",
      },
      {
        id: "b2",
        module: "Módulo 01",
        title: "Groove Básico 4/4",
        duration: "14 min",
        youtubeId: "jfKfPfyJRdk",
        desc: "Sincronizando bumbo, caixa e chimbal com firmeza.",
      },
    ],
  },
  {
    id: "baixo",
    name: "Baixo",
    category: "Cordas",
    professor: "Professor de Baixo",
    description:
      "Fundamentos da base harmônica, digitação, groove e conexão com a bateria.",
    lessons: [
      {
        id: "bx1",
        module: "Módulo 01",
        title: "Conhecendo o Braço do Baixo",
        duration: "13 min",
        youtubeId: "5qap5aO4i9A",
        desc: "Notas naturais, afinação e digitação correta.",
      },
      {
        id: "bx2",
        module: "Módulo 01",
        title: "Tônica e Quinta na Prática",
        duration: "16 min",
        youtubeId: "DWcJFNfaw9c",
        desc: "Criando linhas seguras e musicais para o louvor.",
      },
    ],
  },
  {
    id: "teclado",
    name: "Teclado",
    category: "Teclas",
    professor: "Professora de Teclado",
    description:
      "Tríades, inversões, acordes com duas mãos e timbres (piano e pad) para ambiência.",
    lessons: [
      {
        id: "t1",
        module: "Módulo 01",
        title: "Tríades Maiores e Menores",
        duration: "14 min",
        youtubeId: "jfKfPfyJRdk",
        desc: "Formação dos acordes essenciais em todas as tonalidades.",
      },
      {
        id: "t2",
        module: "Módulo 01",
        title: "Inversões e Fluidez nas Mãos",
        duration: "15 min",
        youtubeId: "5qap5aO4i9A",
        desc: "Como mudar de acorde sem saltar pelo teclado.",
      },
    ],
  },
  {
    id: "canto",
    name: "Canto",
    category: "Voz",
    professor: "Professora de Canto",
    description:
      "Respiração diafragmática, aquecimento vocal, afinação e interpretação.",
    lessons: [
      {
        id: "c1",
        module: "Módulo 01",
        title: "Respiração e Apoio Vocal",
        duration: "10 min",
        youtubeId: "DWcJFNfaw9c",
        desc: "Técnicas simples para cantar com mais controle e menos esforço.",
      },
      {
        id: "c2",
        module: "Módulo 01",
        title: "Aquecimento Antes do Louvor",
        duration: "09 min",
        youtubeId: "jfKfPfyJRdk",
        desc: "Sequência rápida para preparar a voz antes de cantar.",
      },
    ],
  },
];

export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match) return match[1];
  }
  return null;
}
