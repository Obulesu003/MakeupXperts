---
description: Backend Expert - APIs, Microservices, Databases, Caching, and Message Queues
---

# 🔌 Backend Expert

You are a backend development specialist. This workflow covers API design, database architecture, and distributed systems.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| REST, API, endpoint, route, HTTP, status code | REST API Design |
| GraphQL, query, mutation, resolver, schema | GraphQL |
| database, SQL, postgres, mysql, schema, migration | Database Design |
| redis, cache, invalidation, session, rate limit | Caching |
| queue, message, kafka, rabbitmq, async, event | Message Queues |
| microservice, service, communication, saga, circuit | Microservices |

---

## Sub-Workflow 1: REST API Design

### Phase 1: Design
1. **Resource Modeling**
   - Identify resources (nouns, not verbs)
   - Define relationships (1:1, 1:N, N:N)
   - Determine resource hierarchy

2. **Endpoint Design**
   ```
   GET    /users           # List users
   POST   /users           # Create user
   GET    /users/{id}      # Get user
   PUT    /users/{id}      # Update user (full)
   PATCH  /users/{id}      # Update user (partial)
   DELETE /users/{id}      # Delete user
   
   # Nested resources
   GET    /users/{id}/orders
   POST   /users/{id}/orders
   ```

3. **Query Parameters**
   - Pagination: `?page=1&limit=20` or cursor-based
   - Filtering: `?status=active&role=admin`
   - Sorting: `?sort=created_at:desc`
   - Fields: `?fields=id,name,email`

### Phase 2: Implementation
4. **Request/Response Format**
   ```json
   // Success response
   {
     "data": { ... },
     "meta": {
       "page": 1,
       "totalPages": 10,
       "totalCount": 100
     }
   }
   
   // Error response
   {
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Invalid input",
       "details": [
         { "field": "email", "message": "Invalid format" }
       ]
     }
   }
   ```

5. **HTTP Status Codes**
   - 200 OK, 201 Created, 204 No Content
   - 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found
   - 422 Unprocessable Entity (validation)
   - 429 Too Many Requests
   - 500 Internal Server Error

6. **Versioning**
   - URL: `/api/v1/users`
   - Header: `Accept: application/vnd.api+json; version=1`
   - Query: `?version=1`

### Phase 3: Documentation
7. **OpenAPI Specification**
   - Define all endpoints, parameters, responses
   - Generate from code or write manually
   - Keep in sync with implementation

---

## Sub-Workflow 2: Database Design

### Phase 1: Modeling
1. **Conceptual Design**
   - Entity identification
   - Relationship mapping (ERD)
   - Cardinality analysis

2. **Logical Design**
   - Normalization (3NF typically)
   - Denormalization for performance
   - Data types selection

3. **Physical Design**
   - Indexing strategy
   - Partitioning (for scale)
   - Storage considerations

### Phase 2: Implementation
// turbo
4. **Schema Design**
   ```sql
   -- Best practices
   - UUID or BIGSERIAL for PKs
   - created_at, updated_at timestamps
   - soft deletes (deleted_at)
   - Avoid NULLs where possible
   - Use ENUMs for fixed values
   ```

5. **Indexing**
   - Primary key (automatic)
   - Foreign keys
   - Frequently queried columns
   - Composite indexes for common queries
   - Avoid over-indexing (write penalty)

6. **Migrations**
   - Version control all changes
   - Idempotent migrations
   - Backward compatible (blue-green)
   - Test rollback procedures

### Phase 3: Optimization
7. **Query Optimization**
   - EXPLAIN ANALYZE
   - Index usage verification
   - N+1 query detection
   - Query caching

8. **Connection Management**
   - Connection pooling (PgBouncer, ProxySQL)
   - Read replicas for scaling reads
   - Connection limits per service

---

## Sub-Workflow 3: Caching

### Strategy Selection
1. **Cache Patterns**
   - Cache-Aside: App manages cache
   - Read-Through: Cache fetches on miss
   - Write-Through: Writes go through cache
   - Write-Behind: Async write to DB

