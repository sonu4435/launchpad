// MongoDB initialization script
// Runs when the container first starts
// Creates the launchpad database and a non-root user

db = db.getSiblingDB('launchpad');

db.createUser({
  user: 'launchpad',
  pwd: 'launchpad_dev',
  roles: [{ role: 'readWrite', db: 'launchpad' }],
});

// Create initial collections with indexes
db.createCollection('users');
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ githubId: 1 }, { sparse: true });
db.users.createIndex({ googleId: 1 }, { sparse: true });

db.createCollection('deployments');
db.deployments.createIndex({ userId: 1, createdAt: -1 });
db.deployments.createIndex({ status: 1 });

print('Launchpad MongoDB initialized successfully');
