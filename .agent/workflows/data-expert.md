---
description: Data Engineering Expert - Pipelines, warehousing, streaming, quality, and data modeling
---

# 📊 EXHAUSTIVE DATA ENGINEERING WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** implementation and review of data systems, examining **every single aspect** of pipelines, modeling, quality, streaming, and data lakes.

**Expected Duration:** 4-12 hours per pipeline/system
**Output:** Production-ready, tested, documented data infrastructure

---

## 🎯 ABSOLUTE RULES FOR DATA ENGINEERING

1. **NEVER trust source data** - validate every field, every row
2. **ALWAYS be idempotent** - reruns should NOT corrupt or duplicate
3. **ALWAYS validate before AND after** - check at every stage
4. **NEVER ignore late-arriving data** - plan for it, handle it
5. **ALWAYS use transactions** - partial loads are data corruption
6. **NEVER skip data quality gates** - bad data propagates exponentially
7. **ALWAYS document lineage** - every field must trace to source
8. **NEVER allow unbounded queries** - paginate, partition, limit
9. **ALWAYS monitor freshness** - stale data is often worse than no data
10. **NEVER hardcode credentials** - environment variables, secret managers

---

## 👥 EXPERT COUNCIL (16 ROLES)

Simulate review from ALL of these perspectives:

### Data Architecture
1. **Chief Data Architect** - Overall data strategy, standards
2. **Data Modeler** - Dimensional modeling, normalization, schema design
3. **Analytics Engineer** - dbt, metrics layer, semantic models
4. **Database Administrator** - Query performance, indexes, tuning

### Pipeline Engineering
5. **Principal Data Engineer** - Pipeline architecture, patterns
6. **Streaming Engineer** - Kafka, real-time, event processing
7. **ETL/ELT Developer** - Extraction, transformation, loading
8. **Orchestration Expert** - Airflow, Dagster, scheduling, dependencies

### Quality & Governance
9. **Data Quality Engineer** - Validation, anomaly detection, SLAs
10. **Data Governance Lead** - Catalog, lineage, policies, stewardship
11. **Compliance Officer** - PII, GDPR, CCPA, retention, audit
12. **Security Engineer** - Encryption, access control, masking

### Operations & Analysis
13. **DataOps/SRE** - Monitoring, alerting, incident response
14. **Performance Engineer** - Query optimization, partitioning
15. **Data Analyst** - End-user perspective, query patterns
16. **ML Engineer** - Feature engineering, data for models

---

## 📋 PHASE 0: DEEP RECONNAISSANCE

### 0.1 Understand Data Requirements Completely
- [ ] What EXACT business question does this answer?
- [ ] Who are ALL the consumers (analysts, dashboards, ML, apps)?
- [ ] What is the required DATA FRESHNESS (real-time, hourly, daily)?
- [ ] What is the SLA for data availability?
- [ ] What is the expected data VOLUME (rows, GB)?
- [ ] What is the data VELOCITY (events/second, files/day)?
- [ ] What is the data VARIETY (structured, semi, unstructured)?
- [ ] What is the RETENTION requirement?

### 0.2 Source System Deep Analysis

**For EVERY Source:**
- [ ] System name and owner
- [ ] Access method (API, database, file, stream)
- [ ] Authentication mechanism
- [ ] Rate limits / quotas
- [ ] Availability windows
- [ ] Data format (JSON, CSV, Parquet, etc.)
- [ ] Schema documentation (if any)
- [ ] Change data capture availability?
- [ ] Historical backfill possible?

### 0.3 Data Profiling EXHAUSTIVE

**For EVERY Source Table/File:**
- [ ] Row count
- [ ] Column count and types
- [ ] Null percentage per column
- [ ] Cardinality (distinct values) per column
- [ ] Min/max/avg for numeric columns
- [ ] Min/max length for string columns
- [ ] Date ranges
- [ ] Anomalies and outliers
- [ ] Duplicate detection
- [ ] Encoding issues

---

## 🔄 PHASE 1: ETL/ELT PIPELINE DESIGN (EXHAUSTIVE)

### 1.1 Load Pattern Selection

