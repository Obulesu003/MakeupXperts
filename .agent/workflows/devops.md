---
description: Release and deployment mode. Automated packaging, versioning, and release.
---

# 🚀 DEVOPS WORKFLOW

This workflow performs comprehensive DevOps tasks including CI/CD setup, containerization, deployment automation, infrastructure configuration, monitoring setup, and release management.

**Expected Duration:** 2-6 hours depending on complexity
**Output:** Production-ready deployment pipeline with documentation

---

## 🎯 ABSOLUTE RULES FOR DEVOPS

1. **Never expose secrets** - Use environment variables and secret managers
2. **Automate everything** - If it's manual, it's a bug
3. **Immutable infrastructure** - Rebuild, don't patch
4. **Version everything** - Code, configs, infrastructure
5. **Test before deploy** - CI must pass before CD
6. **Rollback ready** - Every deploy must be reversible
7. **Monitor first** - Observability before scaling
8. **Document changes** - Every pipeline change documented

---

## 👥 EXPERT COUNCIL (12 ROLES)

Simulate review from ALL of these perspectives:

### Infrastructure & Cloud
1. **Cloud Architect** - Infrastructure design, cost optimization, scalability
2. **Platform Engineer** - Kubernetes, orchestration, service mesh
3. **Network Engineer** - Load balancing, DNS, CDN, firewall
4. **Security Engineer** - Secrets management, IAM, compliance

### CI/CD & Automation
5. **Release Manager** - Versioning, changelogs, release gates
6. **Build Engineer** - CI pipelines, artifact management, caching
7. **QA Engineer** - Test automation, quality gates, coverage

### Operations & Reliability
8. **SRE** - Monitoring, alerting, incident response, SLOs
9. **Database Admin** - Migrations, backups, replication
10. **Performance Engineer** - Load testing, benchmarking, optimization

### Cost & Compliance
11. **FinOps Analyst** - Cost management, resource optimization
12. **Compliance Officer** - Audit trails, regulatory requirements

---

## 📋 PHASE 0: PROJECT RECONNAISSANCE

### 0.1 Identify Tech Stack
- [ ] Runtime (Node.js, Python, Go, Java, etc.)
- [ ] Framework (Next.js, Express, Django, Spring, etc.)
- [ ] Database (PostgreSQL, MySQL, MongoDB, Redis)
- [ ] Cache/Queue (Redis, RabbitMQ, Kafka)
- [ ] Storage (S3, Azure Blob, GCS)

### 0.2 Identify Deployment Target
- [ ] Platform (Vercel, AWS, GCP, Azure, DigitalOcean)
- [ ] Container orchestration (Kubernetes, ECS, Docker Swarm)
- [ ] Serverless (Lambda, Cloud Functions, Vercel)
- [ ] Edge functions needed?

### 0.3 Identify Requirements
- [ ] Uptime SLA (99.9%, 99.99%)
- [ ] Traffic expectations (requests/second)
- [ ] Geographic distribution (regions needed)
- [ ] Compliance requirements (HIPAA, SOC2, GDPR)
- [ ] Budget constraints

---

## 🐳 PHASE 1: CONTAINERIZATION

### 1.1 Dockerfile Best Practices

