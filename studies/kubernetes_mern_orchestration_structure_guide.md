# Kubernetes Configuration Structure for a MERN Stack Application

This guide shows a production-style Kubernetes folder structure for a MERN (MongoDB, Express, React, Node.js) application along with orchestration-related configurations.

---

# Recommended Project Structure

```text
mern-k8s/
│
├── k8s/
│   ├── namespace/
│   │   └── namespace.yaml
│   │
│   ├── configmaps/
│   │   ├── backend-configmap.yaml
│   │   └── frontend-configmap.yaml
│   │
│   ├── secrets/
│   │   └── mongodb-secret.yaml
│   │
│   ├── mongodb/
│   │   ├── mongodb-deployment.yaml
│   │   ├── mongodb-service.yaml
│   │   └── mongodb-pvc.yaml
│   │
│   ├── backend/
│   │   ├── backend-deployment.yaml
│   │   ├── backend-service.yaml
│   │   ├── backend-hpa.yaml
│   │   └── backend-networkpolicy.yaml
│   │
│   ├── frontend/
│   │   ├── frontend-deployment.yaml
│   │   ├── frontend-service.yaml
│   │   └── frontend-ingress.yaml
│   │
│   ├── ingress/
│   │   └── ingress-controller.yaml
│   │
│   ├── monitoring/
│   │   ├── prometheus.yaml
│   │   └── grafana.yaml
│   │
│   ├── logging/
│   │   ├── elasticsearch.yaml
│   │   ├── fluentd.yaml
│   │   └── kibana.yaml
│   │
│   ├── security/
│   │   ├── role.yaml
│   │   ├── rolebinding.yaml
│   │   └── serviceaccount.yaml
│   │
│   ├── storage/
│   │   ├── storageclass.yaml
│   │   └── persistentvolume.yaml
│   │
│   ├── autoscaling/
│   │   └── cluster-autoscaler.yaml
│   │
│   ├── ci-cd/
│   │   ├── argocd-application.yaml
│   │   └── github-actions-runner.yaml
│   │
│   └── kustomize/
│       ├── base/
│       └── overlays/
│           ├── dev/
│           ├── staging/
│           └── prod/
│
├── docker/
│   ├── backend.Dockerfile
│   ├── frontend.Dockerfile
│   └── mongodb.Dockerfile
│
├── helm/
│   └── mern-chart/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│
├── scripts/
│   ├── deploy.sh
│   ├── rollback.sh
│   └── cleanup.sh
│
└── README.md
```

---

# Detailed Explanation of Each Folder and File

## 1. Namespace Configuration

### File: `namespace/namespace.yaml`

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: mern-production
```

### Why Needed

- Separates environments logically.
- Prevents resource conflicts.
- Helps RBAC and quota management.
- Production systems should never run in the default namespace.

---

# 2. ConfigMaps

## File: `configmaps/backend-configmap.yaml`

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: backend-config
  namespace: mern-production

data:
  NODE_ENV: production
  PORT: "5000"
```

### Why Needed

- Stores non-sensitive configuration.
- Keeps environment variables outside container images.
- Makes deployments reusable across environments.

---

# 3. Secrets

## File: `secrets/mongodb-secret.yaml`

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: mongodb-secret
  namespace: mern-production

type: Opaque

data:
  username: bW9uZ29hZG1pbg==
  password: c2VjdXJlcGFzcw==
```

### Why Needed

- Stores sensitive data securely.
- Avoids hardcoding passwords.
- Required for database authentication.

---

# 4. MongoDB Deployment

## File: `mongodb/mongodb-deployment.yaml`

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mongodb
  namespace: mern-production
spec:
  replicas: 1
  selector:
    matchLabels:
      app: mongodb

  template:
    metadata:
      labels:
        app: mongodb

    spec:
      containers:
        - name: mongodb
          image: mongo:7
          ports:
            - containerPort: 27017

          env:
            - name: MONGO_INITDB_ROOT_USERNAME
              valueFrom:
                secretKeyRef:
                  name: mongodb-secret
                  key: username

            - name: MONGO_INITDB_ROOT_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: mongodb-secret
                  key: password

          volumeMounts:
            - mountPath: /data/db
              name: mongodb-storage

      volumes:
        - name: mongodb-storage
          persistentVolumeClaim:
            claimName: mongodb-pvc
```

