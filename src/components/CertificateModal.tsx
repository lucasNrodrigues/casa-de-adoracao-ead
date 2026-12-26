import { useState } from 'react';
import { X, Download, Award } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseName: string;
  professor: string;
}

function formatarNome(texto: string) {
  const ligacoes = ['de', 'da', 'do', 'das', 'dos', 'e'];
  return texto
    .trim()
    .toLocaleLowerCase('pt-BR')
    .split(/\s+/)
    .map((p, i) =>
      i > 0 && ligacoes.includes(p)
        ? p
        : p.charAt(0).toLocaleUpperCase('pt-BR') + p.slice(1)
    )
    .join(' ');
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
  const nome = formatarNome(studentName);

  function criarPdf() {
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    pdf.setFillColor(18, 14, 11);
    pdf.rect(0, 0, 297, 210, 'F');
    pdf.setDrawColor(212, 175, 55);
    pdf.setLineWidth(1.5);
    pdf.rect(10, 10, 277, 190);

    function texto(t: string, y: number, tamanho: number, ouro = false, negrito = false) {
      pdf.setFont('times', negrito ? 'bold' : 'normal');
      pdf.setFontSize(tamanho);
      if (ouro) pdf.setTextColor(212, 175, 55);
      else pdf.setTextColor(250, 245, 230);
      pdf.text(pdf.splitTextToSize(t, 240), 148.5, y, { align: 'center' });
    }

    texto('CASA DE ADORAÇÃO - REINO DE SACERDOTES', 35, 14, true, true);
    texto('Certificado de Conclusão', 55, 34, false, true);
    texto('Certificamos que', 74, 14);
    texto(nome, 92, 26, true, true);
    texto(
      `concluiu com êxito 100% das aulas do curso de ${courseName} na Escola de Música Casa de Adoração (Major Sales - RN).`,
      122,
      15
    );
    texto(`${professor}\nInstrutor(a)`, 158, 13);
    texto(`Emitido em ${today}`, 182, 12);

    return pdf;
  }

  async function baixar() {
    const pdf = criarPdf();
    const arquivo = new File([pdf.output('blob')], 'certificado.pdf', {
      type: 'application/pdf',
    });
    const celular = window.matchMedia('(pointer: coarse)').matches;

    if (celular && navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: 'Certificado' });
        return;
      } catch (erro) {
        if ((erro as Error).name === 'AbortError') return;
      }
    }
    pdf.save('certificado.pdf');
  }

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/80 backdrop-blur-sm p-4">
      <div className="m-auto w-full max-w-3xl rounded-2xl bg-espresso-900 border border-gold-500/30 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-gold-300">
              Certificado de Conclusão
            </h3>
            <p className="text-xs text-amber-100/70">
              Digite seu nome completo e baixe o PDF.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-amber-100/60" aria-label="Fechar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label className="block text-xs text-amber-100/80 mb-1">Nome completo do aluno</label>
          <input
            type="text"
            maxLength={80}
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Ex: Maria Clara Oliveira"
            className="w-full bg-espresso-950 border border-gold-500/25 rounded-xl px-3.5 py-2.5 text-sm text-amber-50 focus:outline-none focus:border-gold-400"
          />
        </div>

        <button
          type="button"
          onClick={baixar}
          disabled={!nome}
          className="w-full px-5 py-3 rounded-xl text-sm font-bold gold-gradient text-espresso-950 inline-flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Baixar certificado (PDF)
        </button>

        <div className="rounded-2xl border-2 border-gold-500/60 bg-espresso-950 p-6 sm:p-10 text-center space-y-4">
          <Award className="w-10 h-10 text-gold-400 mx-auto" />
          <div className="text-xs uppercase tracking-widest text-gold-400 font-semibold">
            Casa de Adoração • Reino de Sacerdotes
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-amber-50">
            Certificado de Conclusão
          </h2>
          <p className="text-sm text-amber-100/75">Certificamos que</p>
          <div className="font-display text-2xl sm:text-3xl font-bold gold-text py-2 border-b border-gold-500/30">
            {nome || 'Seu Nome Aqui'}
          </div>
          <p className="text-sm text-amber-100/80 leading-relaxed">
            concluiu com êxito 100% das aulas do curso de{' '}
            <strong className="text-gold-300">{courseName}</strong> na Escola de Música Casa de
            Adoração (Major Sales - RN).
          </p>
          <p className="text-xs text-amber-100/70">
            {professor}, Instrutor(a)
            <br />
            {today}
          </p>
        </div>
      </div>
    </div>
  );
}