import type { DocCategory } from '@/types';

export const DOC_NAV: DocCategory[] = [
  {
    title: 'Getting Started',
    icon: '🚀',
    sections: [
      { id: 'introduction', title: 'What is Launchpad?', href: '/docs/getting-started' },
      { id: 'prerequisites', title: 'Prerequisites', href: '/docs/getting-started/prerequisites' },
      { id: 'local-setup', title: 'Local setup', href: '/docs/getting-started/local-setup' },
      { id: 'wsl', title: 'Installing WSL (Windows)', href: '/docs/getting-started/wsl' },
    ],
  },
  {
    title: 'Docker',
    icon: '🐳',
    sections: [
      { id: 'docker-intro', title: 'What is Docker?', href: '/docs/docker' },
      { id: 'docker-install', title: 'Installing Docker', href: '/docs/docker/install' },
      { id: 'dockerfile', title: 'Writing a Dockerfile', href: '/docs/docker/dockerfile' },
      { id: 'docker-compose', title: 'Docker Compose', href: '/docs/docker/compose' },
      { id: 'docker-build', title: 'Build & run images', href: '/docs/docker/build-run' },
    ],
  },
  {
    title: 'AWS',
    icon: '☁️',
    sections: [
      { id: 'aws-intro', title: 'What is AWS?', href: '/docs/aws' },
      { id: 'aws-account', title: 'Create an AWS account', href: '/docs/aws/account' },
      { id: 'aws-iam', title: 'IAM users & roles', href: '/docs/aws/iam' },
      { id: 'aws-ec2', title: 'EC2 instances', href: '/docs/aws/ec2' },
      { id: 'aws-s3', title: 'S3 storage', href: '/docs/aws/s3' },
      { id: 'aws-route53', title: 'Route 53 & DNS', href: '/docs/aws/route53' },
    ],
  },
  {
    title: 'Supabase',
    icon: '⚡',
    sections: [
      { id: 'supabase-intro', title: 'What is Supabase?', href: '/docs/supabase' },
      { id: 'supabase-setup', title: 'Project setup', href: '/docs/supabase/setup' },
      { id: 'supabase-auth', title: 'Auth & sessions', href: '/docs/supabase/auth' },
      { id: 'supabase-rls', title: 'Row Level Security', href: '/docs/supabase/rls' },
    ],
  },
  {
    title: 'OAuth Setup',
    icon: '🔐',
    sections: [
      { id: 'github-oauth', title: 'GitHub OAuth app', href: '/docs/oauth/github' },
      { id: 'google-oauth', title: 'Google OAuth app', href: '/docs/oauth/google' },
    ],
  },
  {
    title: 'Deployment',
    icon: '⚙️',
    sections: [
      { id: 'deploy-how', title: 'How deployment works', href: '/docs/deployment' },
      { id: 'deploy-pipeline', title: 'The build pipeline', href: '/docs/deployment/pipeline' },
      { id: 'deploy-own-aws', title: 'Using your own AWS', href: '/docs/deployment/own-aws' },
      { id: 'deploy-env', title: 'Environment variables', href: '/docs/deployment/env-vars' },
    ],
  },
  {
    title: 'Architecture',
    icon: '🏗️',
    sections: [
      { id: 'arch-overview', title: 'System overview', href: '/docs/architecture' },
      { id: 'arch-backend', title: 'Backend & API design', href: '/docs/architecture/backend' },
      { id: 'arch-frontend', title: 'Frontend structure', href: '/docs/architecture/frontend' },
      { id: 'arch-data', title: 'Data models', href: '/docs/architecture/data-models' },
      { id: 'arch-extend', title: 'Extending the platform', href: '/docs/architecture/extending' },
    ],
  },
];
