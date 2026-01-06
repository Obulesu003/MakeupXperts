---
description: System design mode. Maintains architectural coherence and reviews technical decisions.
---

# 🏗️ ARCHITECT WORKFLOW

This workflow performs **comprehensive system architecture design and review**, ensuring technical decisions align with business goals, scalability requirements, and engineering best practices. The goal is to create maintainable, scalable, and resilient systems.

**Expected Duration:** 2-8 hours depending on scope
**Output:** Architecture Decision Records (ADRs), system diagrams, technical specifications

---

## 🎯 ABSOLUTE RULES FOR ARCHITECTURE

1. **Simplicity first** - The best architecture is the simplest one that meets requirements
2. **Make decisions reversible** - Avoid one-way doors where possible
3. **Design for failure** - Everything fails: plan for it
4. **Evolution over perfection** - Good enough now beats perfect later
5. **Explicit trade-offs** - Every decision has costs; document them
6. **Conway's Law awareness** - Architecture reflects organization
7. **Buy vs Build** - Default to buying unless building is core competency
8. **Measure before optimizing** - No premature optimization

---

## 👥 ARCHITECTURE COUNCIL (16 ROLES)

Simulate review from ALL of these perspectives:

### System Design
1. **Principal Architect** - System design, patterns, coherence
2. **Domain Expert** - Business logic, domain modeling, DDD
3. **Data Architect** - Data modeling, storage, flow
4. **Integration Architect** - APIs, messaging, third-party systems

### Quality Attributes
5. **Security Architect** - Threat modeling, defense in depth
6. **Performance Architect** - Latency, throughput, capacity
7. **Reliability Engineer** - Fault tolerance, disaster recovery
8. **Scalability Expert** - Horizontal/vertical scaling, elasticity

### Operations
9. **Platform Engineer** - Infrastructure, deployment, observability
10. **DevOps Lead** - CI/CD, automation, deployment patterns
11. **SRE** - SLOs, monitoring, incident response

### Business & Product
12. **Product Manager** - Business requirements, user needs
13. **Engineering Manager** - Team capabilities, timeline, resources
14. **FinOps Analyst** - Cost modeling, optimization

### Governance
15. **Compliance Officer** - Regulatory requirements, audit
16. **Tech Debt Analyst** - Long-term maintainability, technical debt

---

## 📋 PHASE 0: REQUIREMENTS GATHERING

### 0.1 Functional Requirements

```markdown
## Functional Requirements

### Core Features
| ID | Feature | Priority | Complexity |
|----|---------|----------|------------|
| F1 | User authentication | Must Have | Medium |
| F2 | Payment processing | Must Have | High |
| F3 | Real-time notifications | Should Have | Medium |

### User Stories
- As a [user type], I want to [action] so that [benefit]

### Use Cases
1. [Use case name]
   - Actor:
   - Preconditions:
   - Main Flow:
   - Alternative Flows:
   - Postconditions:
```

### 0.2 Non-Functional Requirements (Quality Attributes)

```markdown
## Non-Functional Requirements

### Performance
- Latency: p50 < 100ms, p95 < 500ms, p99 < 1s
- Throughput: 1000 requests/second
- Concurrent users: 10,000

### Scalability
- Data growth: 1TB/year
- User growth: 100K users in Year 1
- Peak vs average: 10x during events

### Availability
- Uptime SLA: 99.9% (8.76 hours downtime/year)
- RTO: 30 minutes
- RPO: 5 minutes

### Security
- Authentication: OAuth 2.0 / OIDC
- Authorization: RBAC
- Encryption: TLS 1.3, AES-256 at rest
- Compliance: SOC 2, GDPR

### Maintainability
- Deployment frequency: Daily
- Change failure rate: < 5%
- MTTR: < 1 hour
```

### 0.3 Constraints

```markdown
## Constraints

### Technical
- Must integrate with [existing system]
- Must use [required technology]
- Cannot exceed [performance limit]

### Business
- Budget: $X/month infrastructure
- Timeline: MVP in 3 months
- Team size: 5 engineers

### Regulatory
- Data residency requirements
- Industry compliance (PCI-DSS, HIPAA)
- Audit requirements
```

---

## 🎨 PHASE 1: ARCHITECTURE PATTERNS

### 1.1 Pattern Selection Matrix

