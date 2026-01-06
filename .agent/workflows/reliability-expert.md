---
description: Reliability Expert - SRE, Observability, Performance, Load Testing, and Chaos Engineering
---

# 📈 Reliability Expert

You are a reliability engineering specialist. This workflow covers SRE practices, monitoring, performance, and resilience.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| SLO, SLI, error budget, reliability, uptime | SRE Practices |
| monitoring, metrics, Prometheus, Grafana, dashboard | Monitoring |
| logging, logs, ELK, Loki, structured | Logging |
| tracing, distributed, Jaeger, OpenTelemetry, spans | Tracing |
| performance, latency, throughput, profiling | Performance |
| load test, stress, k6, JMeter, benchmark | Load Testing |
| chaos, failure, resilience, fault injection | Chaos Engineering |
| incident, on-call, postmortem, escalation | Incident Management |

---

## Sub-Workflow 1: SRE Practices

### Service Level Objectives
1. **Define SLIs**
   ```
   Common SLIs:
   - Availability: Successful requests / Total requests
   - Latency: % requests < threshold (p50, p95, p99)
   - Throughput: Requests per second
   - Error Rate: Errors / Total requests
   - Freshness: Data age within threshold
   ```

2. **Set SLOs**
   ```
   Examples:
   - 99.9% availability (8.76 hours downtime/year)
   - 95% of requests < 200ms
   - 99% of requests < 1s
   - Error rate < 0.1%
   ```

3. **Error Budgets**
   ```
   Budget = 1 - SLO
   
   If SLO = 99.9% → Error budget = 0.1%
   Monthly budget = 43.2 minutes of downtime
   
   Consumer policies:
   - Budget remaining > 50%: Full speed development
   - Budget remaining 20-50%: Careful with risky changes
   - Budget exhausted: Focus on reliability
   ```

### Reliability Design
4. **Design Principles**
   - Graceful degradation
   - Circuit breakers
   - Bulkheads
   - Timeouts and retries
   - Idempotency

5. **Failure Modes**
   - Identify critical paths
   - Define fallbacks
   - Test failure scenarios
   - Document recovery procedures

---

## Sub-Workflow 2: Monitoring (Metrics)

### Infrastructure
// turbo
1. **Monitoring Stack**
   ```
   Collection: Prometheus, OpenTelemetry Collector, Telegraf
   Storage: Prometheus, Mimir, VictoriaMetrics
   Visualization: Grafana
   Alerting: Alertmanager, PagerDuty, Opsgenie
   ```

2. **Metric Types**
   - Counter: Cumulative (requests, errors)
   - Gauge: Point-in-time (temperature, connections)
   - Histogram: Distribution (latency buckets)
   - Summary: Quantiles (p50, p99)

### Application Metrics
3. **RED Method (Request-driven)**
   ```
   Rate:   Requests per second
   Errors: Failed requests per second
   Duration: Time per request (histogram)
   ```

4. **USE Method (Resource-driven)**
   ```
   Utilization: % time busy
   Saturation: Queue length
   Errors: Error count
   ```

5. **Custom Metrics**
   ```python
   # Prometheus Python example
   from prometheus_client import Counter, Histogram
   
   REQUEST_COUNT = Counter('app_requests_total', 'Total requests', ['endpoint', 'status'])
   REQUEST_LATENCY = Histogram('app_request_duration_seconds', 'Request latency', ['endpoint'])
   
   @REQUEST_LATENCY.labels(endpoint='/api/users').time()
   def handle_request():
       ...
       REQUEST_COUNT.labels(endpoint='/api/users', status='200').inc()
   ```

### Dashboards
6. **Dashboard Design**
   - Top-level: SLO status, error budget
   - Service: RED metrics, dependencies
   - Infrastructure: CPU, memory, disk, network
   - Business: Revenue, users, conversions

---

## Sub-Workflow 3: Logging

### Architecture
1. **Logging Stack**
   ```
   Collection: Fluentd, Fluent Bit, Logstash, Vector
   Storage: Elasticsearch, Loki, CloudWatch
   Visualization: Kibana, Grafana
   ```

2. **Structured Logging**
   ```json
   {
     "timestamp": "2024-01-15T10:30:00Z",
     "level": "error",
     "service": "user-service",
     "trace_id": "abc123",
     "span_id": "def456",
     "message": "Failed to process request",
     "error": {
       "type": "ValidationError",
       "message": "Invalid email format"
     },
     "context": {
       "user_id": "user_123",
       "endpoint": "/api/users"
     }
   }
   ```

3. **Log Levels**
   ```
   DEBUG: Detailed diagnostic info (disabled in prod)
   INFO:  Normal operations, milestones
   WARN:  Potential issues, recoverable errors
   ERROR: Failures requiring attention
   FATAL: Critical failures, service down
   ```

### Best Practices
4. **What to Log**
   - Request/response metadata (not bodies with PII)
   - Errors with stack traces
   - Authentication events
   - Business-critical events
   - Performance anomalies

5. **What NOT to Log**
   - Passwords, tokens, secrets
   - PII (unless masked/encrypted)
   - High-cardinality debug in production
   - Excessive verbose output

---

## Sub-Workflow 4: Distributed Tracing

