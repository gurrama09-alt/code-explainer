import { jsPDF } from 'jspdf';
import type { AIAnalysisResult, SupportedLanguage } from '../types';

export function exportExplanationToPDF(params: {
  language: SupportedLanguage;
  originalCode: string;
  analysis: AIAnalysisResult;
}): void {
  const { language, originalCode, analysis } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (title: string) => {
    ensureSpace(32);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(37, 99, 235);
    doc.text(title, margin, y);
    y += 18;
    doc.setTextColor(30, 41, 59);
  };

  const addParagraph = (text: string, fontSize = 10, isMono = false) => {
    doc.setFont(isMono ? 'courier' : 'helvetica', 'normal');
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      ensureSpace(15);
      doc.text(line, margin, y);
      y += fontSize + 4;
    }
    y += 4;
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('Code Explainer AI — Analysis Report', margin, y);
  y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Title: ${analysis.codeTitle}  |  Language: ${language}  |  Generated: ${new Date().toLocaleString()}`,
    margin,
    y
  );
  y += 20;

  addHeading('1. Code Overview');
  addParagraph(analysis.codeOverview);

  addHeading('2. Original Code');
  addParagraph(originalCode, 9, true);

  addHeading('3. Line-by-Line Explanation');
  for (const item of analysis.lineByLineExplanation) {
    addParagraph(
      `Line ${item.lineNumber}: ${item.originalCode}\nExplanation: ${item.explanation}\nPurpose: ${item.purpose}`
    );
  }

  addHeading('4. Error Detection');
  if (analysis.errorsFound.length === 0) {
    addParagraph(
      analysis.noErrorsMessage || 'No obvious syntax or logical errors were detected.'
    );
  } else {
    for (const err of analysis.errorsFound) {
      const loc = err.lineNumber ? `Line ${err.lineNumber}` : 'General';
      addParagraph(
        `[${err.severity.toUpperCase()}] ${err.title} (${loc})\nProblem: ${err.description}\nWhy it occurs: ${err.whyItOccurs}\nHow to fix: ${err.howToFix}`
      );
    }
  }

  addHeading('5. Corrected Code');
  addParagraph(analysis.correctedCode, 9, true);

  if (analysis.improvementSuggestions.length > 0) {
    addHeading('6. Improvement Suggestions');
    for (const sug of analysis.improvementSuggestions) {
      addParagraph(`• ${sug.title}: ${sug.description}`);
    }
  }

  if (analysis.programmingConcepts.length > 0) {
    addHeading('7. Programming Concepts');
    for (const concept of analysis.programmingConcepts) {
      addParagraph(`${concept.concept}: ${concept.explanation}\nExample: ${concept.example}`);
    }
  }

  const safeFileName = (analysis.codeTitle || 'code-explanation')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  doc.save(`${safeFileName}.pdf`);
}
