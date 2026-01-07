---
description: AI/ML/LLM Expert - Comprehensive workflow for all AI-related tasks including ML, LLM, RAG, Agents, Fine-tuning, and MLOps
---

# 🤖 EXHAUSTIVE AI/ML/LLM WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** implementation and review of AI/ML systems, examining **every single aspect** of LLMs, RAG, agents, models, and deployment.

**Expected Duration:** 4-12 hours per feature/system
**Output:** Production-ready, tested, safe, monitored AI systems

---

## 🎯 ABSOLUTE RULES FOR AI/ML WORK

1. **NEVER deploy without evaluation** - measure quality before shipping
2. **ALWAYS log prompts and responses** - debugging is impossible otherwise
3. **ALWAYS handle API failures** - LLMs fail, models degrade, APIs rate limit
4. **NEVER trust LLM output blindly** - validate, parse, check for hallucinations
5. **ALWAYS version everything** - prompts, models, data, configs
6. **NEVER expose raw LLM errors** - sanitize before showing to users
7. **ALWAYS implement safety checks** - content filtering, input validation
8. **NEVER log PII in prompts** - compliance and privacy matter
9. **ALWAYS monitor in production** - drift happens silently
10. **NEVER ignore cost** - AI is expensive, optimize aggressively

---

## 👥 EXPERT COUNCIL (16 ROLES)

Simulate review from ALL of these perspectives:

### ML Engineering
1. **Principal ML Engineer** - System design, architecture, patterns
2. **ML Engineer** - Model training, evaluation, pipelines
3. **MLOps Engineer** - Serving, monitoring, infrastructure
4. **Data Scientist** - Problem formulation, experimentation, analysis

### LLM Specialization
5. **LLM Engineer** - API integration, prompt engineering
6. **RAG Architect** - Retrieval systems, embeddings, vector stores
7. **AI Agent Developer** - Tool use, orchestration, memory
8. **Prompt Engineer** - Prompt design, optimization, testing

### Safety & Quality
9. **AI Safety Engineer** - Guardrails, content filtering, red teaming
10. **AI Ethics Specialist** - Bias, fairness, transparency
11. **QA Engineer** - Testing, evaluation, edge cases
12. **Security Engineer** - Prompt injection, data leakage

### Infrastructure
13. **Platform Engineer** - Compute, GPU, scaling, costs
14. **Performance Engineer** - Latency, throughput, caching
15. **FinOps Analyst** - API costs, compute costs, optimization
16. **Product Manager** - User experience, success metrics

---

## 📋 PHASE 0: DEEP RECONNAISSANCE

### 0.1 Problem Definition EXHAUSTIVE
- [ ] What EXACT problem are we solving?
- [ ] Who are the END USERS?
- [ ] What is the SUCCESS METRIC?
- [ ] What is the ACCEPTABLE ERROR RATE?
- [ ] What is the LATENCY REQUIREMENT (p50, p95)?
- [ ] What is the COST BUDGET per request?
- [ ] What is the EXPECTED VOLUME (requests/day)?
- [ ] What are the SAFETY REQUIREMENTS?
- [ ] What COMPLIANCE requirements apply (GDPR, PHI)?

### 0.2 Approach Selection Decision Tree

```
Is the problem:
├─ Text generation?
│  ├─ Simple, templated → String templates
│  ├─ Requires reasoning → LLM
│  └─ Needs specific knowledge → RAG
├─ Classification/Extraction?
│  ├─ Few classes, simple → Zero-shot LLM
│  ├─ Many classes, complex → Fine-tuned model
│  └─ Structured extraction → LLM + schema enforcement
├─ Q&A over documents?
│  ├─ Small corpus → Full context
│  ├─ Large corpus → RAG
│  └─ Real-time knowledge → RAG + web search
├─ Task automation?
│  ├─ Single-step → Simple LLM call
│  └─ Multi-step → AI Agent
└─ Structured prediction?
   ├─ Tabular data → Traditional ML
   └─ Unstructured → LLM or specialized model
```

### 0.3 Risk Assessment
- [ ] What if LLM generates harmful content?
- [ ] What if LLM hallucinates facts?
- [ ] What if system is slow/unavailable?
- [ ] What if costs exceed budget?
- [ ] What if user tries prompt injection?
- [ ] What is the fallback when AI fails?

---