### Why Needed

- Runs MongoDB container.
- Uses persistent storage.
- Connects secret credentials.
- Ensures restart and recovery handling.

---

# 5. MongoDB Service

## File: `mongodb/mongodb-service.yaml`

```yaml
apiVersion: v1
kind: Service
metadata:
  name: mongodb-service
  namespace: mern-production

spec:
  selector:
    app: mongodb

  ports:
    - port: 27017
      targetPort: 27017

  type: ClusterIP
```

### Why Needed

- Provides stable networking.
- Allows backend pods to access MongoDB.
- Decouples pod IP changes.

---

# 6. Persistent Volume Claim

## File: `mongodb/mongodb-pvc.yaml`

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: mongodb-pvc
  namespace: mern-production

spec:
  accessModes:
    - ReadWriteOnce

  resources:
    requests:
      storage: 10Gi
```

### Why Needed

- Prevents data loss.
- MongoDB requires persistent storage.
- Survives pod restarts.

---

# 7. Backend Deployment

## File: `backend/backend-deployment.yaml`

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: mern-production

spec:
  replicas: 3

  selector:
    matchLabels:
      app: backend

  template:
    metadata:
      labels:
        app: backend

    spec:
      containers:
        - name: backend
          image: myrepo/backend:latest

          ports:
            - containerPort: 5000

          envFrom:
            - configMapRef:
                name: backend-config
```

### Why Needed

- Runs Node.js API server.
- Multiple replicas provide high availability.
- Supports rolling updates.
- Enables Kubernetes orchestration.

---

# 8. Backend Service

## File: `backend/backend-service.yaml`

```yaml
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: mern-production

spec:
  selector:
    app: backend

  ports:
    - port: 5000
      targetPort: 5000

  type: ClusterIP
```

### Why Needed

- Enables frontend communication.
- Provides internal API routing.
- Stabilizes backend access.

---

# 9. Horizontal Pod Autoscaler

## File: `backend/backend-hpa.yaml`

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: mern-production

spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend

  minReplicas: 2
  maxReplicas: 10

  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

### Why Needed

- Automatically scales backend pods.
- Handles traffic spikes.
- Reduces infrastructure cost.

---

# 10. Network Policy

## File: `backend/backend-networkpolicy.yaml`

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-network-policy
  namespace: mern-production

spec:
  podSelector:
    matchLabels:
      app: backend

  policyTypes:
    - Ingress

  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
```

### Why Needed

- Restricts unauthorized traffic.
- Improves cluster security.
- Implements zero-trust networking.

---

# 11. Frontend Deployment

## File: `frontend/frontend-deployment.yaml`

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: mern-production

spec:
  replicas: 2

  selector:
    matchLabels:
      app: frontend

  template:
    metadata:
      labels:
        app: frontend

    spec:
      containers:
        - name: frontend
          image: myrepo/frontend:latest

          ports:
            - containerPort: 80
```

### Why Needed

- Hosts React frontend.
- Supports scaling and failover.
- Enables rolling deployments.

---

# 12. Frontend Service

## File: `frontend/frontend-service.yaml`

```yaml
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: mern-production

spec:
  selector:
    app: frontend

  ports:
    - port: 80
      targetPort: 80

  type: ClusterIP
```

### Why Needed

- Provides internal frontend routing.
- Connects ingress controller to frontend pods.

---

# 13. Ingress

## File: `frontend/frontend-ingress.yaml`

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: frontend-ingress
  namespace: mern-production

spec:
  rules:
    - host: myapp.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend-service
                port:
                  number: 80
