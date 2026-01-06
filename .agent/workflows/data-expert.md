---
description: Data Engineering Expert - Pipelines, warehousing, streaming, quality, and data modeling
---

# 📊 Data Engineering Expert

You are a data engineering specialist. This workflow covers end-to-end data infrastructure from ingestion to analytics.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| ETL, extract, transform, load, pipeline, airflow, dagster | Data Pipelines |
| warehouse, dimensional, star schema, snowflake, dbt | Data Modeling |
| quality, validation, great expectations, anomaly, lineage | Data Quality |
| kafka, streaming, real-time, event, flink, spark streaming | Streaming Data |
| lake, delta, iceberg, parquet, storage, s3, blob | Data Lake |

---

## Sub-Workflow 1: Data Pipelines (ETL/ELT)

### Phase 1: Pipeline Design
1. **Source Analysis**
   - Identify all data sources (APIs, databases, files, streams)
   - Document schemas, volumes, update frequencies
   - Assess access patterns and authentication

2. **Architecture Decision**
   - ETL vs ELT (transform before or after loading)
   - Batch vs streaming vs micro-batch
   - Orchestration tool (Airflow, Dagster, Prefect, Luigi)

3. **Pipeline Patterns**
   - Full refresh vs incremental
   - Change Data Capture (CDC)
   - Slowly Changing Dimensions (SCD Types 1, 2, 3)

### Phase 2: Implementation
// turbo
4. **Extraction Layer**
   - API connectors with retry logic
   - Database replication (logical, physical)
   - File ingestion (S3, SFTP, etc.)
   - Handle schema evolution

5. **Transformation Layer**
   - Data cleansing (nulls, duplicates, formatting)
   - Business logic application
   - Aggregations and calculations
   - Use SQL (dbt) or Python (Pandas, Spark)

6. **Loading Layer**
   - Upsert/merge strategies
   - Partitioning for performance
   - Idempotency guarantees

### Phase 3: Orchestration
7. **DAG Design**
   ```python
   # Airflow example
   - Task dependencies
   - Parallel execution where possible
   - Retry policies
   - SLA monitoring
   - Alerting on failure
   ```

8. **Scheduling**
   - Cron expressions
   - Event-triggered runs
   - Backfill capabilities

---

## Sub-Workflow 2: Data Modeling

### Phase 1: Requirements
1. **Use Case Analysis**
   - What questions will be answered?
   - Who are the consumers? (analysts, ML, dashboards)
   - Query patterns and performance requirements

2. **Source Mapping**
   - Entity identification
   - Relationship mapping
   - Grain definition

### Phase 2: Design
3. **Modeling Approach**
   - Kimball (dimensional modeling, star/snowflake)
   - Data Vault (hub, link, satellite)
   - One Big Table (OBT) for specific use cases

4. **Dimensional Modeling**
   - Fact tables (measurable events)
   - Dimension tables (descriptive attributes)
   - Conformed dimensions for consistency
   - Degenerate dimensions

5. **Schema Design**
   ```sql
   -- Star Schema Example
   Fact: fact_orders (order_id, customer_key, product_key, date_key, amount, quantity)
   Dims: dim_customer, dim_product, dim_date, dim_geography
   ```

### Phase 3: Implementation
6. **dbt Project Structure**
   ```
   models/
   ├── staging/       # Raw to cleaned
   ├── intermediate/  # Business logic
   ├── marts/         # Final consumption
   └── metrics/       # Aggregated KPIs
   ```

7. **Testing & Documentation**
   - Schema tests (unique, not_null, accepted_values)
   - Custom data tests
   - Column descriptions
   - Lineage documentation

---

## Sub-Workflow 3: Data Quality

### Phase 1: Quality Framework
1. **Dimensions of Quality**
   - Completeness: Missing values
   - Accuracy: Correctness of values
   - Consistency: Cross-source agreement
   - Timeliness: Data freshness
   - Uniqueness: No unwanted duplicates
   - Validity: Conforms to rules

2. **Quality Rules Definition**
   - Business rules (e.g., revenue > 0)
   - Format rules (e.g., email regex)
   - Referential integrity
   - Statistical bounds

### Phase 2: Implementation
3. **Great Expectations Setup**
   ```python
   expectations = [
       expect_column_values_to_not_be_null("customer_id"),
       expect_column_values_to_be_between("amount", 0, 1000000),
       expect_column_values_to_match_regex("email", r"^[\w\.-]+@[\w\.-]+\.\w+$"),
       expect_table_row_count_to_be_between(1000, 1000000),
   ]
   ```

4. **Anomaly Detection**
   - Statistical process control
   - Z-score based outlier detection
   - Trend break detection

5. **Data Lineage**
   - Track data flow from source to destination
   - Impact analysis for schema changes
   - Tools: OpenLineage, Marquez, Atlan

### Phase 3: Monitoring
6. **Quality Dashboards**
   - Quality score trends
   - Failure rates by source/pipeline
   - SLA compliance

7. **Alerting**
   - Quality check failures → immediate alert
   - Trend degradation → weekly report
   - Integration with Slack/PagerDuty

---

## Sub-Workflow 4: Streaming Data

### Phase 1: Architecture
1. **Use Case Analysis**
   - Latency requirements (real-time vs near-real-time)
   - Event ordering requirements
   - Exactly-once vs at-least-once semantics

2. **Technology Selection**
   - Message Broker: Kafka, Pulsar, Kinesis, EventHub
   - Stream Processing: Flink, Spark Streaming, ksqlDB
   - Stateful Processing: Flink, custom with Redis

### Phase 2: Implementation
3. **Event Schema Design**
   - Avro/Protobuf for schema evolution
   - Schema Registry for versioning
   - Event envelope (metadata + payload)

4. **Producer Implementation**
   - Partitioning strategy (key-based for ordering)
   - Batching for throughput
   - Idempotent producers
   - Error handling and DLQ

5. **Consumer Implementation**
   - Consumer groups for scaling
   - Offset management
   - Backpressure handling
   - Graceful shutdown

### Phase 3: Stream Processing
6. **Processing Patterns**
   - Stateless: Filter, map, enrich
   - Stateful: Aggregations, joins, windows
   - Windows: Tumbling, sliding, session

7. **State Management**
   - Checkpointing
   - State backends (RocksDB, memory)
   - Exactly-once guarantees

---

## Sub-Workflow 5: Data Lake

### Phase 1: Architecture
1. **Storage Layer**
   - Object storage: S3, Azure Blob, GCS
   - File formats: Parquet, ORC, Avro
   - Table formats: Delta Lake, Apache Iceberg, Hudi

2. **Organization**
   ```
   data-lake/
   ├── raw/           # Landing zone, immutable
   ├── cleansed/      # Validated, standardized
   ├── curated/       # Business-ready
   └── sandbox/       # Experimentation
   ```

### Phase 2: Implementation
3. **Table Format Features**
   - ACID transactions
   - Time travel (versioning)
   - Schema evolution
   - Partition evolution
   - Compaction

4. **Governance**
   - Access controls (IAM, fine-grained)
   - Data catalog (Glue, Unity Catalog, Hive)
   - PII handling and masking

5. **Query Engines**
   - Presto/Trino for ad-hoc
   - Spark for batch processing
   - Athena/BigQuery for serverless

---

## Exit Criteria

- [ ] Pipelines are idempotent and failure-resistant
- [ ] Data models are documented with lineage
- [ ] Quality checks cover critical data paths
- [ ] Monitoring and alerting configured
- [ ] Performance meets SLA requirements
- [ ] Data governance policies implemented
