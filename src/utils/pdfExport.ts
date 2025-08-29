import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ResumeData } from '../types';

export const exportElementToPDF = async (element: HTMLElement, fileName: string): Promise<void> => {
  const canvas = await html2canvas(element, {
    scale: 2,
    logging: false,
    useCORS: true,
    allowTaint: true
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
  const imgX = (pdfWidth - imgWidth * ratio) / 2;
  const imgY = 0;

  pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
  pdf.save(fileName);
};

// Backward-compatible single-preview export, kept for legacy references if any
export const exportToPDF = async (resumeData: ResumeData, _template: string): Promise<void> => {
  const element = document.getElementById('resume-preview');
  if (!element) throw new Error('Resume preview element not found');
  const name = (resumeData.personalInfo.fullName || 'Resume').replace(/\s+/g, '_');
  return exportElementToPDF(element, `${name}_Resume.pdf`);
};