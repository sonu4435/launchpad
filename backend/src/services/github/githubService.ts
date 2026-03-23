import simpleGit from 'simple-git';
import path from 'path';
import fs from 'fs/promises';

interface CloneOptions {
  repoUrl: string;
  branch: string;
  destination: string;
}

/**
 * GitHubService
 *
 * Handles all GitHub interactions:
 * 1. Cloning repositories (via simple-git, which wraps the git CLI)
 * 2. Reading commit metadata
 *
 * HOW AUTHENTICATED CLONING WORKS:
 * GitHub requires authentication to clone private repos.
 * We inject the user's access token directly into the clone URL:
 *   https://<token>@github.com/owner/repo.git
 * This is the standard "credential helper" pattern for CI systems.
 */
export class GitHubService {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async cloneRepo(options: CloneOptions): Promise<void> {
    const { repoUrl, branch, destination } = options;

    // Ensure destination directory exists
    await fs.mkdir(destination, { recursive: true });

    // Inject token into URL for authentication
    // e.g. https://github.com/user/repo.git
    //   → https://<token>@github.com/user/repo.git
    const authenticatedUrl = repoUrl.replace(
      'https://github.com/',
      `https://${this.accessToken}@github.com/`
    );

    const git = simpleGit();

    await git.clone(authenticatedUrl, destination, [
      '--branch', branch,
      '--single-branch',  // Only clone the specified branch (faster)
      '--depth', '1',     // Shallow clone — only the latest commit (much faster)
    ]);
  }

  /** Get the SHA of the latest commit in a cloned repo */
  async getLatestCommitSha(repoPath: string): Promise<string> {
    const git = simpleGit(repoPath);
    const log = await git.log({ maxCount: 1 });
    return log.latest?.hash || 'unknown';
  }
}