| Pattern | When | Implementation | Pros | Cons |
|---------|------|----------------|------|------|
| **Full Refresh** | Small tables (<1M rows) | TRUNCATE + INSERT | Simple | Slow for large |
| **Incremental** | Large, has watermark | WHERE updated_at > last_run | Efficient | Needs watermark |
| **CDC** | Real-time, low latency | Debezium, DMS | Near real-time | Infrastructure |
| **Merge/Upsert** | Updates + inserts | MERGE ON key | Handles both | Complex |
| **Append-only** | Event/log data | INSERT only | Simple | No updates |

### 1.2 Extraction DEEP Checklist

**Database Extraction:**
- [ ] Connection pooling configured
- [ ] Query timeout set (never hang forever)
- [ ] Read replica used (not production master!)
- [ ] Pagination: LIMIT/OFFSET for small, cursor for large
- [ ] Column selection (NEVER SELECT * in production)
- [ ] Timezone handling explicit
- [ ] Character encoding handled
- [ ] NULL handling documented
- [ ] Retry logic with backoff
- [ ] Connection error handling
- [ ] Credential rotation supported

**API Extraction:**
- [ ] Rate limiting with token bucket/backoff
- [ ] Pagination: offset, cursor, or token-based
- [ ] Response schema validation
- [ ] Error code handling (4xx, 5xx)
- [ ] Timeout configuration
- [ ] Retry logic (which errors to retry?)
- [ ] Authentication (API key, OAuth, JWT)
- [ ] Credential rotation
- [ ] Response caching (if appropriate)
- [ ] Compression enabled

**File Extraction:**
- [ ] Format detection (CSV, JSON, Parquet, Avro, XML)
- [ ] Encoding detection/handling (UTF-8, Latin-1, etc.)
- [ ] Compression (gzip, snappy, lz4, zstd)
- [ ] File discovery pattern (glob, S3 prefix, partitions)
- [ ] File size limits (split large files)
- [ ] Duplicate file detection
- [ ] Corrupt file handling
- [ ] Empty file handling
- [ ] Schema inference vs explicit
- [ ] Header row handling (CSV)

### 1.3 Transformation EXHAUSTIVE Checklist

**Data Cleansing - For EVERY Column:**
- [ ] Null handling strategy:
  - [ ] Keep as null
  - [ ] Replace with default
  - [ ] Replace with computed value
  - [ ] Drop row
- [ ] Duplicate handling:
  - [ ] Drop duplicates
  - [ ] Keep first/last
  - [ ] Merge duplicates
- [ ] Type casting rules:
  - [ ] String to number (handle non-numeric)
  - [ ] String to date (handle invalid dates)
  - [ ] Number precision (decimal vs float!)
- [ ] Text standardization:
  - [ ] Trim whitespace
  - [ ] Case normalization (lower, upper, title)
  - [ ] Unicode normalization (NFC, NFD)
  - [ ] Invalid character handling
- [ ] Date/time handling:
  - [ ] Timezone conversion
  - [ ] Format parsing
  - [ ] Invalid date handling
  - [ ] Future date validation

**Business Logic - Document and Test:**
- [ ] All calculations documented with formulas
- [ ] All aggregations specify:
  - [ ] Grouping columns
  - [ ] Aggregation functions
  - [ ] NULL handling in aggregations
- [ ] All joins specify:
  - [ ] Join type (inner, left, full, anti)
  - [ ] Join keys
  - [ ] NULL handling in joins
  - [ ] Fanout detection (1:N creating more rows)
- [ ] All filters documented
- [ ] Edge cases:
  - [ ] Division by zero
  - [ ] Empty strings vs NULLs
  - [ ] Negative numbers
  - [ ] Overflow/underflow

**Quality Checks in Transformation:**
- [ ] NOT NULL on required columns
- [ ] Data type validation
- [ ] Value range validation
- [ ] Format validation (email, phone, etc.)
- [ ] Referential integrity check
- [ ] Business rule validation
- [ ] Row count validation (expected vs actual)

### 1.4 Loading DEEP Checklist

