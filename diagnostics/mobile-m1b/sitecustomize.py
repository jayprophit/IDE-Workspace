"""Observation only, enabled explicitly for six disposable diagnostic cases.
No wrappers, replacement return values, grants, approval changes or source edits.
CPython profiling adds overhead: full A/B suites run WITHOUT this observer.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import threading
import time

DEST = os.environ.get('M1B_OBSERVE_DIR', '')
CASE = os.environ.get('M1B_CASE', '')
ROOT = os.environ.get('AGENT_BRIDGE_ROOT', '')
TARGETS = {
 'aether_policy_bridge.py': {'issue_approved_action_grant', 'revoke_approved_action_grant', 'evaluate_capability_request', 'PolicyEngine.evaluate', 'exact_policy_resource'},
 'executor.py': {'Executor.dispatch', 'Executor._check_policy', 'Executor.do_write', 'Executor.do_shell', 'Executor.do_test', 'Executor._record'},
 'runtime.py': {'RuntimeApproval.request', 'Session.resolve_approval', 'Session._execute', 'AgentRuntime.authorize_workspace', 'AgentRuntime.register_action'},
 'bridge.py': {'build_task_result', '_failure_kind'},
 'policy.py': {'ApprovalManager.decide'},
 'actions.py': {'submit_directed_action', 'map_action_outcome', 'build_bridge_action'},
 'events.py': {'EventBus.emit'},
 'bridge_service.py': {'BridgeService.stop'},
}
LOCK = threading.Lock()
SEQ = 0
FIXTURE = re.compile(r'^(gate|scenario|calc|test_calc|test_sanity|never-approved|SHOULD-NEVER-RUN|src|dst|round[0-9]+)\.(txt|py)$')


def path_label(value):
    s = str(value)
    # Preserve the leading slash difference that is under investigation.
    s = re.sub(r'(/?)tmp/(?:ide_slice_|ide_expand_|ide_scen_|p7_ide_ws_)[^/\\\s]+', lambda m: m[1] + '<TEMP>', s)
    if '<TEMP>' in s and len(s) <= 280:
        return s
    if s.startswith(('workspace:/m1b-policy-fixture', 'workspace:m1b-policy-fixture', '/m1b-policy-fixture')):
        return s
    if FIXTURE.fullmatch(s):
        return s
    return {'redacted_path_sha256': hashlib.sha256(str(value).encode()).hexdigest()}


def identifier(value):
    s = str(value)
    return s if re.fullmatch(r'[a-zA-Z0-9_.:-]{1,128}', s) else '<redacted-id>'


def action_view(a):
    if not isinstance(a, dict):
        return None
    d = {k: path_label(a[k]) for k in ('path', 'src', 'dest', 'resource', 'workspace') if k in a}
    for k in ('action', 'action_id', 'proposal_id', 'session_id', 'task_id', 'idempotency_key'):
        if k in a:
            d[k] = identifier(a[k])
    for k in ('content', 'command'):
        if isinstance(a.get(k), str):
            d[k + '_sha256'] = hashlib.sha256(a[k].encode()).hexdigest()
            d[k + '_bytes'] = len(a[k].encode())
    p = a.get('principal')
    if isinstance(p, dict):
        d['principal'] = {k: identifier(p[k]) for k in ('kind', 'id', 'on_behalf_of') if k in p}
    return d


def result_view(r):
    if not isinstance(r, dict):
        return identifier(r) if isinstance(r, (str, bool, int)) else None
    keys = ('ok', 'allowed', 'granted', 'executed', 'verified', 'effect_verified', 'effect_achieved', 'blocked', 'dedup', 'deduped', 'denied_actions', 'exit_code', 'passed', 'status', 'kind', 'decision', 'approved', 'level', 'capability', 'risk', 'outcome', 'action_id', 'task_id', 'session_id', 'approval_id')
    d = {k: r[k] if r[k] is None or isinstance(r[k], (bool, int)) else identifier(r[k]) for k in keys if k in r}
    if 'resource' in r:
        d['resource'] = path_label(r['resource'])
    error = str(r.get('error', ''))
    if error:
        d['error_sha256'] = hashlib.sha256(error.encode()).hexdigest()
        d['error_category'] = 'default-deny' if 'default-deny' in error else 'timeout' if 'TIMEOUT' in error else 'executable-not-found' if 'executable not found' in error else 'other-redacted'
    if isinstance(r.get('errors'), list):
        d['error_kinds'] = [identifier(e.get('kind', '')) for e in r['errors'] if isinstance(e, dict)]
    for k in ('files_created', 'files_modified', 'files_deleted', 'commands_executed'):
        if isinstance(r.get(k), list):
            d[k + '_count'] = len(r[k])
    if isinstance(r.get('output'), dict):
        d['output'] = result_view(r['output'])
    return d


def world(workspace):
    p = Path(workspace)
    if not re.match(r'^/tmp/(?:ide_slice_|ide_expand_|ide_scen_|p7_ide_ws_)', str(p)):
        return []
    out = []
    for name in ('gate.txt', 'scenario.txt', 'calc.py', 'round0.txt', 'round1.txt', 'SHOULD-NEVER-RUN.txt'):
        f = p / name
        row = {'name': name, 'exists': f.is_file()}
        if row['exists'] and f.stat().st_size <= 4096:
            data = f.read_bytes()
            row.update(bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
        out.append(row)
    return out


def observe(frame, event, arg):
    global SEQ
    if event not in ('call', 'return'):
        return
    file = Path(frame.f_code.co_filename)
    name = frame.f_code.co_qualname
    if name not in TARGETS.get(file.name, set()):
        return
    if file.name != 'bridge_service.py' and str(file.parent) != ROOT:
        return
    try:
        v = frame.f_locals
        row = {'case': CASE, 'pid': os.getpid(), 'thread': threading.current_thread().name, 'monotonic_ns': time.monotonic_ns(), 'source': file.name, 'line': frame.f_lineno, 'function': name, 'event': event}
        for k in ('session_id', 'task_id', 'action_id', 'approval_id', 'decision', 'act', 'action', 'capability', 'subject'):
            if isinstance(v.get(k), str): row[k] = identifier(v[k])
        for k in ('resource', 'norm_resource', 'workspace_path', 'workspace'):
            if k in v: row[k] = path_label(v[k])
        a = v.get('action') if isinstance(v.get('action'), dict) else v.get('body')
        if a is not None: row['action_data'] = action_view(a)
        obj = v.get('self')
        sid = getattr(obj, 'session_id', None) or getattr(getattr(obj, 'session', None), 'session_id', None)
        if sid: row['session_id'] = identifier(sid)
        if 'aid' in v and isinstance(v['aid'], str): row['approval_id'] = identifier(v['aid'])
        if hasattr(obj, 'workspace'):
            row['effective_workspace'] = path_label(obj.workspace)
            if name == 'Executor.dispatch':
                row['world'] = world(obj.workspace)
                row['journal'] = [{'action': identifier(e.get('action','')), 'path': path_label(e.get('path',''))} for e in getattr(obj, 'journal', [])]
        if name == 'PolicyEngine.evaluate':
            ctx = v.get('ctx')
            if ctx is not None:
                row['query_resource'] = path_label(ctx.resource)
                row['query_subject'] = identifier(ctx.subject)
                row['grants'] = [{'permission': identifier(g.permission), 'resource': path_label(getattr(g.resource,'value',g.resource))} for g in obj.grants.get(str(ctx.subject), [])]
        if name == 'EventBus.emit':
            row['bus_event'] = identifier(v.get('event', ''))
            row['payload'] = result_view(v.get('payload') or {})
        if name == 'BridgeService.stop' and event == 'call':
            cfg = getattr(obj, 'config', None)
            if cfg is not None: row['world_before_stop'] = world(Path(cfg.workspace_root) / 'proj')
        if name == 'Session._execute' and event == 'return':
            rec = obj.tasks.get(v.get('task_id'))
            if rec is not None:
                row['task_status'] = rec.status
                row['task_result'] = result_view(rec.result)
                row['exception_class'] = rec.error.split(':', 1)[0] if rec.error else None
        if event == 'return': row['returned'] = result_view(arg)
        with LOCK:
            SEQ += 1
            row['process_sequence'] = SEQ
            with open(Path(DEST) / f'{CASE}-{os.getpid()}.jsonl', 'a', encoding='utf-8') as f:
                f.write(json.dumps(row, separators=(',', ':')) + '\n')
    except Exception:
        # Observer failure never changes an application's return or exception.
        pass

if DEST and CASE and ROOT:
    Path(DEST).mkdir(parents=True, exist_ok=True)
    sys.setprofile(observe)
    threading.setprofile(observe)
