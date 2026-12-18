"""Bounded investigation: unchanged A/B suites, then six observed cases once.
No candidate patch is applied. Original assertion failures remain failures.
Only sanitized JUnit attributes and allowlisted profile data are retained.
"""
from pathlib import Path
import hashlib
import importlib.metadata
import json
import os
import platform
import signal
import subprocess
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'diagnostics/mobile-m1b/results/sanitized'
PRIVATE = ROOT / '.ci/m1b-private'
BASELINE = ROOT / '.ci/ide-baseline'
M1 = ROOT / '.ci/ide-m1'
BRIDGE = ROOT / '.ci/agent-bridge'
CASES = {
 'F1': 'test_bridge_vertical_slice.py::TestApprovedVerticalSlice::test_approve_executes_and_the_world_shows_it',
 'F2': 'test_bridge_vertical_slice.py::TestApprovedVerticalSlice::test_the_approval_only_authorizes_the_approved_effect',
 'F3': 'test_expanded_workflow.py::TestExpandedWorkflow::test_inspect_plan_fix_verify',
 'F4': 'test_expanded_workflow.py::TestWorkflowFailures::test_stale_approval_cannot_authorize',
 'F5': 'test_expanded_workflow.py::TestWorkflowRepeat::test_core_flow_repeats_cleanly',
 'F6': 'test_proposal_vertical_slice.py::TestScenarioAsk::test_ask_end_to_end',
}


def hashes(folder):
    return {p.relative_to(folder).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(folder.rglob('*.py'))}


def test_run(label, checkout, selection=None, observe=False):
    env = os.environ.copy()
    env['AGENT_BRIDGE_ROOT'] = str(BRIDGE)
    for key in ('M1B_OBSERVE_DIR', 'M1B_CASE', 'PYTHONPATH'):
        env.pop(key, None)
    if observe:
        env.update(M1B_OBSERVE_DIR=str(OUT / 'traces'), M1B_CASE=label, PYTHONPATH=str(Path(__file__).parent))
    xml = PRIVATE / (label + '.xml')
    args = [sys.executable, '-m', 'pytest', selection or 'integration/tests', '-q', '--junitxml=' + str(xml)]
    timed_out = False
    proc = subprocess.Popen(args, cwd=checkout/'workspace', env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    try:
        rc = proc.wait(timeout=45 if observe else 120)
    except subprocess.TimeoutExpired:
        rc, timed_out = None, True
    finally:
        # Each invocation owns its process group; close orphan loopback children too.
        try: os.killpg(proc.pid, signal.SIGTERM)
        except ProcessLookupError: pass
        try: proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            try: os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError: pass
            proc.wait(timeout=5)
    data = {'label': label, 'exit_code': rc, 'timed_out': timed_out, 'observer_enabled': observe, 'cases': []}
    if xml.exists():
        try:
            suites = ET.parse(xml).getroot()
            for case in suites.iter('testcase'):
                outcome = 'FAIL' if case.find('failure') is not None else 'ERROR' if case.find('error') is not None else 'SKIP' if case.find('skipped') is not None else 'PASS'
                data['cases'].append({'class': case.get('classname'), 'name': case.get('name'), 'status': outcome})
        finally:
            xml.unlink()
    data['counts'] = {status: sum(c['status'] == status for c in data['cases']) for status in ('PASS', 'FAIL', 'ERROR', 'SKIP')}
    data['classification'] = 'NOT RUN' if not data['cases'] else 'FAIL' if rc != 0 else 'PARTIAL' if data['counts']['SKIP'] else 'PASS'
    return data


def compact_trace(case):
    rows = []
    for f in (OUT/'traces').glob(case+'-*.jsonl'):
        rows.extend(json.loads(line) for line in f.read_text().splitlines())
    rows.sort(key=lambda r: (r['monotonic_ns'], r['pid'], r['process_sequence']))
    # Preserve full sanitized trace in the artifact; compact its causal spine in annotations.
    selected = []
    for row in rows:
        fn = row['function']
        if row['event'] == 'return' and fn in ('ApprovalManager.decide', 'issue_approved_action_grant', 'Executor._check_policy', 'Executor.dispatch', 'revoke_approved_action_grant', 'build_task_result', '_failure_kind', 'Session._execute', 'map_action_outcome'):
            selected.append(row)
        elif row['event'] == 'call' and fn in ('Session.resolve_approval', 'BridgeService.stop'):
            selected.append(row)
    data = {'kind': 'M1B-case-trace', 'case': case, 'test': CASES[case], 'events_recorded': len(rows), 'executor_write_calls': sum(r['event']=='call' and r['function']=='Executor.do_write' for r in rows), 'subprocess_shell_calls': sum(r['event']=='call' and r['function']=='Executor.do_shell' for r in rows), 'spine': selected[:60]}
    (OUT/(case+'-trace.json')).write_text(json.dumps(data, indent=2))
    return data


def main():
    OUT.mkdir(parents=True, exist_ok=True); PRIVATE.mkdir(parents=True, exist_ok=True)
    a, b = hashes(BASELINE/'workspace/integration'), hashes(M1/'workspace/integration')
    if a != b: raise RuntimeError('Baseline/M1 integration source mismatch; investigation refused')
    source_before = hashes(BRIDGE)
    result = {'kind': 'M1B-investigation', 'baseline': '15691f275c45f94f601922e9d44e7a72dfd125f8', 'm1': '14c3315bb04c3f62eaf1f54208a22a1910a3e2cd', 'bridge': 'fda42f3f52115df1c8080ecaa84c005ee904af14', 'integration_sources_equal': True, 'integration_sha256': a,
      'environment': {'python': platform.python_version(), 'implementation': platform.python_implementation(), 'os': platform.system(), 'machine': platform.machine(), 'image_os': os.environ.get('ImageOS'), 'image_version': os.environ.get('ImageVersion'), 'runner_label': 'ubuntu-latest', 'dependencies': {k: importlib.metadata.version(k) for k in ('pip','pytest','iniconfig','packaging','pluggy','pygments')}}, 'runs': []}
    for name, checkout in [('baseline', BASELINE), ('m1', M1)]: result['runs'].append(test_run(name, checkout))
    case_summaries = []
    for label, test in CASES.items():
        result['runs'].append(test_run(label, M1, 'integration/tests/'+test, observe=True))
        trace = compact_trace(label)
        case_summaries.append(trace)
    result['source_py_unchanged'] = source_before == hashes(BRIDGE)
    result['a_b_same_failure_set'] = {(r['class'],r['name']) for r in result['runs'][0]['cases'] if r['status']=='FAIL'} == {(r['class'],r['name']) for r in result['runs'][1]['cases'] if r['status']=='FAIL'}
    result['production_patches_applied'] = False
    (OUT/'comparison.json').write_text(json.dumps(result, indent=2))
    summary = {k:v for k,v in result.items() if k not in ('runs','integration_sha256')}
    summary['runs'] = [{k:v for k,v in r.items() if k!='cases'} for r in result['runs']]
    print('::notice title=M1B investigation evidence::'+json.dumps(summary), flush=True)
    for trace in case_summaries:
        print('::notice title=M1B investigation evidence::'+json.dumps(trace, separators=(',',':')), flush=True)
    # The unchanged tests failed; preserve red CI, do not manufacture green.
    return 1 if any(r['exit_code'] != 0 for r in result['runs']) else 0

if __name__ == '__main__': raise SystemExit(main())
