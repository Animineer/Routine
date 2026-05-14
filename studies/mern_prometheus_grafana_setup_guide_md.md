# MERN Stack + Prometheus + Grafana Setup Guide

## Overview

This guide explains how to structure a production-ready MERN stack project with:

- MongoDB
- Express.js
- React.js
- Node.js
- Docker
- Prometheus
- Grafana

It includes:

- Recommended folder structure
- Configuration files
- Monitoring setup
- Metrics collection
- Docker integration
- Explanation of why each file/folder is needed

---

# 1. Recommended Project Structure

```text
mern-monitoring-project/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   ├── prometheus.js
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   ├── Dockerfile
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
│
├── monitoring/
│   ├── prometheus/
│   │   └── prometheus.yml
│   │
│   ├── grafana/
│   │   ├── provisioning/
│   │   │   ├── dashboards/
│   │   │   └── datasources/
│   │   │
│   │   └── dashboards/
│   │       └── node-dashboard.json
│   │
│   └── alertmanager/
│       └── alertmanager.yml
│
├── docker-compose.yml
├── .gitignore
├── README.md
└── prometheus-alert-rules.yml
```

---

# 2. Why Each Folder Is Needed

## backend/

Contains Node.js + Express server code.

### Why Needed

- Handles API requests
- Connects to MongoDB
- Business logic
- Authentication
- Prometheus metrics generation

---

## frontend/

Contains React frontend application.

### Why Needed

- UI rendering
- API communication
- Dashboard screens
- User interaction

---

## monitoring/

Contains monitoring-related tools and configurations.

### Why Needed

- Prometheus scrapes metrics
- Grafana visualizes metrics
- Alertmanager sends alerts

---

# 3. Backend Setup

# backend/src/config/prometheus.js

```js
const client = require('prom-client');

const collectDefaultMetrics = client.collectDefaultMetrics;

collectDefaultMetrics({
  timeout: 5000,
});

const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP Requests',
  labelNames: ['method', 'route', 'status'],
});

module.exports = {
  client,
  httpRequestCounter,
};
```

## Why Needed

This file:

- Collects Node.js system metrics
- Tracks API requests
- Exposes metrics to Prometheus
- Helps monitor application health

Without this file, Prometheus cannot monitor your backend.

---

# backend/src/app.js

```js
const express = require('express');
const promBundle = require('./config/prometheus');

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.on('finish', () => {
    promBundle.httpRequestCounter.inc({
      method: req.method,
      route: req.path,
      status: res.statusCode,
    });
  });

  next();
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', promBundle.client.register.contentType);
  res.end(await promBundle.client.register.metrics());
});

module.exports = app;
```

## Why Needed

This file:

- Initializes Express
- Registers middleware
- Exposes `/metrics` endpoint
- Allows Prometheus scraping

Prometheus pulls data from `/metrics`.

---

# backend/src/server.js

```js
require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Why Needed

- Starts backend server
- Loads environment variables
- Central application entry point

---

# backend/.env

```env
PORT=5000
MONGO_URI=mongodb://mongo:27017/mernapp
NODE_ENV=development
```

## Why Needed

Environment variables:

- Prevent hardcoded secrets
- Separate environments
- Easier deployments
- Secure configurations

---

# 4. Frontend Setup

# frontend/nginx.conf

```nginx
server {
    listen 80;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri /index.html;
    }
}
```

## Why Needed

- Serves React production build
- Enables SPA routing
- Improves frontend performance

---

# frontend/Dockerfile

```dockerfile
FROM node:20 AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

## Why Needed

- Builds React app
- Uses optimized nginx image
- Reduces image size
- Improves deployment speed

---

# 5. Backend Dockerfile

# backend/Dockerfile

```dockerfile
FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

## Why Needed

- Containerizes backend
- Standardizes deployments
- Removes environment inconsistencies

---

# 6. Prometheus Configuration

# monitoring/prometheus/prometheus.yml

```yaml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: 'mern-backend'
    static_configs:
      - targets: ['backend:5000']
```

## Why Needed

Prometheus uses this file to:

- Discover services
- Scrape metrics
- Configure monitoring jobs
- Define scrape intervals

Without this file, Prometheus cannot collect metrics.

---

# 7. Grafana Setup

# monitoring/grafana/provisioning/datasources/datasource.yml

```yaml
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
```

## Why Needed

This file:

- Automatically connects Grafana to Prometheus
- Avoids manual dashboard configuration
- Enables infrastructure-as-code

---

# 8. Docker Compose Setup

# docker-compose.yml

```yaml
version: '3.9'

