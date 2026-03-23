import { Request, Response, NextFunction } from 'express';
import { DeploymentModel } from '../models/Deployment';
import { UserModel } from '../models/User';
import { DeploymentOrchestrator } from '../services/deployment/orchestrator';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { z } from 'zod';

// Input validation schema for triggering a deployment
const TriggerDeploymentSchema = z.object({
  repoFullName: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'Invalid repo format (expected owner/repo)'),
  repoBranch: z.string().default('main'),
  repoUrl: z.string().url(),
  useOwnAws: z.boolean().default(false),
  port: z.number().int().min(1).max(65535).default(3000),
});

/** GET /api/deployments */
export async function listDeployments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deployments = await DeploymentModel.find({ userId: req.user!.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-logs'); // Exclude full logs from list view (too large)

    res.json({ deployments });
  } catch (err) {
    next(err);
  }
}

/** GET /api/deployments/:id */
export async function getDeployment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deployment = await DeploymentModel.findOne({
      _id: req.params.id,
      userId: req.user!.id, // Security: users can only view their own deployments
    });

    if (!deployment) throw new AppError('Deployment not found', 404);

    res.json({ deployment });
  } catch (err) {
    next(err);
  }
}

/** GET /api/deployments/:id/logs */
export async function getDeploymentLogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deployment = await DeploymentModel.findOne({
      _id: req.params.id,
      userId: req.user!.id,
    }).select('logs status');

    if (!deployment) throw new AppError('Deployment not found', 404);

    res.json({ logs: deployment.logs, status: deployment.status });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/deployments
 *
 * THE MAIN DEPLOYMENT TRIGGER.
 * This is where the magic starts:
 * 1. Validate inputs
 * 2. Create a Deployment record in MongoDB (status: 'queued')
 * 3. Start the async orchestration pipeline
 * 4. Return the deployment ID immediately (don't wait for build)
 * 5. Frontend polls or listens via WebSocket for status updates
 */
export async function triggerDeployment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Validate input
    const parsed = TriggerDeploymentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0].message, 400, 'INVALID_INPUT');
    }

    const { repoFullName, repoBranch, repoUrl, useOwnAws, port } = parsed.data;

    // If user wants to use their own AWS, check they've configured it
    if (useOwnAws) {
      const user = await UserModel.findById(req.user!.id);
      if (!user?.awsCredentials?.accessKeyId) {
        throw new AppError(
          'You must configure your AWS credentials before using your own AWS account.',
          400,
          'AWS_CREDENTIALS_MISSING'
        );
      }
    }

    // Generate a unique image tag for this build
    const shortSha = Math.random().toString(36).substring(2, 8);
    const imageTag = `${process.env.DOCKER_IMAGE_PREFIX || 'launchpad'}/${repoFullName.replace('/', '-')}:${shortSha}`;

    // Create the deployment record
    const deployment = await DeploymentModel.create({
      userId: req.user!.id,
      repoFullName,
      repoBranch,
      repoUrl,
      useOwnAws,
      port,
      dockerImageTag: imageTag,
      status: 'queued',
      logs: [
        {
          level: 'info',
          message: `Deployment queued for ${repoFullName}@${repoBranch}`,
          phase: 'queued',
        },
      ],
    });

    logger.info(`Deployment triggered: ${deployment._id} for ${repoFullName}`);

    // Return the deployment ID immediately — don't wait for the build
    res.status(201).json({
      deploymentId: deployment._id,
      status: 'queued',
      message: 'Deployment started. Connect to WebSocket for real-time logs.',
      wsChannel: `deployment:${deployment._id}`,
    });

    // Start the orchestration asynchronously (does NOT block the response)
    const orchestrator = new DeploymentOrchestrator(deployment, req.user!.id);
    orchestrator.run().catch((err) => {
      logger.error(`Orchestration failed for ${deployment._id}:`, err);
    });
  } catch (err) {
    next(err);
  }
}

/** POST /api/deployments/:id/stop */
export async function stopDeployment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deployment = await DeploymentModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id, status: 'running' },
      { status: 'stopped' },
      { new: true }
    );

    if (!deployment) {
      throw new AppError('Deployment not found or not currently running', 404);
    }

    // TODO: Actually stop the EC2 container in a follow-up phase
    res.json({ message: 'Deployment stopped', deployment });
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/deployments/:id */
export async function deleteDeployment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deployment = await DeploymentModel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.id,
    });

    if (!deployment) throw new AppError('Deployment not found', 404);

    res.json({ message: 'Deployment deleted' });
  } catch (err) {
    next(err);
  }
}