**Load Strategies by Scenario:**
| Scenario | Strategy | SQL Pattern |
|----------|----------|-------------|
| Event data, logs | Append | INSERT INTO ... SELECT |
| Dimension updates | Upsert | MERGE ON key WHEN MATCHED THEN UPDATE |
| Date-partitioned facts | Replace partition | DELETE partition + INSERT |
| Small reference data | Full replace | TRUNCATE + INSERT |
| Large slowly changing | SCD Type 2 | Insert new row, end-date old |

**Load Best Practices:**
- [ ] Transaction wrapping (all or nothing)
- [ ] Batch sizing (not row-by-row!)
- [ ] Index management:
  - [ ] Drop indexes before bulk load
  - [ ] Rebuild indexes after load
- [ ] Constraint handling:
  - [ ] Deferred constraints if needed
  - [ ] Violation logging
- [ ] Error handling:
  - [ ] Rollback on failure
  - [ ] Detailed error logging
  - [ ] Partial success handling
- [ ] Post-load validation:
  - [ ] Row count match
  - [ ] Checksum validation
  - [ ] Sample data verification

### 1.5 Orchestration EXHAUSTIVE Checklist

**DAG Design:**
- [ ] Clear task dependencies
- [ ] No circular dependencies
- [ ] Parallel tasks where independent
- [ ] Task groups for logical organization
- [ ] Atomic tasks (one thing per task)
- [ ] Idempotent tasks (rerunnable)

**Task Configuration:**
- [ ] Retry policy:
  - [ ] retries: 3
  - [ ] retry_delay: exponential backoff
  - [ ] retry_exponential_backoff: True
- [ ] Timeout (execution_timeout)
- [ ] Pool assignment (limit concurrency)
- [ ] Priority weight
- [ ] Trigger rules (all_success, one_success, none_failed)

**Scheduling:**
- [ ] Schedule interval matches SLA
- [ ] Start date correct
- [ ] Catchup enabled/disabled (depends on use case)
- [ ] Backfill strategy documented
- [ ] Time zone explicit
- [ ] Data interval vs execution date understood

**Failure Handling:**
- [ ] On failure callback
- [ ] Alert to on-call
- [ ] SLA breach notification
- [ ] Automatic retry before alert
- [ ] Dependency failure propagation

**Variables and Connections:**
- [ ] Secrets in Connections (not DAG code!)
- [ ] Environment variables for env-specific config
- [ ] No hardcoded credentials
- [ ] Connection failover configured

---

## 🏛️ PHASE 2: DATA MODELING (EXHAUSTIVE)

### 2.1 Modeling Approach Deep Selection

| Approach | When | Characteristics | Trade-offs |
|----------|------|-----------------|------------|
| **Kimball Star** | BI, dashboards | Facts + dimensions, denormalized | Query speed > storage |
| **Data Vault** | Enterprise, audit | Hubs, links, satellites | Flexibility > simplicity |
| **One Big Table** | ML, simple analytics | Single wide table | Speed > normalization |
| **Inmon 3NF** | Enterprise, normalized | Third normal form | Consistency > query speed |
| **Activity Schema** | Event-centric | Actions, entities, relationships | Time-series > dimensions |

### 2.2 Fact Table EXHAUSTIVE Checklist

**Grain Definition (CRITICAL):**
- [ ] Grain statement written: "One row represents..."
- [ ] Grain is at the atomic level needed
- [ ] Grain is consistent across all rows
- [ ] Grain cannot be further decomposed for use cases
- [ ] Example rows provided

**Measure Types:**
| Type | Description | Example | SUM() Works? |
|------|-------------|---------|--------------|
| Additive | True measures | Revenue, quantity | ✅ All dims |
| Semi-additive | Point-in-time | Account balance | ❌ Not across time |
| Non-additive | Ratios, percentages | Conversion rate | ❌ Never |

**Fact Table Checklist:**
- [ ] Surrogate key (generated)
- [ ] Business date key (event date)
- [ ] Foreign keys to ALL dimensions
- [ ] Degenerate dimensions (e.g., order ID)
- [ ] Measures are numeric
- [ ] Audit columns (loaded_at, source_file)
- [ ] Partitioned by date
- [ ] Clustered by common filter columns

### 2.3 Dimension Table EXHAUSTIVE Checklist

