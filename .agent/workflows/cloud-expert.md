---
description: Cloud/Infrastructure Expert - AWS/Azure/GCP, Terraform, Kubernetes, Serverless, and IaC
---

# ☁️ EXHAUSTIVE CLOUD & INFRASTRUCTURE WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** implementation and review of cloud infrastructure, examining **every single aspect** of IaC, Kubernetes, serverless, networking, and security.

**Expected Duration:** 4-12 hours per infrastructure component
**Output:** Production-ready, secure, cost-optimized, documented infrastructure

---

## 🎯 ABSOLUTE RULES FOR CLOUD WORK

1. **NEVER hardcode secrets** - use secret managers, never in code/config
2. **NEVER use root/admin credentials** - principle of least privilege
3. **ALWAYS use IaC** - no manual console changes in production
4. **ALWAYS encrypt data** - at rest and in transit
5. **ALWAYS tag resources** - cost allocation, ownership, environment
6. **NEVER expose internal services** - use load balancers, VPNs
7. **ALWAYS have multiple AZs** - single AZ = single point of failure
8. **ALWAYS monitor and alert** - silent failures are disasters
9. **ALWAYS have backups** - tested, verified, documented
10. **NEVER skip cost controls** - budgets, alerts, cleanup policies

---

## 👥 EXPERT COUNCIL (16 ROLES)

Simulate review from ALL of these perspectives:

### Security
1. **Cloud Security Architect** - IAM, network security, encryption
2. **Security Engineer** - Vulnerability scanning, compliance
3. **Identity & Access Manager** - Roles, policies, federation
4. **Secrets Manager** - Credential rotation, vault

### Architecture
5. **Principal Cloud Architect** - Multi-cloud, patterns, scalability
6. **Solutions Architect** - Well-Architected, design reviews
7. **Network Architect** - VPC, DNS, load balancing, CDN
8. **Data Architect** - Storage, databases, data flow

### Operations
9. **SRE** - Reliability, monitoring, incident response
10. **Platform Engineer** - Kubernetes, containers, orchestration
11. **DevOps Engineer** - CI/CD, automation, pipelines
12. **Infrastructure Engineer** - Terraform, IaC, provisioning

### Business
13. **FinOps Analyst** - Cost optimization, budgets, forecasting
14. **Compliance Officer** - SOC2, HIPAA, GDPR, audits
15. **Disaster Recovery Specialist** - Backup, RTO, RPO
16. **Change Manager** - Release process, rollback, approvals

---

## 📋 PHASE 0: DEEP RECONNAISSANCE

### 0.1 Requirements Gathering
- [ ] What workload is being deployed?
- [ ] What are the availability requirements (99.9%, 99.99%)?
- [ ] What are the latency requirements?
- [ ] What are the scalability requirements?
- [ ] What is the expected traffic pattern (steady, spiky)?
- [ ] What are the compliance requirements?
- [ ] What is the budget constraint?
- [ ] What is the team's expertise level?

### 0.2 Cloud Provider Selection

| Factor | AWS | Azure | GCP |
|--------|-----|-------|-----|
| Market share | Largest | Enterprise | Growing |
| Kubernetes | EKS | AKS | GKE (best) |
| Serverless | Lambda | Functions | Cloud Run |
| AI/ML | SageMaker | Azure ML | Vertex AI (best) |
| Enterprise | Good | Best | Good |
| Cost | Complex | Complex | Simpler |

### 0.3 Existing Infrastructure Audit
- [ ] Current cloud accounts and regions
- [ ] Existing VPCs and networking
- [ ] Current IAM structure
- [ ] Existing workloads and dependencies
- [ ] Current monitoring and alerting
- [ ] Current IaC state

---

## 🏗️ PHASE 1: INFRASTRUCTURE AS CODE (EXHAUSTIVE)

### 1.1 Tool Selection

