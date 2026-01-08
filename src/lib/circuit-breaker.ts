import { logger } from "@/lib/logger";

enum CircuitState {
  CLOSED,   // Normal operation
  OPEN,     // Failing, reject requests
  HALF_OPEN // Testing recovery
}

interface CircuitBreakerOptions {
  failureThreshold: number; // Number of failures before opening
  resetTimeout: number;     // Time to wait before half-open (ms)
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount = 0;
  private lastFailureTime = 0;
  private readonly name: string;
  private readonly options: CircuitBreakerOptions;

  private probeInFlight = false;

  constructor(name: string, options: CircuitBreakerOptions) {
    this.name = name;
    this.options = options;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() - this.lastFailureTime > this.options.resetTimeout) {
        this.transition(CircuitState.HALF_OPEN);
      } else {
        const msg = `CircuitBreaker '${this.name}' is OPEN. Request blocked.`;
        logger.warn(msg);
        throw new Error(msg);
      }
    }

    if (this.state === CircuitState.HALF_OPEN) {
      if (this.probeInFlight) {
        // Prevent Thundering Herd: If a probe is already running, block others
        const msg = `CircuitBreaker '${this.name}' is HALF_OPEN (Probing). Request blocked.`;
        logger.warn(msg);
        throw new Error(msg);
      }
      this.probeInFlight = true;
    }

    try {
      const result = await fn();
      
      if (this.state === CircuitState.HALF_OPEN) {
        this.transition(CircuitState.CLOSED);
      }
      
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    } finally {
       // Ensure probe flag is reset if we leave HALF_OPEN or finish probing
       if (this.state !== CircuitState.HALF_OPEN) {
         this.probeInFlight = false;
       }
    }
  }

  private recordFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    logger.warn(`CircuitBreaker '${this.name}' recorded failure (${this.failureCount}/${this.options.failureThreshold})`);

    // If we failed while probing (HALF_OPEN), immediately re-open
    if (this.state === CircuitState.HALF_OPEN) {
       this.transition(CircuitState.OPEN);
       return;
    }

    if (this.failureCount >= this.options.failureThreshold) {
      this.transition(CircuitState.OPEN);
    }
  }

  private transition(newState: CircuitState) {
    this.state = newState;
    if (newState === CircuitState.CLOSED) {
      this.failureCount = 0;
      logger.info(`CircuitBreaker '${this.name}' closed (recovered).`);
    } else if (newState === CircuitState.OPEN) {
      logger.error(`CircuitBreaker '${this.name}' OPENED. Next retry in ${this.options.resetTimeout}ms.`);
    } else if (newState === CircuitState.HALF_OPEN) {
      logger.info(`CircuitBreaker '${this.name}' HALF_OPEN. Testing availability.`);
    }
  }
}
