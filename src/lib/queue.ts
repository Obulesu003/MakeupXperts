import { redis } from "@/lib/redis";
import { logger } from "@/lib/logger";

interface Job<T> {
  id: string;
  data: T;
  type: string;
  createdAt: number;
}

const QUEUE_KEY = "queue:sms";

/**
 * Enqueue a job to the Redis List
 */
export async function enqueueJob<T>(type: string, data: T) {
  const job: Job<T> = {
    id: crypto.randomUUID(),
    type,
    data,
    createdAt: Date.now(),
  };

  try {
    await redis.lpush(QUEUE_KEY, JSON.stringify(job));
    return job.id;
  } catch (error) {
    logger.error("[QUEUE] Failed to enqueue job", { type, error });
    return null;
  }
}

/**
 * Process N jobs from the queue
 * Intended to be called by a Cron Job
 */
export async function processQueue<T>(
  batchSize: number,
  handler: (job: Job<T>) => Promise<boolean>
) {
  let processed = 0;
  let failed = 0;

  for (let i = 0; i < batchSize; i++) {
    // RPOP: Remove from the tail (FIFO)
    const jobStr = await redis.rpop(QUEUE_KEY);
    
    if (!jobStr) break; // Queue empty

    const job: Job<T> = (typeof jobStr === "string" ? JSON.parse(jobStr) : jobStr);

    try {
      const success = await handler(job);
      if (success) {
        processed++;
      } else {
        // Option: Dead Letter Queue (DLQ) with Metadata
        const failedJob = { ...job, error: "Job handler returned false", failedAt: Date.now() };
        await redis.lpush(`${QUEUE_KEY}:dlq`, JSON.stringify(failedJob));
        failed++;
      }
    } catch (error: any) {
       logger.error("[QUEUE] Job processing failed", { jobId: job.id, error });
       const failedJob = { ...job, error: error.message || String(error), failedAt: Date.now() };
       await redis.lpush(`${QUEUE_KEY}:dlq`, JSON.stringify(failedJob));
       failed++;
    }
  }

  return { processed, failed };
}

/**
 * Get Queue Metrics
 */
export async function getQueueMetrics() {
  const pending = await redis.llen(QUEUE_KEY);
  const dlq = await redis.llen(`${QUEUE_KEY}:dlq`);
  return { pending, dlq };
}
