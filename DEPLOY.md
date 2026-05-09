# AWS Deployment Guide — CodeLens AI

## Overview
- Docker Hub → store your images
- AWS EC2 (t2.micro — free tier) → run containers
- MongoDB Atlas (free M0) → database
- Nginx → reverse proxy (port 80 → frontend/backend)

---

## Step 1: Build & Push Docker Images

On your LOCAL machine:

```bash
# Login to Docker Hub (create free account at hub.docker.com)
docker login

# Build backend image
cd backend
docker build -t yourusername/codelens-backend:latest .
docker push yourusername/codelens-backend:latest

# Build frontend image
cd ../frontend
docker build -t yourusername/codelens-frontend:latest .
docker push yourusername/codelens-frontend:latest
```

Replace `yourusername` with your actual Docker Hub username.
Also update `docker-compose.yml` to use your Docker Hub username.

---

## Step 2: Launch AWS EC2 Instance

1. Go to AWS Console → EC2 → Launch Instance
2. Settings:
   - **Name**: codelens-server
   - **AMI**: Ubuntu Server 24.04 LTS (free tier eligible)
   - **Instance type**: t2.micro (free tier)
   - **Key pair**: Create new → download .pem file (keep it safe!)
   - **Security group** — Add these inbound rules:
     | Type | Port | Source |
     |---|---|---|
     | SSH | 22 | My IP |
     | HTTP | 80 | 0.0.0.0/0 |
     | Custom TCP | 3000 | 0.0.0.0/0 |
     | Custom TCP | 5000 | 0.0.0.0/0 |
3. Click **Launch Instance**
4. Note your **Public IPv4 address**

---

## Step 3: Connect to EC2 & Install Docker

```bash
# Connect to your EC2 (replace with your .pem path and EC2 IP)
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP

# On the EC2 instance — install Docker
sudo apt update -y
sudo apt install -y docker.io docker-compose-plugin

# Start Docker and give ubuntu user permission
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu

# Re-login so group permission takes effect
exit
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

---

## Step 4: Upload config files to EC2

From your LOCAL machine:

```bash
# Upload docker-compose.yml, nginx.conf, and .env to EC2
scp -i your-key.pem docker-compose.yml ubuntu@YOUR_EC2_PUBLIC_IP:~/
scp -i your-key.pem nginx.conf ubuntu@YOUR_EC2_PUBLIC_IP:~/
scp -i your-key.pem .env.production ubuntu@YOUR_EC2_PUBLIC_IP:~/.env
```

---

## Step 5: Configure environment on EC2

```bash
# SSH into EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP

# Edit the .env file with your real values
nano .env
```

Fill in:
- `MONGODB_URI` — from MongoDB Atlas
- `JWT_SECRET` — run `openssl rand -hex 32` to generate one
- `GEMINI_API_KEY` — from Google AI Studio
- `FRONTEND_URL` — `http://YOUR_EC2_PUBLIC_IP`
- `NEXT_PUBLIC_API_URL` — `http://YOUR_EC2_PUBLIC_IP/api`

---

## Step 6: Run the app!

```bash
# On EC2 — pull images and start all containers
docker compose --env-file .env up -d

# Check all 3 containers are running
docker ps

# View logs if something fails
docker compose logs -f
```

Your app is now live at: **http://YOUR_EC2_PUBLIC_IP**

---

## Useful Commands

```bash
# Stop all containers
docker compose down

# Restart after code change (rebuild + push from local, then on EC2):
docker compose pull
docker compose up -d

# View backend logs
docker compose logs backend -f

# View frontend logs
docker compose logs frontend -f

# Get a shell inside a container
docker exec -it codelens-backend sh
```

---

## MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free account
2. Create a free M0 cluster
3. Database Access → Add user with password
4. Network Access → Add IP: `0.0.0.0/0` (allow all — fine for portfolio)
5. Connect → Drivers → copy the connection string
6. Replace `<password>` in the string and paste into your `.env`

---

## (Optional) Add a Free Domain with HTTPS

1. Get a free domain at [freenom.com](https://freenom.com) or use [nip.io](http://nip.io) (e.g. `1.2.3.4.nip.io`)
2. Install Certbot on EC2:
   ```bash
   sudo apt install certbot python3-certbot-nginx -y
   sudo certbot --nginx -d yourdomain.com
   ```
3. Update `FRONTEND_URL` and `NEXT_PUBLIC_API_URL` to use `https://`
4. Certbot auto-renews SSL — your app gets HTTPS for free

---

## Architecture Summary

```
User Browser
    ↓ HTTP :80
  Nginx (reverse proxy)
    ├── / → Frontend container (Next.js :3000)
    └── /api/ → Backend container (Node.js :5000)
                    ↓
             MongoDB Atlas (cloud)
                    ↓
              Gemini API (Google)
```