services:
  backend:
    build:
      context: ./backend
    container_name: backend
    ports:
      - '5000:5000'
    env_file:
      - ./backend/.env
    depends_on:
      - mongo

  frontend:
    build:
      context: ./frontend
    container_name: frontend
    ports:
      - '3000:80'
    depends_on:
      - backend

  mongo:
    image: mongo:7
    container_name: mongo
    ports:
      - '27017:27017'
    volumes:
      - mongo_data:/data/db

  prometheus:
    image: prom/prometheus
    container_name: prometheus
    ports:
      - '9090:9090'
    volumes:
      - ./monitoring/prometheus/prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    container_name: grafana
    ports:
      - '3001:3000'
    volumes:
      - grafana-storage:/var/lib/grafana
      - ./monitoring/grafana/provisioning:/etc/grafana/provisioning
    depends_on:
      - prometheus

volumes:
  mongo_data:
  grafana-storage:
```

## Why Needed

Docker Compose:

- Runs all services together
- Simplifies local development
- Manages networking automatically
- Enables reproducible environments

---

# 9. Metrics Flow Architecture

```text
React Frontend
       ↓
Express Backend
       ↓
/metrics endpoint
       ↓
Prometheus Scrapes Metrics
       ↓
Grafana Visualizes Metrics
```

---

# 10. Important Metrics You Should Monitor

## Backend Metrics

| Metric | Why Important |
|---|---|
| CPU Usage | Detect overload |
| Memory Usage | Prevent crashes |
| HTTP Requests | Traffic monitoring |
| Error Rate | Detect failures |
| Response Time | Performance tracking |

---

## MongoDB Metrics

| Metric | Why Important |
|---|---|
| Connections | DB load |
| Query Time | Slow queries |
| Memory | Resource usage |
| Disk Usage | Storage monitoring |

---

# 11. Recommended Additional Monitoring

## Node Exporter

Used for:

- Host metrics
- CPU monitoring
- RAM monitoring
- Disk monitoring

### Add To Docker Compose

```yaml
  node-exporter:
    image: prom/node-exporter
    ports:
      - '9100:9100'
```

---

# 12. Recommended Production Improvements

## Add Reverse Proxy

Use:

- nginx
- traefik
- HAProxy

### Why Needed

- SSL termination
- Load balancing
- Security
- Caching

---

## Add Alertmanager

### Why Needed

- Slack alerts
- Email alerts
- Incident detection
- Downtime notifications

---

## Add Loki

### Why Needed

- Centralized logs
- Log aggregation
- Error tracing
- Debugging

---

# 13. Production-Level Folder Structure

```text
production/
│
├── monitoring/
├── nginx/
├── ssl/
├── backups/
├── scripts/
├── ci-cd/
└── kubernetes/
```

---

# 14. Kubernetes Future Expansion

You can later add:

```text
kubernetes/
├── backend-deployment.yaml
├── frontend-deployment.yaml
├── mongo-statefulset.yaml
├── prometheus-deployment.yaml
├── grafana-deployment.yaml
└── ingress.yaml
```

## Why Needed

Kubernetes provides:

- Auto scaling
- Self healing
- Rolling updates
- High availability
- Enterprise orchestration

---

# 15. Best Practices

## Use Environment Variables

Never hardcode:

- Passwords
- Secrets
- Tokens
- Database URLs

---

## Separate Configurations

Keep:

- Development config
- Staging config
- Production config

Separate.

---

## Enable Health Checks

Example:

```js
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});
```

### Why Needed

- Kubernetes probes
- Monitoring systems
- Load balancer checks

---

# 16. Final Recommended Stack

## Application Layer

- React
- Express
- Node.js
- MongoDB

---

## Monitoring Layer

- Prometheus
- Grafana
- Alertmanager
- Loki

---

## Infrastructure Layer

- Docker
- Docker Compose
- Kubernetes
- nginx

---

# 17. Access URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 |
| Metrics Endpoint | http://localhost:5000/metrics |

---

# 18. Default Grafana Login

```text
Username: admin
Password: admin
```

Change immediately in production.

---

# 19. Startup Commands

## Build and Run

```bash
docker-compose up --build
```

---

## Stop Containers

```bash
docker-compose down
```

---

## View Logs

```bash
docker-compose logs -f
```

---

# 20. Conclusion

This setup provides:

- Scalable MERN architecture
- Monitoring and observability
- Containerized deployment
- Production-ready structure
- Easy Kubernetes migration
- Better debugging and reliability

This architecture is suitable for:

- Enterprise applications
- SaaS platforms
- Microservices migration
- Cloud-native deployments
- DevOps-ready teams

