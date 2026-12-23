#!/usr/bin/env python3
"""Wait until GitHub has published the latest commit, then stop.

  python3 tools/wait_for_live.py

Run it right after a push. It usually takes 30 to 60 seconds. Needs the gh command.
"""
import json, subprocess, sys, time

sha = subprocess.run(["git", "rev-parse", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()
start, error = time.time(), ""
while time.time() - start < 240:
    r = subprocess.run(["gh", "api", f"repos/jtamiace/portfolio/actions/runs?head_sha={sha}"], capture_output=True, text=True)
    if r.returncode:
        error = r.stderr.strip()
    else:
        runs = json.loads(r.stdout)["workflow_runs"]
        if runs and all(x["status"] == "completed" for x in runs):
            result = runs[0]["conclusion"]
            print(f"{sha[:7]}: {result} after {time.time() - start:.0f}s")
            sys.exit(result != "success")
    time.sleep(4)
sys.exit(f"{sha[:7]}: not finished after 4 minutes. {error}")
