import { Router } from 'express';
import { listRepos, getRepoBranches } from '../controllers/repoController';
import { requireAuth, requireGitHub } from '../middleware/auth';

const router = Router();

router.use(requireAuth, requireGitHub);

// GET /api/repos              — list all GitHub repos for the authenticated user
router.get('/', listRepos);

// GET /api/repos/:owner/:repo/branches — list branches of a specific repo
router.get('/:owner/:repo/branches', getRepoBranches);

export default router;
