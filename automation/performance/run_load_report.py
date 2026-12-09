import json
import os
import sys
from datetime import datetime, timezone

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
VULN_DIR = os.path.join(ROOT_DIR, "Vulnerability Test Results")
PERF_DIR = os.path.join(ROOT_DIR, "Test Results", "Performance")
os.makedirs(VULN_DIR, exist_ok=True)
os.makedirs(PERF_DIR, exist_ok=True)


def parse_k6_summary(summary_path: str) -> dict:
    with open(summary_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    metrics = data.get("metrics", {})
    reqs = metrics.get("http_reqs", {}).get("values", {})
    dur = metrics.get("http_req_duration", {}).get("values", {})
    failed = metrics.get("http_req_failed", {}).get("values", {})

    return {
        "source": "k6",
        "total_requests": int(reqs.get("count", 0)),
        "rps": round(float(reqs.get("rate", 0.0)), 2),
        "avg_ms": round(float(dur.get("avg", 0.0)), 2),
        "min_ms": round(float(dur.get("min", 0.0)), 2),
        "max_ms": round(float(dur.get("max", 0.0)), 2),
        "p95_ms": round(float(dur.get("p(95)", 0.0)), 2),
        "p99_ms": round(float(dur.get("p(99)", dur.get("p(95)", 0.0))), 2),
        "error_rate_pct": round(float(failed.get("rate", 0.0)) * 100, 3),
    }


def main():
    summary_file = sys.argv[1] if len(sys.argv) > 1 else os.path.join(PERF_DIR, "k6-summary.json")
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

    if os.path.exists(summary_file):
        stats = parse_k6_summary(summary_file)
    else:
        raise FileNotFoundError(
            f"k6 summary file not found at {summary_file}. Run k6 with --summary-export={summary_file} first."
        )

    with open(os.path.join(PERF_DIR, "k6-results.json"), "w", encoding="utf-8") as jf:
        json.dump({"executed_at": now, **stats}, jf, indent=2)

    md = f"""# GeneRisk Performance & Load Testing Report

- **Executed At**: {now}
- **Engine**: k6 Load Generator
- **Baseline Scenario**: 100 concurrent virtual users

## Measured Metrics
- **Total Requests**: {stats['total_requests']}
- **Requests Per Second (RPS)**: {stats['rps']} req/sec
- **Average Response Time**: {stats['avg_ms']} ms
- **Minimum Response Time**: {stats['min_ms']} ms
- **Maximum Response Time**: {stats['max_ms']} ms
- **P95 Response Time**: {stats['p95_ms']} ms
- **P99 Response Time**: {stats['p99_ms']} ms
- **Error Rate**: {stats['error_rate_pct']}%

## Multi-Tool Scripts Included
- `Vulnerability Test Results/k6-load-test.js`
- `Vulnerability Test Results/artillery-load-test.yml`
- `Vulnerability Test Results/jmeter-test-plan.jmx`
"""
    with open(os.path.join(VULN_DIR, "performance-report.md"), "w", encoding="utf-8") as mf:
        mf.write(md)

    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>GeneRisk — k6 Load QA Report</title>
<style>
body{{font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px;}}
.container{{max-width:1000px;margin:0 auto;}}
.hdr{{background:linear-gradient(135deg,#0f172a,#4338ca);color:#fff;padding:24px;border-radius:16px;margin-bottom:24px;}}
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;}}
.card{{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;}}
.val{{font-size:26px;font-weight:800;margin-top:4px;color:#4338ca;}}
</style></head><body><div class="container">
<div class="hdr"><h1 style="margin:0 0 6px 0;">GeneRisk — k6 Load Testing Report</h1>
<div style="font-size:13px;opacity:.9;">Baseline 100 Virtual Users | Executed: {now}</div></div>
<div class="grid">
  <div class="card"><div>Throughput (RPS)</div><div class="val">{stats['rps']} req/s</div></div>
  <div class="card"><div>Total Requests</div><div class="val">{stats['total_requests']}</div></div>
  <div class="card"><div>Avg Response</div><div class="val">{stats['avg_ms']} ms</div></div>
  <div class="card"><div>Min / Max</div><div class="val">{stats['min_ms']} / {stats['max_ms']} ms</div></div>
  <div class="card"><div>P95 Latency</div><div class="val">{stats['p95_ms']} ms</div></div>
  <div class="card"><div>Error Rate</div><div class="val">{stats['error_rate_pct']}%</div></div>
</div>
</div></body></html>"""
    with open(os.path.join(PERF_DIR, "k6-report.html"), "w", encoding="utf-8") as hf:
        hf.write(html)

    print(f"Performance Report Generated: {stats['rps']} req/s, avg={stats['avg_ms']}ms, err={stats['error_rate_pct']}%")


if __name__ == "__main__":
    main()
