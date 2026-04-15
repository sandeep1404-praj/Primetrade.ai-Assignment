# Deployment Guide

This guide covers deploying Primetrade to various platforms.

## Table of Contents

1. [Local Development](#local-development)
2. [Docker Compose](#docker-compose)
3. [Heroku](#heroku)
4. [AWS](#aws)
5. [DigitalOcean](#digitalocean)
6. [Production Checklist](#production-checklist)

## Local Development

### Prerequisites

- Node.js v18+
- PostgreSQL 12+
- npm or yarn

### Setup

```bash
# Clone and setup
./setup.sh          # macOS/Linux
setup.bat           # Windows

# Update credentials
nano backend/.env

# Start backend
cd backend && npm run dev

# In another terminal, start frontend
cd frontend && npm run dev
```

**Access**:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Swagger: http://localhost:5000/api/v1/docs

---

## Docker Compose

### Prerequisites

- Docker
- Docker Compose

### Setup

```bash
# Copy and customize environment
cp .env.example .env

# Edit configuration
nano .env

# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

**Access**:
- Frontend: http://localhost
- Backend: http://localhost:5000
- Swagger: http://localhost:5000/api/v1/docs

### Database Management

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d primetrade_db

# Backup database
docker-compose exec postgres pg_dump -U postgres primetrade_db > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres primetrade_db < backup.sql
```

---

## Heroku

### Prerequisites

- Heroku CLI
- Git

### Deploy Backend

```bash
# Create Heroku app
heroku create primetrade-api

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev -a primetrade-api

# Set environment variables
heroku config:set JWT_SECRET="your-secret-key" -a primetrade-api
heroku config:set NODE_ENV=production -a primetrade-api

# Deploy
git push heroku main

# View logs
heroku logs --tail -a primetrade-api
```

### Deploy Frontend

```bash
# Create Heroku app
heroku create primetrade-web

# Set buildpack
heroku buildpacks:add heroku/nodejs -a primetrade-web

# Set environment variables
heroku config:set VITE_API_URL="https://primetrade-api.herokuapp.com/api/v1" -a primetrade-web

# Deploy
git push heroku main -a primetrade-web
```

### Alternative: Use Procfile

**backend/Procfile**:
```
web: npm start
```

**frontend/Procfile**:
```
web: npm run build && npx serve -s dist
```

---

## AWS

### Option 1: Elastic Beanstalk

#### Backend

```bash
# Initialize Elastic Beanstalk
cd backend
eb init -p node.js-16 primetrade-api

# Create environment
eb create primetrade-api-env

# Set environment variables
eb setenv DATABASE_URL=<RDS_URL> JWT_SECRET=<SECRET>

# Deploy
eb deploy

# Open in browser
eb open
```

#### Frontend (S3 + CloudFront)

```bash
# Build frontend
cd frontend
npm run build

# Create S3 bucket
aws s3 mb s3://primetrade-frontend

# Upload files
aws s3 sync dist/ s3://primetrade-frontend/ --delete

# Create CloudFront distribution pointing to S3
# Configure alternate domain name (CNAME) for your domain
```

### Option 2: ECS (Docker)

```bash
# Push images to ECR
aws ecr create-repository --repository-name primetrade-api
aws ecr create-repository --repository-name primetrade-web

docker tag primetrade-api:latest <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/primetrade-api:latest
docker tag primetrade-web:latest <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/primetrade-web:latest

docker push <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/primetrade-api:latest
docker push <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/primetrade-web:latest

# Create ECS cluster and services
# Configure RDS PostgreSQL database
# Set up ALB (Application Load Balancer)
```

---

## DigitalOcean

### Option 1: App Platform

```bash
# Connect GitHub repository
# In DigitalOcean App Platform dashboard:
# 1. Click "Create" → "App"
# 2. Connect GitHub account
# 3. Select repository
# 4. Configure the app:
#    - Backend service (Node.js)
#    - Frontend service (Node.js with build command)
#    - Database (Managed PostgreSQL)
# 5. Set environment variables
# 6. Deploy
```

### Option 2: Droplets + Docker

```bash
# SSH into droplet
ssh root@<IP_ADDRESS>

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Clone repository
git clone <REPO_URL> primetrade
cd primetrade

# Configure environment
cp .env.example .env
nano .env

# Start services
docker-compose up -d

# Install Nginx reverse proxy
apt-get install nginx

# Configure Nginx (see nginx-config-example below)
nano /etc/nginx/sites-available/primetrade
ln -s /etc/nginx/sites-available/primetrade /etc/nginx/sites-enabled/

# Enable HTTPS with Let's Encrypt
apt-get install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com
```

**Nginx Configuration** (`/etc/nginx/sites-available/primetrade`):
```nginx
upstream backend {
    server localhost:5000;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        proxy_pass http://localhost:80;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

---

## Production Checklist

### Security

- [ ] Change JWT_SECRET to a strong random value
- [ ] Enable HTTPS/TLS
- [ ] Set secure environment variables
- [ ] Configure CORS properly
- [ ] Enable database authentication
- [ ] Use managed database services
- [ ] Implement rate limiting
- [ ] Add request logging and monitoring
- [ ] Set up database encryption
- [ ] Configure backup and disaster recovery

### Performance

- [ ] Enable database connection pooling
- [ ] Set up Redis caching layer
- [ ] Configure CDN for static assets
- [ ] Enable GZIP compression
- [ ] Optimize database indexes
- [ ] Implement API pagination
- [ ] Set up load balancing

### Monitoring & Logging

- [ ] Set up error tracking (Sentry)
- [ ] Configure application monitoring (New Relic, DataDog)
- [ ] Set up log aggregation (ELK, Splunk)
- [ ] Configure uptime monitoring
- [ ] Set up alerts for critical errors
- [ ] Monitor database performance

### Backup & Recovery

- [ ] Configure automated database backups
- [ ] Test backup restoration
- [ ] Document recovery procedures
- [ ] Set up monitoring for backup completion
- [ ] Store backups in multiple regions

### Deployment

- [ ] Set up CI/CD pipeline
- [ ] Automate testing
- [ ] Configure automatic deployments
- [ ] Implement blue-green deployments
- [ ] Document manual rollback procedures
- [ ] Test deployment process

### Documentation

- [ ] Document API endpoints
- [ ] Create runbooks for common issues
- [ ] Document deployment procedures
- [ ] Create incident response plan
- [ ] Document architecture decisions

---

## Environment Variables Reference

### Backend

```env
PORT=5000                                          # Server port
DATABASE_URL=postgresql://user:pass@host/db       # PostgreSQL connection
JWT_SECRET=your-very-long-random-secret-key       # JWT signing key
NODE_ENV=production                                # Environment
```

### Frontend

```env
VITE_API_URL=https://api.yourdomain.com/api/v1   # Backend API URL
```

---

## Troubleshooting

### Database Connection Issues

```bash
# Test PostgreSQL connection
psql -U user -h host -d database

# Check connection string format
postgresql://username:password@host:port/database
```

### Docker Issues

```bash
# View running containers
docker ps

# Check logs
docker logs container_name

# Rebuild images
docker-compose build --no-cache

# Clean up
docker-compose down -v
```

### HTTPS/SSL Issues

```bash
# Verify certificate
openssl s_client -connect yourdomain.com:443

# Renew Let's Encrypt certificate
certbot renew

# Check certificate expiry
certbot certificates
```

---

## Scaling for Production

See [SCALABILITY.md](./SCALABILITY.md) for:
- Load balancing
- Redis caching
- Database replication
- Microservices architecture
- Cost optimization

---

## Support

For deployment assistance:
1. Check logs: `docker-compose logs -f`
2. Review error messages carefully
3. Check backend README.md
4. Check frontend README.md
5. Review this guide's troubleshooting section
