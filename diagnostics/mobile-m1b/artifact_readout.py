"""Read-only retrieval of an existing sanitized artifact. Runs no Bridge tests.
The short-lived CI token is used only with api.github.com; never forwarded to
its signed download host, printed, persisted or included in output.
"""
import base64
import hashlib
import io
import json
import os
import urllib.error
import urllib.parse
import urllib.request
import zipfile
import zlib

ARTIFACT = 17260326324
DIGEST = '2d40f83e1ca341a1227a414169e73c5f8f87e22694ef39a8b24cfc43d318358a'
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs): return None

def main():
    request = urllib.request.Request(f'https://api.github.com/repos/jayprophit/IDE-Workspace/actions/artifacts/{ARTIFACT}/zip', headers={'Authorization': 'Bearer '+os.environ['ARTIFACT_READ_TOKEN'], 'Accept':'application/vnd.github+json'})
    try:
        urllib.request.build_opener(NoRedirect).open(request, timeout=20)
        raise RuntimeError('EXPECTED_REDIRECT')
    except urllib.error.HTTPError as error:
        if error.code != 302: raise RuntimeError('ARTIFACT_API_REFUSED') from None
        location = error.headers.get('Location', '')
    if urllib.parse.urlsplit(location).scheme != 'https': raise RuntimeError('NON_TLS_ARTIFACT')
    # Fresh unauthenticated request: the API token never reaches storage.
    try:
        data = urllib.request.urlopen(location, timeout=30).read(1048577)
    except Exception: raise RuntimeError('ARTIFACT_DOWNLOAD_FAILED') from None
    if len(data)>1048576 or hashlib.sha256(data).hexdigest()!=DIGEST: raise RuntimeError('ARTIFACT_DIGEST_MISMATCH')
    selected = {}
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for name in ['comparison.json']+[f'F{n}-trace.json' for n in range(1,7)]:
            if archive.getinfo(name).file_size > 1048576: raise RuntimeError('OVERSIZE_JSON')
            selected[name] = json.loads(archive.read(name))
    payload=json.dumps({'artifact_id':ARTIFACT,'verified_zip_sha256':DIGEST,'files':selected},separators=(',',':')).encode()
    packed=base64.b64encode(zlib.compress(payload,9)).decode()
    chunks=[packed[i:i+3500] for i in range(0,len(packed),3500)]
    if len(chunks)>9: raise RuntimeError('NOTICE_BUDGET_EXCEEDED')
    for n,chunk in enumerate(chunks):
        print('::notice title=M1B artifact evidence::'+json.dumps({'kind':'M1B-artifact-chunk','index':n,'total':len(chunks),'payload_sha256':hashlib.sha256(payload).hexdigest(),'encoding':'zlib+base64','data':chunk},separators=(',',':')),flush=True)
    print('::notice title=M1B artifact evidence::'+json.dumps({'kind':'M1B-artifact-readout','verified_sha256':DIGEST,'chunks':len(chunks),'tests_rerun':False}),flush=True)

if __name__=='__main__':main()
