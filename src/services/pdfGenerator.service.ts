import puppeteer from 'puppeteer';
import { OptimizedResume } from './ai.service';
import logger from '../utils/logger';

export const generatePdf = async (resumeData: OptimizedResume): Promise<Buffer> => {
  const startTime = Date.now();
  logger.info('Starting PDF generation');

  try {
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: 'Arial', sans-serif;
          font-size: 11pt;
          line-height: 1.4;
          color: #000;
          margin: 0;
          padding: 0;
        }
        h1 {
          font-size: 18pt;
          text-align: center;
          margin: 0 0 5px 0;
          text-transform: uppercase;
        }
        .contact {
          text-align: center;
          font-size: 10pt;
          margin-bottom: 15px;
        }
        .section-title {
          font-size: 12pt;
          font-weight: bold;
          text-transform: uppercase;
          border-bottom: 1px solid #000;
          margin-top: 15px;
          margin-bottom: 10px;
          padding-bottom: 2px;
        }
        .summary {
          margin-bottom: 15px;
        }
        .experience-item, .education-item {
          margin-bottom: 12px;
        }
        .item-header {
          display: flex;
          justify-content: space-between;
          font-weight: bold;
        }
        .item-subheader {
          display: flex;
          justify-content: space-between;
          font-style: italic;
          margin-bottom: 5px;
        }
        ul {
          margin: 0;
          padding-left: 20px;
        }
        li {
          margin-bottom: 3px;
        }
      </style>
    </head>
    <body>
      <h1>${resumeData.name}</h1>
      <div class="contact">${resumeData.contactInfo}</div>

      <div class="section-title">Summary</div>
      <div class="summary">${resumeData.summary}</div>

      <div class="section-title">Education</div>
      ${resumeData.education.map(edu => `
        <div class="education-item">
          <div class="item-header">
            <span>${edu.institution}</span>
            <span>${edu.date}</span>
          </div>
          <div class="item-subheader">
            <span>${edu.degree}</span>
          </div>
        </div>
      `).join('')}

      <div class="section-title">Experience</div>
      ${resumeData.experience.map(exp => `
        <div class="experience-item">
          <div class="item-header">
            <span>${exp.company}</span>
            <span>${exp.date}</span>
          </div>
          <div class="item-subheader">
            <span>${exp.role} | ${exp.location}</span>
          </div>
          <ul>
            ${exp.bullets.map(bullet => `<li>${bullet}</li>`).join('')}
          </ul>
        </div>
      `).join('')}

      ${resumeData.projects && resumeData.projects.length > 0 ? `
      <div class="section-title">Projects</div>
      ${resumeData.projects.map(proj => `
        <div class="experience-item">
          <div class="item-header">
            <span>${proj.name}</span>
            <span>${proj.date}</span>
          </div>
          <div class="item-subheader">
            <span>${proj.description}</span>
          </div>
          <ul>
            ${proj.bullets.map(bullet => `<li>${bullet}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
      ` : ''}

      <div class="section-title">Technical Skills</div>
      <div class="skills">
        ${resumeData.skills.map(skill => `
          <div style="margin-bottom: 3px;"><strong>${skill.category}:</strong> ${skill.items}</div>
        `).join('')}
      </div>
    </body>
    </html>
  `;

    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '0.3in', right: '0.5in', bottom: '0.3in', left: '0.5in' },
      printBackground: true
    });

    await browser.close();
    
    logger.info('Successfully generated PDF', { durationMs: Date.now() - startTime });
    return Buffer.from(pdfBuffer);
  } catch (error) {
    logger.error('Error generating PDF:', { error, durationMs: Date.now() - startTime });
    throw new Error('Failed to generate PDF');
  }
};
