import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';
import path from 'path';

/**
 * S3Service
 *
 * Manages build artifacts in AWS S3.
 *
 * WHAT WE STORE IN S3:
 * - Build logs (archived after deployment completes)
 * - Auto-generated Dockerfiles (for debugging)
 * - Static assets (if the app has a static export)
 *
 * HOW S3 WORKS:
 * S3 is an object storage service. Unlike a filesystem, there are no
 * real "folders" — just keys (like file paths) in a flat bucket.
 * Key format: deployments/<deploymentId>/<filename>
 *
 * FREE TIER: 5 GB standard storage, 20,000 GET requests, 2,000 PUT requests
 */
export class S3Service {
  private client: S3Client;
  private bucket: string;

  constructor() {
    this.client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.bucket = process.env.AWS_S3_BUCKET || 'launchpad-deployments';
  }

  /** Ensure the S3 bucket exists, creating it if not */
  async ensureBucketExists(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch (err: any) {
      if (err.name === 'NoSuchBucket' || err.$metadata?.httpStatusCode === 404) {
        await this.client.send(
          new CreateBucketCommand({
            Bucket: this.bucket,
            // For regions other than us-east-1, you need CreateBucketConfiguration
            ...(process.env.AWS_REGION !== 'us-east-1'
              ? {
                  CreateBucketConfiguration: {
                    LocationConstraint: process.env.AWS_REGION as any,
                  },
                }
              : {}),
          })
        );
      } else {
        throw err;
      }
    }
  }

  /** Upload a file to S3 */
  async uploadFile(localPath: string, s3Key: string): Promise<string> {
    const fileStream = fs.createReadStream(localPath);
    const fileName = path.basename(localPath);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
        Body: fileStream,
        ContentType: this.getContentType(fileName),
        // Server-side encryption at rest
        ServerSideEncryption: 'AES256',
      })
    );

    return `s3://${this.bucket}/${s3Key}`;
  }

  /** Upload a string (e.g., log content) to S3 */
  async uploadString(content: string, s3Key: string): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
        Body: content,
        ContentType: 'text/plain',
        ServerSideEncryption: 'AES256',
      })
    );
  }

  /** Generate a pre-signed URL — allows temporary access to a private object */
  async getSignedDownloadUrl(s3Key: string, expiresInSeconds = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: s3Key,
    });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  /** Delete an object from S3 */
  async deleteObject(s3Key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: s3Key })
    );
  }

  private getContentType(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    const types: Record<string, string> = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.svg': 'image/svg+xml',
      '.txt': 'text/plain',
      '.log': 'text/plain',
    };
    return types[ext] || 'application/octet-stream';
  }
}
