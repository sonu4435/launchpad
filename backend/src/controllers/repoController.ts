// ── Repo Controller ───────────────────────────────────────────
import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import axios from 'axios';

/** GET /api/repos — list user's GitHub repositories */
export async function listRepos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await UserModel.findById(req.user!.id);
    if (!user?.githubAccessToken) {
      throw new AppError('GitHub not connected', 403, 'GITHUB_NOT_CONNECTED');
    }

    // Call GitHub API on behalf of the user using their access token
    const { data } = await axios.get('https://api.github.com/user/repos', {
      headers: {
        Authorization: `token ${user.githubAccessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
      params: {
        sort: 'updated',
        per_page: 100,
        type: 'all',
      },
    });

    // Return only the fields the frontend needs
    const repos = data.map((repo: any) => ({
      id: repo.id,
      fullName: repo.full_name,
      name: repo.name,
      description: repo.description,
      language: repo.language,
      isPrivate: repo.private,
      defaultBranch: repo.default_branch,
      updatedAt: repo.updated_at,
      cloneUrl: repo.clone_url,
      htmlUrl: repo.html_url,
    }));

    res.json({ repos });
  } catch (err) {
    next(err);
  }
}

/** GET /api/repos/:owner/:repo/branches */
export async function getRepoBranches(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await UserModel.findById(req.user!.id);
    if (!user?.githubAccessToken) throw new AppError('GitHub not connected', 403);

    const { owner, repo } = req.params;
    const { data } = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/branches`,
      {
        headers: { Authorization: `token ${user.githubAccessToken}` },
      }
    );

    res.json({ branches: data.map((b: any) => b.name) });
  } catch (err) {
    next(err);
  }
}
