import { Router } from 'express';
import multer from 'multer';
import { personalizeHandler } from '../controllers/resume.controller';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/personalize', upload.single('resume'), personalizeHandler);

export default router;