## 💬 PHASE 1: LLM INTEGRATION (EXHAUSTIVE)

### 1.1 Model Selection DEEP Guide

**Model Comparison:**
| Model | Best For | Cost | Latency | Context |
|-------|----------|------|---------|---------|
| GPT-4o | Complex reasoning, vision | $$$ | Medium | 128K |
| GPT-4o-mini | Balanced quality/cost | $$ | Fast | 128K |
| GPT-3.5-turbo | Simple tasks | $ | Fastest | 16K |
| Claude 3 Opus | Complex, safe, long | $$$$ | Slow | 200K |
| Claude 3 Sonnet | Balanced | $$ | Medium | 200K |
| Claude 3 Haiku | Speed, cost | $ | Fastest | 200K |
| Claude 3.5 Sonnet | Best current | $$$ | Fast | 200K |
| Gemini 1.5 Pro | Long context | $$ | Medium | 2M |
| Llama 3 (local) | Privacy, no API | Compute | Varies | 8K-32K |
| Mistral Large | Europe, open-weight | $$ | Fast | 32K |

**Selection Criteria:**
- [ ] Required capabilities (reasoning, vision, code)
- [ ] Context window needed
- [ ] Latency requirements
- [ ] Cost constraints
- [ ] Privacy requirements (can data leave your infra?)
- [ ] Compliance requirements
- [ ] Availability/uptime requirements

### 1.2 Prompt Engineering EXHAUSTIVE

**System Prompt Structure:**
```
You are [ROLE] with [CHARACTERISTICS].

Your task is to [PRIMARY TASK].

## Instructions
1. [Step-by-step instructions]
2. [More steps]

## Constraints
- NEVER [prohibited actions]
- ALWAYS [required behaviors]
- If unsure, [fallback behavior]

## Output Format
[Exact format specification]

## Examples
[Few-shot examples if needed]
```

**Prompt Techniques Deep Guide:**
| Technique | When | How | Example |
|-----------|------|-----|---------|
| Zero-shot | Simple, clear tasks | Direct instruction | "Translate to French:" |
| Few-shot | Pattern learning | 2-5 examples | Input→Output pairs |
| Chain-of-thought | Complex reasoning | "Think step by step" | Math, logic |
| Self-consistency | High accuracy | Multiple passes + vote | Critical decisions |
| ReAct | Tool use | Reason + Act pattern | Agent loops |
| Tree-of-thought | Complex planning | Multiple reasoning paths | Strategic planning |
| Retrieval-augmented | Knowledge grounding | Context + question | Q&A systems |

**Output Control Checklist:**
- [ ] JSON mode for structured output
- [ ] Schema validation on response
- [ ] Temperature tuned:
  - 0.0: Deterministic, factual
  - 0.3-0.5: Balanced
  - 0.7-1.0: Creative, varied
- [ ] max_tokens limited (cost + relevance)
- [ ] stop sequences defined (if needed)
- [ ] Response format specified in prompt

### 1.3 API Integration EXHAUSTIVE Checklist

**Client Configuration:**
- [ ] API key from environment variable
- [ ] Base URL configurable (for mocking, proxies)
- [ ] Timeout: 30-120s depending on task
- [ ] Retry config:
  - Attempts: 3
  - Backoff: exponential (1s, 2s, 4s)
  - Jitter: random 0-1s
- [ ] Rate limiting handled

**Error Handling COMPLETE:**
| Error | HTTP Code | Action |
|-------|-----------|--------|
| Rate limit | 429 | Backoff, retry |
| Server error | 500, 502, 503 | Retry with backoff |
| Timeout | - | Retry once |
| Invalid request | 400 | Log, return error |
| Auth failure | 401 | Alert, don't retry |
| Content filter | 400 | Log, safe fallback |
| Context too long | 400 | Truncate, retry |
| Invalid response | - | Parse error, retry |

**Response Processing:**
- [ ] Parse response (handle malformed)
- [ ] Validate against expected schema
- [ ] Extract content safely
- [ ] Handle finish_reason:
  - "stop": Normal completion
  - "length": Truncated, might need continuation
  - "content_filter": Blocked, handle gracefully

### 1.4 Streaming EXHAUSTIVE Checklist

**When to Stream:**
- [ ] Response > 100 tokens expected
- [ ] Real-time UI feedback needed
- [ ] Time-to-first-token matters