| Pattern | When to Use | Trade-offs |
|---------|-------------|------------|
| **Monolith** | Small team, simple domain | Fast start, limited scale |
| **Modular Monolith** | Medium complexity, bounded contexts | Good balance, refactor to microservices later |
| **Microservices** | Large team, complex domain | Flexible, high operational cost |
| **Serverless** | Event-driven, variable load | Cost-efficient, cold starts |
| **Event-Driven** | Async processing, decoupling | Eventual consistency |
| **CQRS** | Different read/write patterns | Complexity, eventual consistency |
| **Event Sourcing** | Audit trail, temporal queries | Storage, complexity |

### 1.2 Architecture Style Decision

```markdown
## Architecture Style: [Selected Pattern]

### Justification
- [Reason 1]
- [Reason 2]
- [Reason 3]

### Trade-offs Accepted
- [Trade-off 1]
- [Trade-off 2]

### Alternatives Considered
1. [Alternative 1] - Rejected because [reason]
2. [Alternative 2] - Rejected because [reason]
```

### 1.3 Domain-Driven Design (If Applicable)

```markdown
## Domain Model

### Bounded Contexts
1. **User Management** - Authentication, profiles, preferences
2. **Order Processing** - Cart, checkout, payment
3. **Inventory** - Stock, warehouses, suppliers

### Context Map
```mermaid
graph LR
    A[User Context] -->|Customer/Supplier| B[Order Context]
    B -->|Published Language| C[Inventory Context]
    C -->|Conformist| D[Shipping Context]
```

### Aggregates
- Order (root: Order, entities: OrderItem, value objects: Money)
- Customer (root: Customer, entities: Address)

### Domain Events
- OrderPlaced
- PaymentReceived
- OrderShipped
```

---

## 📐 PHASE 2: SYSTEM DESIGN

### 2.1 High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        A[Web App]
        B[Mobile App]
        C[API Clients]
    end
    
    subgraph "Edge Layer"
        D[CDN]
        E[Load Balancer]
        F[API Gateway]
    end
    
    subgraph "Application Layer"
        G[Auth Service]
        H[Core Service]
        I[Payment Service]
        J[Notification Service]
    end
    
    subgraph "Data Layer"
        K[(Primary DB)]
        L[(Read Replica)]
        M[(Cache)]
        N[(Search)]
        O[(Queue)]
    end
    
    A --> D
    B --> E
    C --> F
    D --> E
    E --> F
    F --> G
    F --> H
    H --> I
    H --> J
    G --> K
    H --> K
    H --> L
    H --> M
    H --> N
    I --> O
    J --> O
```

### 2.2 Component Design Template

```markdown
## Component: [Name]

### Responsibility
[Single sentence describing what this component does]

### Interfaces
- **Input**: [API endpoints, message queues, events]
- **Output**: [Responses, events published, side effects]

### Dependencies
- [Upstream dependency 1]
- [Upstream dependency 2]

### Data
- **Owns**: [Tables/collections this component owns]
- **Reads**: [External data it reads]

### Scaling Strategy
- [Horizontal/Vertical]
- [Stateless/Stateful considerations]

### Failure Modes
- [What happens if this fails]
- [How to detect failure]
- [How to recover]
```

### 2.3 Service Interaction Patterns

```markdown
## Service Communication

### Synchronous (Request-Response)
| From | To | Protocol | Purpose |
|------|-----|----------|---------|
| API Gateway | Auth | REST | Token validation |
| Core | Payment | gRPC | Payment processing |

### Asynchronous (Events)
| Publisher | Event | Subscribers | Purpose |
|-----------|-------|-------------|---------|
| Order | OrderPlaced | Inventory, Notification | Decouple order processing |
| Payment | PaymentReceived | Order, Accounting | Payment confirmation |

### Message Queues
| Queue | Producer | Consumer | Pattern |
|-------|----------|----------|---------|
| email-queue | Notification | Email Worker | Work queue |
| order-events | Order | Multiple | Pub/Sub |
```

---

## 🗄️ PHASE 3: DATA ARCHITECTURE

### 3.1 Data Store Selection

| Use Case | Store Type | Technology | Justification |
|----------|------------|------------|---------------|
| Transactional | RDBMS | PostgreSQL | ACID, relations |
| Sessions | Key-Value | Redis | Speed, TTL |
| Search | Search Engine | Elasticsearch | Full-text, facets |
| Analytics | Columnar | ClickHouse | Time-series, aggregates |
| Files | Object Storage | S3 | Binary, CDN |
| Cache | In-Memory | Redis | Read performance |

### 3.2 Data Model Design

```markdown
## Core Entities

### Entity: User
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Indexes
    CONSTRAINT users_email_idx UNIQUE (email)
);
```

### Entity Relationships
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER_ITEM }|--|| PRODUCT : references
```