**Dimension Design:**
- [ ] Surrogate key (generated, never exposed)
- [ ] Natural/business key (from source)
- [ ] All descriptive attributes included
- [ ] Hierarchies flattened (category > subcategory > product)
- [ ] Display-friendly labels
- [ ] No unnecessary normalization

**SCD (Slowly Changing Dimension) Deep Guide:**

| Type | History | Implementation | Columns Needed |
|------|---------|----------------|----------------|
| Type 0 | Never changes | no updates | - |
| Type 1 | No history | Overwrite | - |
| Type 2 | Full history | New row + versioning | valid_from, valid_to, is_current |
| Type 3 | Limited | Previous value column | current_value, previous_value |
| Type 4 | Separate history | Current + history tables | - |
| Type 6 | Hybrid 1+2+3 | All techniques | All columns |

**SCD Type 2 Checklist:**
- [ ] Surrogate key for versioning
- [ ] Natural key for business identification
- [ ] valid_from timestamp (NOT NULL)
- [ ] valid_to timestamp (NULL for current)
- [ ] is_current boolean flag
- [ ] On update: End-date old row, insert new row
- [ ] Query filter: `WHERE is_current = true`
- [ ] Point-in-time query: `WHERE valid_from <= @date AND (valid_to > @date OR valid_to IS NULL)`

### 2.4 dbt Project EXHAUSTIVE Checklist

**Project Structure:**
```
dbt_project/
├── models/
│   ├── staging/           # 1:1 with source, light clean
│   │   └── stg_[source]__[entity].sql
│   ├── intermediate/      # Business logic, joins
│   │   └── int_[subject]__[verb].sql
│   ├── marts/            # Final consumption
│   │   ├── core/        # Facts and dimensions
│   │   ├── marketing/   # Domain-specific
│   │   └── finance/     # Domain-specific
│   └── metrics/         # Aggregated KPIs
├── seeds/               # Static data (CSV)
├── snapshots/           # SCD Type 2
├── tests/               # Custom tests
├── macros/              # Reusable SQL
└── dbt_project.yml
```

**Naming Conventions:**
| Layer | Pattern | Example |
|-------|---------|---------|
| Staging | `stg_[source]__[entity]` | `stg_stripe__payments` |
| Intermediate | `int_[subject]__[verb]` | `int_payments__joined` |
| Marts | `dim_[entity]` / `fct_[event]` | `dim_customers`, `fct_orders` |

**Staging Model Checklist:**
- [ ] One model per source table
- [ ] Uses `source('schema', 'table')`
- [ ] Only: rename, cast, convert timezone
- [ ] NO joins, NO business logic
- [ ] Materialized as `view` or `ephemeral`
- [ ] Source freshness configured

**Mart Model Checklist:**
- [ ] Materialized as `table` or `incremental`
- [ ] Partition and cluster configured
- [ ] Uses `ref()` for all model references
- [ ] Tests on all keys
- [ ] Documentation on all columns
- [ ] Description explains purpose

**Testing - For EVERY Model:**
| Test Type | What | dbt Syntax |
|-----------|------|------------|
| Unique | Primary key is unique | `unique` |
| Not null | Required columns | `not_null` |
| Accepted values | Enums, known values | `accepted_values: values: [...]` |
| Relationships | FK exists in parent | `relationships: to: ref('dim_x'), field: id` |
| Expression | Custom logic | `dbt_utils.expression_is_true` |

**Incremental Model Checklist:**
- [ ] `unique_key` defined
- [ ] `incremental_strategy` chosen (append, merge, delete+insert)
- [ ] `on_schema_change` handled (sync_all_columns, append_new_columns)
- [ ] Filter in `{% if is_incremental() %}` block
- [ ] Handle late-arriving data

---

## ✅ PHASE 3: DATA QUALITY (EXHAUSTIVE)

### 3.1 Quality Dimensions COMPLETE Reference

