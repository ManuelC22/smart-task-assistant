import { Injectable } from '@nestjs/common';

type MetricName =
  | 'auth_failures_total'
  | 'auth_invalid_refresh_total'
  | 'planning_runs_total'
  | 'planning_runs_success_total'
  | 'planning_runs_failed_total'
  | 'calendar_sync_success_total'
  | 'calendar_sync_failure_total'
  | 'http_errors_total';

interface LatencySample {
  durationMs: number;
  timestamp: number;
}

@Injectable()
export class MetricsService {
  private readonly counters: Map<string, number> = new Map<string, number>();
  private readonly latencySamples: Map<string, LatencySample[]> = new Map<string, LatencySample[]>();

  increment(metric: MetricName, labels?: Record<string, string>): void {
    const key = this.buildKey(metric, labels);
    this.counters.set(key, (this.counters.get(key) ?? 0) + 1);
  }

  recordLatency(route: string, durationMs: number): void {
    const existing = this.latencySamples.get(route);
    const samples: LatencySample[] = existing ?? [];
    if (!existing) {
      this.latencySamples.set(route, samples);
    }
    samples.push({ durationMs, timestamp: Date.now() });
    // Keep last 1000 samples per route to avoid unbounded growth
    if (samples.length > 1000) {
      samples.splice(0, samples.length - 1000);
    }
  }

  getCounter(metric: MetricName, labels?: Record<string, string>): number {
    return this.counters.get(this.buildKey(metric, labels)) ?? 0;
  }

  getPercentile(route: string, percentile: 95 | 99): number {
    const samples = this.latencySamples.get(route);
    if (!samples || samples.length === 0) return 0;
    const sorted = [...samples].sort((a, b) => a.durationMs - b.durationMs);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)].durationMs;
  }

  snapshot(): Record<string, number> {
    const result: Record<string, number> = {};
    for (const [key, value] of this.counters.entries()) {
      result[key] = value;
    }
    return result;
  }

  private buildKey(metric: string, labels?: Record<string, string>): string {
    if (!labels || Object.keys(labels).length === 0) return metric;
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');
    return `${metric}{${labelStr}}`;
  }
}