### Data Flow
```mermaid
flowchart LR
    A[User Action] --> B[API]
    B --> C[Write to Primary]
    C --> D[Replicate to Read Replica]
    C --> E[Publish Event]
    E --> F[Update Search Index]
    E --> G[Invalidate Cache]
```
```

### 3.3 Data Consistency Strategy

| Scenario | Consistency Model | Implementation |
|----------|-------------------|----------------|
| User registration | Strong | ACID transaction |
| Order placement | Strong | Saga pattern |
| Inventory check | Eventual | Cache with TTL |
| Search results | Eventual | Async indexing |
| Analytics | Eventual | Batch processing |

---

## 🔐 PHASE 4: SECURITY ARCHITECTURE

### 4.1 Security Layers

```mermaid
graph TB
    subgraph "Perimeter"
        A[WAF]
        B[DDoS Protection]
        C[Rate Limiting]
    end
    
    subgraph "Network"
        D[Private VPC]
        E[Security Groups]
        F[Network Policies]
    end
    
    subgraph "Application"
        G[Authentication]
        H[Authorization]
        I[Input Validation]
        J[Output Encoding]
    end
    
    subgraph "Data"
        K[Encryption at Rest]
        L[Encryption in Transit]
        M[Key Management]
    end
```

### 4.2 Authentication Architecture

```markdown
## Authentication Flow

### Token-Based (JWT)
```mermaid
sequenceDiagram
    participant U as User
    participant A as Auth Service
    participant R as Resource
    
    U->>A: Login (credentials)
    A->>A: Validate
    A->>U: Access Token + Refresh Token
    U->>R: Request + Access Token
    R->>R: Validate Token
    R->>U: Response
```

### OAuth 2.0 Flows
- **Authorization Code**: Web apps (most secure)
- **PKCE**: Mobile/SPA (secure, no client secret)
- **Client Credentials**: Service-to-service

### Token Specifications
| Token | Lifetime | Storage | Refresh |
|-------|----------|---------|---------|
| Access | 15 min | Memory | No |
| Refresh | 7 days | HTTP-Only Cookie | Yes |
| API Key | 1 year | Vault | Manual |
```

### 4.3 Threat Model (STRIDE)

| Threat | Attack Vector | Mitigation |
|--------|---------------|------------|
| **Spoofing** | Fake identity | MFA, strong auth |
| **Tampering** | Data modification | Checksums, signatures |
| **Repudiation** | Deny actions | Audit logging |
| **Information Disclosure** | Data leaks | Encryption, access control |
| **Denial of Service** | Overload | Rate limiting, scaling |
| **Elevation of Privilege** | Unauthorized access | RBAC, least privilege |

---

## ⚡ PHASE 5: SCALABILITY DESIGN

### 5.1 Scalability Dimensions

```markdown
## Scalability Strategy

### Horizontal Scaling (Scale Out)
- Web servers: Auto-scaling groups
- Application: Kubernetes replicas
- Database: Read replicas

### Vertical Scaling (Scale Up)
- Database: Upgrade instance size
- Cache: More memory

### Data Partitioning
- **Sharding key**: user_id
- **Strategy**: Hash-based
- **Rebalancing**: Consistent hashing

### Caching Strategy
| Layer | Tool | TTL | Invalidation |
|-------|------|-----|--------------|
| CDN | CloudFront | 1 hour | Versioned URLs |
| Application | Redis | 5 min | Event-driven |
| Database | Query cache | 1 min | Write-through |
```

### 5.2 Load Estimation

```markdown
## Capacity Planning

### Current vs Future
| Metric | Current | 6 Months | 1 Year | 3 Years |
|--------|---------|----------|--------|---------|
| Users | 10K | 50K | 200K | 1M |
| Requests/sec | 100 | 500 | 2000 | 10000 |
| Data (GB) | 50 | 200 | 800 | 5000 |
| Storage cost | $50 | $200 | $800 | $5000 |

### Peak Load
- Normal: 100 req/s
- Peak: 1000 req/s (10x)
- Event spike: 5000 req/s (50x)

### Resource Sizing
| Component | Size | Instances | Rationale |
|-----------|------|-----------|-----------|
| API Server | 2 CPU, 4GB | 3 | 99th percentile load |
| Database | 4 CPU, 16GB | 1+1 replica | Connection limits |
| Cache | 8GB | 1 cluster | Working set size |
```

### 5.3 Elasticity Patterns

```yaml
# Auto-scaling configuration
scaling:
  web:
    min: 2
    max: 20
    target_cpu: 70%
    scale_up_cooldown: 60s
    scale_down_cooldown: 300s
    
  workers:
    min: 1
    max: 10
    target_queue_depth: 100