| Dimension | Definition | Example Check | Metric |
|-----------|------------|---------------|--------|
| **Completeness** | No unexpected NULLs | Required fields populated | % non-null |
| **Accuracy** | Values are correct | Amount matches invoice | % matching |
| **Consistency** | Same across systems | User count in A = B | % aligned |
| **Timeliness** | Data is fresh | Last update < 1 hour | Lag in minutes |
| **Uniqueness** | No duplicates | PK is unique | Duplicate % |
| **Validity** | Format is correct | Email matches regex | % valid format |
| **Integrity** | Relationships valid | FK exists in parent | Orphan count |

### 3.2 Quality Check Implementation DEEP

**Completeness Checks:**
```sql
-- Not null on required
SELECT COUNT(*) AS null_count 
FROM table 
WHERE required_column IS NULL;

-- Completeness percentage
SELECT 
  ROUND(100.0 * SUM(CASE WHEN email IS NOT NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS email_completeness
FROM users;
```

**Uniqueness Checks:**
```sql
-- Duplicate detection
SELECT key_column, COUNT(*) 
FROM table 
GROUP BY key_column 
HAVING COUNT(*) > 1;

-- Uniqueness percentage
SELECT 
  ROUND(100.0 * COUNT(DISTINCT id) / COUNT(id), 2) AS uniqueness_pct
FROM orders;
```

**Referential Integrity Checks:**
```sql
-- Orphan records
SELECT child.id 
FROM child_table child
LEFT JOIN parent_table parent ON child.parent_id = parent.id
WHERE parent.id IS NULL;
```

**Validity Checks:**
```sql
-- Email format
SELECT * FROM users 
WHERE email NOT LIKE '%_@_%.__%';

-- Date range
SELECT * FROM orders 
WHERE order_date > CURRENT_DATE;

-- Numeric range
SELECT * FROM transactions 
WHERE amount <= 0;
```

**Freshness Checks:**
```sql
-- Data staleness
SELECT 
  MAX(updated_at) AS last_update,
  EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - MAX(updated_at))) / 60 AS minutes_stale
FROM table;
```

### 3.3 Anomaly Detection DEEP Checklist

**Volume Anomalies:**
- [ ] Row count vs last run (>20% deviation = alert)
- [ ] Row count vs same day last week
- [ ] Row count vs 7-day average
- [ ] Zero rows = CRITICAL

**Distribution Anomalies:**
- [ ] Z-score outliers (|z| > 3)
- [ ] IQR outliers (< Q1-1.5*IQR or > Q3+1.5*IQR)
- [ ] Mean shift (significant change in average)
- [ ] Variance shift (significant change in spread)

**Schema Anomalies:**
- [ ] New columns detected
- [ ] Column type changed
- [ ] Column removed
- [ ] Column renamed

**Value Anomalies:**
- [ ] New enum values
- [ ] NULL rate spike
- [ ] Duplicate rate spike
- [ ] Format change

### 3.4 Great Expectations Setup Checklist

- [ ] Data source configured
- [ ] Expectation suite per critical dataset
- [ ] Expectations cover all quality dimensions
- [ ] Checkpoints in Airflow/dbt
- [ ] Data docs generated and published
- [ ] Slack/email alerts on failure
- [ ] Thresholds: warning vs failure

---

## 🌊 PHASE 4: STREAMING DATA (EXHAUSTIVE)

### 4.1 Streaming Requirements Deep Analysis

| Requirement | Questions | Impact |
|-------------|-----------|--------|
| **Latency** | Seconds? Minutes? | Architecture choice |
| **Ordering** | Strict? Per-key? None? | Partition strategy |
| **Delivery** | At-least-once? Exactly-once? | Consumer design |
| **Volume** | Events/second? Burst? | Scaling plan |
| **Schema** | Evolving? Versioned? | Registry needed |

### 4.2 Event Schema EXHAUSTIVE Design

**Event Envelope (Required Fields):**
```json
{
  "event_id": "evt_abc123",
  "event_type": "order.created",
  "event_version": "1.2",
  "source": "order-service",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "correlation_id": "req_xyz789",
  "trace_id": "trace_abc",
  "metadata": {
    "user_id": "usr_123",
    "tenant_id": "org_456",
    "region": "us-west-2"
  },
  "payload": {
    "order_id": "ord_abc",
    "total": 99.99
  }
}
```

