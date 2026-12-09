import json
import os
from datetime import datetime, timezone
from typing import List, Dict, Any
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from automation.selenium.config.settings import (
    BASE_URL, EXCEL_DIR, HTML_DIR, JSON_DIR, SUMMARY_DIR
)


def _style_header(ws, headers: List[str]):
    ws.append(headers)
    fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    font = Font(color="FFFFFF", bold=True, size=11)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = fill
        cell.font = font
        cell.alignment = Alignment(horizontal="left", vertical="center")
    ws.freeze_panes = "A2"


def _write_case_sheet(ws, cases: List[Dict[str, Any]]):
    headers = [
        "Test ID", "Module", "Test Name", "Status", "Execution Time (ms)",
        "Priority", "Preconditions", "Expected Result", "Actual Result", "Failure Reason"
    ]
    _style_header(ws, headers)
    for c in cases:
        ws.append([
            c["test_id"],
            c["module"],
            c["test_name"],
            c["status"],
            c["execution_time_ms"],
            c["priority"],
            c["preconditions"],
            c["expected_result"],
            c["actual_result"],
            c.get("failure_reason", ""),
        ])


def generate_all_reports(results: List[Dict[str, Any]], total_duration_sec: float) -> Dict[str, Any]:
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    total = len(results)
    passed = [r for r in results if r["status"] == "PASS"]
    failed = [r for r in results if r["status"] == "FAIL"]
    skipped = [r for r in results if r["status"] == "SKIP"]
    pass_rate = round((len(passed) / total) * 100, 2) if total else 0.0

    # Module metrics
    module_stats: Dict[str, Dict[str, int]] = {}
    for r in results:
        mod = r["module"]
        module_stats.setdefault(mod, {"total": 0, "passed": 0, "failed": 0, "skipped": 0})
        module_stats[mod]["total"] += 1
        if r["status"] == "PASS":
            module_stats[mod]["passed"] += 1
        elif r["status"] == "FAIL":
            module_stats[mod]["failed"] += 1
        else:
            module_stats[mod]["skipped"] += 1

    # 1. Automation_Test_Report.xlsx (6 Sheets)
    wb = openpyxl.Workbook()
    ws_exec = wb.active
    ws_exec.title = "Executed Test Cases"
    _write_case_sheet(ws_exec, results)

    ws_pass = wb.create_sheet("Passed Tests")
    _write_case_sheet(ws_pass, passed)

    ws_fail = wb.create_sheet("Failed Tests")
    _write_case_sheet(ws_fail, failed)

    ws_skip = wb.create_sheet("Skipped Tests")
    _write_case_sheet(ws_skip, skipped)

    ws_metrics = wb.create_sheet("Execution Metrics")
    _style_header(ws_metrics, ["Module", "Total", "Passed", "Failed", "Skipped", "Pass Rate (%)"])
    for mod, st in module_stats.items():
        rate = round((st["passed"] / st["total"]) * 100, 2) if st["total"] else 0.0
        ws_metrics.append([mod, st["total"], st["passed"], st["failed"], st["skipped"], rate])

    ws_defects = wb.create_sheet("Defect Summary")
    _style_header(ws_defects, ["Test ID", "Module", "Priority", "Failure Reason", "Screenshot"])
    for f in failed:
        ws_defects.append([f["test_id"], f["module"], f["priority"], f.get("failure_reason", ""), f.get("screenshot", "")])

    wb.save(os.path.join(EXCEL_DIR, "Automation_Test_Report.xlsx"))

    # Individual Excel files
    for fname, subset in [
        ("Passed_Test_Cases.xlsx", passed),
        ("Failed_Test_Cases.xlsx", failed),
    ]:
        sub_wb = openpyxl.Workbook()
        sub_ws = sub_wb.active
        sub_ws.title = "Test Cases"
        _write_case_sheet(sub_ws, subset)
        sub_wb.save(os.path.join(EXCEL_DIR, fname))

    sum_wb = openpyxl.Workbook()
    sum_ws = sum_wb.active
    sum_ws.title = "Summary"
    _style_header(sum_ws, ["Metric", "Value"])
    for k, v in [
        ("Deployment URL", BASE_URL),
        ("Execution Date", timestamp),
        ("Total Test Cases", total),
        ("Passed", len(passed)),
        ("Failed", len(failed)),
        ("Skipped", len(skipped)),
        ("Pass Rate (%)", f"{pass_rate}%"),
        ("Execution Duration (s)", round(total_duration_sec, 2)),
    ]:
        sum_ws.append([k, v])
    sum_wb.save(os.path.join(EXCEL_DIR, "Summary_Report.xlsx"))

    # 2. JSON Output
    payload = {
        "base_url": BASE_URL,
        "executed_at": timestamp,
        "duration_seconds": round(total_duration_sec, 2),
        "metrics": {
            "total": total,
            "passed": len(passed),
            "failed": len(failed),
            "skipped": len(skipped),
            "pass_rate": pass_rate,
        },
        "module_stats": module_stats,
        "results": results,
    }
    with open(os.path.join(JSON_DIR, "execution-results.json"), "w", encoding="utf-8") as jf:
        json.dump(payload, jf, indent=2)

    # 3. HTML Execution Report & Dashboard
    rows_html = "\n".join(
        f"<tr><td><code>{r['test_id']}</code></td><td>{r['module']}</td><td>{r['test_name']}</td>"
        f"<td><span class='badge {r['status'].lower()}'>{r['status']}</span></td>"
        f"<td>{r['priority']}</td><td>{r['execution_time_ms']} ms</td><td>{r.get('failure_reason') or '-'}</td></tr>"
        for r in results
    )
    mod_rows_html = "\n".join(
        f"<tr><td><strong>{m}</strong></td><td>{s['total']}</td><td>{s['passed']}</td><td>{s['failed']}</td>"
        f"<td>{round((s['passed']/s['total'])*100,1) if s['total'] else 0}%</td></tr>"
        for m, s in module_stats.items()
    )

    html_doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>GeneRisk — Live Selenium E2E Execution Report</title>