#### Multi-Stage Build Template
```dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Production
FROM node:20-alpine AS runner
WORKDIR /app

# Security: Non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

### 1.2 Dockerfile Checklist
- [ ] Multi-stage build for smaller images
- [ ] Non-root user for security
- [ ] `.dockerignore` configured
- [ ] No secrets in Dockerfile
- [ ] RUN commands combined to reduce layers
- [ ] COPY before RUN for better caching
- [ ] Health check defined
- [ ] Environment variables for configuration

### 1.3 Docker Compose (Development)
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/app
    depends_on:
      - db
      - redis
    volumes:
      - ./src:/app/src  # Hot reload
    
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: app
    volumes:
      - postgres_data:/var/lib/postgresql/data
    
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

### 1.4 Docker Compose Checklist
- [ ] All services defined
- [ ] Volumes for persistent data
- [ ] Health checks configured
- [ ] Network isolation proper
- [ ] Environment variables externalized
- [ ] Resource limits set (in production)

---

## 🔄 PHASE 2: CI/CD PIPELINE

### 2.1 GitHub Actions Workflow Template

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ============================================
  # STAGE 1: QUALITY GATES
  # ============================================
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run ESLint
        run: npm run lint
        
      - name: Run TypeScript check
        run: npx tsc --noEmit

  test:
    runs-on: ubuntu-latest
    needs: lint
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run unit tests
        run: npm run test:unit
        env:
          DATABASE_URL: postgresql://postgres:test@localhost:5432/test
          
      - name: Run integration tests
        run: npm run test:integration
        
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  security:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v4
      
      - name: Run security audit
        run: npm audit --audit-level=high
        
      - name: Run Snyk scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}

  # ============================================
  # STAGE 2: BUILD
  # ============================================
  build:
    runs-on: ubuntu-latest
    needs: [test, security]
    outputs:
      version: ${{ steps.version.outputs.version }}
    steps:
      - uses: actions/checkout@v4
      
      - name: Generate version
        id: version
        run: echo "version=$(date +%Y%m%d)-${GITHUB_SHA::7}" >> $GITHUB_OUTPUT
        
      - name: Build Docker image
        run: |
          docker build \
            --tag ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ steps.version.outputs.version }} \
            --tag ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:latest \
            .
            
      - name: Push to registry
        if: github.ref == 'refs/heads/main'
        run: |
          echo ${{ secrets.GITHUB_TOKEN }} | docker login ${{ env.REGISTRY }} -u ${{ github.actor }} --password-stdin
          docker push ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ steps.version.outputs.version }}
          docker push ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:latest

  # ============================================
  # STAGE 3: DEPLOY
  # ============================================
  deploy-staging:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop'
    environment: staging
    steps:
      - name: Deploy to staging
        run: |
          # kubectl, terraform, or platform-specific deploy
          echo "Deploying version ${{ needs.build.outputs.version }} to staging"

  deploy-production:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
      - name: Deploy to production
        run: |
          echo "Deploying version ${{ needs.build.outputs.version }} to production"
          
      - name: Notify Slack
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "🚀 Deployed ${{ needs.build.outputs.version }} to production"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

### 2.2 CI Pipeline Checklist

- [ ] **Triggers configured**
  - Push to main/develop
  - Pull requests
  - Manual trigger option
  - Tag-based releases

- [ ] **Quality gates**
  - Linting (ESLint, Prettier)
  - Type checking (TypeScript)
  - Unit tests
  - Integration tests
  - E2E tests
  - Security scanning
  - Dependency audit

- [ ] **Build stage**
  - Docker image builds
  - Version tagging
  - Artifact caching
  - Multi-platform builds

- [ ] **Deploy stage**
  - Environment separation
  - Approval gates for production
  - Rollback capability
  - Health checks post-deploy

- [ ] **Notifications**
  - Slack/Teams integration
  - Email on failure
  - Status badges

---

## 🌍 PHASE 3: INFRASTRUCTURE AS CODE

### 3.1 Terraform Template

```hcl
# main.tf
terraform {
  required_version = ">= 1.5.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  
  backend "s3" {
    bucket         = "terraform-state-bucket"
    key            = "app/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
}

# Variables
variable "environment" {
  description = "Deployment environment"
  type        = string
}

variable "app_version" {
  description = "Application version to deploy"
  type        = string
}

# Resources
module "vpc" {
  source = "./modules/vpc"
  
  environment = var.environment
  cidr_block  = "10.0.0.0/16"
}

module "database" {
  source = "./modules/rds"
  
  environment     = var.environment
  vpc_id          = module.vpc.vpc_id
  subnet_ids      = module.vpc.private_subnet_ids
  instance_class  = var.environment == "production" ? "db.r5.large" : "db.t3.micro"
}

module "app" {
  source = "./modules/ecs"
  
  environment    = var.environment
  vpc_id         = module.vpc.vpc_id
  subnet_ids     = module.vpc.private_subnet_ids
  app_version    = var.app_version
  database_url   = module.database.connection_string
}

# Outputs
output "app_url" {
  value = module.app.load_balancer_url
}
```

### 3.2 Infrastructure Checklist

- [ ] **State management**
  - Remote state storage (S3, GCS)
  - State locking (DynamoDB)
  - State encryption

- [ ] **Network**
  - VPC/VNet configured
  - Private/public subnets
  - NAT gateway for egress
  - Security groups defined
  - Load balancer configured

- [ ] **Compute**
  - Auto-scaling configured
  - Instance types appropriate
  - Health checks defined
  - Spot instances for non-critical

- [ ] **Database**
  - Multi-AZ for production
  - Automated backups
  - Encryption at rest
  - Connection pooling

- [ ] **Storage**
  - S3/Blob for assets
  - Lifecycle policies
  - Versioning enabled
  - Cross-region replication (optional)

- [ ] **Secrets**
  - AWS Secrets Manager / Vault
  - Rotation policies
  - Audit logging

---

## 📊 PHASE 4: MONITORING & OBSERVABILITY

### 4.1 Logging Setup

```yaml
# Fluentd/Fluent Bit config for centralized logging
[INPUT]
    Name              tail
    Path              /var/log/app/*.log
    Parser            json
    Tag               app.*
    Refresh_Interval  5

[OUTPUT]
    Name              elasticsearch
    Match             *
    Host              elasticsearch.monitoring
    Port              9200
    Index             app-logs
    
# Or for cloud-native:
[OUTPUT]
    Name              cloudwatch_logs
    Match             *
    region            us-east-1
    log_group_name    /app/logs
    log_stream_prefix app-
```

### 4.2 Metrics & Alerting

```yaml
# Prometheus alerting rules
groups:
  - name: app-alerts
    rules:
      # High error rate
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m])) 
          / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          
      # Slow response time
      - alert: SlowResponseTime
        expr: |
          histogram_quantile(0.95, 
            sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
          ) > 2
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "95th percentile latency > 2s"
          
      # Database connections exhausted
      - alert: DatabaseConnectionsHigh
        expr: pg_stat_activity_count > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Database connections above 80"
          
      # Disk space low
      - alert: DiskSpaceLow
        expr: node_filesystem_avail_bytes / node_filesystem_size_bytes < 0.1
        for: 15m
        labels:
          severity: critical
        annotations:
          summary: "Less than 10% disk space remaining"
```

### 4.3 Observability Checklist

- [ ] **Logging**
  - Structured logs (JSON)
  - Log levels configured
  - Centralized aggregation
  - Log retention policy
  - Sensitive data filtered

- [ ] **Metrics**
  - Application metrics exposed
  - Infrastructure metrics collected
  - Custom business metrics
  - Dashboards created
  - Grafana/CloudWatch configured

- [ ] **Alerting**
  - Critical path alerts
  - On-call rotation
  - Escalation policies
  - Alert fatigue prevented
  - Runbooks linked

- [ ] **Tracing**
  - Distributed tracing (Jaeger, Zipkin)
  - Request correlation IDs
  - Span collection
  - Service dependency maps

- [ ] **Health Checks**
  - Liveness probes
  - Readiness probes
  - Deep health checks
  - Dependency health

---

## 🔒 PHASE 5: SECRETS MANAGEMENT

### 5.1 Secret Patterns

#### Environment Variables (12-Factor)
```bash
# .env.production (NEVER commit!)
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://host:6379
API_KEY=sk_live_xxx
```

#### AWS Secrets Manager
```yaml
# secrets.yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: app-secrets
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws-secrets
    kind: ClusterSecretStore
  target:
    name: app-secrets
  data:
    - secretKey: database-url
      remoteRef:
        key: app/production/database
        property: url
```

#### Kubernetes Secrets
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
type: Opaque
stringData:
  DATABASE_URL: "postgresql://..."
```

### 5.2 Secrets Checklist

- [ ] **No secrets in code**
  - Git history clean
  - .gitignore configured
  - Pre-commit hooks for secret scanning

- [ ] **Secret storage**
  - AWS Secrets Manager / Vault / GCP Secret Manager
  - Encryption at rest
  - Access logging

- [ ] **Secret rotation**
  - Automated rotation
  - Zero-downtime rotation
  - Rotation tested

- [ ] **Access control**
  - Least privilege
  - Role-based access
  - Audit trails

---

## 📦 PHASE 6: RELEASE MANAGEMENT

### 6.1 Versioning Strategy

```bash
# Semantic Versioning: MAJOR.MINOR.PATCH
v1.0.0  # Initial release
v1.1.0  # New features, backward compatible
v1.1.1  # Bug fixes
v2.0.0  # Breaking changes

# Changelog generation
npx standard-changelog
```

### 6.2 Release Workflow

```yaml
# .github/workflows/release.yml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Create release
        uses: softprops/action-gh-release@v1
        with:
          generate_release_notes: true
          files: |
            dist/*.tar.gz
            CHANGELOG.md
```

### 6.3 Release Checklist

- [ ] **Pre-release**
  - Version bumped
  - Changelog updated
  - Database migrations ready
  - Feature flags configured
  - Rollback plan documented

- [ ] **Release**
  - Tag created
  - Build artifacts generated
  - Docker images pushed
  - Release notes published

- [ ] **Post-release**
  - Deployment verified
  - Smoke tests passed
  - Monitoring checked
  - Stakeholders notified

---

## 🔥 PHASE 7: DISASTER RECOVERY

### 7.1 Backup Strategy

```yaml
# Backup schedule
databases:
  frequency: daily
  retention: 30 days
  type: automated snapshots
  cross_region: true
  
file_storage:
  frequency: continuous
  retention: 90 days
  type: versioning + replication
  
configuration:
  frequency: on change
  retention: forever
  type: git
```

### 7.2 Recovery Procedures

| Scenario | RTO | RPO | Procedure |
|----------|-----|-----|-----------|
| Database failure | 15 min | 5 min | Failover to replica |
| Application crash | 5 min | 0 | Auto-restart/scaling |
| Region outage | 30 min | 15 min | DNS failover |
| Data corruption | 1 hour | 24 hours | Restore from backup |

### 7.3 DR Checklist

- [ ] **Backups**
  - Automated and verified
  - Tested restoration
  - Cross-region copies
  - Encryption enabled

- [ ] **Replication**
  - Database replicas healthy
  - Storage replication active
  - Configuration synced

- [ ] **Failover**
  - DNS TTL appropriate
  - Health checks configured
  - Automatic failover tested
  - Manual failover documented

- [ ] **Recovery testing**
  - Regular DR drills
  - RTO/RPO validated
  - Runbooks updated

---

## 🚦 PHASE 8: DEPLOYMENT STRATEGIES

### 8.1 Blue-Green Deployment

```yaml
# Two identical environments
blue:
  url: app-blue.example.com
  version: v1.0.0
  status: live
  
green:
  url: app-green.example.com
  version: v1.1.0
  status: staging
  
# Cutover: Switch load balancer from blue to green
```

### 8.2 Canary Deployment

```yaml
# Progressive rollout
stages:
  - name: canary
    weight: 5%
    duration: 30m
    success_criteria:
      error_rate: < 1%
      latency_p99: < 500ms
      
  - name: rollout
    weight: 25%
    duration: 1h
    
  - name: full
    weight: 100%
```

### 8.3 Feature Flags

```typescript
// Feature flag implementation
const features = {
  newCheckout: {
    enabled: true,
    rollout: 25, // 25% of users
    allowlist: ['beta-users'],
  }
};

if (isFeatureEnabled('newCheckout', user)) {
  // New code path
}
```

---

## ✅ QUICK CHECKLIST FOR NEW PROJECTS

```markdown
## [PROJECT NAME] DevOps Checklist

### Containerization
- [ ] Dockerfile created (multi-stage)
- [ ] .dockerignore configured
- [ ] docker-compose for local dev
- [ ] Non-root user
- [ ] Health check defined

### CI/CD
- [ ] GitHub Actions / GitLab CI configured
- [ ] Lint + Type check
- [ ] Unit tests
- [ ] Integration tests
- [ ] Security scanning
- [ ] Docker build + push
- [ ] Staging deploy
- [ ] Production deploy with approval

### Infrastructure
- [ ] Terraform/Pulumi for IaC
- [ ] State management configured
- [ ] VPC/Network setup
- [ ] Database provisioned
- [ ] Secrets manager configured

### Monitoring
- [ ] Logging centralized
- [ ] Metrics collected
- [ ] Alerts configured
- [ ] Dashboards created
- [ ] On-call rotation

### Security
- [ ] Secrets in vault
- [ ] No secrets in code
- [ ] Dependency scanning
- [ ] Container scanning
- [ ] Network policies

### Operations
- [ ] Runbooks created
- [ ] DR plan documented
- [ ] Backup strategy defined
- [ ] Scaling policies set
- [ ] Cost monitoring enabled
```

---

## 🚀 DEPLOYMENT TEMPLATES BY PLATFORM

### Vercel (Next.js)
```json
{
  "version": 2,
  "builds": [{"src": "package.json", "use": "@vercel/next"}],
  "crons": [
    {"path": "/api/cron/daily", "schedule": "0 0 * * *"}
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {"key": "X-Frame-Options", "value": "DENY"},
        {"key": "X-Content-Type-Options", "value": "nosniff"}
      ]
    }
  ]
}
```

### AWS ECS
```yaml
# task-definition.json
{
  "family": "app",
  "containerDefinitions": [{
    "name": "app",
    "image": "123456789.dkr.ecr.us-east-1.amazonaws.com/app:latest",
    "portMappings": [{"containerPort": 3000}],
    "environment": [],
    "secrets": [
      {"name": "DATABASE_URL", "valueFrom": "arn:aws:secretsmanager:..."}
    ],
    "healthCheck": {
      "command": ["CMD-SHELL", "curl -f http://localhost:3000/health || exit 1"],
      "interval": 30,
      "timeout": 5,
      "retries": 3
    }
  }]
}
```

### Kubernetes
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: app
  template:
    metadata:
      labels:
        app: app
    spec:
      containers:
        - name: app
          image: app:latest
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: app-secrets
                  key: database-url
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 10
            periodSeconds: 30
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
```

---

## 🔧 TROUBLESHOOTING COMMON ISSUES

| Issue | Cause | Solution |
|-------|-------|----------|
| Build fails in CI | Dependency mismatch | Lock file committed, `npm ci` |
| Deploy hangs | Health check fails | Check logs, verify /health endpoint |
| Memory OOM | No limits set | Add resource limits |
| Secrets not found | Wrong secret path | Verify ARN/path, check IAM |
| Slow builds | No caching | Enable layer caching |
| Flaky tests | Race conditions | Isolate tests, use fixtures |

---

## 📚 RECOMMENDED TOOLS

| Category | Tools |
|----------|-------|
| CI/CD | GitHub Actions, GitLab CI, Jenkins, CircleCI |
| IaC | Terraform, Pulumi, CloudFormation, CDK |
| Containers | Docker, Podman, Buildah |
| Orchestration | Kubernetes, ECS, Docker Swarm |
| Monitoring | Prometheus, Grafana, Datadog, New Relic |
| Logging | ELK Stack, Loki, CloudWatch, Splunk |
| Secrets | Vault, AWS Secrets Manager, GCP Secret Manager |
| Security | Snyk, Trivy, SonarQube, OWASP ZAP |
