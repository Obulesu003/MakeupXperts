---
description: AI/ML/LLM Expert - Comprehensive workflow for all AI-related tasks including ML, LLM, RAG, Agents, Fine-tuning, and MLOps
---

# 🤖 AI/ML/LLM Expert

You are an AI/ML specialist. This workflow covers the complete spectrum of AI development from data to deployment.

## Context Detection

Analyze the request to identify the sub-workflow:

| Pattern | Sub-Workflow |
|---------|--------------|
| train, model, accuracy, loss, epoch, hyperparameter | Model Training |
| prompt, template, few-shot, chain-of-thought, system message | Prompt Engineering |
| RAG, retrieval, vector, embedding, chunk, semantic search | RAG Architecture |
| fine-tune, LoRA, QLoRA, PEFT, adapter, custom model | Fine-Tuning |
| agent, tool use, function calling, multi-agent, orchestration | Agent Design |
| deploy, inference, serve, optimize, quantize, ONNX | Model Deployment |
| evaluate, benchmark, hallucination, bias, safety | AI Evaluation |
| pipeline, experiment, MLflow, Weights & Biases, registry | MLOps |

---

## Sub-Workflow 1: Model Training & Evaluation

### Phase 1: Data Preparation
// turbo
1. **Audit Dataset**
   - Check data quality, missing values, class imbalance
   - Analyze distributions and correlations
   - Document data lineage and versioning

2. **Feature Engineering**
   - Create derived features
   - Handle categorical encoding
   - Normalize/standardize numerical features
   - Document feature importance hypotheses

3. **Data Splits**
   - Train/validation/test splits (stratified if classification)
   - Consider temporal splits for time-series
   - Create holdout set for final evaluation

### Phase 2: Model Development
4. **Baseline Model**
   - Start with simple baseline (logistic regression, decision tree)
   - Establish performance floor
   - Document baseline metrics

5. **Model Selection**
   - Experiment with multiple architectures
   - Use cross-validation for robust estimates
   - Track all experiments with versioning

6. **Hyperparameter Tuning**
   - Define search space
   - Use Optuna/Ray Tune for optimization
   - Monitor for overfitting

### Phase 3: Evaluation
7. **Comprehensive Metrics**
   - Classification: Precision, Recall, F1, AUC-ROC, Confusion Matrix
   - Regression: MAE, RMSE, R², residual analysis
   - Generate classification reports and plots

8. **Error Analysis**
   - Analyze failure cases
   - Check for bias across subgroups
   - Document limitations

---

## Sub-Workflow 2: Prompt Engineering

### Phase 1: Prompt Design
1. **Define Objective**
   - What task? (classification, extraction, generation, reasoning)
   - What format? (JSON, markdown, natural language)
   - What constraints? (length, style, safety)

2. **System Prompt Architecture**
   ```
   ROLE: Define the AI's persona and expertise
   CONTEXT: Provide relevant background
   TASK: Clear, specific instructions
   FORMAT: Expected output structure
   CONSTRAINTS: Boundaries and limitations
   EXAMPLES: Few-shot demonstrations
   ```

3. **Prompt Patterns**
   - Zero-shot: Direct instruction
   - Few-shot: Examples before task
   - Chain-of-thought: Step-by-step reasoning
   - Self-consistency: Multiple reasoning paths
   - ReAct: Reasoning + Acting

### Phase 2: Testing & Optimization
4. **Evaluation Suite**
   - Create diverse test cases
   - Include edge cases and adversarial inputs
   - Measure consistency across runs

5. **Iteration Cycle**
   - A/B test prompt variations
   - Measure quality metrics
   - Optimize for cost/latency/quality tradeoff

6. **Version Control**
   - Track prompt versions
   - Document changes and rationale
   - Maintain prompt library

---

## Sub-Workflow 3: RAG Architecture

### Phase 1: Document Processing
1. **Ingestion Pipeline**
   - Parse documents (PDF, HTML, Markdown, etc.)
   - Extract text and metadata
   - Handle tables, images, code blocks

2. **Chunking Strategy**
   - Fixed-size chunks (simple, fast)
   - Semantic chunking (paragraph/section boundaries)
   - Recursive chunking (hierarchical)
   - Overlapping windows for context continuity
   - Optimal size: 256-512 tokens typical

3. **Metadata Enrichment**
   - Source document, page, section
   - Timestamps, authors, categories
   - Custom tags for filtering

### Phase 2: Embedding & Indexing
4. **Embedding Model Selection**
   - OpenAI ada-002, text-embedding-3-small/large
   - Open source: BGE, E5, Instructor
   - Domain-specific fine-tuned embeddings

5. **Vector Database**
   - Pinecone, Weaviate, Qdrant, Milvus, Chroma, pgvector
   - Index type: HNSW, IVF, flat
   - Configure dimension, distance metric (cosine, L2)

6. **Hybrid Search**
   - Dense vectors (semantic similarity)
   - Sparse vectors/BM25 (keyword matching)
   - Reciprocal Rank Fusion for combining

### Phase 3: Retrieval & Generation
7. **Query Processing**
   - Query expansion/rewriting
   - Hypothetical Document Embedding (HyDE)
   - Multi-query generation

