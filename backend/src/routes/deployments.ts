import { Router } from 'express';
import {
  listDeployments,
  getDeployment,
  triggerDeployment,
  getDeploymentLogs,
  stopDeployment,
  deleteDeployment,
} from '../controllers/deploymentController';
import { requireAuth, requireGitHub } from '../middleware/auth';
import { deploymentLimiter } from '../middleware/rateLimiter';

const router = Router();

// All deployment routes require auth
router.use(requireAuth);

// GET  /api/deployments         — list all deployments for current user
router.get('/', listDeployments);

// GET  /api/deployments/:id     — get a single deployment's details
router.get('/:id', getDeployment);

// GET  /api/deployments/:id/logs — get deployment logs (also streamed via WebSocket)
router.get('/:id/logs', getDeploymentLogs);

// POST /api/deployments         — trigger a new deployment
// Requires GitHub connected + rate limit
router.post('/', requireGitHub, deploymentLimiter, triggerDeployment);

// POST /api/deployments/:id/stop — stop a running deployment
router.post('/:id/stop', stopDeployment);

// DELETE /api/deployments/:id   — delete a deployment record
router.delete('/:id', deleteDeployment);

export default router;