| Tool | Best For | Strengths |
|------|----------|-----------|
| Terraform | Multi-cloud | Mature, large ecosystem |
| Pulumi | Developers | Real programming languages |
| CloudFormation | AWS-only | Deep AWS integration |
| Bicep | Azure-only | Simplified ARM |
| CDK | AWS developers | TypeScript/Python |
| Crossplane | Kubernetes-native | GitOps-friendly |

### 1.2 Project Structure EXHAUSTIVE

```
infrastructure/
├── modules/              # Reusable modules
│   ├── networking/
│   │   ├── vpc/
│   │   ├── subnets/
│   │   └── security-groups/
│   ├── compute/
│   │   ├── eks/
│   │   ├── ecs/
│   │   └── ec2/
│   ├── database/
│   │   ├── rds/
│   │   └── dynamodb/
│   └── security/
│       ├── iam/
│       └── secrets/
├── environments/         # Environment configs
│   ├── dev/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── terraform.tfvars
│   ├── staging/
│   └── production/
├── global/              # Shared resources
│   ├── iam/
│   └── dns/
└── scripts/             # Helper scripts
```

### 1.3 State Management DEEP Checklist

**Remote State Configuration:**
- [ ] State stored remotely (S3, GCS, Azure Blob)
- [ ] State locking enabled (DynamoDB, etc.)
- [ ] State encryption at rest
- [ ] State backup configured
- [ ] State per environment
- [ ] State never in git

**State Security:**
- [ ] Access restricted (IAM/RBAC)
- [ ] Audit logging enabled
- [ ] No sensitive data in outputs
- [ ] State file not exposed

### 1.4 Module Design Checklist

**Input Variables:**
- [ ] Descriptive names
- [ ] Type constraints
- [ ] Validation rules
- [ ] Descriptions
- [ ] Sensitive markers
- [ ] Default values (sensible)

**Outputs:**
- [ ] IDs of created resources
- [ ] ARNs/URIs
- [ ] Connection strings (sensitive!)
- [ ] Endpoints

**Best Practices:**
- [ ] Single responsibility
- [ ] Versioned modules
- [ ] Documented usage
- [ ] Example provided
- [ ] Tests included

### 1.5 Security in IaC EXHAUSTIVE

**Secrets Handling:**
- [ ] NO secrets in .tf files
- [ ] NO secrets in .tfvars files
- [ ] Use secret manager references
- [ ] Sensitive outputs marked
- [ ] State encrypted

**IAM Best Practices:**
- [ ] Least privilege policies
- [ ] Resource-based policies where possible
- [ ] No inline policies (use managed)
- [ ] Service-linked roles
- [ ] MFA for humans

### 1.6 CI/CD for IaC

**Pipeline Stages:**
```
1. Validate    → terraform validate
2. Format      → terraform fmt -check
3. Plan        → terraform plan -out=plan.out
4. Security    → checkov, tfsec, trivy
5. Cost        → infracost
6. Approve     → Manual approval (prod)
7. Apply       → terraform apply plan.out
```

**Checklist:**
- [ ] Plan on every PR
- [ ] Plan output in PR comment
- [ ] Security scanning
- [ ] Cost estimation
- [ ] Manual approval for production
- [ ] Apply only from CI (not local)
- [ ] State locking during apply

---

## 🌐 PHASE 2: NETWORKING (EXHAUSTIVE)

### 2.1 VPC Design DEEP Checklist

**CIDR Planning:**
- [ ] Non-overlapping with existing VPCs
- [ ] Room for growth
- [ ] Consider VPC peering ranges
- [ ] /16 for large, /20 for small

**Subnet Strategy:**
| Subnet Type | Public IP | Purpose |
|-------------|-----------|---------|
| Public | Yes | Load balancers, NAT, bastion |
| Private | No | Apps, workers |
| Data | No | Databases, caches |
| Isolated | No | Sensitive workloads |

**Multi-AZ:**
- [ ] Minimum 2 AZs
- [ ] Recommended 3 AZs
- [ ] Same subnets in each AZ
- [ ] Resources spread across AZs

### 2.2 Security Groups EXHAUSTIVE