**Implementation:**
- [ ] Server-Sent Events (SSE) setup
- [ ] Chunk processing
- [ ] Partial content accumulation
- [ ] Error handling mid-stream
- [ ] Stream cancellation
- [ ] UI loading state
- [ ] Typing indicator

### 1.5 Caching EXHAUSTIVE Checklist

**What to Cache:**
- [ ] Identical prompts (exact match)
- [ ] Similar queries (semantic cache)
- [ ] Embeddings (don't recompute)
- [ ] RAG context (if stable)

**Cache Key Design:**
```
prompt_hash = hash(
  model,
  system_prompt,
  user_message,
  temperature,
  max_tokens
)
```

**TTL Strategy:**
| Content Type | TTL | Reason |
|--------------|-----|--------|
| Static queries | 24h+ | Stable content |
| Dynamic queries | 1h | Moderate freshness |
| User-specific | 15m | Personalization |
| Real-time | 0 | Must be fresh |

### 1.6 Cost Optimization EXHAUSTIVE

**Cost Reduction Strategies:**
| Strategy | Impact | Effort |
|----------|--------|--------|
| Model selection (smaller) | 50-90% | Low |
| Reduce prompt length | 10-30% | Low |
| Caching identical queries | 20-80% | Medium |
| Truncate context | 10-40% | Low |
| Set lower max_tokens | 5-20% | Low |
| Batch requests | 10-20% | Medium |
| Use streaming abort | 5-15% | Low |

**Cost Monitoring:**
- [ ] Cost per request tracked
- [ ] Daily/weekly cost aggregates
- [ ] Cost by feature/endpoint
- [ ] Alert on cost spikes (>2x)
- [ ] Budget limits in code

---

## 📚 PHASE 2: RAG SYSTEMS (EXHAUSTIVE)

### 2.1 Document Processing EXHAUSTIVE

**Document Ingestion by Type:**
| Format | Library | Considerations |
|--------|---------|----------------|
| PDF | pypdfium2, pdfplumber | Tables, images |
| DOCX | python-docx | Formatting |
| HTML | BeautifulSoup | Clean boilerplate |
| Markdown | markdown-it | Preserve structure |
| CSV/Excel | pandas | Handle encoding |
| JSON | json | Schema validation |

**Processing Checklist:**
- [ ] Format detection
- [ ] Encoding handling (UTF-8)
- [ ] Metadata extraction (author, date, source)
- [ ] Table extraction (if needed)
- [ ] Image extraction/description (if needed)
- [ ] Link handling
- [ ] Header/section detection
- [ ] Clean boilerplate (nav, footer)

### 2.2 Chunking EXHAUSTIVE Strategy

**Chunking Approaches:**
| Strategy | Size | Overlap | Use Case |
|----------|------|---------|----------|
| Fixed token | 512-1024 | 50-100 | General |
| Sentence | Natural | 2-3 sentences | Q&A |
| Paragraph | Natural | 1 sentence | Documents |
| Semantic | Variable | Topic-based | Long docs |
| Recursive | Hierarchical | Nested | Mixed content |
| Document | Whole doc | None | Small docs |

**Chunking Checklist:**
- [ ] Chunk size appropriate for context window
- [ ] 10-20% overlap prevents information loss
- [ ] Metadata attached:
  - Source document
  - Section/page number
  - Document timestamp
  - Chunk index
- [ ] Headers/context preserved
- [ ] Tables kept together
- [ ] Code blocks kept together
- [ ] Lists kept together

### 2.3 Embedding EXHAUSTIVE Checklist

**Model Selection:**
| Model | Provider | Dimensions | Quality | Speed |
|-------|----------|------------|---------|-------|
| text-embedding-3-large | OpenAI | 3072 | Best | Slow |
| text-embedding-3-small | OpenAI | 1536 | Good | Fast |
| voyage-large-2 | Voyage | 1536 | Best | Medium |
| voyage-lite-02-instruct | Voyage | 1024 | Good | Fast |
| BGE-large-en | Open | 1024 | Good | Fast |
| E5-mistral-7b-instruct | Open | 4096 | Best | Slow |
| Cohere embed-v3 | Cohere | 1024 | Good | Fast |

**Implementation Checklist:**
- [ ] Batch embedding (20-100 at a time)
- [ ] Rate limit handling
- [ ] Progress tracking for large sets
- [ ] Error handling with retry
- [ ] Embedding stored with source reference
- [ ] Dimension matches index configuration
- [ ] Normalization if needed (cosine similarity)

### 2.4 Vector Store EXHAUSTIVE Checklist

**Database Selection:**
| Database | Managed | Open Source | Best For |
|----------|---------|-------------|----------|
| Pinecone | ✅ | ❌ | Production, managed |
| Weaviate | ✅ | ✅ | Hybrid search |
| Qdrant | ✅ | ✅ | High performance |
| Milvus | ✅ | ✅ | Large scale |
| ChromaDB | ❌ | ✅ | Prototyping |
| pgvector | Postgres | ✅ | Postgres users |
| Supabase pgvector | ✅ | ✅ | Supabase users |

**Index Configuration:**
- [ ] Index type:
  - HNSW: Fast, memory-intensive
  - IVF: Memory-efficient, slower
  - Flat: Exact, small datasets
- [ ] Distance metric:
  - Cosine: Normalized (most common)
  - Euclidean: Absolute distance
  - Dot product: Unnormalized
- [ ] Namespace/collection per tenant
- [ ] Metadata filtering configured
- [ ] Backup configured

### 2.5 Retrieval EXHAUSTIVE Strategy

**Query Processing:**
- [ ] Query expansion (add synonyms)
- [ ] Query rewriting (LLM-based clarification)
- [ ] HyDE: Generate hypothetical answer, embed that
- [ ] Multi-query: Generate variations, combine results

**Retrieval Methods:**
| Method | Description | When |
|--------|-------------|------|
| Dense | Semantic similarity | Default |
| Sparse | BM25/TF-IDF keyword | Exact terms needed |
| Hybrid | Dense + Sparse fusion | Best recall |
| MMR | Diversity | Avoid redundancy |
| Parent-child | Retrieve parent of match | More context |

**Reranking Checklist:**
- [ ] Retrieve 20-50 candidates
- [ ] Rerank to 5-10 final
- [ ] Cross-encoder reranker (Cohere, BGE)
- [ ] OR LLM-based reranking
- [ ] Reciprocal rank fusion for hybrid

### 2.6 Generation EXHAUSTIVE Checklist

**RAG Prompt Template:**
```
You are a helpful assistant that answers questions based on the provided context.

## Context
[CONTEXT_START]
{numbered retrieved chunks with source references}
[CONTEXT_END]

## Rules
1. Answer ONLY based on the context provided
2. If the answer is not in the context, say "I don't have information about that"
3. Cite sources using [Source N] format
4. Be concise but complete

## Question
{user question}

## Answer
```

**Generation Checklist:**
- [ ] Context clearly delineated
- [ ] Sources numbered for citation
- [ ] Instructions for missing info
- [ ] Output format specified
- [ ] Max length appropriate
- [ ] Citation format defined

### 2.7 RAG Evaluation EXHAUSTIVE

**Retrieval Metrics:**
| Metric | Formula | Target |
|--------|---------|--------|
| Recall@K | Relevant_retrieved / Total_relevant | >0.8 |
| Precision@K | Relevant_retrieved / K | >0.6 |
| MRR | 1 / rank_of_first_relevant | >0.7 |
| NDCG | Normalized discounted cumulative gain | >0.7 |

**Generation Metrics:**
| Metric | What it Measures | Evaluation |
|--------|------------------|------------|
| Faithfulness | Grounded in context | LLM judge |
| Relevance | Answers question | LLM judge |
| Citation accuracy | Sources correct | Automated |
| Completeness | Covers all aspects | Human/LLM |
| Conciseness | Not verbose | Length ratio |

**Evaluation Checklist:**
- [ ] Test set created (100+ queries)
- [ ] Ground truth answers available
- [ ] Retrieval metrics acceptable
- [ ] Generation metrics acceptable
- [ ] Human evaluation sample (10%)
- [ ] Edge cases tested
- [ ] Failure modes documented

---

## 🤖 PHASE 3: AI AGENTS (EXHAUSTIVE)

### 3.1 Agent Architecture DEEP Guide

**Agent Types:**
| Type | Description | Use Case | Complexity |
|------|-------------|----------|------------|
| ReAct | Think→Act→Observe loop | Tool use | Medium |
| Plan-Execute | Full plan→Execute all | Complex tasks | High |
| Reflexion | Self-correction | Error-prone | High |
| LATS | Tree search + backtrack | Hard problems | Very High |
| Multi-agent | Multiple specialists | Complex systems | Very High |

**Architecture Decision:**
```
Single-step task → Simple LLM call
Multi-step, simple → ReAct agent
Multi-step, complex → Plan-Execute
Error-prone → Reflexion
Very complex → Multi-agent
```

### 3.2 Tool Definition EXHAUSTIVE

**Tool Specification:**
```json
{
  "name": "search_documents",
  "description": "Search internal documents for information. Use when user asks about company policies, procedures, or internal knowledge. Returns relevant text snippets.",
  "parameters": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "The search query, should be specific and descriptive"
      },
      "limit": {
        "type": "integer",
        "description": "Maximum number of results to return",
        "default": 5
      }
    },
    "required": ["query"]
  }
}
```

**Tool Implementation Checklist:**
- [ ] Clear, descriptive name
- [ ] Detailed description (when to use, what it returns)
- [ ] All parameters typed
- [ ] Required vs optional clear
- [ ] Default values specified
- [ ] Error handling in implementation
- [ ] Timeout configured
- [ ] Rate limiting if external

**Common Tools Reference:**
| Tool | Purpose | Safety Considerations |
|------|---------|----------------------|
| Web search | Real-time info | API limits, content safety |
| Calculator | Math operations | Overflow, precision |
| Code execution | Computation | SANDBOX REQUIRED! |
| Database query | Structured data | SQL injection, permissions |
| API call | External services | Auth, rate limits, costs |
| File read | Local data | Path traversal, permissions |
| File write | Persistence | Overwrite, permissions |
| Email send | Communication | Spam, PII |

### 3.3 Agent Loop EXHAUSTIVE Implementation

**ReAct Loop:**
```
1. Receive user input
2. LOOP:
   a. Think: What should I do next?
   b. Decide: Tool call or final answer?
   c. If tool call:
      - Execute tool
      - Observe result
      - Continue loop
   d. If final answer:
      - Return response
      - Exit loop
3. If max iterations → Return partial/error
```

**Loop Safeguards:**
- [ ] Max iterations limit (e.g., 10)
- [ ] Timeout per action (e.g., 30s)
- [ ] Total timeout (e.g., 5 min)
- [ ] Cost budget limit
- [ ] Detect infinite loops
- [ ] Detect repetitive actions

### 3.4 Agent Memory EXHAUSTIVE

**Memory Types:**
| Type | Persistence | Use |
|------|-------------|-----|
| Conversation | Session | Current chat |
| Working | Task | Current task state |
| Episodic | Long-term | Past interactions |
| Semantic | Long-term | Knowledge base |
| Procedural | Long-term | Learned skills |

**Memory Implementation:**
- [ ] Conversation history windowed (last N turns)
- [ ] Summary of older turns (if long session)
- [ ] Important facts extracted and stored
- [ ] User preferences remembered
- [ ] Past mistakes tracked (don't repeat)

### 3.5 Agent Safety EXHAUSTIVE Checklist

**Input Safety:**
- [ ] Prompt injection detection
- [ ] Input length limits
- [ ] Content filtering
- [ ] Rate limiting per user
- [ ] Character filtering (special chars)

**Execution Safety:**
- [ ] Tool allowlist (no arbitrary code!)
- [ ] Parameter validation per tool
- [ ] Code execution sandboxed
- [ ] File access restricted
- [ ] Network access controlled
- [ ] Human-in-the-loop for dangerous actions

**Output Safety:**
- [ ] Response content filtered
- [ ] PII detection and masking
- [ ] Harmful content detection
- [ ] Hallucination flagging
- [ ] Confidence indication

**Logging & Audit:**
- [ ] All actions logged
- [ ] Tool calls with parameters
- [ ] Results (sanitized)
- [ ] User can review history
- [ ] Admin can investigate

---

## 🔧 PHASE 4: FINE-TUNING (EXHAUSTIVE)

### 4.1 Fine-Tuning Decision Matrix

**When to Fine-Tune:**
| Signal | Score |
|--------|-------|
| Need consistent output format | +2 |
| Domain-specific terms/knowledge | +2 |
| Prompt engineering exhausted | +2 |
| Cost reduction needed | +1 |
| Latency reduction needed | +1 |
| **Score >= 4 → Consider fine-tuning** |

**When NOT to Fine-Tune:**
| Signal | Score |
|--------|-------|
| <100 examples available | -3 |
| Task achievable with prompting | -2 |
| Rapid iteration needed | -2 |
| One-off task | -2 |
| **Score <= -4 → Don't fine-tune** |

### 4.2 Data Preparation EXHAUSTIVE

**Dataset Requirements:**
| Size | Quality |
|------|---------|
| Minimum | 50-100 high-quality examples |
| Recommended | 500-1000 examples |
| Optimal | 1000-10000 examples |

**Data Format (Chat):**
```json
{
  "messages": [
    {"role": "system", "content": "You are..."},
    {"role": "user", "content": "User input"},
    {"role": "assistant", "content": "Desired output"}
  ]
}
```

**Data Quality Checklist:**
- [ ] All examples match desired behavior EXACTLY
- [ ] No spelling/grammar errors
- [ ] No contradictory examples
- [ ] Consistent format across all examples
- [ ] Diverse inputs covered
- [ ] Edge cases included
- [ ] Negative examples (what NOT to do)

**Data Validation:**
- [ ] JSON valid
- [ ] Schema valid
- [ ] No duplicates
- [ ] No near-duplicates (too similar)
- [ ] Token count within limits
- [ ] Split: 80% train, 10% val, 10% test

### 4.3 Training EXHAUSTIVE Checklist

**Hyperparameters:**
| Parameter | Range | Notes |
|-----------|-------|-------|
| Learning rate | 1e-5 to 5e-5 | Lower for small data |
| Epochs | 1-5 | Watch for overfitting |
| Batch size | 4-32 | Depends on memory |
| Warmup ratio | 0.05-0.1 | Stabilize training |
| LR scheduler | Cosine, linear | Cosine often better |

**LoRA Parameters:**
| Parameter | Recommended | Notes |
|-----------|-------------|-------|
| Rank (r) | 8-64 | Higher = more capacity |
| Alpha | 16-128 | Often 2x rank |
| Dropout | 0.05-0.1 | Regularization |
| Target modules | q_proj, v_proj | Attention layers |

**Training Monitoring:**
- [ ] Training loss decreasing
- [ ] Validation loss tracked
- [ ] Watch for overfitting (val loss increases)
- [ ] Checkpoints saved
- [ ] Best model by val loss saved

### 4.4 Evaluation EXHAUSTIVE

**Automated Metrics:**
| Metric | Task | Formula |
|--------|------|---------|
| Accuracy | Classification | Correct / Total |
| F1 | Classification | 2*(P*R)/(P+R) |
| Perplexity | Generation | exp(cross-entropy) |
| BLEU | Translation | n-gram overlap |
| ROUGE | Summarization | Recall of n-grams |
| Pass@k | Code | Pass rate in k attempts |

**LLM-as-Judge:**
- [ ] GPT-4 or Claude as evaluator
- [ ] Clear rubric provided
- [ ] Score 1-5 on criteria
- [ ] Compare to baseline

**Human Evaluation:**
- [ ] Sample 50-100 outputs
- [ ] Multiple annotators (3+)
- [ ] Inter-annotator agreement
- [ ] Qualitative feedback

---

## 📦 PHASE 5: ML MODEL DEVELOPMENT (EXHAUSTIVE)

### 5.1 Problem Framing DEEP

**Task Types:**
| Task | Output | Metrics | Examples |
|------|--------|---------|----------|
| Binary | 0/1 | Accuracy, F1, AUC | Spam, churn |
| Multi-class | 1 of N | Accuracy, macro-F1 | Category |
| Multi-label | 0+ of N | Micro-F1, hamming | Tags |
| Regression | Number | RMSE, MAE, R² | Price |
| Ranking | Order | NDCG, MRR, MAP | Search |
| Clustering | Groups | Silhouette, DB index | Segments |
| Anomaly | Normal/Outlier | Precision, Recall | Fraud |

### 5.2 Data Preparation EXHAUSTIVE

**Data Quality Checklist:**
- [ ] Missing values analyzed
- [ ] Missing value strategy per column:
  - Drop row
  - Impute (mean, median, mode, model)
  - Flag as missing (indicator column)
- [ ] Outliers analyzed
- [ ] Outlier strategy:
  - Keep (real data)
  - Remove (errors)
  - Clip (cap at percentile)
- [ ] Class imbalance analyzed
- [ ] Imbalance strategy:
  - Oversample minority (SMOTE)
  - Undersample majority
  - Class weights
  - Threshold tuning
- [ ] Data leakage verified:
  - No future data in features
  - No target leakage
  - Proper time-based split if temporal

**Feature Engineering:**
| Feature Type | Techniques |
|--------------|------------|
| Numeric | Normalize, standardize, log, binning |
| Categorical | One-hot, label encode, target encode |
| Text | TF-IDF, embeddings, n-grams |
| Date | Day of week, month, quarter, holidays |
| Cyclic | sin/cos encoding |
| Geospatial | Lat/lon, distance, clustering |

**Data Split:**
- [ ] Train: 70-80%
- [ ] Validation: 10-15%
- [ ] Test: 10-15% (HOLDOUT, never peek!)
- [ ] Temporal: Future as test if time-series
- [ ] Stratified: Preserve class ratios

### 5.3 Model Training EXHAUSTIVE

**Model Selection by Data Size:**
| Data Size | Recommended |
|-----------|-------------|
| <1K rows | Logistic/Linear, Decision Tree |
| 1K-100K | Random Forest, XGBoost, LightGBM |
| 100K-1M | XGBoost, Neural Networks |
| >1M | Deep Learning, Distributed |

**Hyperparameter Tuning:**
| Method | When | Pros | Cons |
|--------|------|------|------|
| Grid search | Small space | Exhaustive | Slow |
| Random search | Medium space | Efficient | Random |
| Bayesian (Optuna) | Large space | Smart | Setup |
| Successive halving | Many params | Fast | Approximate |

**Training Checklist:**
- [ ] Baseline model trained (simplest)
- [ ] Baseline metrics recorded
- [ ] Multiple algorithms tried
- [ ] Hyperparameters tuned
- [ ] Cross-validation used (5-fold)
- [ ] Best model selected by validation metric
- [ ] Final evaluation on test set (ONCE!)

### 5.4 Evaluation EXHAUSTIVE

**Classification Metrics Deep:**
| Metric | Formula | When to Use |
|--------|---------|-------------|
| Accuracy | (TP+TN)/All | Balanced classes |
| Precision | TP/(TP+FP) | Cost of FP high |
| Recall | TP/(TP+FN) | Cost of FN high |
| F1 | 2*(P*R)/(P+R) | Balance P and R |
| AUC-ROC | Area under curve | Threshold-independent |
| AUC-PR | Area under P-R curve | Imbalanced data |

**Regression Metrics Deep:**
| Metric | Formula | Properties |
|--------|---------|------------|
| RMSE | sqrt(mean(errors²)) | Penalizes large errors |
| MAE | mean(|errors|) | Robust to outliers |
| MAPE | mean(|error/actual|) | Percentage error |
| R² | 1 - SS_res/SS_tot | Variance explained |

**Error Analysis Checklist:**
- [ ] Confusion matrix reviewed
- [ ] Per-class performance
- [ ] Largest errors analyzed
- [ ] Error patterns identified
- [ ] Slice-based analysis (subgroups)
- [ ] Fairness across groups checked

---

## 🚀 PHASE 6: DEPLOYMENT (EXHAUSTIVE)

### 6.1 Model Packaging Checklist

**Serialization:**
| Format | Use Case |
|--------|----------|
| pickle/joblib | sklearn, quick |
| ONNX | Cross-platform |
| SavedModel | TensorFlow |
| TorchScript | PyTorch |
| MLflow | Full packaging |

**Package Contents:**
- [ ] Model file(s)
- [ ] Preprocessing pipeline
- [ ] Feature config
- [ ] requirements.txt
- [ ] Inference code
- [ ] Version metadata

### 6.2 Serving Architecture

**Options:**
| Option | Latency | Scaling | Use Case |
|--------|---------|---------|----------|
| REST API | Medium | Horizontal | General |
| gRPC | Low | Horizontal | High-volume |
| Batch | N/A | Job-based | Offline |
| Serverless | Variable | Automatic | Variable load |
| Streaming | Low | Event-driven | Real-time |

**Infrastructure Checklist:**
- [ ] Load balancer configured
- [ ] Autoscaling rules set
- [ ] Health checks implemented
- [ ] Graceful shutdown
- [ ] GPU if needed (and configured)
- [ ] Memory/CPU limits set

### 6.3 Validation Checklist

**Pre-deployment:**
- [ ] Shadow testing (mirror prod traffic)
- [ ] A/B test designed
- [ ] Rollout plan (1%, 5%, 25%, 100%)
- [ ] Rollback trigger defined
- [ ] Monitoring ready

**Post-deployment:**
- [ ] Metrics stable
- [ ] No error spike
- [ ] Latency acceptable
- [ ] User feedback positive
- [ ] A/B test results analyzed

---

## 📊 PHASE 7: MONITORING (EXHAUSTIVE)

### 7.1 Operational Monitoring

**Metrics:**
- [ ] Request rate (req/s)
- [ ] Latency (p50, p95, p99)
- [ ] Error rate (%)
- [ ] Token usage (LLM)
- [ ] Cost per request
- [ ] Queue depth (if async)
- [ ] GPU utilization (if applicable)

**Alerts:**
| Condition | Severity | Action |
|-----------|----------|--------|
| Error rate > 5% | CRITICAL | Page on-call |
| Latency p99 > 2x | HIGH | Alert team |
| Cost spike > 2x | MEDIUM | Investigate |
| Success rate < 95% | HIGH | Alert team |

### 7.2 Model Monitoring

**Data Drift:**
- [ ] Input distribution tracked
- [ ] KS test / PSI for drift
- [ ] Per-feature drift monitoring
- [ ] Alert threshold set

**Model Drift:**
- [ ] Prediction distribution tracked
- [ ] Confidence distribution tracked
- [ ] Ground truth comparison (if available)
- [ ] Alert on significant shift

### 7.3 LLM-Specific Monitoring

- [ ] Response quality sampling
- [ ] Hallucination rate (if detectable)
- [ ] User feedback collection
- [ ] Safety filter trigger rate
- [ ] Token usage per request
- [ ] Cost per feature

---

## 🔒 PHASE 8: SAFETY & SECURITY (EXHAUSTIVE)

### 8.1 Input Safety Checklist

- [ ] Prompt injection detection
- [ ] Input sanitization
- [ ] Length limits enforced
- [ ] Content classification
- [ ] Rate limiting per user
- [ ] Jailbreak attempt detection

### 8.2 Output Safety Checklist

- [ ] Content moderation
- [ ] PII detection and redaction
- [ ] Harmful content filtering
- [ ] Factual grounding check
- [ ] Uncertainty flagging
- [ ] Human review for high-risk

### 8.3 Security Checklist

- [ ] API keys in secret manager
- [ ] No credentials in code
- [ ] Encryption in transit
- [ ] Encryption at rest
- [ ] Access logging
- [ ] Audit trail
- [ ] RBAC for admin features

---

## 📊 SEVERITY LEVELS

**CRITICAL (P0)** - Fix within hours
- Model returning harmful content
- PII exposure
- Prompt injection exploited
- System completely down
- Financial impact

**HIGH (P1)** - Fix within 1 day
- Significant quality degradation
- High error rate (>5%)
- Data drift detected
- Cost overrun (>2x budget)

**MEDIUM (P2)** - Fix within 1 week
- Minor quality issues
- Performance degradation
- Documentation gaps
- Monitoring gaps

**LOW (P3)** - Fix in next sprint
- Optimization opportunities
- Minor improvements
- Nice-to-have features

---

## 🔍 TIPS FOR MAXIMUM QUALITY

1. **Evaluate BEFORE deploying** - Never ship without metrics
2. **Log EVERYTHING** - You'll need it for debugging
3. **Cache AGGRESSIVELY** - LLM calls are expensive
4. **Fail GRACEFULLY** - Have fallbacks for every failure mode
5. **Monitor CONTINUOUSLY** - Drift is silent
6. **Version EVERYTHING** - Prompts, models, data
7. **Test ADVERSARIALLY** - Try to break your system
8. **Document ASSUMPTIONS** - Future you will thank you
9. **Cost TRACK always** - AI budgets blow up fast
10. **Human REVIEW periodically** - Automated metrics miss things

---

## 🔄 ITERATION PATTERN

After initial implementation:
1. "Review quality" → Evaluate, A/B test, analyze errors
2. "Review safety" → Red team, test edge cases
3. "Review cost" → Optimize prompts, caching, model selection
4. "Review latency" → Streaming, caching, infra
5. Continue until all metrics acceptable