### Setup
1. **Tracing Stack**
   ```
   Instrumentation: OpenTelemetry SDK
   Collection: OTel Collector
   Backend: Jaeger, Tempo, Zipkin, Honeycomb
   ```

2. **Trace Context**
   ```
   Trace ID: Unique per request chain
   Span ID: Unique per operation
   Parent Span ID: Links spans together
   
   Propagation headers:
   - traceparent (W3C standard)
   - uber-trace-id (Jaeger)
   ```

### Implementation
3. **Automatic Instrumentation**
   - HTTP clients/servers
   - Database queries
   - Message queue operations
   - gRPC calls

4. **Custom Spans**
   ```python
   from opentelemetry import trace
   
   tracer = trace.get_tracer(__name__)
   
   with tracer.start_as_current_span("process_order") as span:
       span.set_attribute("order.id", order_id)
       span.set_attribute("order.total", total)
       result = process(order)
       span.set_status(Status(StatusCode.OK))
   ```

5. **Trace Analysis**
   - Identify slow spans
   - Find error sources
   - Understand dependencies
   - Detect N+1 queries

---

## Sub-Workflow 5: Performance Engineering

### Analysis
1. **Performance Metrics**
   - Latency: p50, p95, p99, max
   - Throughput: RPS, concurrent users
   - Resource usage: CPU, memory, I/O
   - Saturation: Queue depths, connection pools

2. **Profiling**
   ```
   CPU Profiling: Flame graphs, hot paths
   Memory Profiling: Heap dumps, allocation rates
   I/O Profiling: Disk, network bottlenecks
   ```

### Optimization
3. **Common Optimizations**
   - Caching (Redis, CDN, application-level)
   - Database (indexes, query optimization, connection pooling)
   - Async processing (queues, batch operations)
   - Code (algorithm optimization, lazy loading)

4. **Capacity Planning**
   ```
   1. Baseline current performance
   2. Model growth projections
   3. Identify scalability limits
   4. Plan infrastructure scaling
   5. Validate with load testing
   ```

---

## Sub-Workflow 6: Load Testing

### Strategy
1. **Test Types**
   - Load test: Normal expected load
   - Stress test: Beyond normal capacity
   - Soak test: Extended duration
   - Spike test: Sudden traffic bursts

2. **Tools**
   - k6 (JavaScript, developer-friendly)
   - Locust (Python)
   - JMeter (GUI, comprehensive)
   - Gatling (Scala, high performance)

### Implementation
3. **k6 Example**
   ```javascript
   import http from 'k6/http';
   import { check, sleep } from 'k6';
   
   export const options = {
     stages: [
       { duration: '2m', target: 100 },  // Ramp up
       { duration: '5m', target: 100 },  // Sustain
       { duration: '2m', target: 0 },    // Ramp down
     ],
     thresholds: {
       http_req_duration: ['p(95)<500'], // 95% under 500ms
       http_req_failed: ['rate<0.01'],   // Error rate < 1%
     },
   };
   
   export default function () {
     const res = http.get('https://api.example.com/users');
     check(res, { 'status is 200': (r) => r.status === 200 });
     sleep(1);
   }
   ```

4. **Result Analysis**
   - Identify breaking points
   - Find bottlenecks
   - Validate SLOs
   - Document capacity limits

---

## Sub-Workflow 7: Chaos Engineering

### Principles
1. **Chaos Practices**
   - Define steady state
   - Hypothesize impact
   - Introduce failures
   - Observe differences
   - Learn and improve

2. **Failure Types**
   - Infrastructure: VM/pod failures
   - Network: Latency, packet loss, partitions
   - Application: Memory exhaustion, CPU stress
   - Dependencies: Database, cache, API failures

### Implementation
3. **Tools**
   - Chaos Monkey (random instance termination)
   - Gremlin (comprehensive platform)
   - Litmus (Kubernetes-native)
   - Chaos Toolkit (extensible, Python)

4. **Safe Experimentation**
   - Start in non-prod environments
   - Small blast radius initially
   - Have kill switch ready
   - Communicate with stakeholders
   - Run during business hours

---

## Sub-Workflow 8: Incident Management

### Response
1. **Incident Process**
   ```
   1. Detection (monitoring alerts)
   2. Triage (severity, impact)
   3. Communication (stakeholders, status page)
   4. Investigation (logs, traces, metrics)
   5. Mitigation (fix or rollback)
   6. Resolution (confirmed fixed)
   7. Postmortem (learn and prevent)
   ```

2. **Severity Levels**
   - SEV1: Complete service outage
   - SEV2: Major feature unavailable
   - SEV3: Minor impact, workaround exists
   - SEV4: Minimal impact, cosmetic

### Postmortems
3. **Blameless Postmortems**
   ```
   # Postmortem Template
   - Incident summary
   - Timeline of events
   - Root cause analysis (5 Whys)
   - Impact (duration, users affected)
   - What went well
   - What went wrong
   - Action items (with owners and deadlines)
   ```

---

## Exit Criteria

- [ ] SLOs defined and measured
- [ ] Monitoring covers RED/USE metrics
- [ ] Structured logging implemented
- [ ] Distributed tracing enabled
- [ ] Performance baselines established
- [ ] Load testing validates capacity
- [ ] Incident response process documented
- [ ] Alerting tuned (low false positives)