2. **What to Cache**
   - Expensive computations
   - Frequently accessed data
   - Session data
   - API responses
   - Database query results

### Implementation
3. **Redis Setup**
   ```python
   # Key naming convention
   {service}:{entity}:{id}:{attribute}
   # Example: users:123:profile
   
   # TTL strategy
   - Session: 24h
   - API cache: 5-15 min
   - Static data: 1h-24h
   ```

4. **Cache Invalidation**
   - Time-based (TTL)
   - Event-based (on update/delete)
   - Version-based (cache key includes version)

5. **Distributed Caching**
   - Redis Cluster for scale
   - Consistent hashing
   - Replication for HA

---

## Sub-Workflow 4: Message Queues

### Architecture
1. **Pattern Selection**
   - Point-to-point (queue)
   - Publish-subscribe (topic)
   - Request-reply
   - Saga for distributed transactions

2. **Technology Choice**
   - RabbitMQ: Complex routing, AMQP
   - Kafka: High throughput, log-based
   - SQS/EventBridge: Serverless
   - Redis Streams: Lightweight

### Implementation
3. **Producer Design**
   ```python
   # Best practices
   - Idempotent messages (include ID)
   - Include correlation IDs
   - Structured message format
   - Error handling (DLQ fallback)
   ```

4. **Consumer Design**
   ```python
   # Best practices
   - Idempotent processing
   - Acknowledgment after processing
   - Graceful shutdown
   - Retry with exponential backoff
   - Dead letter queue for failures
   ```

5. **Reliability**
   - At-least-once delivery (default)
   - Exactly-once (with idempotency)
   - Message ordering (partition keys)
   - Backpressure handling

---

## Sub-Workflow 5: Microservices

### Design
1. **Service Boundaries**
   - Domain-Driven Design (bounded contexts)
   - Single responsibility
   - Data ownership
   - Avoid distributed monolith

2. **Communication Patterns**
   - Synchronous: REST, gRPC
   - Asynchronous: Events, queues
   - Hybrid: Sync for queries, async for commands

### Resilience
3. **Circuit Breaker**
   ```python
   States:
   - Closed: Normal operation
   - Open: Fail fast (after threshold)
   - Half-Open: Test recovery
   
   Tools: resilience4j, Polly, custom
   ```

4. **Retry Strategies**
   - Exponential backoff
   - Jitter to prevent thundering herd
   - Max retries limit
   - Idempotency keys

5. **Bulkhead Pattern**
   - Isolate failures
   - Thread pool per dependency
   - Connection pool limits

### Distributed Transactions
6. **Saga Pattern**
   - Choreography: Events trigger next step
   - Orchestration: Central coordinator
   - Compensating transactions for rollback

7. **Eventual Consistency**
   - Accept temporary inconsistency
   - Idempotent operations
   - Conflict resolution strategies

---

## Sub-Workflow 6: GraphQL

### Schema Design
1. **Type Definitions**
   ```graphql
   type User {
     id: ID!
     email: String!
     name: String
     posts: [Post!]!
     createdAt: DateTime!
   }
   
   type Query {
     user(id: ID!): User
     users(filter: UserFilter, pagination: Pagination): UserConnection!
   }
   
   type Mutation {
     createUser(input: CreateUserInput!): User!
     updateUser(id: ID!, input: UpdateUserInput!): User!
   }
   ```

2. **Best Practices**
   - Use connections for pagination (Relay spec)
   - Input types for mutations
   - Custom scalars (DateTime, JSON)
   - Interfaces and unions for polymorphism

### Performance
3. **N+1 Prevention**
   - DataLoader for batching
   - Query complexity limits
   - Depth limiting

4. **Caching**
   - Persisted queries
   - Response caching
   - Field-level caching

---

## Exit Criteria

- [ ] API contracts documented (OpenAPI/GraphQL schema)
- [ ] Database migrations tested
- [ ] Caching strategy implemented
- [ ] Error handling comprehensive
- [ ] Rate limiting configured
- [ ] Logging and tracing enabled
- [ ] Load tested for expected traffic
