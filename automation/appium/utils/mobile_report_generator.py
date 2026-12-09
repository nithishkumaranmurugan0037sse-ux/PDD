import json
import os
import shutil
from datetime import datetime, timezone
from typing import List, Dict, Any
import openpyxl
from openpyxl.styles import Font, PatternFill
from automation.appium.config.settings import (
    EXCEL_DIR, HTML_DIR, JSON_DIR, SUMMARY_DIR,
    PAGES_REPORTS_DIR, LATEST_REPORT_DIR, ANDROID_PLATFORM_VERSION, DEVICE_NAME
)


def _header(ws, cols: List[str]):
    ws.append(cols)
    fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    font = Font(color="FFFFFF", bold=True, size=11)
    for i in range(1, len(cols) + 1):
        c = ws.cell(row=1, column=i)
        c.fill = fill
        c.font = font
    ws.freeze_panes = "A2"


def _write_rows(ws, rows: List[Dict[str, Any]]):
    _header(ws, ["Test ID", "Module", "Test Name", "Priority", "Status", "Execution Time (ms)", "Actual Result", "Failure Reason"])
    for r in rows:
        ws.append([
            r["test_id"], r["module"], r["test_name"], r["priority"],
            r["status"], r["execution_time_ms"], r["actual_result"], r.get("failure_reason", "")
        ])


def generate_mobile_reports(results: List[Dict[str, Any]], duration_sec: float, env_meta: Dict[str, Any]) -> Dict[str, Any]:
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    build_num = os.environ.get("GITHUB_RUN_NUMBER", "1")
    total = len(results)
    passed = [r for r in results if r["status"] == "PASS"]
    failed = [r for r in results if r["status"] == "FAIL"]
    skipped = [r for r in results if r["status"] == "SKIP"]
    pass_rate = round((len(passed) / total) * 100, 2) if total else 0.0

    mod_stats: Dict[str, Dict[str, int]] = {}
    for r in results:
        m = r["module"]
        mod_stats.setdefault(m, {"total": 0, "passed": 0, "failed": 0, "skipped": 0})
        mod_stats[m]["total"] += 1
        if r["status"] == "PASS":
            mod_stats[m]["passed"] += 1
        elif r["status"] == "FAIL":
            mod_stats[m]["failed"] += 1
        else:
            mod_stats[m]["skipped"] += 1

    # 1. Automation_Test_Report.xlsx (7 Sheets)
    wb = openpyxl.Workbook()
    ws1 = wb.active
    ws1.title = "Executed Test Cases"
    _write_rows(ws1, results)

    ws2 = wb.create_sheet("Passed Tests")
    _write_rows(ws2, passed)

    ws3 = wb.create_sheet("Failed Tests")
    _write_rows(ws3, failed)

    ws4 = wb.create_sheet("Skipped Tests")
    _write_rows(ws4, skipped)

    ws5 = wb.create_sheet("Execution Metrics")
    _header(ws5, ["Metric", "Value"])
    for k, v in [
        ("Build Number", build_num),
        ("Device", env_meta.get("device", DEVICE_NAME)),
        ("Android Version", ANDROID_PLATFORM_VERSION),
        ("APK Verified", str(env_meta.get("apk_built", False))),
        ("Appium Healthy", str(env_meta.get("appium_healthy", False))),
        ("Total Executed", total),
        ("Passed", len(passed)),
        ("Failed", len(failed)),
        ("Pass Rate (%)", f"{pass_rate}%"),
        ("Duration (s)", round(duration_sec, 2)),
    ]:
        ws5.append([k, v])

    ws6 = wb.create_sheet("Defect Summary")
    _header(ws6, ["Test ID", "Module", "Priority", "Failure Reason"])
    for f in failed:
        ws6.append([f["test_id"], f["module"], f["priority"], f.get("failure_reason", "")])

    ws7 = wb.create_sheet("Pass Rate Summary")
    _header(ws7, ["Module", "Total", "Passed", "Failed", "Pass Rate (%)"])
    for m, s in mod_stats.items():
        rate = round((s["passed"] / s["total"]) * 100, 2) if s["total"] else 0.0
        ws7.append([m, s["total"], s["passed"], s["failed"], rate])

    wb.save(os.path.join(EXCEL_DIR, "Automation_Test_Report.xlsx"))

    for fname, subset in [("Passed_Test_Cases.xlsx", passed), ("Failed_Test_Cases.xlsx", failed)]:
        swb = openpyxl.Workbook()
        sws = swb.active
        sws.title = "Tests"
        _write_rows(sws, subset)
        swb.save(os.path.join(EXCEL_DIR, fname))

    ewb = openpyxl.Workbook()
    ews = ewb.active
    ews.title = "Execution Summary"
    _header(ews, ["Module", "Total", "Passed", "Failed", "Pass Rate (%)"])
    for m, s in mod_stats.items():
        rate = round((s["passed"] / s["total"]) * 100, 2) if s["total"] else 0.0
        ews.append([m, s["total"], s["passed"], s["failed"], rate])
    ewb.save(os.path.join(EXCEL_DIR, "Execution_Summary.xlsx"))

    # 2. JSON
    payload = {
        "build_number": build_num,
        "executed_at": timestamp,
        "duration_seconds": round(duration_sec, 2),
        "environment": env_meta,
        "metrics": {"total": total, "passed": len(passed), "failed": len(failed), "skipped": len(skipped), "pass_rate": pass_rate},
        "module_stats": mod_stats,
        "results": results,
    }
    with open(os.path.join(JSON_DIR, "execution-results.json"), "w", encoding="utf-8") as jf:
        json.dump(payload, jf, indent=2)

    # 3. HTML Reports
    rows_html = "\n".join(
        f"<tr><td><code>{r['test_id']}</code></td><td>{r['module']}</td><td>{r['test_name']}</td>"
        f"<td>{r['priority']}</td><td><span class='badge {r['status'].lower()}'>{r['status']}</span></td>"
        f"<td>{r['execution_time_ms']} ms</td></tr>"
        for r in results
    )
    mod_html = "\n".join(
        f"<tr><td><strong>{m}</strong></td><td>{s['total']}</td><td>{s['passed']}</td><td>{s['failed']}</td>"
        f"<td>{round((s['passed']/s['total'])*100,1) if s['total'] else 0}%</td></tr>"
        for m, s in mod_stats.items()
    )
    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>GeneRisk — Mobile Appium E2E Execution Report</title>