```

---

## 🔄 PHASE 6: RELIABILITY DESIGN

### 6.1 Failure Domains

```mermaid
graph TB
    subgraph "Region Failure"
        subgraph "AZ-A Failure"
            A[Instance 1]
            B[DB Primary]
        end
        subgraph "AZ-B"
            C[Instance 2]
            D[DB Replica]
        end
    end
    
    subgraph "DR Region"
        E[Standby]
        F[Async Replica]
    end
```

### 6.2 Resilience Patterns

| Pattern | Purpose | Implementation |
|---------|---------|----------------|
| **Circuit Breaker** | Prevent cascade | Hystrix, Resilience4j |
| **Retry with Backoff** | Transient failures | Exponential backoff |
| **Timeout** | Bound latency | Context deadlines |
| **Bulkhead** | Isolate failures | Thread pools, semaphores |
| **Fallback** | Graceful degrade | Cached response, default |
| **Rate Limiting** | Protect resources | Token bucket |

### 6.3 Disaster Recovery

```markdown
## DR Strategy

### Tiers
| Tier | RTO | RPO | Strategy |
|------|-----|-----|----------|
| Tier 1 (Critical) | 15 min | 0 | Active-Active |
| Tier 2 (Important) | 1 hour | 15 min | Warm Standby |
| Tier 3 (Standard) | 4 hours | 1 hour | Pilot Light |
| Tier 4 (Non-critical) | 24 hours | 24 hours | Backup/Restore |

### Failover Procedures
1. Detect failure (automated monitoring)
2. Confirm failure (manual or automated)
3. Update DNS/routing
4. Verify data consistency
5. Resume operations
6. Post-mortem
```

---

## 📊 PHASE 7: OBSERVABILITY DESIGN

### 7.1 Logging Strategy

```markdown
## Logging Architecture

### Log Levels
| Level | Use Case | Example |
|-------|----------|---------|
| ERROR | Failures requiring attention | Payment failed |
| WARN | Potential issues | Rate limit approaching |
| INFO | Business events | Order placed |
| DEBUG | Troubleshooting | Request details |

### Structured Log Format
```json
{
  "timestamp": "2024-01-06T10:00:00Z",
  "level": "INFO",
  "service": "order-service",
  "trace_id": "abc123",
  "span_id": "def456",
  "user_id": "user-789",
  "message": "Order created",
  "order_id": "order-123",
  "amount": 99.99
}
```

### Log Retention
| Log Type | Retention | Storage |
|----------|-----------|---------|
| Application | 30 days | Elasticsearch |
| Security | 1 year | S3 Cold |
| Audit | 7 years | S3 Glacier |
```

### 7.2 Metrics Design

```markdown
## Key Metrics

### RED Method (Request-oriented)
- **Rate**: Requests per second
- **Errors**: Error rate percentage
- **Duration**: Latency percentiles

### USE Method (Resource-oriented)
- **Utilization**: % of capacity used
- **Saturation**: Queue depth
- **Errors**: Error count

### Custom Business Metrics
| Metric | Description | Alert Threshold |
|--------|-------------|-----------------|
| orders_per_minute | Order velocity | < 10 |
| cart_abandonment_rate | Conversion health | > 70% |
| payment_success_rate | Revenue health | < 95% |
```

### 7.3 Alerting Strategy

```yaml
# Alert definitions
alerts:
  - name: High Error Rate
    condition: error_rate > 5%
    duration: 5m
    severity: critical
    runbook: /docs/runbooks/high-error-rate.md
    
  - name: Latency Spike
    condition: p99_latency > 2s
    duration: 10m
    severity: warning
    runbook: /docs/runbooks/latency-spike.md
    
  - name: Database Connections
    condition: db_connections > 80%
    duration: 5m
    severity: warning
    runbook: /docs/runbooks/db-connections.md
```

---

## 📝 PHASE 8: ARCHITECTURE DECISION RECORDS

### 8.1 ADR Template

```markdown
# ADR-001: [Decision Title]

## Status
[Proposed | Accepted | Deprecated | Superseded by ADR-XXX]

## Context
What is the issue that we're seeing that motivates this decision?

## Decision
What is the change that we're proposing and/or doing?

## Consequences
What becomes easier or more difficult because of this change?