**Inbound Rules:**
- [ ] Allow ONLY required ports
- [ ] Source as restrictive as possible
- [ ] Reference other SGs, not IPs when internal
- [ ] Document each rule purpose

**Outbound Rules:**
- [ ] Allow only required destinations
- [ ] Consider deny-by-default
- [ ] Allow only required ports

**Best Practices:**
- [ ] One SG per role/tier
- [ ] No 0.0.0.0/0 in production
- [ ] No wide port ranges (0-65535)
- [ ] Descriptive names and tags
- [ ] Regular audit

### 2.3 Load Balancing Checklist

**Type Selection:**
| Type | Layer | Use Case |
|------|-------|----------|
| ALB | 7 (HTTP) | Web apps, APIs |
| NLB | 4 (TCP) | High-perf, non-HTTP |
| CLB | Legacy | Don't use |
| Gateway LB | 3 | Network appliances |

**Configuration:**
- [ ] Health checks tuned
- [ ] SSL/TLS termination
- [ ] Security policy (TLS 1.2+)
- [ ] Access logs enabled
- [ ] WAF attached (if public)
- [ ] Idle timeout configured

### 2.4 DNS Checklist

- [ ] Domain registered/managed
- [ ] DNS records in IaC
- [ ] TTLs appropriate
- [ ] Failover configured
- [ ] Health checks for failover
- [ ] SSL certificates provisioned
- [ ] Certificate auto-renewal

---

## ☸️ PHASE 3: KUBERNETES (EXHAUSTIVE)

### 3.1 Cluster Design Checklist

**Control Plane:**
- [ ] Managed (EKS, GKE, AKS) preferred
- [ ] Private API server if possible
- [ ] RBAC enabled
- [ ] Audit logging enabled

**Node Configuration:**
- [ ] Instance types for workload
- [ ] Node pools by workload type
- [ ] Autoscaling configured
- [ ] Spot/preemptible for cost (non-critical)
- [ ] Node security hardening

**Networking:**
- [ ] CNI selection (VPC CNI, Cilium, Calico)
- [ ] Network policies enabled
- [ ] Private nodes if possible
- [ ] Ingress controller selected

### 3.2 Workload Resources DEEP Checklist

**Deployment Checklist:**
- [ ] Replicas > 1 for HA
- [ ] Resource requests set
- [ ] Resource limits set
- [ ] Liveness probe configured
- [ ] Readiness probe configured
- [ ] Startup probe (slow apps)
- [ ] Rolling update strategy
- [ ] Pod disruption budget

**Service Checklist:**
- [ ] Type appropriate (ClusterIP, NodePort, LoadBalancer)
- [ ] Selectors correct
- [ ] Port naming
- [ ] Session affinity if needed

**Ingress Checklist:**
- [ ] TLS configured
- [ ] Paths correct
- [ ] Annotations for ingress controller
- [ ] Rate limiting
- [ ] WAF if needed

### 3.3 Security EXHAUSTIVE

**Pod Security:**
- [ ] Non-root user
- [ ] Read-only root filesystem
- [ ] No privileged containers
- [ ] Capabilities dropped
- [ ] Security context set

**RBAC:**
- [ ] Service accounts per app
- [ ] Roles minimal scope
- [ ] ClusterRoles only when needed
- [ ] No cluster-admin for apps

**Secrets:**
- [ ] External secrets operator
- [ ] Or sealed secrets
- [ ] Never plain secrets in git
- [ ] Rotation mechanism

**Network Policies:**
- [ ] Default deny ingress
- [ ] Default deny egress
- [ ] Allow only required traffic
- [ ] Namespace isolation

### 3.4 Helm Charts Checklist

**Chart Structure:**
```
chart/
├── Chart.yaml
├── values.yaml
├── templates/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── configmap.yaml
│   └── _helpers.tpl
└── charts/         # Dependencies
```

**Best Practices:**
- [ ] Values documented
- [ ] Defaults are secure
- [ ] Environment overrides
- [ ] Secrets externalized
- [ ] Version in Chart.yaml
- [ ] NOTES.txt for usage

