import { Router } from 'express';
import { getProfile, updateProfile, saveAwsCredentials } from '../controllers/userController';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/me', getProfile);
router.patch('/me', updateProfile);
router.post('/me/aws-credentials', saveAwsCredentials);

export default router;
