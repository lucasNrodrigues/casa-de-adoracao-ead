import { useState } from 'react';
import { X, Printer, Award } from 'lucide-react';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseName: string;
  professor: string;
}

export function CertificateModal({
  isOpen,
  onClose,
  courseName,
  professor,
}: CertificateModalProps) {
  const [studentName, setStudentName] = useState('');

  if (!isOpen) return null;

  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  function handlePrint() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-espresso-900 border border-gold-500/30 p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4 print:hidden">
          <div>
            <h3 className="font-display text-xl font-bold text-gold-300">
              Certificado de Conclusão
            </h3>
            <p className="text-xs text-amber-100/70">
              Digite seu nome completo abaixo e clique em imprimir / salvar PDF.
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

        <div className="print:hidden">
          <label className="block text-xs text-amber-100/80 mb-1">
            Nome completo do aluno
          </label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Ex: Maria Clara Oliveira"
            className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
          />
        </div>

        {/* Área do Certificado */}
        <div className="rounded-2xl border-2 border-gold-500/60 bg-espresso-950 p-8 sm:p-12 text-center space-y-4">
          <div className="flex justify-center">
            <Award className="w-10 h-10 text-gold-400" />
          </div>
          <div className="text-xs uppercase tracking-[0.25em] text-gold-400 font-semibold">
            Casa de Adoração • Reino de Sacerdotes
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-amber-50">
            Certificado de Conclusão
          </h2>
          <p className="text-sm text-amber-100/75 max-w-lg mx-auto">
            Certificamos que
          </p>
          <div className="font-display text-2xl sm:text-3xl font-bold gold-text py-2 border-b border-gold-500/30 max-w-md mx-auto">
            {studentName.trim() || 'Seu Nome Aqui'}
          </div>
          <p className="text-sm text-amber-100/80 max-w-lg mx-auto leading-relaxed">
            concluiu com êxito 100% das aulas do curso de{' '}
            <strong className="text-gold-300">{courseName}</strong> na Escola de
            Música Casa de Adoração (Major Sales - RN).
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-around gap-6 text-xs text-amber-100/70">
            <div>
              <div className="border-t border-gold-500/40 pt-2 px-6 text-amber-50 font-semibold">
                {professor}
              </div>
              <span>Instrutor(a)</span>
            </div>
            <div>
              <div className="border-t border-gold-500/40 pt-2 px-6 text-amber-50 font-semibold">
                {today}
              </div>
              <span>Data de emissão</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm text-amber-100/80 bg-espresso-800 hover:bg-espresso-700 transition"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2 rounded-xl text-sm font-bold gold-gradient text-espresso-950 hover:brightness-110 transition inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Imprimir / Salvar PDF
          </button>
        </div>
      </div>
    </div>
  );
}