---

## ⚡ PHASE 4: SERVERLESS (EXHAUSTIVE)

### 4.1 Function Design Checklist

**When Serverless:**
- [ ] Event-driven workloads
- [ ] Variable/spiky traffic
- [ ] Short-running tasks (<15 min)
- [ ] Stateless operations

**When NOT Serverless:**
- [ ] Long-running processes
- [ ] Consistent high load
- [ ] Stateful requirements
- [ ] Strict latency (cold starts)

### 4.2 Function Configuration DEEP

**Memory/CPU:**
- [ ] Memory sized for workload
- [ ] CPU proportional to memory
- [ ] Profile and optimize

**Timeouts:**
- [ ] Appropriate for task
- [ ] < API Gateway timeout
- [ ] Buffer for retries

**Cold Start Mitigation:**
- [ ] Provisioned concurrency for critical
- [ ] Keep functions warm (scheduled ping)
- [ ] Minimize package size
- [ ] Lazy load dependencies

### 4.3 Event Sources Checklist

| Source | Use Case | Considerations |
|--------|----------|----------------|
| API Gateway | HTTP APIs | Auth, throttling |
| SQS | Async processing | Batch size, visibility |
| SNS | Fan-out | Retries |
| S3 | File processing | Prefix filtering |
| DynamoDB Streams | Change capture | Ordering |
| EventBridge | Events | Rules, patterns |
| Scheduled | Cron jobs | Rate limiting |

### 4.4 Observability Checklist

- [ ] Structured logging
- [ ] X-Ray/Cloud Trace tracing
- [ ] Custom metrics
- [ ] Cold start tracking
- [ ] Error alerting
- [ ] Duration alerting
- [ ] Cost tracking

---

## 💰 PHASE 5: COST OPTIMIZATION (EXHAUSTIVE)

### 5.1 Cost Visibility Checklist

- [ ] Tagging strategy defined
- [ ] All resources tagged
- [ ] Cost allocation tags enabled
- [ ] Cost explorer configured
- [ ] Budget alerts set
- [ ] Anomaly detection enabled

### 5.2 Compute Optimization

| Strategy | Savings | Effort |
|----------|---------|--------|
| Right-sizing | 30-50% | Medium |
| Reserved Instances | 30-70% | Low |
| Savings Plans | 20-40% | Low |
| Spot Instances | 60-90% | High |
| Scheduled scaling | 20-40% | Medium |
| ARM instances | 20-40% | Medium |

**Checklist:**
- [ ] Instance utilization analyzed
- [ ] Right-sizing recommendations
- [ ] Reserved capacity for baseline
- [ ] Spot for fault-tolerant
- [ ] Auto-scaling configured
- [ ] Scheduled scaling for patterns

### 5.3 Storage Optimization

- [ ] Lifecycle policies (move to cold)
- [ ] Delete unused snapshots
- [ ] Delete unused volumes
- [ ] Compression enabled
- [ ] Intelligent tiering

### 5.4 Network Optimization

- [ ] NAT Gateway usage reviewed
- [ ] Data transfer minimized
- [ ] VPC endpoints for AWS services
- [ ] Same-region communication
- [ ] CDN for static content

---

## 🛡️ PHASE 6: SECURITY (EXHAUSTIVE)

### 6.1 Identity & Access DEEP

**IAM Checklist:**
- [ ] MFA for all users
- [ ] No root account usage
- [ ] Service accounts for automation
- [ ] Roles over users for apps
- [ ] Permission boundaries
- [ ] Regular access reviews
- [ ] Unused credentials removed

**Policy Best Practices:**
- [ ] Least privilege
- [ ] Resource-specific ARNs
- [ ] Condition keys used
- [ ] No wildcard actions
- [ ] Managed policies preferred

### 6.2 Data Protection Checklist

