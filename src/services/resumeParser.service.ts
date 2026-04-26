const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';
import logger from '../utils/logger';

export const parseResume = async (buffer: Buffer, mimetype: string): Promise<string> => {
  const startTime = Date.now();
  logger.info(`Starting resume parsing for mimetype: ${mimetype}`);
  try {
    if (mimetype === 'application/pdf') {
      const data = await pdfParse(buffer);
      logger.info('Successfully parsed PDF resume', { durationMs: Date.now() - startTime });
      return data.text;
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || mimetype === 'application/msword') {
      const result = await mammoth.extractRawText({ buffer });
      logger.info('Successfully parsed Word resume', { durationMs: Date.now() - startTime });
      return result.value;
    }
    throw new Error(`Unsupported file type: ${mimetype}`);
  } catch (error) {
    logger.error(`Error parsing resume`, { error, mimetype, durationMs: Date.now() - startTime });
    throw error;
  }
};
