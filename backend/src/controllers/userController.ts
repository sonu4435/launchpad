import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';

// ── User Controller ───────────────────────────────────────────

export async function getProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await UserModel.findById(req.user!.id);
    if (!user) throw new AppError('User not found', 404);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name } = req.body;
    const user = await UserModel.findByIdAndUpdate(
      req.user!.id,
      { name },
      { new: true, runValidators: true }
    );
    if (!user) throw new AppError('User not found', 404);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function saveAwsCredentials(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { accessKeyId, secretAccessKey, region } = req.body;

    if (!accessKeyId || !secretAccessKey) {
      throw new AppError('accessKeyId and secretAccessKey are required', 400);
    }

    // Validate credentials before saving by calling STS
    const sts = new STSClient({
      region: region || 'us-east-1',
      credentials: { accessKeyId, secretAccessKey },
    });

    try {
      await sts.send(new GetCallerIdentityCommand({}));
    } catch {
      throw new AppError('AWS credentials are invalid. Please check and try again.', 400, 'INVALID_AWS_CREDENTIALS');
    }

    // Save (in production, encrypt before storing)
    await UserModel.findByIdAndUpdate(req.user!.id, {
      awsCredentials: { accessKeyId, secretAccessKey, region: region || 'us-east-1' },
    });

    res.json({ message: 'AWS credentials saved and validated successfully' });
  } catch (err) {
    next(err);
  }
}

// ── AWS Controller ────────────────────────────────────────────

export async function validateCredentials(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { accessKeyId, secretAccessKey, region } = req.body;

    const sts = new STSClient({
      region: region || 'us-east-1',
      credentials: { accessKeyId, secretAccessKey },
    });

    const identity = await sts.send(new GetCallerIdentityCommand({}));

    res.json({
      valid: true,
      account: identity.Account,
      arn: identity.Arn,
      userId: identity.UserId,
    });
  } catch (err) {
    next(err);
  }
}