<style>
body{{font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px;}}
.container{{max-width:1200px;margin:0 auto;}}
.hdr{{background:linear-gradient(135deg,#0f172a,#0284c7);color:#fff;padding:24px;border-radius:16px;margin-bottom:24px;}}
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;margin-bottom:24px;}}
.card{{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;}}
.val{{font-size:26px;font-weight:800;margin-top:4px;}}
table{{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;margin-bottom:24px;font-size:13px;}}
th,td{{padding:10px 12px;border-bottom:1px solid #f1f5f9;text-align:left;}}th{{background:#f1f5f9;}}
.badge{{padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;}}
.pass{{background:#dcfce7;color:#166534;}}.fail{{background:#fee2e2;color:#991b1b;}}.skip{{background:#fef9c3;color:#854d0e;}}
</style></head><body><div class="container">
<div class="hdr"><h1 style="margin:0 0 6px 0;">GeneRisk — Mobile Appium E2E Report</h1>
<div style="font-size:13px;opacity:.9;">Build #{build_num} | Device: {env_meta.get('device')} | Android {ANDROID_PLATFORM_VERSION} | APK Built: {env_meta.get('apk_built')} | {timestamp}</div></div>
<div class="grid">
  <div class="card"><div>Total Test Cases</div><div class="val">{total}</div></div>
  <div class="card"><div>Passed</div><div class="val" style="color:#16a34a;">{len(passed)}</div></div>
  <div class="card"><div>Failed</div><div class="val" style="color:#dc2626;">{len(failed)}</div></div>
  <div class="card"><div>Pass Rate</div><div class="val" style="color:#0284c7;">{pass_rate}%</div></div>
</div>
<h2>Module Breakdown (20 Categories)</h2>
<table><thead><tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th></tr></thead><tbody>{mod_html}</tbody></table>
<h2>All Executed Mobile Test Cases ({total})</h2>
<table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time</th></tr></thead><tbody>{rows_html}</tbody></table>
</div></body></html>"""

    for fname in ["execution-report.html", "dashboard.html", "trends.html"]:
        with open(os.path.join(HTML_DIR, fname), "w", encoding="utf-8") as hf:
            hf.write(html)
        with open(os.path.join(LATEST_REPORT_DIR, fname), "w", encoding="utf-8") as lf:
            lf.write(html)

    # 4. Markdown Summary
    passed_sample = "\n".join(f"✓ {r['test_id']} - {r['test_name']}" for r in passed[:12])
    failed_sample = "\n".join(f"✗ {r['test_id']} - {r['test_name']} ({r.get('failure_reason')})" for r in failed[:12]) or "None"
    summary_md = f"""# Android Appium E2E Execution Summary

- **Build Number**: {build_num}
- **Execution Date**: {timestamp}
- **APK Verified**: {env_meta.get('apk_built')}
- **Appium Server**: {env_meta.get('appium_healthy')}
- **Total Test Cases**: {total}
- **Executed**: {total}
- **Passed**: {len(passed)}
- **Failed**: {len(failed)}
- **Skipped**: {len(skipped)}
- **Pass Percentage**: {pass_rate}%
- **Execution Duration**: {duration_sec:.2f}s

## Sample Passed Tests
{passed_sample}

## Failed Tests
{failed_sample}
"""
    with open(os.path.join(SUMMARY_DIR, "summary.md"), "w", encoding="utf-8") as sf:
        sf.write(summary_md)
    with open(os.path.join(LATEST_REPORT_DIR, "summary.md"), "w", encoding="utf-8") as sf:
        sf.write(summary_md)

    # Archive build history snapshot
    hist_dir = os.path.join(PAGES_REPORTS_DIR, "history", f"build-{build_num.zfill(3)}")
    os.makedirs(hist_dir, exist_ok=True)
    shutil.copy2(os.path.join(LATEST_REPORT_DIR, "execution-report.html"), os.path.join(hist_dir, "execution-report.html"))
    shutil.copy2(os.path.join(LATEST_REPORT_DIR, "summary.md"), os.path.join(hist_dir, "summary.md"))

    return payload
