import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'AWS Setup — Launchpad Docs' };

export default function AWSPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">AWS</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          What is AWS?
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          AWS (Amazon Web Services) is a cloud platform with 200+ services. Launchpad uses
          four of them: EC2, S3, IAM, and Route 53 — all available on the free tier.
        </p>
      </div>

      <DocCallout type="success" title="Free tier friendly">
        This entire project is designed to run within AWS free tier limits. New accounts get
        12 months of free tier access. We'll show you exactly how to stay within limits.
      </DocCallout>

      <h2>AWS services used in Launchpad</h2>

      <div className="not-prose grid gap-4 my-6">
        {[
          {
            service: 'EC2 — Elastic Compute Cloud',
            emoji: '⚡',
            what: 'Virtual machines in the cloud. We run Docker containers on EC2 instances.',
            free: 't2.micro: 750 hours/month free for 12 months',
          },
          {
            service: 'S3 — Simple Storage Service',
            emoji: '🪣',
            what: 'Object storage. We store build artifacts and logs here.',
            free: '5 GB standard storage, 20,000 GET requests, 2,000 PUT requests/month',
          },
          {
            service: 'IAM — Identity and Access Management',
            emoji: '🔐',
            what: 'Users, roles, and permissions. We create an IAM user with minimal permissions for the app.',
            free: 'Always free — no cost for IAM',
          },
          {
            service: 'Route 53',
            emoji: '🌐',
            what: 'DNS service. Creates subdomains pointing to EC2 instances.',
            free: '$0.50/hosted zone/month — not free, but ~$6/year',
          },
        ].map((s) => (
          <div key={s.service} className="rounded-xl border border-white/8 bg-surface-2 p-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{s.emoji}</span>
              <div className="font-display font-700 text-white text-sm">{s.service}</div>
            </div>
            <p className="text-sm text-zinc-400 mb-2">{s.what}</p>
            <div className="text-xs font-mono text-brand-500">Free tier: {s.free}</div>
          </div>
        ))}
      </div>

      <h2>Step 1 — Create an AWS account</h2>
      <ol>
        <li>Go to <a href="https://aws.amazon.com" target="_blank" rel="noopener noreferrer" className="text-brand-400">aws.amazon.com</a> and click <strong>Create an AWS Account</strong></li>
        <li>Enter your email address and choose an account name (e.g. "my-launchpad")</li>
        <li>Enter your contact information</li>
        <li>Add a credit card — required, but <strong>you won't be charged</strong> if you stay within free tier limits</li>
        <li>Verify your phone number</li>
        <li>Choose the <strong>Basic (free)</strong> support plan</li>
        <li>Sign in to the AWS Console</li>
      </ol>

      <DocCallout type="warning" title="Root account security">
        The email/password you just used is the "root account". After signing in, immediately:
        enable MFA on the root account, then create an IAM user for day-to-day use.
        Never use the root account for API access.
      </DocCallout>

      <h2>Step 2 — Set up billing alerts</h2>
      <p>
        This prevents surprise charges. Set an alert to email you if your bill exceeds $1.
      </p>
      <ol>
        <li>In the AWS Console, click your account name (top right) → <strong>Billing and Cost Management</strong></li>
        <li>In the left sidebar, click <strong>Budgets</strong></li>
        <li>Click <strong>Create a budget</strong></li>
        <li>Choose <strong>Zero spend budget</strong> — this alerts you the moment any charges occur</li>
        <li>Enter your email and click <strong>Create budget</strong></li>
      </ol>

      <h2>Step 3 — Create an IAM user</h2>
      <p>
        IAM (Identity and Access Management) lets you create users with specific permissions.
        We'll create a user that only has access to EC2, S3, and Route 53 — not your entire account.
      </p>

      <h3>3a. Navigate to IAM</h3>
      <p>In the AWS Console search bar, type "IAM" and click the IAM service.</p>

      <h3>3b. Create a policy</h3>
      <p>
        Instead of giving admin access, we create a minimal policy. Go to{' '}
        <strong>Policies → Create policy → JSON</strong> and paste:
      </p>
      <DocCode lang="json" filename="launchpad-policy.json">{`{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:RunInstances",
        "ec2:TerminateInstances",
        "ec2:DescribeInstances",
        "ec2:DescribeInstanceStatus",
        "ec2:CreateTags"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:CreateBucket",
        "s3:HeadBucket",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::launchpad-*",
        "arn:aws:s3:::launchpad-*/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "route53:ChangeResourceRecordSets",
        "route53:ListHostedZones",
        "route53:GetHostedZone"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": ["sts:GetCallerIdentity"],
      "Resource": "*"
    }
  ]
}`}</DocCode>

      <p>Name this policy <code>LaunchpadPolicy</code> and save it.</p>

      <h3>3c. Create the user</h3>
      <ol>
        <li>Go to <strong>Users → Create user</strong></li>
        <li>Username: <code>launchpad-app</code></li>
        <li>Select <strong>Attach policies directly</strong></li>
        <li>Find and attach <code>LaunchpadPolicy</code></li>
        <li>Click <strong>Create user</strong></li>
      </ol>

      <h3>3d. Create access keys</h3>
      <ol>
        <li>Click the <code>launchpad-app</code> user you just created</li>
        <li>Go to the <strong>Security credentials</strong> tab</li>
        <li>Click <strong>Create access key</strong></li>
        <li>Select <strong>Application running outside AWS</strong></li>
        <li>Click through to see your <strong>Access Key ID</strong> and <strong>Secret Access Key</strong></li>
        <li><strong>Copy both values immediately</strong> — the secret key is never shown again</li>
      </ol>

      <DocCallout type="danger" title="Protect your credentials">
        Never commit AWS credentials to Git. Never share them. Store them only in your
        <code>.env</code> file (which is in <code>.gitignore</code>).
      </DocCallout>

      <h2>Step 4 — Add credentials to .env</h2>
      <DocCode lang="bash" filename=".env">{`AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_REGION=us-east-1`}</DocCode>

      <h2>Step 5 — Create a key pair (for SSH access)</h2>
      <p>This lets you SSH into EC2 instances for debugging.</p>
      <ol>
        <li>In EC2 Console → <strong>Key Pairs → Create key pair</strong></li>
        <li>Name: <code>launchpad-keypair</code></li>
        <li>Type: RSA, Format: .pem</li>
        <li>Download the <code>.pem</code> file and store it safely</li>
        <li>Add to .env: <code>AWS_EC2_KEY_PAIR_NAME=launchpad-keypair</code></li>
      </ol>
      <DocCode lang="bash">{`# Fix permissions on the key file (required on macOS/Linux)
chmod 400 ~/Downloads/launchpad-keypair.pem

# SSH into an instance (replace IP with your EC2 public IP)
ssh -i ~/Downloads/launchpad-keypair.pem ec2-user@54.123.45.67`}</DocCode>

      <h2>Step 6 — Create a Security Group</h2>
      <p>
        Security groups are virtual firewalls that control inbound/outbound traffic.
      </p>
      <ol>
        <li>EC2 Console → <strong>Security Groups → Create security group</strong></li>
        <li>Name: <code>launchpad-sg</code></li>
        <li>Add inbound rules:
          <ul>
            <li>HTTP (port 80) — Source: Anywhere (0.0.0.0/0)</li>
            <li>HTTPS (port 443) — Source: Anywhere</li>
            <li>SSH (port 22) — Source: My IP (for debugging only)</li>
          </ul>
        </li>
        <li>Copy the Security Group ID (e.g. <code>sg-0a1b2c3d4e5f6789</code>)</li>
        <li>Add to .env: <code>AWS_EC2_SECURITY_GROUP_ID=sg-0a1b2c3d4e5f6789</code></li>
      </ol>

      <h2>Next steps</h2>
      <div className="not-prose flex flex-col gap-2 mt-4">
        <a href="/docs/aws/ec2" className="text-brand-400 hover:text-brand-300 transition-colors text-sm">→ Understanding EC2 instances</a>
        <a href="/docs/aws/s3" className="text-brand-400 hover:text-brand-300 transition-colors text-sm">→ Using S3 storage</a>
        <a href="/docs/aws/route53" className="text-brand-400 hover:text-brand-300 transition-colors text-sm">→ Setting up Route 53 DNS</a>
      </div>
    </>
  );
}
