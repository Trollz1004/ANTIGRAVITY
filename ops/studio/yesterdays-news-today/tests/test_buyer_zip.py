"""The copy a buyer gets (build_buyer_zip.py)."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
import zipfile
from datetime import date
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
import build_buyer_zip as bz  # noqa: E402
import run_daily  # noqa: E402


class BuyerZip(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.tmp.cleanup)
        with zipfile.ZipFile(bz.build(Path(cls.tmp.name))) as z:
            z.extractall(cls.tmp.name)
        cls.home = Path(cls.tmp.name) / bz.TOP

    def run_app(self, home, *extra):
        env = {k: v for k, v in os.environ.items() if k != "YNT_HOME"}
        return subprocess.run([sys.executable, str(self.home / "app" / "run_daily.py"), "--home", str(home), *extra],
                              capture_output=True, text=True, env=env, timeout=120)

    def test_only_the_video_maker_is_inside(self):
        top = sorted(p.name for p in self.home.iterdir())
        self.assertEqual(top, ["LICENSE.txt", "PARTS.txt", "START-HERE.txt", "app"])
        self.assertEqual(sorted(p.name for p in (self.home / "app").iterdir()),
                         ["requirements.txt", "run_daily.py", "schedule.ps1", "setup.ps1", "ynt"])

    def test_a_private_name_stops_the_build(self):
        for bad in ("Josh", "Claude", "ANTHROPIC_API_KEY", "the T5500", "STUDIO-4070TI", "someone@gmail.com", r"C:\Users\someone", "192.168.1.2"):
            with tempfile.TemporaryDirectory() as out, \
                    mock.patch.object(bz, "contents", return_value={"NewsVideo/a.txt": f"x {bad}"}):
                with self.assertRaises(ValueError, msg=bad):
                    bz.build(Path(out))
                self.assertEqual(list(Path(out).iterdir()), [])

    def test_finished_files_never_show_the_user_folder(self):
        from ynt.paths import shown
        with mock.patch.dict(os.environ, {"USERPROFILE": r"C:\Users\Pat Lee", "YNT_HOME": r"C:\Users\Pat Lee\NewsVideo"}):
            for text, want in (
                    (r"C:\Users\Pat Lee\NewsVideo\out\a.mp4", r"NewsVideo\out\a.mp4"),
                    (r"[Errno 2] 'c:\\Users\\Pat Lee\\NewsVideo\\out'", r"[Errno 2] 'NewsVideo\\out'"),
                    ("C:/Users/Pat Lee/NewsVideo/out", "NewsVideo/out"),
                    (r"C:\Users\Pat Lee\Downloads", r"%USERPROFILE%\Downloads"),
                    (r"C:\Users\Pat Lee\NewsVideo2\x", r"%USERPROFILE%\NewsVideo2\x"),
                    ("a line with no path", "a line with no path")):
                self.assertEqual(shown(text), want)

    def test_a_draft_license_is_never_sold(self):
        files = {f"{bz.TOP}/LICENSE.txt": bz.DRAFT}
        with tempfile.TemporaryDirectory() as out, mock.patch.object(bz, "contents", return_value=files):
            with self.assertRaises(ValueError):
                bz.build(Path(out), final=True)

    def test_every_file_the_guide_names_is_there(self):
        guide = (self.home / "START-HERE.txt").read_text(encoding="utf-8")
        for name in ("setup.ps1", "run_daily.py", "schedule.ps1"):
            self.assertIn("app\\" + name, guide)
        self.assertIn("-TaskName 'DailyNewsVideo'", guide)
        self.assertIn("'DailyNewsVideo'", (self.home / "app" / "schedule.ps1").read_text(encoding="utf-8"))

    def test_it_makes_no_show_without_a_name_and_never_updates(self):
        with tempfile.TemporaryDirectory() as home:
            r = self.run_app(home, "--date", "2026-12-29")
            self.assertEqual(r.returncode, 2, r.stderr)
            self.assertIn("There is no show.json", r.stdout)
            r = self.run_app(home, "--update")
            self.assertEqual(r.returncode, 2, r.stderr)
            self.assertIn("does not update itself", r.stdout)

    def test_a_run_gets_past_the_settings_and_shows_its_steps(self):
        """A feed that cannot be reached: the run must still get there, say so, and use no AI account."""
        with tempfile.TemporaryDirectory() as home:
            feed = {"name": "Nowhere", "url": "https://nowhere.invalid/feed/", "permission": True}
            Path(home, "show.json").write_text(json.dumps({"name": "Cedar Street", "feeds": [feed]}))
            r = self.run_app(home, "--date", "2026-12-29")
            self.assertEqual(r.returncode, 2, r.stderr)
            self.assertIn("Cedar Street 1.1.1: run day 2026-12-29", r.stdout)
            self.assertIn("Step: hooks", r.stdout)
            self.assertIn("Nowhere: it could not be reached. Check the address", r.stdout)
            self.assertNotIn("Error)", r.stdout)
            self.assertNotIn("studio", r.stdout.lower())

    def test_a_second_run_the_same_day_says_how_to_make_it_again(self):
        with tempfile.TemporaryDirectory() as home:
            feed = {"name": "Nowhere", "url": "https://nowhere.invalid/feed/", "permission": True}
            Path(home, "show.json").write_text(json.dumps({"name": "Cedar Street", "days": 7, "feeds": [feed]}))
            out = Path(home, "out", "2026-12-29")
            out.mkdir(parents=True)
            (out / "READY.txt").write_text("done")
            r = self.run_app(home, "--date", "2026-12-29")
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertIn("add --force", r.stdout)
            r = self.run_app(home, "--date", "2026-12-29", "--force")
            self.assertIn("Nowhere: it could not be reached", r.stdout)
            self.assertIn("dated 2026-12-22 to 2026-12-28", r.stdout)
        self.assertIn("run_daily.py --force", (self.home / "START-HERE.txt").read_text(encoding="utf-8"))


class Progress(unittest.TestCase):
    def test_lines_reach_the_screen_while_the_run_is_going(self):
        child = [sys.executable, "-c", "import sys,time; print('step one', file=sys.stderr, flush=True); time.sleep(3)"]
        seen = []
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(run_daily, "say", seen.append):
            real_wait = subprocess.Popen.wait

            def wait(proc, timeout=None):
                try:
                    real_wait(proc, 2)
                except subprocess.TimeoutExpired:
                    self.assertEqual(seen, ["step one"])
                return real_wait(proc, timeout)
            with mock.patch.object(subprocess.Popen, "wait", wait):
                self.assertEqual(run_daily.run_episode(child, Path(tmp), date(2026, 12, 29), Path(tmp, "l"), limit=30), 0)
        self.assertEqual(seen, ["step one"])


if __name__ == "__main__":
    unittest.main()
