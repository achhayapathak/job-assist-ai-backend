import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import logger from './utils/logger';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

import resumeRouter from './routes/resume.route';

app.get('/', (req: Request, res: Response) => {
  res.send('Backend is running! Is it?');
});

app.use('/api/resume', resumeRouter);

app.listen(port, () => {
  logger.info(`Server is running at http://localhost:${port}`);
});
