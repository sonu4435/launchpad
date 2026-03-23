import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'Docker Compose — Launchpad Docs' };

export default function DockerComposePage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Docker</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          Docker Compose
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Docker Compose lets you define and run multi-container applications with a single
          YAML file. Launchpad uses it to run frontend, backend, and MongoDB together.
        </p>
      </div>

      <h2>The problem it solves</h2>
      <p>
        Running one container is easy: <code>docker run my-app</code>. But a real application
        has multiple services — a web server, an API, a database, maybe a cache. Running
        them separately and wiring them together manually is painful.
      </p>
      <p>
        Docker Compose lets you describe all your services in one file and start them all
        with <code>docker-compose up</code>.
      </p>

      <h2>Launchpad's docker-compose.yml explained</h2>
      <DocCode lang="yaml" filename="docker-compose.yml">{`version: '3.9'

services:
  # ── MongoDB ──────────────────────────────────────────────────
  mongo:
    image: mongo:7.0          # Official MongoDB image from Docker Hub
    container_name: launchpad-mongo
    restart: unless-stopped   # Restart on crash, but not manual stop
    ports:
      - "27017:27017"         # host:container port mapping
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    volumes:
      - mongo_data:/data/db   # Persist data across container restarts
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ── Backend ───────────────────────────────────────────────────
  backend:
    build:
      context: ./backend      # Build from backend/Dockerfile
      target: development     # Use the dev stage
    ports:
      - "4000:4000"
    volumes:
      - ./backend:/app        # Mount source code (hot reload)
      - /app/node_modules     # Don't overwrite container's node_modules
      - /var/run/docker.sock:/var/run/docker.sock  # Docker-in-Docker!
    depends_on:
      mongo:
        condition: service_healthy  # Wait for MongoDB to be ready

  # ── Frontend ──────────────────────────────────────────────────
  frontend:
    build:
      context: ./frontend
      target: development
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
      - /app/.next            # Don't overwrite .next build cache
    depends_on:
      - backend

volumes:
  mongo_data:               # Named volume — data persists between runs`}</DocCode>

      <h2>Key concepts from this file</h2>

      <h3>volumes</h3>
      <p>
        Volumes have two forms here:
      </p>
      <ul>
        <li>
          <strong>Bind mounts</strong> (<code>./backend:/app</code>) — mount a host directory
          into the container. Changes on the host instantly appear in the container.
          This is how hot reloading works.
        </li>
        <li>
          <strong>Anonymous mounts</strong> (<code>/app/node_modules</code>) — prevent the
          bind mount from overwriting the container's <code>node_modules</code>. If you
          omit this, the empty <code>node_modules</code> on your host would hide the
          installed packages inside the container.
        </li>
        <li>
          <strong>Named volumes</strong> (<code>mongo_data:/data/db</code>) — Docker manages
          this volume. Data persists even when the container is deleted.
        </li>
      </ul>

      <h3>depends_on with healthcheck</h3>
      <p>
        <code>depends_on</code> alone just starts services in order — it doesn't wait for them
        to be <em>ready</em>. Adding <code>condition: service_healthy</code> makes the backend
        wait until MongoDB's healthcheck passes (i.e., until MongoDB is actually accepting connections).
      </p>

      <h3>Docker socket mounting</h3>
      <p>
        The line <code>/var/run/docker.sock:/var/run/docker.sock</code> is significant. It
        mounts the Docker daemon's socket from the host into the backend container. This lets
        the backend container run Docker commands (<code>docker build</code>,{' '}
        <code>docker push</code>) on the <em>host's</em> Docker daemon — without needing a
        separate Docker daemon inside the container (true Docker-in-Docker).
      </p>

      <DocCallout type="warning" title="Security note">
        Mounting the Docker socket gives the container full control over the host's Docker
        daemon. This is acceptable for a development tool like Launchpad, but would require
        additional hardening in a production multi-tenant environment.
      </DocCallout>

      <h2>Common docker-compose commands</h2>
      <DocCode lang="bash">{`# Build and start all services
docker-compose up --build

# Start in detached mode (background)
docker-compose up -d

# View logs for all services
docker-compose logs -f

# View logs for one service
docker-compose logs -f backend

# Stop all services (keeps containers and volumes)
docker-compose stop

# Stop and remove containers (keeps volumes)
docker-compose down

# Stop, remove containers AND volumes (deletes MongoDB data!)
docker-compose down -v

# Rebuild a single service
docker-compose build backend

# Restart a single service
docker-compose restart backend

# Run a command inside a running container
docker-compose exec backend sh
docker-compose exec mongo mongosh`}</DocCode>
    </>
  );
}