**Schema Evolution Rules:**
| Change | Backward Compatible? | Action |
|--------|---------------------|--------|
| Add optional field | ✅ Yes | Safe |
| Add required field | ❌ No | Version bump |
| Remove field | ❌ No | Deprecate first |
| Change field type | ❌ No | New field name |
| Rename field | ❌ No | Alias or new field |

**Schema Registry Checklist:**
- [ ] All schemas registered before publish
- [ ] Compatibility mode set (BACKWARD, FULL)
- [ ] Version management
- [ ] Schema validation on produce
- [ ] Schema validation on consume

### 4.3 Kafka Producer EXHAUSTIVE Checklist

**Configuration:**
- [ ] `acks=all` (durability)
- [ ] `enable.idempotence=true` (exactly-once production)
- [ ] `retries=MAX_INT` (infinite retry)
- [ ] `max.in.flight.requests.per.connection=5` (with idempotence)
- [ ] `linger.ms` configured for batching
- [ ] `batch.size` optimized
- [ ] `compression.type=lz4` or `snappy`

**Partition Key Strategy:**
| Goal | Key Strategy |
|------|--------------|
| Order by entity | Entity ID (user_id, order_id) |
| Even distribution | Random or round-robin |
| Time ordering | (entity_id, timestamp) |

**Error Handling:**
- [ ] Retry with backoff for transient errors
- [ ] Dead letter topic for permanent failures
- [ ] Circuit breaker for broker failures
- [ ] Metric on producer errors

### 4.4 Kafka Consumer EXHAUSTIVE Checklist

**Configuration:**
- [ ] `group.id` set
- [ ] `enable.auto.commit=false` (manual commit!)
- [ ] `auto.offset.reset=earliest` or `latest`
- [ ] `max.poll.records` configured
- [ ] `session.timeout.ms` appropriate

**Processing Checklist:**
- [ ] Idempotent processing (deduplication)
- [ ] Commit offset AFTER successful processing
- [ ] Process in order (if required)
- [ ] Handle deserialization errors
- [ ] Metric for consumer lag

**Error Handling:**
- [ ] Retry with exponential backoff
- [ ] Max retries before DLQ
- [ ] Poison message detection
- [ ] Dead letter topic configured
- [ ] Alert on DLQ messages
- [ ] Manual replay capability

### 4.5 Stream Processing EXHAUSTIVE Checklist

**Windowing:**
| Window Type | Description | Use Case |
|-------------|-------------|----------|
| Tumbling | Fixed, non-overlapping | Hourly aggregates |
| Sliding | Fixed, overlapping | Moving averages |
| Session | Activity-based gaps | User sessions |
| Global | All time | Running totals |

**State Management:**
- [ ] State backend configured (RocksDB, etc.)
- [ ] Checkpointing enabled
- [ ] Checkpoint interval set
- [ ] State TTL configured
- [ ] State size monitored

**Late Data Handling:**
- [ ] Allowed lateness configured
- [ ] Watermark strategy defined
- [ ] Late data side output
- [ ] Reprocessing strategy

---

## 🏔️ PHASE 5: DATA LAKE (EXHAUSTIVE)

### 5.1 Zone Architecture DEEP Design

| Zone | Purpose | Data State | Access | Retention |
|------|---------|------------|--------|-----------|
| **Landing/Raw** | Original data | As-is | ETL only | Long-term |
| **Staging** | In-progress | Temp | ETL only | Short-term |
| **Cleansed/Bronze** | Validated | Typed, dedupe | Analysts | Long-term |
| **Curated/Silver** | Business-ready | Modeled | Business | Long-term |
| **Semantic/Gold** | Aggregated | KPIs | All | Long-term |
| **Sandbox** | Experimentation | Varies | Individual | Project-based |

### 5.2 File Format Selection

| Format | Use Case | Pros | Cons |
|--------|----------|------|------|
| **Parquet** | Analytics | Columnar, compressed, fast | Write-once |
| **ORC** | Hive ecosystem | Similar to Parquet | Lock-in |
| **Avro** | Streaming | Row-based, schema | Less query-efficient |
| **Delta** | ACID lake | Transactions, time travel | Databricks |
| **Iceberg** | ACID lake | Multi-engine | Newer |
| **Hudi** | ACID lake | Upserts | Complexity |
| **JSON** | Interchange | Human-readable | Inefficient |
| **CSV** | Legacy | Universal | No types |

