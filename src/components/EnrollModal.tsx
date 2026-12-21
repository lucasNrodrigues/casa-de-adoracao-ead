import { useState, FormEvent } from 'react';
import { X } from 'lucide-react';
import { COURSES, WHATSAPP_NUMBER } from '../data/cursos';

interface EnrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCourse?: string;
}

export function EnrollModal({ isOpen, onClose, defaultCourse }: EnrollModalProps) {
  const [name, setName] = useState('');
  const [course, setCourse] = useState(defaultCourse || 'Violão');
  const [mode, setMode] = useState('Semipresencial');

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const message = encodeURIComponent(
      `Olá! Meu nome é ${name.trim()} e gostaria de me inscrever no curso de ${course} (modalidade ${mode}) da Escola de Música Casa de Adoração.`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-espresso-900 border border-gold-500/30 p-6 shadow-2xl">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-display text-xl font-bold text-gold-300">
              Inscrição na Escola
            </h3>
            <p className="text-xs text-amber-100/70">
              Preencha seus dados para enviar mensagem no WhatsApp.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-amber-100/60 hover:text-gold-300 transition"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-amber-100/80 mb-1">Seu nome</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João Pedro"
              className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
            />
          </div>

          <div>
            <label className="block text-xs text-amber-100/80 mb-1">
              Curso de interesse
            </label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
            >
              {COURSES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-amber-100/80 mb-1">
              Modalidade preferida
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
            >
              <option value="Semipresencial">Semipresencial</option>
              <option value="EAD (Online)">EAD (Online)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full gold-gradient text-espresso-950 font-bold py-2.5 rounded-xl hover:brightness-110 transition"
          >
            Enviar no WhatsApp
          </button>
        </form>
      </div>
    </div>
  );
}