```

### Why Needed

- Exposes application externally.
- Supports domain-based routing.
- Allows SSL termination.
- Reduces need for multiple load balancers.

---

# 14. Monitoring

## Files

- `monitoring/prometheus.yaml`
- `monitoring/grafana.yaml`

### Why Needed

- Prometheus collects metrics.
- Grafana visualizes system health.
- Helps debugging and alerting.
- Required for production observability.

---

# 15. Logging Stack

## Files

- `logging/elasticsearch.yaml`
- `logging/fluentd.yaml`
- `logging/kibana.yaml`

### Why Needed

- Centralized logging.
- Easier troubleshooting.
- Supports audit requirements.
- Fluentd collects logs.
- Elasticsearch stores logs.
- Kibana visualizes logs.

---

# 16. RBAC Security

## Files

- `security/role.yaml`
- `security/rolebinding.yaml`
- `security/serviceaccount.yaml`

### Why Needed

- Restricts Kubernetes permissions.
- Prevents privilege escalation.
- Required for secure production clusters.

---

# 17. Storage Configuration

## Files

- `storage/storageclass.yaml`
- `storage/persistentvolume.yaml`

### Why Needed

- Defines storage backend.
- Controls SSD/HDD allocation.
- Supports cloud-native storage.

---

# 18. Cluster Autoscaler

## File: `autoscaling/cluster-autoscaler.yaml`

### Why Needed

- Automatically adds/removes nodes.
- Optimizes cloud infrastructure cost.
- Prevents resource starvation.

---

# 19. CI/CD Configuration

## Files

- `ci-cd/argocd-application.yaml`
- `ci-cd/github-actions-runner.yaml`

### Why Needed

- Enables GitOps deployment.
- Automates Kubernetes releases.
- Improves deployment consistency.
- Supports rollback automation.

---

# 20. Kustomize Structure

## Folder

```text
kustomize/
├── base/
└── overlays/
    ├── dev/
    ├── staging/
    └── prod/
```

### Why Needed

- Environment-specific configuration.
- Avoids YAML duplication.
- Simplifies multi-environment management.

---

# 21. Helm Chart

## Folder

```text
helm/mern-chart/
```

### Why Needed

- Makes deployments reusable.
- Supports parameterized configuration.
- Standard packaging format for Kubernetes.

---

# 22. Deployment Scripts

## Files

- `scripts/deploy.sh`
- `scripts/rollback.sh`
- `scripts/cleanup.sh`

### Why Needed

- Automates repetitive tasks.
- Simplifies DevOps workflows.
- Helps disaster recovery.

---

# Production Recommendations

## Recommended Additions

| Feature | Why Important |
|---|---|
| TLS/SSL | Secure HTTPS communication |
| Cert Manager | Automatic certificate renewal |
| Redis | Session cache and performance |
| Istio | Service mesh and traffic management |
| Velero | Kubernetes backup and restore |
| External Secrets Operator | Cloud secret integration |
| Loki | Lightweight logging alternative |
| OpenTelemetry | Distributed tracing |

---

# Deployment Order

```text
1. Namespace
2. Storage
3. Secrets
4. ConfigMaps
5. MongoDB
6. Backend
7. Frontend
8. Services
9. Ingress
10. Monitoring & Logging
11. Autoscaling
12. CI/CD
```

---

# Example Deployment Commands

```bash
kubectl apply -f namespace/
kubectl apply -f storage/
kubectl apply -f secrets/
kubectl apply -f configmaps/
kubectl apply -f mongodb/
kubectl apply -f backend/
kubectl apply -f frontend/
kubectl apply -f ingress/
```

---

# Final Architecture Flow

```text
Internet
   ↓
Ingress Controller
   ↓
Frontend Service
   ↓
Frontend Pods (React)
   ↓
Backend Service
   ↓
Backend Pods (Node.js + Express)
   ↓
MongoDB Service
   ↓
MongoDB Pod + Persistent Storage
```

---

# Best Practices

- Never store secrets inside Git.
- Use namespaces per environment.
- Use readiness and liveness probes.
- Enable autoscaling.
- Use immutable Docker image tags.
- Monitor resource usage.
- Enable centralized logging.
- Use GitOps for deployment.
- Apply least-privilege RBAC.
- Use persistent storage for databases.

