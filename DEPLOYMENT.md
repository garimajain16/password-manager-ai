# 🚀 Deployment Guide

This guide covers various deployment options for Password Manager AI.

## 📋 Prerequisites

- Node.js 18+
- MongoDB database (local or cloud)
- Domain name (for production)
- SSL certificate (for HTTPS)

## 🔧 Environment Configuration

### Production Environment Variables

Create a production `.env` file in the `server` directory:

```env
# MongoDB Connection (use MongoDB Atlas for production)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/password_manager_ai

# Secure JWT Secret (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your_production_jwt_secret_64_chars_minimum

# Secure Encryption Key (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
ENCRYPTION_KEY=your_production_encryption_key_32_chars_minimum

# Production Port
PORT=5000

# Node Environment
NODE_ENV=production
```

## 🌐 Deployment Options

### 1. Heroku Deployment

#### Step 1: Prepare for Heroku
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create Heroku app
heroku create your-app-name
```

#### Step 2: Configure Environment Variables
```bash
heroku config:set MONGO_URI="your_mongodb_connection_string"
heroku config:set JWT_SECRET="your_jwt_secret"
heroku config:set ENCRYPTION_KEY="your_encryption_key"
heroku config:set NODE_ENV="production"
```

#### Step 3: Deploy
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### 2. Railway Deployment

#### Step 1: Connect Repository
1. Go to [Railway.app](https://railway.app)
2. Connect your GitHub repository
3. Select the repository

#### Step 2: Configure Environment Variables
Add these variables in Railway dashboard:
- `MONGO_URI`
- `JWT_SECRET`
- `ENCRYPTION_KEY`
- `NODE_ENV=production`

#### Step 3: Deploy
Railway automatically deploys on git push to main branch.

### 3. DigitalOcean App Platform

#### Step 1: Create App
1. Go to DigitalOcean App Platform
2. Connect your GitHub repository
3. Configure build settings:
   - Build Command: `npm run build`
   - Run Command: `npm start`

#### Step 2: Environment Variables
Add environment variables in the DigitalOcean dashboard.

#### Step 3: Deploy
Automatic deployment on git push.

### 4. Vercel (Frontend) + Railway/Heroku (Backend)

#### Frontend on Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend
cd client
vercel --prod
```

#### Backend on Railway/Heroku
Follow the respective backend deployment steps above.

### 5. Docker Deployment

#### Create Dockerfile
```dockerfile
# Multi-stage build
FROM node:18-alpine AS builder

# Build client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --only=production
COPY client/ ./
RUN npm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Copy server files
COPY server/package*.json ./
RUN npm ci --only=production

COPY server/ ./

# Copy built client
COPY --from=builder /app/client/build ./public

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

EXPOSE 5000

CMD ["node", "index.js"]
```

#### Docker Compose
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/password_manager_ai
      - JWT_SECRET=your_jwt_secret
      - ENCRYPTION_KEY=your_encryption_key
      - NODE_ENV=production
    depends_on:
      - mongo

  mongo:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

#### Deploy with Docker
```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f
```

### 6. VPS Deployment (Ubuntu)

#### Step 1: Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 for process management
sudo npm install -g pm2
```

#### Step 2: Deploy Application
```bash
# Clone repository
git clone https://github.com/yourusername/password-manager-ai.git
cd password-manager-ai

# Install dependencies
npm run install-all

# Build client
cd client && npm run build && cd ..

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your production values

# Start with PM2
pm2 start server/index.js --name "password-manager-ai"
pm2 startup
pm2 save
```

#### Step 3: Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Step 4: SSL with Let's Encrypt
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 🔒 Security Checklist

### Pre-deployment Security
- [ ] Use strong, unique JWT_SECRET and ENCRYPTION_KEY
- [ ] Enable HTTPS/SSL in production
- [ ] Use environment variables for all secrets
- [ ] Enable MongoDB authentication
- [ ] Set up proper CORS configuration
- [ ] Implement rate limiting
- [ ] Use secure session configuration
- [ ] Enable security headers

### Post-deployment Security
- [ ] Regular security updates
- [ ] Monitor for vulnerabilities
- [ ] Backup database regularly
- [ ] Monitor application logs
- [ ] Set up error tracking (Sentry)
- [ ] Configure firewall rules
- [ ] Regular security audits

## 📊 Monitoring and Maintenance

### Application Monitoring
```bash
# PM2 monitoring
pm2 monit

# View logs
pm2 logs password-manager-ai

# Restart application
pm2 restart password-manager-ai
```

### Database Backup
```bash
# MongoDB backup
mongodump --db password_manager_ai --out /backup/$(date +%Y%m%d)

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backup/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
mongodump --db password_manager_ai --out $BACKUP_DIR/$DATE
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} +
```

### Health Checks
```bash
# Simple health check script
#!/bin/bash
curl -f http://localhost:5000/api/health || exit 1
```

## 🚨 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   sudo lsof -i :5000
   sudo kill -9 <PID>
   ```

2. **MongoDB Connection Issues**
   ```bash
   sudo systemctl status mongod
   sudo systemctl restart mongod
   ```

3. **Permission Issues**
   ```bash
   sudo chown -R $USER:$USER /path/to/app
   ```

4. **Memory Issues**
   ```bash
   # Increase Node.js memory limit
   node --max-old-space-size=4096 server/index.js
   ```

### Logs and Debugging
```bash
# Application logs
pm2 logs password-manager-ai --lines 100

# System logs
sudo journalctl -u mongod -f

# Nginx logs
sudo tail -f /var/log/nginx/error.log
```

## 📈 Performance Optimization

### Production Optimizations
- Enable gzip compression
- Use CDN for static assets
- Implement caching strategies
- Optimize database queries
- Use connection pooling
- Enable HTTP/2
- Minify and compress assets

### Example Nginx Optimization
```nginx
# Enable gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

# Enable caching
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

---

For additional help with deployment, please check our [GitHub Issues](https://github.com/yourusername/password-manager-ai/issues) or create a new issue.