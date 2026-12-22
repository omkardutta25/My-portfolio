import { jsPDF } from 'jspdf';
import {
  COMPANY_CONFIG,
  CONSOLIDATED_SKILLS,
  EDUCATION_LIST,
  EXECUTIVE_PROFILE,
  EXPERIENCE_TIMELINE,
  LEADERSHIP_AND_HONORS,
  STUDIO_METRICS,
} from '../data/portfolioData';

/**
 * Generates and downloads a clean, selectable A4 vector PDF of Omkar Dutta's resume.
 * Works reliably across desktop, mobile, and sandboxed preview environments where window.print() is blocked.
 */
export function downloadResumePdf(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const drawRule = (color: [number, number, number] = [226, 232, 240]) => {
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 5;
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 118, 110);
    doc.text(title.toUpperCase(), marginX, y);
    y += 2.2;
    drawRule([209, 213, 219]);
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text(EXECUTIVE_PROFILE.name, marginX, y);
  y += 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(2, 132, 199);
  doc.text(`${EXECUTIVE_PROFILE.title} | ${COMPANY_CONFIG.shortName}`, marginX, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  doc.text(EXECUTIVE_PROFILE.location, marginX, y);
  y += 4.5;

  doc.text(
    `${EXECUTIVE_PROFILE.email}  |  ${EXECUTIVE_PROFILE.phoneDisplay}  |  linkedin.com/in/reodomkar  |  desimuchads.in`,
    marginX,
    y
  );
  y += 5.5;

  drawRule([15, 23, 42]);

  // Summary
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(EXECUTIVE_PROFILE.summary, contentWidth);
  doc.text(summaryLines, marginX, y);
  y += summaryLines.length * 4.4 + 4;

  // Studio Metrics
  drawSectionHeading(`${COMPANY_CONFIG.shortName} Studio Metrics`);
  doc.setFontSize(9.5);
  const metricsText = STUDIO_METRICS.map((m) => `${m.value} ${m.label}`).join('    |    ');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(metricsText, marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('(Company-wide studio metrics)', pageWidth - marginX, y, { align: 'right' });
  y += 7;

  // Experience
  drawSectionHeading('Experience');
  for (const entry of EXPERIENCE_TIMELINE) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(15, 23, 42);
    doc.text(entry.organization, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(entry.period, pageWidth - marginX, y, { align: 'right' });
    y += 4.3;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    doc.text(entry.role, marginX, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    for (const bullet of entry.highlights) {
      const wrapped = doc.splitTextToSize(`•  ${bullet}`, contentWidth - 2);
      ensureSpace(wrapped.length * 4 + 2);
      doc.text(wrapped, marginX + 1.5, y);
      y += wrapped.length * 4;
    }
    y += 3.5;
  }

  // Education (strictly no marks/CGPA/percentages)
  drawSectionHeading('Education');
  for (const edu of EDUCATION_LIST) {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42);
    doc.text(edu.institution, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(edu.period, pageWidth - marginX, y, { align: 'right' });
    y += 4.2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(edu.degree, marginX, y);
    y += 5.5;
  }

  // Leadership
  drawSectionHeading('Leadership');
  for (const item of LEADERSHIP_AND_HONORS) {
    ensureSpace(11);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42);
    doc.text(item.title, marginX, y);
    y += 4.2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(item.organization, marginX, y);
    y += 5.5;
  }

  // Skills & Languages
  drawSectionHeading('Skills & Languages');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  const skillsLines = doc.splitTextToSize(CONSOLIDATED_SKILLS.join('  ·  '), contentWidth);
  ensureSpace(skillsLines.length * 4 + 8);
  doc.text(skillsLines, marginX, y);
  y += skillsLines.length * 4 + 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  doc.text('Languages: ', marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(EXECUTIVE_PROFILE.languages.join(', '), marginX + 20, y);

  doc.save('Omkar_Dutta_Resume.pdf');
}