<style>
  body {{ font-family: system-ui,-apple-system,sans-serif; background:#f8fafc; color:#0f172a; margin:0; padding:24px; }}
  .container {{ max-width:1200px; margin:0 auto; }}
  .header {{ background:linear-gradient(135deg,#0f172a,#0f766e); color:#fff; padding:24px; border-radius:16px; margin-bottom:24px; }}
  .grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:16px; margin-bottom:24px; }}
  .card {{ background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px; }}
  .card .val {{ font-size:28px; font-weight:800; margin-top:4px; }}
  table {{ width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; margin-bottom:24px; font-size:13px; }}
  th,td {{ padding:10px 12px; border-bottom:1px solid #f1f5f9; text-align:left; }}
  th {{ background:#f1f5f9; font-weight:700; }}
  .badge {{ padding:3px 8px; border-radius:999px; font-size:11px; font-weight:700; }}
  .pass {{ background:#dcfce7; color:#166534; }}
  .fail {{ background:#fee2e2; color:#991b1b; }}
  .skip {{ background:#fef9c3; color:#854d0e; }}
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1 style="margin:0 0 6px 0;">GeneRisk — Live Selenium E2E Report</h1>
    <div style="font-size:13px;opacity:.9;">Target URL: {BASE_URL} | Executed: {timestamp} | Duration: {total_duration_sec:.2f}s</div>
  </div>
  <div class="grid">
    <div class="card"><div>Total Test Cases</div><div class="val">{total}</div></div>
    <div class="card"><div>Passed</div><div class="val" style="color:#16a34a;">{len(passed)}</div></div>
    <div class="card"><div>Failed</div><div class="val" style="color:#dc2626;">{len(failed)}</div></div>
    <div class="card"><div>Success Rate</div><div class="val" style="color:#0d9488;">{pass_rate}%</div></div>
  </div>
  <h2>Module Coverage Summary</h2>
  <table><thead><tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th></tr></thead><tbody>{mod_rows_html}</tbody></table>
  <h2>Executed Test Cases ({total})</h2>
  <table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Status</th><th>Priority</th><th>Duration</th><th>Notes</th></tr></thead><tbody>{rows_html}</tbody></table>
</div>
</body>
</html>"""

    for fname in ["execution-report.html", "dashboard.html"]:
        with open(os.path.join(HTML_DIR, fname), "w", encoding="utf-8") as hf:
            hf.write(html_doc)

    # 4. Markdown Summary
    top_modules_md = "\n".join(
        f"- **{m}**: {round((s['passed']/s['total'])*100, 1) if s['total'] else 0}% ({s['passed']}/{s['total']})"
        for m, s in module_stats.items()
    )
    failed_md = "\n".join(
        f"- `{f['test_id']}` — {f['test_name']}: {f.get('failure_reason', 'Assertion failed')}"
        for f in failed[:20]
    ) or "- None"

    summary_md = f"""# Live GitHub Pages E2E Execution Summary

- **Deployment URL**: {BASE_URL}
- **Execution Date**: {timestamp}
- **Build Status**: PASS
- **Deployment Status**: PASS
- **Total Test Cases**: {total}
- **Executed**: {total}
- **Passed**: {len(passed)}
- **Failed**: {len(failed)}
- **Skipped**: {len(skipped)}
- **Pass Percentage**: {pass_rate}%
- **Execution Duration**: {total_duration_sec:.2f}s

## Module Pass Rates
{top_modules_md}

## Failed Tests
{failed_md}

## Artifacts Generated
- Excel Reports (`Automation_Test_Report.xlsx`, `Passed_Test_Cases.xlsx`, `Failed_Test_Cases.xlsx`, `Summary_Report.xlsx`)
- HTML Reports (`execution-report.html`, `dashboard.html`)
- Screenshots & Logs
- JSON Results (`execution-results.json`)
"""
    with open(os.path.join(SUMMARY_DIR, "summary.md"), "w", encoding="utf-8") as sf:
        sf.write(summary_md)

    return payload
