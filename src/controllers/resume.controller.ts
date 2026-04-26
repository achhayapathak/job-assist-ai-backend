import { RequestHandler } from 'express';
import { parseResume } from '../services/resumeParser.service';
import { scrapeJobPost } from '../services/scraper.service';
import { optimizeResume } from '../services/ai.service';
import { generatePdf } from '../services/pdfGenerator.service';
import path from 'path';
import logger from '../utils/logger';

export const personalizeHandler: RequestHandler = async (req, res, next): Promise<void> => {
  const startTime = Date.now();
  logger.info('Received personalize request');
  try {
    const file = req.file;
    const { jobUrl } = req.body;

    if (!file) {
      logger.warn('Resume file is missing in the request');
      res.status(400).json({ error: 'Resume file is required' });
      return;
    }
    if (!jobUrl) {
      logger.warn('Job URL is missing in the request');
      res.status(400).json({ error: 'Job URL is required' });
      return;
    }

    logger.info(`Processing file: ${file.originalname}, Job URL: ${jobUrl}`);

    const originalResumeText = await parseResume(file.buffer, file.mimetype);
    const jobDescription = await scrapeJobPost(jobUrl);
    const optimizedResumeData = await optimizeResume(originalResumeText, jobDescription);
    const pdfBuffer = await generatePdf(optimizedResumeData);

    const originalName = path.parse(file.originalname).name || 'Resume';
    const companyName = optimizedResumeData.targetCompany || 'Company';
    const jobName = optimizedResumeData.targetRole || 'Role';
    
    // Sanitize filename
    const rawFileName = `${originalName}_${companyName}_${jobName}.pdf`;
    const safeFileName = rawFileName.replace(/[^a-zA-Z0-9_.-]/g, '_');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.send(pdfBuffer);
    
    logger.info('Personalize request completed successfully', { durationMs: Date.now() - startTime });
  } catch (error: any) {
    logger.error('Error in /personalize:', { error, durationMs: Date.now() - startTime });
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};
