# Architecture Patterns Skill

Reference this skill when reviewing or creating system architecture.

## ADR Template (Architecture Decision Record)

```markdown
# ADR-NNN: [Title]

## Status
Proposed | Accepted | Deprecated | Superseded by ADR-XXX

## Context
[What is the issue that we're seeing that is motivating this decision?]

## Decision
[What is the change that we're proposing?]

## Consequences

### Positive
- [Benefit 1]
- [Benefit 2]

### Negative
- [Drawback 1]
- [Drawback 2]

### Neutral
- [Trade-off]

## Alternatives Considered

### Option A: [Name]
[Description]
Rejected because: [Reason]

### Option B: [Name]
[Description]
Rejected because: [Reason]
```

## Common Architecture Patterns

### Layered Architecture
```
┌─────────────────────────┐
│    Presentation Layer   │  UI Components, Pages
├─────────────────────────┤
│    Application Layer    │  API Routes, Use Cases
├─────────────────────────┤
│      Domain Layer       │  Business Logic, Entities
├─────────────────────────┤
│   Infrastructure Layer  │  Database, External APIs
└─────────────────────────┘
```

### MVC (Model-View-Controller)
```
User → Controller → Model
              ↓
         View ← Model
```

### Repository Pattern
```typescript
// Abstract data access from business logic
interface BookingRepository {
  findById(id: string): Promise<Booking>;
  create(data: CreateBooking): Promise<Booking>;
  update(id: string, data: UpdateBooking): Promise<Booking>;
}
```

### Service Pattern
```typescript
// Encapsulate business logic
class BookingService {
  constructor(private repo: BookingRepository) {}
  
  async createBooking(data: CreateBookingDTO): Promise<Booking> {
    // Validation, business rules, etc.
    return this.repo.create(data);
  }
}
```

## Anti-Patterns to Detect

| Anti-Pattern | Signs | Fix |
|--------------|-------|-----|
| **Big Ball of Mud** | No clear structure, everything depends on everything | Introduce layers, modules |
| **God Module** | One file/class does everything | Split by responsibility |
| **Circular Dependencies** | A imports B, B imports A | Extract shared code to third module |
| **Leaky Abstraction** | Implementation details exposed | Add proper abstraction layer |
| **Spaghetti Code** | Unclear control flow | Refactor with clear patterns |
| **Golden Hammer** | Using one solution for all problems | Choose right tool for job |

## Quality Attributes

Balance these when making architectural decisions:

| Attribute | Description | Trade-offs |
|-----------|-------------|------------|
| **Scalability** | Handle growth | Complexity |
| **Performance** | Speed | Maintainability |
| **Security** | Protection | Usability |
| **Maintainability** | Easy to change | Initial development time |
| **Testability** | Easy to test | Sometimes performance |
| **Availability** | Uptime | Cost |

## System Diagram Templates

### Mermaid - Component Diagram
```mermaid
graph TB
    subgraph "Frontend"
        A[Next.js App]
    end
    subgraph "Backend"
        B[API Routes]
        C[Services]
        D[Database]
    end
    A --> B
    B --> C
    C --> D
```

### Mermaid - Sequence Diagram
```mermaid
sequenceDiagram
    User->>+Frontend: Click Book
    Frontend->>+API: POST /booking
    API->>+DB: Create Booking
    DB-->>-API: Booking Created
    API-->>-Frontend: 201 Created
    Frontend-->>-User: Show Confirmation
```

## Module Boundaries

Good module boundaries:
- [ ] Low coupling (few dependencies between modules)
- [ ] High cohesion (related things together)
- [ ] Clear interfaces (what goes in/out)
- [ ] Single responsibility
- [ ] Testable in isolation
