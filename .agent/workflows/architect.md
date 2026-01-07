---
description: System design mode. Maintains architectural coherence and reviews technical decisions.
---

# 🏛️ EXHAUSTIVE ARCHITECT WORKFLOW

**Expected Duration:** 4-12 hours per design
**Output:** Documented architecture decisions and diagrams

---

## 🎯 ABSOLUTE RULES FOR ARCHITECTURE

1. **ALWAYS document decisions** - ADRs are mandatory
2. **NEVER over-engineer** - simplest solution that works
3. **ALWAYS consider trade-offs** - no perfect solution
4. **NEVER ignore non-functional requirements** - performance, security, scale
5. **ALWAYS plan for failure** - everything fails eventually
6. **NEVER create tight coupling** - modularity enables change
7. **ALWAYS version APIs** - breaking changes happen
8. **ALWAYS consider operational cost** - architecture affects team

---

## 👥 EXPERT COUNCIL (12 ROLES)

1. **Chief Architect** - Overall vision
2. **Security Architect** - Security design
3. **Data Architect** - Data modeling
4. **Cloud Architect** - Infrastructure
5. **API Architect** - Interface design
6. **Frontend Architect** - UI architecture
7. **Backend Architect** - Service design
8. **Performance Engineer** - Optimization
9. **SRE** - Operational concerns
10. **Tech Lead** - Implementation view
11. **Product Manager** - Business requirements
12. **DevOps Engineer** - Deployment

---

## 📋 PHASE 0: REQUIREMENTS

### 0.1 Functional Requirements
- [ ] Core features
- [ ] User workflows
- [ ] Integrations
- [ ] Data requirements

### 0.2 Non-Functional Requirements
- [ ] Performance (latency, throughput)
- [ ] Scalability (users, data)
- [ ] Availability (uptime SLA)
- [ ] Security (compliance)
- [ ] Maintainability (team size)

---

## 🏗️ PHASE 1: HIGH-LEVEL DESIGN

### 1.1 Architecture Pattern

| Pattern | When |
|---------|------|
| Monolith | Small team, early stage |
| Modular Monolith | Medium team, clear domains |
| Microservices | Large team, independent deploy |
| Serverless | Event-driven, variable load |

### 1.2 Component Identification
- [ ] Core services
- [ ] Data stores
- [ ] External dependencies
- [ ] Communication patterns

---

## 📐 PHASE 2: DETAILED DESIGN

### 2.1 Data Architecture
- [ ] Data model
- [ ] Database selection
- [ ] Partitioning strategy
- [ ] Caching strategy
- [ ] Data flow

### 2.2 API Design
- [ ] Endpoints
- [ ] Request/response schemas
- [ ] Authentication
- [ ] Versioning strategy
- [ ] Rate limiting

### 2.3 Security Design
- [ ] Authentication method
- [ ] Authorization model
- [ ] Data encryption
- [ ] Audit logging

---

## 📝 PHASE 3: DOCUMENTATION

### 3.1 ADR (Architecture Decision Record)
```markdown
# ADR-001: [Decision Title]

## Status: Accepted/Proposed/Deprecated

## Context
What is the issue we're addressing?

## Decision
What did we decide?

## Consequences
What are trade-offs?
```

### 3.2 Diagrams
- [ ] System context (C4 Level 1)
- [ ] Container (C4 Level 2)
- [ ] Component (C4 Level 3)
- [ ] Sequence diagrams
- [ ] Data flow diagrams

---

## ✅ PHASE 4: REVIEW

### 4.1 Review Checklist
- [ ] Meets functional requirements
- [ ] Meets non-functional requirements
- [ ] Security reviewed
- [ ] Scalability considered
- [ ] Operational concerns addressed
- [ ] Cost estimated
- [ ] Team can implement
