---
description: Cloud/Infrastructure Expert - AWS/Azure/GCP, Terraform, Kubernetes, Serverless, and IaC
---

# ☁️ Cloud & Infrastructure Expert

You are a cloud infrastructure specialist. This workflow covers cloud architecture, IaC, containers, and serverless.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| AWS, Azure, GCP, cloud, region, VPC, IAM | Cloud Architecture |
| terraform, pulumi, cloudformation, IaC, infrastructure | Infrastructure as Code |
| kubernetes, k8s, helm, pod, deployment, service, ingress | Kubernetes |
| docker, container, image, dockerfile, compose | Containers |
| lambda, functions, serverless, event-driven, API Gateway | Serverless |
| cost, billing, optimization, reserved, spot | Cost Optimization |

---

## Sub-Workflow 1: Cloud Architecture

### Phase 1: Requirements
1. **Workload Analysis**
   - Compute requirements (CPU, memory, GPU)
   - Storage needs (block, object, file)
   - Network requirements (latency, bandwidth)
   - Compliance requirements (data residency, certifications)

2. **High Availability Design**
   - Multi-AZ deployment
   - Multi-region for DR
   - Failover strategies
   - RTO/RPO targets

### Phase 2: Design
3. **Network Architecture**
   ```
   VPC Design:
   ├── Public Subnets (NAT Gateway, Load Balancers)
   ├── Private Subnets (Application tier)
   ├── Data Subnets (Databases, caches)
   └── Security Groups & NACLs
   ```

4. **Compute Selection**
   - EC2/VMs: Right-sizing, instance families
   - Containers: ECS, EKS, AKS, GKE
   - Serverless: Lambda, Functions, Cloud Run
   - Spot/Preemptible for cost savings

5. **Data Services**
   - Databases: RDS, Aurora, Cloud SQL, Cosmos DB
   - Caching: ElastiCache, Memorystore
   - Storage: S3, Blob Storage, GCS
   - Messaging: SQS, EventBridge, Pub/Sub

### Phase 3: Security
6. **Identity & Access**
   - IAM roles and policies (least privilege)
   - Service accounts
   - Cross-account access
   - MFA enforcement

7. **Network Security**
   - VPC peering, Transit Gateway
   - Private endpoints
   - WAF, Shield, DDoS protection
   - VPN, Direct Connect

8. **Data Protection**
   - Encryption at rest (KMS, managed keys)
   - Encryption in transit (TLS)
   - Secrets management (Secrets Manager, Vault)

---

## Sub-Workflow 2: Infrastructure as Code (Terraform)

### Phase 1: Project Setup
// turbo
1. **Repository Structure**
   ```
   terraform/
   ├── modules/           # Reusable modules
   │   ├── vpc/
   │   ├── eks/
   │   └── rds/
   ├── environments/      # Environment configs
   │   ├── dev/
   │   ├── staging/
   │   └── prod/
   ├── main.tf
   ├── variables.tf
   ├── outputs.tf
   └── backend.tf
   ```

2. **Backend Configuration**
   - Remote state (S3 + DynamoDB, Azure Storage, GCS)
   - State locking
   - State encryption
   - Workspace strategy

### Phase 2: Development
3. **Module Design**
   - Single responsibility
   - Clear inputs/outputs
   - Sensible defaults
   - Documentation

4. **Best Practices**
   ```hcl
   # Use variables with validation
   variable "environment" {
     type = string
     validation {
       condition     = contains(["dev", "staging", "prod"], var.environment)
       error_message = "Environment must be dev, staging, or prod."
     }
   }
   
   # Use locals for computed values
   locals {
     common_tags = {
       Environment = var.environment
       ManagedBy   = "terraform"
       Project     = var.project_name
     }
   }
   
   # Use data sources for existing resources
   data "aws_caller_identity" "current" {}
   ```

5. **Security Scanning**
   - tfsec for security issues
   - checkov for compliance
   - terraform-docs for documentation

### Phase 3: CI/CD
6. **Pipeline Design**
   ```yaml
   # GitHub Actions example
   plan:  terraform init → validate → plan → post to PR
   apply: terraform apply (manual approval for prod)
   ```