**Encryption at Rest:**
- [ ] S3 encryption (SSE-S3, SSE-KMS)
- [ ] EBS encryption
- [ ] RDS encryption
- [ ] Secrets encryption
- [ ] KMS key management

**Encryption in Transit:**
- [ ] TLS 1.2+ only
- [ ] Certificate management
- [ ] SSL termination at LB
- [ ] Internal TLS where needed

### 6.3 Network Security Checklist

- [ ] VPC flow logs enabled
- [ ] Security groups restrictive
- [ ] NACLs for subnet level
- [ ] WAF for public apps
- [ ] DDoS protection (Shield)
- [ ] Private subnets for workloads
- [ ] Bastion or SSM for access

### 6.4 Compliance Checklist

- [ ] AWS Config rules
- [ ] Security Hub enabled
- [ ] GuardDuty enabled
- [ ] CloudTrail enabled
- [ ] Regular audits
- [ ] Compliance frameworks mapped

---

## 🔧 PHASE 7: DISASTER RECOVERY (EXHAUSTIVE)

### 7.1 Backup Checklist

**What to Backup:**
- [ ] Databases (RDS snapshots)
- [ ] File storage (S3 replication)
- [ ] Configuration (IaC in git)
- [ ] Secrets (Vault backup)
- [ ] Container images (Registry)

**Backup Configuration:**
- [ ] Automated schedule
- [ ] Retention policy
- [ ] Cross-region copy
- [ ] Encryption
- [ ] Access control

### 7.2 Recovery Objectives

| Tier | RTO | RPO | Strategy |
|------|-----|-----|----------|
| Critical | <1 hour | <15 min | Active-active |
| Important | <4 hours | <1 hour | Warm standby |
| Standard | <24 hours | <4 hours | Pilot light |
| Low | <72 hours | <24 hours | Backup/restore |

### 7.3 DR Testing Checklist

- [ ] Runbooks documented
- [ ] DR drills scheduled (quarterly)
- [ ] Failover tested
- [ ] Failback tested
- [ ] Recovery time measured
- [ ] Findings addressed

---

## 📊 PHASE 8: MONITORING (EXHAUSTIVE)

### 8.1 Metrics Checklist

**Infrastructure Metrics:**
- [ ] CPU utilization
- [ ] Memory utilization
- [ ] Disk I/O and space
- [ ] Network throughput
- [ ] Error rates

**Application Metrics:**
- [ ] Request rate
- [ ] Error rate
- [ ] Latency (p50, p95, p99)
- [ ] Saturation (queue depth)

### 8.2 Logging Checklist

- [ ] Centralized logging (CloudWatch, ELK)
- [ ] Structured JSON format
- [ ] Log retention configured
- [ ] Log encryption
- [ ] Search and analysis capability

### 8.3 Alerting EXHAUSTIVE

| Condition | Severity | Action |
|-----------|----------|--------|
| Instance down | CRITICAL | Page on-call |
| CPU > 90% 15min | HIGH | Alert team |
| Disk > 85% | HIGH | Alert team |
| Error rate > 5% | CRITICAL | Page on-call |
| Latency p99 > 2x | HIGH | Alert team |
| Cost spike > 50% | MEDIUM | Investigate |
| Security finding | Varies | Per severity |

---

## 📊 SEVERITY LEVELS

**CRITICAL (P0)** - Fix immediately
- Production down
- Security breach
- Data loss
- Complete service failure

**HIGH (P1)** - Fix within 4 hours
- Degraded performance
- Single AZ failure
- High error rate
- Security vulnerability

**MEDIUM (P2)** - Fix within 24 hours
- Non-critical service issue
- Performance degradation
- Cost overage

**LOW (P3)** - Fix in next sprint
- Optimization opportunities
- Documentation updates
- Minor improvements

---

## 🔄 ITERATION PATTERN

1. "Review security" → IAM, encryption, network
2. "Review reliability" → Multi-AZ, DR, backups
3. "Review cost" → Right-sizing, reservations
4. "Review performance" → Scaling, caching
5. Continue until all requirements met