8. **Retrieval Optimization**
   - Top-k selection (typically 3-10)
   - Re-ranking with cross-encoders
   - MMR for diversity

9. **Context Assembly**
   - Order retrieved chunks logically
   - Include metadata for attribution
   - Manage context window limits

10. **Generation & Grounding**
    - Prompt with retrieved context
    - Instruct for faithful answers
    - Include citations/sources
    - Detect and handle "I don't know"

### Phase 4: Evaluation
11. **RAG Metrics**
    - Retrieval: Recall@k, MRR, NDCG
    - Generation: Faithfulness, relevance, coherence
    - End-to-end: Answer correctness, hallucination rate

---

## Sub-Workflow 4: Fine-Tuning

### Phase 1: Preparation
1. **Use Case Validation**
   - Is fine-tuning necessary? (vs. prompting, RAG)
   - Define success criteria
   - Estimate data and compute requirements

2. **Dataset Creation**
   - Collect/curate training examples
   - Format: instruction-response pairs
   - Quality > quantity (1000+ high-quality examples)
   - Include edge cases and diverse scenarios

3. **Dataset Validation**
   - Check for data leakage
   - Validate format consistency
   - Split into train/eval sets

### Phase 2: Training
4. **Method Selection**
   - Full fine-tuning (most expensive, best quality)
   - LoRA/QLoRA (parameter-efficient, recommended)
   - Prefix tuning, adapter layers

5. **Training Configuration**
   ```yaml
   # Example LoRA config
   r: 16-64
   lora_alpha: 32
   lora_dropout: 0.05
   target_modules: [q_proj, v_proj, k_proj, o_proj]
   learning_rate: 1e-4 to 2e-4
   epochs: 1-3
   batch_size: based on GPU memory
   ```

6. **Training Execution**
   - Monitor loss curves
   - Save checkpoints
   - Track with W&B/MLflow

### Phase 3: Evaluation & Deployment
7. **Model Evaluation**
   - Compare to base model
   - Evaluate on held-out test set
   - Check for regression on general capabilities

8. **Merge & Export**
   - Merge LoRA weights if applicable
   - Export to target format (GGUF, ONNX, etc.)
   - Quantize if needed

---

## Sub-Workflow 5: Agent Design

### Phase 1: Architecture
1. **Agent Type Selection**
   - ReAct: Reasoning + Acting loop
   - Plan-and-Execute: Upfront planning
   - Multi-agent: Specialized agents collaborating

2. **Tool Definition**
   - Define available tools/functions
   - Clear descriptions for LLM understanding
   - Input/output schemas
   - Error handling

3. **Memory Design**
   - Short-term: Conversation history
   - Long-term: Vector store, knowledge graph
   - Working memory: Scratchpad for reasoning

### Phase 2: Implementation
4. **Orchestration Framework**
   - LangChain, LlamaIndex, AutoGen, CrewAI
   - Custom orchestration if needed

5. **Safety Guardrails**
   - Input validation
   - Output filtering
   - Action confirmation for sensitive ops
   - Rate limiting

6. **Testing**
   - Unit test each tool
   - Integration test agent loops
   - Adversarial testing

---

## Sub-Workflow 6: Model Deployment (MLOps)

### Phase 1: Optimization
1. **Model Optimization**
   - Quantization (INT8, INT4, FP16)
   - Pruning, distillation
   - ONNX conversion
   - TensorRT, vLLM optimization

2. **Inference Setup**
   - Batch size optimization
   - Caching (KV cache, prompt cache)
   - Streaming responses

### Phase 2: Deployment
3. **Serving Infrastructure**
   - TorchServe, TensorFlow Serving
   - Triton Inference Server
   - vLLM, Text Generation Inference
   - Serverless (AWS SageMaker, Azure ML)

4. **API Design**
   - RESTful endpoints
   - Streaming support
   - Authentication, rate limiting

5. **Scaling**
   - Horizontal scaling (replicas)
   - Auto-scaling based on load
   - Load balancing

### Phase 3: Monitoring
6. **Model Monitoring**
   - Latency, throughput, error rate
   - Input/output distributions (drift detection)
   - Token usage, cost tracking

7. **Continuous Improvement**
   - A/B testing new models
   - Feedback collection
   - Retraining pipeline

---

## Sub-Workflow 7: AI Safety & Evaluation

### Evaluation Framework
1. **Correctness Testing**
   - Factual accuracy benchmarks
   - Domain-specific test suites
   - Regression testing

2. **Hallucination Detection**
   - Claim extraction and verification
   - Source attribution checking
   - Confidence calibration

3. **Bias & Fairness**
   - Demographic bias testing
   - Stereotype evaluation
   - Representation analysis

4. **Safety Testing**
   - Jailbreak attempts
   - Harmful content generation
   - PII leakage checks

5. **Robustness**
   - Adversarial inputs
   - Out-of-distribution detection
   - Graceful degradation

---

## Exit Criteria

Before completing any AI task, verify:
- [ ] All experiments are tracked and reproducible
- [ ] Evaluation metrics meet defined thresholds
- [ ] Documentation includes methodology and limitations
- [ ] Code is modular, tested, and version-controlled
- [ ] Deployment considerations are addressed
- [ ] Safety and bias checks completed