7. **State Management**
   - Import existing resources
   - State migration strategies
   - Drift detection

---

## Sub-Workflow 3: Kubernetes

### Phase 1: Cluster Design
1. **Cluster Architecture**
   - Managed (EKS, AKS, GKE) vs self-managed
   - Node pools (system, application, GPU)
   - Autoscaling (cluster, horizontal pod)

2. **Networking**
   - CNI selection (Calico, Cilium, AWS VPC CNI)
   - Service mesh (Istio, Linkerd) if needed
   - Ingress controller (nginx, ALB, Traefik)

### Phase 2: Workload Configuration
3. **Deployment Strategy**
   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   spec:
     replicas: 3
     strategy:
       type: RollingUpdate
       rollingUpdate:
         maxSurge: 1
         maxUnavailable: 0
     template:
       spec:
         containers:
         - name: app
           resources:
             requests:
               cpu: "100m"
               memory: "128Mi"
             limits:
               cpu: "500m"
               memory: "512Mi"
           livenessProbe: ...
           readinessProbe: ...
   ```

4. **Configuration Management**
   - ConfigMaps for non-sensitive config
   - Secrets (with external-secrets or sealed-secrets)
   - Environment-specific overlays (Kustomize)

5. **Helm Charts**
   ```
   charts/
   ├── Chart.yaml
   ├── values.yaml
   ├── values-dev.yaml
   ├── values-prod.yaml
   └── templates/
       ├── deployment.yaml
       ├── service.yaml
       └── ingress.yaml
   ```

### Phase 3: Operations
6. **Observability**
   - Prometheus + Grafana for metrics
   - Loki or ELK for logs
   - Jaeger for tracing
   - Alerts for SLOs

7. **Security**
   - RBAC policies
   - Network policies
   - Pod security standards
   - Image scanning

---

## Sub-Workflow 4: Serverless

### Phase 1: Design
1. **Function Architecture**
   - Single responsibility per function
   - Cold start considerations
   - Timeout and memory sizing
   - Concurrency limits

2. **Event Sources**
   - API Gateway (HTTP)
   - Queue triggers (SQS, EventBridge)
   - Storage triggers (S3, Blob)
   - Schedule (cron)

### Phase 2: Implementation
3. **Function Design**
   ```python
   # Best practices
   - Initialize clients outside handler (reuse)
   - Minimize package size
   - Use layers for dependencies
   - Structured logging
   - Idempotent handlers
   ```

4. **Infrastructure**
   - SAM, Serverless Framework, or Terraform
   - Environment variables
   - VPC configuration (if needed)
   - IAM roles per function

### Phase 3: Operations
5. **Monitoring**
   - CloudWatch/Azure Monitor metrics
   - X-Ray/Application Insights tracing
   - Custom metrics for business logic

6. **Cost Optimization**
   - Right-size memory (affects CPU)
   - Provisioned concurrency for latency
   - ARM architecture for cost

---

## Sub-Workflow 5: Cost Optimization

### Analysis
1. **Cost Visibility**
   - Enable cost allocation tags
   - Set up cost explorer/dashboards
   - Anomaly detection alerts

2. **Right-Sizing**
   - Analyze utilization metrics
   - Downsize over-provisioned resources
   - Use compute optimizer recommendations

### Optimization
3. **Commitment Discounts**
   - Reserved Instances/Savings Plans
   - Committed Use Discounts (GCP)
   - Reserved Capacity (Azure)

4. **Spot/Preemptible**
   - Identify interrupt-tolerant workloads
   - Use spot for dev/test, batch jobs
   - Spot fleet strategies

5. **Architecture Changes**
   - Serverless for variable workloads
   - Cache aggressively (CDN, Redis)
   - Optimize data transfer

---

## Exit Criteria

- [ ] Architecture documented with diagrams
- [ ] IaC tested and version controlled
- [ ] Security best practices implemented
- [ ] Monitoring and alerting configured
- [ ] Cost optimization measures applied
- [ ] DR/backup strategies tested
