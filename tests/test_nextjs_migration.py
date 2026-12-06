"""Opt-in real Next.js HTTP parity; the repository suite installs no npm packages."""

import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

EXAMPLE = Path(__file__).resolve().parents[1] / "examples/migrate-nextjs"


class NextJsMigration(unittest.TestCase):
    @unittest.skipUnless(os.environ.get("FOUNDER_KIT_MIGRATION_BROWSER") == "1",
                         "Opt-in local Next.js and Chromium rehearsal")
    def test_browser_checks_selected_server_and_detects_wrong_revision(self):
        spec = importlib.util.spec_from_file_location("nextjs_parity", EXAMPLE / "parity.py")
        parity = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(parity)
        with tempfile.TemporaryDirectory() as tmp, parity.serve("standalone", Path(tmp)) as port:
            command = ["node", "checks/browser.mjs", "browser", "--local-port", str(port),
                       "--stage", "launch", "--expect-task"]
            for expected, success in (("Invite a small first group", True), ("Different release", False)):
                result = subprocess.run([*command, expected], cwd=EXAMPLE, capture_output=True, text=True, timeout=40)
                self.assertEqual(result.returncode == 0, success, result.stderr)
                if success:
                    self.assertIn("selected local server", result.stdout)
                else:
                    self.assertIn("expected checklist item", result.stderr)
                self.assertEqual(parity.request(port, "/healthz")[0], 200)
        for invalid_port in ("0", "65536", "http://example.invalid"):
            with self.subTest(invalid_port=invalid_port):
                result = subprocess.run(["node", "checks/browser.mjs", "browser", "--local-port", invalid_port],
                                        cwd=EXAMPLE, capture_output=True, text=True, timeout=10)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("numeric local port", result.stderr)

    @unittest.skipUnless(os.environ.get("FOUNDER_KIT_NEXTJS_PARITY") == "1",
                         "Optional runtime rehearsal: build examples/migrate-nextjs, then set FOUNDER_KIT_NEXTJS_PARITY=1")
    def test_normal_and_standalone_servers_preserve_http_contract(self):
        if not shutil.which("node") or not (EXAMPLE / "node_modules/next/package.json").is_file():
            self.skipTest("Next.js dependencies unavailable; run the example's documented npm ci/build first")
        if not (EXAMPLE / ".next/reference/BUILD_ID").is_file():
            self.skipTest("Next.js reference build unavailable; run npm run build in examples/migrate-nextjs")
        result = subprocess.run([sys.executable, str(EXAMPLE / "parity.py")], cwd=EXAMPLE,
                                capture_output=True, text=True, timeout=120, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual(report["result"], "passed")
        self.assertEqual(report["runtimes"], ["next-start", "standalone"])
        self.assertEqual(report["cloud"], "not_tested")


if __name__ == "__main__":
    unittest.main()
