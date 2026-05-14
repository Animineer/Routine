# MERN Docker Project Structure and Configuration Guide

## Complete Folder Structure

```txt
mern-docker-app/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   └── userController.js
│   │   │
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   │
│   │   ├── models/
│   │   │   └── User.js
│   │   │
│   │   ├── routes/
│   │   │   └── userRoutes.js
│   │   │
│   │   └── server.js
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env
│
├── docker-compose.yml
├── .gitignore
├── README.md
│
└── mongo-data/
```

---

# Why Each Folder Exists

| Folder/File | Purpose |
|---|---|
| backend/ | Contains Node.js + Express backend API |
| frontend/ | Contains React frontend application |
| src/ | Main source code |
| controllers/ | Business logic layer |
| models/ | MongoDB schemas/models |
| routes/ | API endpoint definitions |
| middleware/ | Authentication, logging, validation |
| config/ | Database and environment configuration |
| .env | Stores environment variables |
| mongo-data/ | Persistent MongoDB database storage |

| Dockerfile | Instructions to build Docker image |
| docker-compose.yml | Runs all containers together |
| .dockerignore | Prevents unnecessary files from being copied |

---

# Backend Docker Configuration

## backend/Dockerfile

```Dockerfile -Instructions to build Docker image
FROM node:20-alpine   

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]
```

---

# Why Each Dockerfile Instruction Is Needed

## FROM

```Dockerfile
FROM node:20-alpine
```

### Why?

- Uses official Node.js image
- Alpine version is lightweight
- Smaller image size
- Faster download/build

---

## WORKDIR

```Dockerfile
WORKDIR /app
```

### Why?

- Sets working directory inside container
- All commands run from `/app`
- Keeps project organized

Equivalent to:

```bash
mkdir /app
cd /app
```

---

## COPY package files first

```Dockerfile
COPY package*.json ./
```

### Why?

- Improves Docker cache performance
- Prevents reinstalling dependencies every build
- Faster rebuilds when only source code changes

---

## RUN npm install

```Dockerfile
RUN npm install
```

### Why?

- Installs dependencies inside container
- Container becomes self-contained
- Ensures same dependencies everywhere

---

## COPY remaining files

```Dockerfile
COPY . .
```

### Why?

- Copies all source code into container
- Includes routes, controllers, configs

---

## EXPOSE

```Dockerfile
EXPOSE 5000
```

### Why?

- Documents application port
- Helps Docker networking
- Makes backend accessible externally

---

## CMD

```Dockerfile
CMD ["npm", "run", "dev"]
```

### Why?

- Starts backend server automatically
- Runs application when container starts

---

# Backend .dockerignore

## backend/.dockerignore

```txt
node_modules
npm-debug.log
.env
```

---

# Why .dockerignore Is Needed

| Item | Why |
|---|---|
| node_modules | Prevents copying huge dependency folder |
| npm-debug.log | Removes unnecessary logs |
| .env | Avoids exposing secrets inside image |

---

# Frontend Docker Configuration

## frontend/Dockerfile

```Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

---

# Why Frontend Configuration Is Similar

Frontend container also needs:

- Node.js runtime
- React dependencies
- Source code
- Port exposure
- Startup command

Main difference:

| Backend | Frontend |
|---|---|
| Port 5000 | Port 3000 |
| npm run dev | npm start |

---

# Frontend .dockerignore

## frontend/.dockerignore

```txt
node_modules
build
```

---

# Why?

| Item | Reason |
|---|---|
| node_modules | Avoids dependency conflicts |
| build | Prevents copying old production build |

---

# Docker Compose Configuration

## docker-compose.yml

```yaml
version: '3.9'

services:

  frontend:
    build: ./frontend
    ports:
      - '3000:3000'
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - '5000:5000'
    volumes:
      - ./backend:/app
      - /app/node_modules
    env_file:
      - ./backend/.env
    depends_on:
      - mongo

  mongo:
    image: mongo:7
    ports:
      - '27017:27017'
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

---

# Why Each Docker Compose Configuration Exists

## services

```yaml
services:
```

### Why?

Defines all application containers.

Each service becomes:

- Independent container
- Independent process
- Connected network member

---

## build

```yaml
build: ./backend
```

### Why?

- Tells Docker where Dockerfile exists
- Builds custom application image

---

## ports

```yaml
ports:
  - '5000:5000'
```

### Why?

Maps:

```txt
HOST_PORT : CONTAINER_PORT
```

