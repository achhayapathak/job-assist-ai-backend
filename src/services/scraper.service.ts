import axios from 'axios';
import logger from '../utils/logger';

export const scrapeJobPost = async (url: string): Promise<string> => {
  const startTime = Date.now();
  logger.info(`Starting to scrape job post: ${url}`);

  try {
    const response = await axios.get(`https://r.jina.ai/${url}`);
    logger.info(`Successfully scraped job post`, { durationMs: Date.now() - startTime });
    return response.data;
  } catch (error) {
    logger.error('Error scraping job post:', { error, url, durationMs: Date.now() - startTime });
    throw new Error('Failed to scrape job post');
  }
};