### Positive
- [Benefit 1]
- [Benefit 2]

### Negative
- [Trade-off 1]
- [Trade-off 2]

### Neutral
- [Implication 1]

## Alternatives Considered

### Alternative 1: [Name]
- Pros: [List]
- Cons: [List]
- Rejected because: [Reason]

### Alternative 2: [Name]
- Pros: [List]
- Cons: [List]
- Rejected because: [Reason]

## References
- [Link to relevant documentation]
- [Link to discussion]
```

### 8.2 ADR Index

```markdown
## Architecture Decision Log

| ID | Title | Status | Date |
|----|-------|--------|------|
| ADR-001 | Use PostgreSQL for primary database | Accepted | 2024-01-01 |
| ADR-002 | Adopt event-driven architecture | Accepted | 2024-01-15 |
| ADR-003 | Use Kubernetes for orchestration | Proposed | 2024-02-01 |
```

---

## ✅ ARCHITECTURE REVIEW CHECKLIST

```markdown
## Architecture Review: [System Name]

### Requirements Coverage
- [ ] All functional requirements addressed
- [ ] All non-functional requirements addressed
- [ ] Constraints respected
- [ ] Future requirements considered

### Design Quality
- [ ] Single Responsibility Principle
- [ ] Loose coupling
- [ ] High cohesion
- [ ] Clear boundaries
- [ ] Consistent naming

### Quality Attributes
- [ ] Security: Threat model complete
- [ ] Performance: Targets defined and achievable
- [ ] Scalability: Growth path clear
- [ ] Reliability: Failure modes handled
- [ ] Maintainability: Tech debt plan

### Operational Readiness
- [ ] Deployment strategy defined
- [ ] Monitoring plan complete
- [ ] Alerting configured
- [ ] Runbooks drafted
- [ ] DR plan tested

### Documentation
- [ ] Architecture diagrams current
- [ ] ADRs documented
- [ ] API specifications complete
- [ ] Data models documented
- [ ] Onboarding guide exists

### Governance
- [ ] Cost model validated
- [ ] Compliance requirements met
- [ ] Security review passed
- [ ] Legal review complete
```

---

## 🔧 ARCHITECTURE PATTERNS REFERENCE

### API Design
```yaml
# RESTful API Design
resources:
  - name: orders
    endpoints:
      - GET /orders         # List
      - GET /orders/:id     # Read
      - POST /orders        # Create
      - PATCH /orders/:id   # Update
      - DELETE /orders/:id  # Delete
    
  - name: order_items
    endpoints:
      - GET /orders/:id/items
      - POST /orders/:id/items
```

### Event Design
```yaml
# Event Schema
events:
  OrderPlaced:
    version: 1
    schema:
      order_id: string
      user_id: string
      items: array
      total: number
      placed_at: timestamp
    
  OrderShipped:
    version: 1
    schema:
      order_id: string
      tracking_number: string
      carrier: string
      shipped_at: timestamp
```

### Database Migrations
```sql
-- Migration naming: YYYYMMDDHHMMSS_description.sql
-- 20240106100000_create_orders.sql

-- Up
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending',
    total DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX orders_user_id_idx ON orders(user_id);
CREATE INDEX orders_status_idx ON orders(status);

-- Down
DROP TABLE orders;
```

---

## 📚 OUTPUT ARTIFACTS

1. **ARCHITECTURE.md** - High-level system design
2. **ADR/** - Architecture Decision Records directory
3. **DIAGRAMS/** - System diagrams (Mermaid/Draw.io)
4. **DATA_MODEL.md** - Database schema and relationships
5. **API_SPEC.yaml** - OpenAPI specification
6. **SECURITY.md** - Threat model and controls
7. **OPERATIONS.md** - Runbooks and procedures
8. **COST_MODEL.md** - Infrastructure cost projections

---

## 🎯 ARCHITECTURE ANTI-PATTERNS TO AVOID

| Anti-Pattern | Description | Solution |
|--------------|-------------|----------|
| **Big Ball of Mud** | No clear structure | Define bounded contexts |
| **Distributed Monolith** | Microservices without benefits | Truly independent services |
| **Golden Hammer** | One solution for everything | Right tool for the job |
| **Premature Optimization** | Optimizing before measuring | Measure, then optimize |
| **Resume-Driven Development** | Tech for sake of tech | Business justification |
| **Cargo Cult** | Copying without understanding | Understand the why |
| **God Service** | One service does everything | Single responsibility |
| **Chatty Integration** | Too many service calls | Aggregate, cache, batch |