Example:

```txt
localhost:5000 -> backend container port 5000
```

---

## volumes

```yaml
volumes:
  - ./backend:/app
```

### Why?

- Syncs local files with container
- Enables hot reload
- No rebuild required after code changes

---

## Anonymous node_modules volume

```yaml
- /app/node_modules
```

### Why?

Protects container dependencies.

Without this:

- Local node_modules may overwrite container modules
- OS compatibility issues occur

---

## env_file

```yaml
env_file:
  - ./backend/.env
```

### Why?

Loads environment variables into container.

Useful for:

- Database URLs
- API keys
- Secrets
- Port configuration

---

## depends_on

```yaml
depends_on:
  - mongo
```

### Why?

Controls startup order.

Example:

- MongoDB starts first
- Backend starts second

---

## MongoDB image

```yaml
image: mongo:7
```

### Why?

Uses official MongoDB image directly.

No custom Dockerfile needed.

---

## Named volume

```yaml
mongo-data:/data/db
```

### Why?

Persists database data.

Without volume:

- Database deletes when container stops

With volume:

- Data survives restart/rebuild

---

# Backend Environment Variables

## backend/.env

```env
PORT=5000
MONGO_URI=mongodb://mongo:27017/mernapp
JWT_SECRET=mysecretkey
```

---

# Why Environment Variables Are Important

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Authentication token security |

---

# Why Use `mongo` Instead of `localhost`

Inside Docker:

```txt
localhost = current container itself
```

So backend cannot access MongoDB using localhost.

Docker Compose automatically creates networking.

Containers communicate using:

```txt
service names
```

Therefore:

```txt
mongo = MongoDB container hostname
```

---

# Basic Docker Commands

## Build and Start Containers

```bash
docker compose up --build
```

### Why?

- Builds images
- Starts containers
- Creates network

---

## Run in Background

```bash
docker compose up -d
```

### Why?

Runs containers in detached mode.

Terminal remains free.

---

## Stop Containers

```bash
docker compose down
```

### Why?

Stops and removes containers.

---

## Remove Containers + Volumes

```bash
docker compose down -v
```

### Why?

Deletes:

- Containers
- Networks
- Volumes
- Database data

---

## View Running Containers

```bash
docker ps
```

### Why?

Shows active containers.

---

## View Logs

```bash
docker compose logs
```

### Why?

Useful for debugging errors.

---

## Enter Running Container

```bash
docker exec -it <container_id> sh
```

### Why?

Access container terminal directly.

Useful for:

- Debugging
- Checking files
- Running commands manually

---

## Rebuild Containers

```bash
docker compose up --build
```

### Why?

Rebuild required after:

- Dockerfile changes
- Dependency changes
- package.json updates

---

## Remove Unused Docker Resources

```bash
docker system prune
```

### Why?

Cleans:

- Unused images
- Stopped containers
- Unused networks

Helps save disk space.

---

# Recommended Development Workflow

```txt
1. Write code locally
2. Docker volumes sync changes
3. Nodemon reloads backend
4. React reloads frontend
5. Mongo stores data persistently
```

---

# Recommended Production Changes

| Development | Production |
|---|---|
| Volumes enabled | Volumes removed |
| Nodemon | node |
| React dev server | Nginx static hosting |
| Source mounted | Built image only |
| Debug logs | Optimized logs |

---

# Production Frontend Dockerfile

```Dockerfile
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

# Why Multi-Stage Builds Matter

Without multi-stage:

- Large image size
- Node dependencies remain
- Slower deployment

With multi-stage:

- Smaller image
- Faster startup
- Better security
- Production optimized

---

# Final Container Architecture

```txt
Browser
   ↓
Frontend Container (React)
   ↓
Backend Container (Node + Express)
   ↓
MongoDB Container
```

---

# Best Practices

| Practice | Why |
|---|---|
| Use Alpine images | Smaller and faster |
| Use .dockerignore | Faster builds |
| Use volumes only in development | Easier hot reload |
| Use environment variables | Better security |
| Use multi-stage builds | Smaller production images |
| Never commit .env | Prevent secret leaks |
| Use named volumes for MongoDB | Persistent data |

---

# Useful Official Documentation

- Docker Docs: https://docs.docker.com
- Docker Compose Docs: https://docs.docker.com/compose/
- Node.js Docs: https://nodejs.org
- MongoDB Docs: https://www.mongodb.com/docs/
- React Docs: https://react.dev