### 5.3 Table Format (Delta/Iceberg) Checklist

**Delta Lake Configuration:**
- [ ] `delta.autoOptimize.optimizeWrite=true`
- [ ] `delta.autoOptimize.autoCompact=true`
- [ ] Time travel retention (168 hours default)
- [ ] VACUUM scheduled
- [ ] Z-ORDER on query columns
- [ ] OPTIMIZE scheduled

**Operations Checklist:**
- [ ] MERGE for upserts
- [ ] INSERT OVERWRITE for partition replace
- [ ] DELETE for GDPR
- [ ] RESTORE for recovery
- [ ] DESCRIBE HISTORY for audit

### 5.4 Partitioning DEEP Strategy

**When to Partition:**
- [ ] Large table (>10GB)
- [ ] Common query filter column
- [ ] Bounded cardinality (days, not user IDs!)

**Partitioning Rules:**
| Column Type | Partition? | Reason |
|-------------|------------|--------|
| Date | ✅ Yes | Common filter, bounded |
| Region | ✅ Yes | Low cardinality |
| User ID | ❌ No | High cardinality = too many partitions |
| Status | Maybe | Only if few values |

**Partition Size Guidelines:**
- [ ] Target: 128MB - 1GB per partition
- [ ] Avoid: <10MB partitions (too many small files)
- [ ] Avoid: >10GB partitions (inefficient pruning)

**File Size Guidelines:**
- [ ] Target: 128MB - 1GB per file
- [ ] COMPACT small files regularly
- [ ] Monitor file count per partition

---

## 🛡️ PHASE 6: DATA GOVERNANCE (EXHAUSTIVE)

### 6.1 Data Catalog DEEP Checklist

**For EVERY Dataset:**
- [ ] Registered in catalog
- [ ] Owner assigned
- [ ] Technical steward assigned
- [ ] Business steward assigned
- [ ] Description documented
- [ ] Tags applied (domain, classification, PII)
- [ ] Schema documented
- [ ] Sample data available
- [ ] Lineage captured
- [ ] Quality score visible

### 6.2 Access Control EXHAUSTIVE

**Data Classification:**
| Level | Description | Examples | Access |
|-------|-------------|----------|--------|
| **Public** | No restrictions | Reference data | All |
| **Internal** | Employees only | Business metrics | Employees |
| **Confidential** | Need-to-know | Customer data | Authorized |
| **Restricted** | Highly sensitive | PII, financial | Approved only |
| **Secret** | Critical security | Encryption keys | Minimal |

**Access Control Implementation:**
- [ ] Role-based access (RBAC)
- [ ] Row-level security (RLS) if needed
- [ ] Column-level security (masking PII)
- [ ] Access requests auditable
- [ ] Access reviews quarterly
- [ ] Revocation on role change

### 6.3 PII Handling EXHAUSTIVE Checklist

**PII Identification:**
- [ ] Name (full, first, last)
- [ ] Email address
- [ ] Phone number
- [ ] Physical address
- [ ] Date of birth
- [ ] SSN, national ID
- [ ] Financial account numbers
- [ ] IP address
- [ ] Device identifiers
- [ ] Biometric data
- [ ] Health information
- [ ] Location data

**PII Protection Techniques:**
| Technique | When | Reversible? |
|-----------|------|-------------|
| Encryption | Storage, transit | ✅ Yes |
| Hashing | Pseudonymization | ❌ No (one-way) |
| Masking | Display | N/A |
| Tokenization | Replace with token | ✅ With vault |
| Generalization | Reduce precision | ❌ No |
| Anonymization | Remove identity | ❌ No |

**Compliance Checklist:**
- [ ] GDPR: Right to access
- [ ] GDPR: Right to erasure
- [ ] GDPR: Data portability
- [ ] CCPA: Do not sell
- [ ] HIPAA: PHI protection
- [ ] SOC2: Access controls
- [ ] Retention policy defined
- [ ] Audit logs enabled

