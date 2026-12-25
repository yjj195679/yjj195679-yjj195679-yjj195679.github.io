"""验证认证、跨域边界和 DeepSeek 深度思考请求，不调用付费 API。"""
import importlib.util
import json
import os
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient


class CompilerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = tempfile.TemporaryDirectory()
        folder = Path(cls.root.name)
        shutil.copy(Path(__file__).with_name('app.py'), folder / 'app.py')
        (folder / 'password').write_text('test-password')
        with patch.dict(os.environ, {'DEEPSEEK_API_KEY': 'test-only-key'}):
            spec = importlib.util.spec_from_file_location('compiler_test_app', folder / 'app.py')
            cls.module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(cls.module)
        cls.client = TestClient(cls.module.app)
        cls.auth = ('admin', 'test-password')

    @classmethod
    def tearDownClass(cls):
        for entry in cls.module.builds.values():
            shutil.rmtree(entry['folder'], ignore_errors=True)
        cls.root.cleanup()

    def test_all_private_apis_require_authentication(self):
        for path in ['/api/build', '/api/run', '/api/stop', '/api/ai']:
            self.assertEqual(self.client.post(path, json={}).status_code, 401)
        self.assertEqual(self.client.get('/api/session').status_code, 401)
        self.assertEqual(self.client.get('/api/session', auth=('admin', 'wrong')).status_code, 401)

    def test_session_does_not_expose_credentials(self):
        r = self.client.get('/api/session', auth=self.auth)
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.json()['thinking'])
        self.assertNotIn('test-only-key', r.text)
        self.assertNotIn('test-password', r.text)

    def test_cross_origin_and_private_network_preflight(self):
        r = self.client.options('/api/build', headers={
            'Origin': 'https://1956799.xyz', 'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'authorization,content-type',
            'Access-Control-Request-Private-Network': 'true'})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.headers['access-control-allow-origin'], 'https://1956799.xyz')
        self.assertEqual(r.headers['access-control-allow-private-network'], 'true')
        self.assertEqual(self.client.post('/api/stop', json={}, auth=self.auth,
            headers={'Origin':'https://untrusted.example'}).status_code, 403)
        self.assertEqual(self.client.post('/api/stop', json={}, auth=self.auth,
            headers={'Origin':'https://iz2ze7ctyv63iadmgm9iarz.tail655bb5.ts.net'}).status_code, 200)

    def test_build_then_run_and_expired_result(self):
        def docker(folder, command, timeout, writable=False):
            if writable:
                (folder / 'main').write_text('test binary')
                return 0, '', 12
            return 0, '30\n', 7
        with patch.object(self.module, 'docker_job', side_effect=docker), patch.object(self.module.os, 'chown'):
            built = self.client.post('/api/build', auth=self.auth,
                json={'language':'cpp17','code':'int main(){}'}).json()
            self.assertTrue(built['ok'])
            r = self.client.post('/api/run', auth=self.auth,
                json={'build_id':built['build_id'],'stdin':'10 20'})
            self.assertEqual(r.json()['output'], '30\n')
        self.assertEqual(self.client.post('/api/run', auth=self.auth,
            json={'build_id':'missing'}).status_code, 410)

    def test_thinking_enabled_and_only_final_answer_streamed(self):
        captured = {}
        class Upstream:
            def __iter__(self):
                for delta in [{'reasoning_content':'private test reasoning'}, {'content':'最终答案'}]:
                    yield ('data: '+json.dumps({'choices':[{'delta':delta}]})+'\n\n').encode()
                yield b'data: [DONE]\n\n'
            def close(self):
                pass
        def open_request(request, timeout):
            captured.update(json.loads(request.data))
            return Upstream()
        with patch.object(self.module.urllib.request, 'urlopen', side_effect=open_request):
            r = self.client.post('/api/ai', auth=self.auth,
                json={'question':'解释代码','code':'int main(){}'})
        self.assertEqual(captured['model'], 'deepseek-flash')
        self.assertEqual(captured['thinking'], {'type':'enabled'})
        self.assertEqual(captured['reasoning_effort'], 'high')
        self.assertIn('最终答案', r.text)
        self.assertNotIn('private test reasoning', r.text)
        self.assertNotIn('test-only-key', r.text)


if __name__ == '__main__':
    unittest.main()
