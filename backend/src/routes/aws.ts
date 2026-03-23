import { Router } from 'express';
import { validateCredentials } from '../controllers/awsController';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// POST /api/aws/validate — test if provided AWS credentials are valid
router.post('/validate', validateCredentials);

export default router;
