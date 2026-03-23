import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'What is Docker? — Launchpad Docs' };

export default function DockerIntroPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Docker</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          What is Docker?
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Docker is the tool that makes Launchpad work. It packages your app and everything
          it needs to run into a single portable unit called a <strong>container</strong>.
        </p>
      </div>

      <h2>The problem Docker solves</h2>
      <p>
        Imagine you build a Node.js app on your laptop. It works perfectly. Then you deploy
        it to a server — and it crashes. The error: <code>node: command not found</code>.
        The server doesn't have Node installed.
      </p>
      <p>
        Or worse: it has Node, but version 16 instead of 20. Your app uses syntax from Node
        20 that doesn't exist in Node 16. Now you have to SSH into the server, figure out
        how to upgrade Node without breaking other apps on the machine, and hope nothing else
        breaks.
      </p>
      <p>
        Docker eliminates this entirely. Instead of deploying code, you deploy a{' '}
        <strong>container image</strong> — a self-contained package that includes your code,
        the correct Node version, all npm packages, and everything else your app needs. It
        runs identically everywhere.
      </p>

      <DocCallout type="tip" title="The classic quote">
        "It works on my machine." Docker's answer: then we ship your machine.
      </DocCallout>

      <h2>Core concepts</h2>

      <h3>Image</h3>
      <p>
        A Docker <strong>image</strong> is a read-only template. Think of it like a recipe
        or blueprint. It describes exactly what should be inside the container: which base
        OS, which language runtime, which files to copy, which command to run.
      </p>
      <p>
        Images are built from a <strong>Dockerfile</strong>. Once built, an image can be
        pushed to a registry (like Docker Hub) and pulled anywhere.
      </p>

      <h3>Container</h3>
      <p>
        A <strong>container</strong> is a running instance of an image. One image can spawn
        many containers. Containers are isolated from each other and from the host machine —
        each has its own filesystem, network interface, and process space.
      </p>
      <p>
        The relationship: Image → Container is like Class → Object in programming, or
        Dockerfile → Container is like recipe → meal.
      </p>

      <h3>Registry</h3>
      <p>
        A <strong>registry</strong> is a storage service for images. Docker Hub is the most
        popular public registry. AWS ECR is Amazon's private registry. Launchpad uses Docker
        Hub by default but can be configured for ECR.
      </p>

      <h3>Dockerfile</h3>
      <p>
        A <strong>Dockerfile</strong> is a text file with instructions that tell Docker how
        to build an image. Each instruction creates a new <strong>layer</strong>. Layers are
        cached — if nothing changes in a layer, Docker reuses it. This is what makes builds
        fast after the first one.
      </p>

      <DocCode lang="dockerfile" filename="Dockerfile">{`# Start from a base image (Node.js 20 on Alpine Linux — tiny footprint)
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files FIRST (so npm install is cached separately)
COPY package*.json ./

# Install dependencies (this layer is cached unless package.json changes)
RUN npm ci --only=production

# Copy source code
COPY . .

# Tell Docker which port the app listens on (documentation only)
EXPOSE 3000

# The command to run when the container starts
CMD ["node", "index.js"]`}</DocCode>

      <h2>How Docker works internally</h2>
      <p>
        Docker uses Linux kernel features to create containers:
      </p>
      <ul>
        <li>
          <strong>Namespaces</strong> — isolate what the container can see: its own process
          tree, network interfaces, filesystem, and users.
        </li>
        <li>
          <strong>cgroups</strong> (control groups) — limit resources: how much CPU, memory,
          and I/O a container can use.
        </li>
        <li>
          <strong>Union filesystem</strong> — layers are stacked on top of each other using
          a union filesystem (like OverlayFS). Only the top layer is writable.
        </li>
      </ul>

      <h2>Docker in Launchpad</h2>
      <p>Here's exactly how Launchpad uses Docker:</p>

      <div className="not-prose space-y-3 my-6">
        {[
          { step: '1', title: 'Detect Dockerfile', desc: 'Launchpad checks if your repo has a Dockerfile. If not, it auto-generates one based on your project type.' },
          { step: '2', title: 'docker build', desc: 'The backend runs `docker build -t <image-tag> <repo-path>` which creates your image layer by layer.' },
          { step: '3', title: 'docker push', desc: 'The built image is tagged and pushed to Docker Hub so the EC2 instance can pull it.' },
          { step: '4', title: 'docker pull + run', desc: 'The EC2 instance pulls the image and runs it as a container, mapped to port 80.' },
        ].map((item) => (
          <div key={item.step} className="flex gap-4 p-4 rounded-lg border border-white/8 bg-surface-2">
            <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-display font-700 text-sm shrink-0">
              {item.step}
            </div>
            <div>
              <div className="text-sm font-medium text-white font-mono mb-1">{item.title}</div>
              <div className="text-sm text-zinc-500">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <h2>Install Docker</h2>

      <h3>macOS</h3>
      <p>Download and install Docker Desktop from the official site:</p>
      <DocCode lang="bash">{`# Option 1: Download from https://www.docker.com/products/docker-desktop/

# Option 2: Using Homebrew
brew install --cask docker

# Verify
docker --version
docker run hello-world`}</DocCode>

      <h3>Windows</h3>
      <DocCallout type="warning" title="WSL2 required">
        Complete the WSL setup guide first. Docker Desktop uses WSL2 as its backend on Windows.
      </DocCallout>
      <p>
        Download Docker Desktop from{' '}
        <a href="https://www.docker.com/products/docker-desktop/" target="_blank" rel="noopener noreferrer" className="text-brand-400">
          docker.com
        </a>
        {' '}and install it. Make sure "Use WSL2 instead of Hyper-V" is checked during setup.
      </p>

      <h3>Linux (Ubuntu/Debian)</h3>
      <DocCode lang="bash">{`# Remove old versions if any
sudo apt remove docker docker-engine docker.io containerd runc

# Install dependencies
sudo apt update
sudo apt install -y ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Add Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Add your user to docker group (so you don't need sudo)
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker run hello-world`}</DocCode>

      <h2>Essential Docker commands</h2>
      <DocCode lang="bash">{`# Build an image from the current directory
docker build -t my-app:latest .

# Run a container from an image
docker run -p 3000:3000 my-app:latest

# Run in detached mode (background)
docker run -d -p 3000:3000 --name my-container my-app:latest

# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# View container logs
docker logs my-container

# Stop a container
docker stop my-container

# Remove a container
docker rm my-container

# List images
docker images

# Remove an image
docker rmi my-app:latest

# Pull an image from Docker Hub
docker pull node:20-alpine

# Push an image to Docker Hub
docker push username/my-app:latest

# Exec into a running container (like SSH)
docker exec -it my-container sh`}</DocCode>

      <h2>Next steps</h2>
      <a href="/docs/docker/dockerfile" className="inline-flex items-center gap-2 text-brand-400 hover:text-brand-300 transition-colors">
        → Writing a Dockerfile
      </a>
    </>
  );
}