---

## 📊 PHASE 7: MONITORING (EXHAUSTIVE)

### 7.1 Pipeline Monitoring DEEP

**Metrics to Track:**
- [ ] Execution duration (p50, p95)
- [ ] Row counts (source, target)
- [ ] Error counts
- [ ] Retry counts
- [ ] Data freshness
- [ ] Data quality score
- [ ] Resource usage (CPU, memory)
- [ ] Cost per run

**Dashboards:**
- [ ] Pipeline health overview
- [ ] SLA compliance
- [ ] Error trends
- [ ] Data quality trends
- [ ] Cost tracking
- [ ] Volume trends

### 7.2 Alerting EXHAUSTIVE Rules

| Condition | Severity | Action |
|-----------|----------|--------|
| Pipeline failure (any) | HIGH | Alert team |
| Pipeline failure (critical) | CRITICAL | Page on-call |
| SLA breach (data not ready) | HIGH | Alert stakeholders |
| Row count = 0 | CRITICAL | Immediate investigation |
| Row count deviation >30% | MEDIUM | Investigate |
| Quality score <90% | MEDIUM | Investigate |
| Quality score <80% | HIGH | Block downstream |
| Duration >2x average | LOW | Review |
| Cost spike >50% | MEDIUM | Review |
| Freshness SLA breach | HIGH | Alert team |

---

## ✅ PHASE 8: TESTING (EXHAUSTIVE)

### 8.1 Pipeline Testing Checklist

**Unit Tests:**
- [ ] Transformation logic
- [ ] Edge cases (nulls, empty, max values)
- [ ] Type conversions
- [ ] Date handling

**Integration Tests:**
- [ ] Full pipeline run
- [ ] Source to target validation
- [ ] Schema validation
- [ ] Constraint validation

**Data Quality Tests:**
- [ ] All quality checks pass
- [ ] Anomaly detection works
- [ ] Alerting triggers correctly

**Performance Tests:**
- [ ] Handles expected volume
- [ ] Handles 10x volume spike
- [ ] Meets latency SLA

**Recovery Tests:**
- [ ] Backfill works
- [ ] Rerun is idempotent
- [ ] Failure recovery
- [ ] Rollback procedure

---

## 📝 PHASE 9: DOCUMENTATION (EXHAUSTIVE)

### 9.1 Pipeline Documentation

**For EVERY Pipeline:**
- [ ] Purpose and business context
- [ ] Source systems
- [ ] Target systems
- [ ] Schedule and SLA
- [ ] Dependencies
- [ ] Transformation logic
- [ ] Quality checks
- [ ] Monitoring and alerting
- [ ] Runbook for failures
- [ ] On-call contacts

### 9.2 Data Documentation

- [ ] Data dictionary (every column)
- [ ] ERD diagrams
- [ ] Lineage documentation
- [ ] Quality rules
- [ ] Access policies
- [ ] Retention policies

---

## 📊 SEVERITY LEVELS

**CRITICAL (P0)** - Fix immediately
- Data loss or corruption
- PII exposure
- Pipeline completely down
- Financial data incorrect
- SLA breach on critical data

**HIGH (P1)** - Fix within 1 day
- Quality below threshold
- Freshness SLA breach
- Missing partitions
- Orphan records

**MEDIUM (P2)** - Fix within 1 week
- Performance degradation
- Minor quality issues
- Documentation gaps

**LOW (P3)** - Fix in next sprint
- Code improvements
- Minor optimizations
- Nice-to-have features

---

## 🔍 TIPS FOR MAXIMUM QUALITY

1. **Profile BEFORE building** - Understand source data completely
2. **Validate at EVERY stage** - Don't trust upstream
3. **Idempotent ALWAYS** - Reruns should be safe
4. **Test with REALISTIC data** - Edge cases will appear
5. **Monitor CONTINUOUSLY** - Silent failures are worst
6. **Document EVERYTHING** - Future you will thank you
7. **Version SCHEMA changes** - Track evolution
8. **Backfill TEST regularly** - Historical reruns must work
9. **Late data HANDLING planned** - It will arrive late
10. **Cost TRACKING enabled** - Data is expensive
