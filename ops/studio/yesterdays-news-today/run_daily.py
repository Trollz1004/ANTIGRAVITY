#!/usr/bin/env python3
"""Yesterday's News Today: the daily entry point.

The daily scheduled task runs this with the setup's own pythonw.exe, hidden, whether or not
anyone is signed in:

  "%USERPROFILE%\\studio\\yesterdays-news-today\\venv\\Scripts\\pythonw.exe" "%USERPROFILE%\\studio\\yesterdays-news-today\\repo\\ops\\studio\\yesterdays-news-today\\run_daily.py"

With no show.json it first moves this copy of the repo to origin/main once main carries this
pipeline (current beats existing). With a show.json the code stays as it is unless --update is given.
The buyer's copy (ynt/edition.py) always needs a show.json and never updates itself.
Then it runs the episode for today in a child process with the fresh code.
Output: %USERPROFILE%\\studio\\yesterdays-news-today\\out\\<run day>\\ with READY.txt or FAILED.txt.
It never uploads anything.
"""
from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import threading
from datetime import date, datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2] if len(HERE.parents) > 2 else HERE
sys.path.insert(0, str(HERE))
from ynt.edition import BUYER  # noqa: E402
from ynt.paths import shown  # noqa: E402

NO_WINDOW = 0x08000000 if os.name == "nt" else 0
# The scheduled task stops after two hours. The episode gets 100 minutes, so a stuck run still ends
# with a FAILED.txt written here instead of being cut off with no note at all.
CHILD_LIMIT_SECONDS = 100 * 60


def studio_home(arg: str | None) -> Path:
    if arg:
        return Path(arg)
    if os.environ.get("YNT_HOME"):
        return Path(os.environ["YNT_HOME"])
    return Path(os.environ.get("USERPROFILE") or Path.home()) / "studio" / "yesterdays-news-today"


def note(log_path: Path, text: str) -> None:
    with open(log_path, "a", encoding="utf-8") as f:
        f.write(f"{datetime.now():%Y-%m-%d %H:%M:%S} INFO {shown(text)}\n")


def self_update(log_path: Path) -> None:
    """Move to origin/main once it carries this pipeline. Never prompts, never opens a window."""
    git = shutil.which("git") or r"C:\Program Files\Git\cmd\git.exe"
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GCM_INTERACTIVE="never")

    def g(*args):
        return subprocess.run([git, "-C", str(REPO), "-c", "credential.helper=", *args], capture_output=True,
                              text=True, timeout=300, env=env, creationflags=NO_WINDOW)

    try:
        if g("fetch", "--quiet", "origin", "main").returncode != 0:
            note(log_path, "update: could not fetch origin main; running the code already here")
            return
        if g("cat-file", "-e", "origin/main:ops/studio/yesterdays-news-today/run_daily.py").returncode != 0:
            note(log_path, "update: origin/main does not carry the pipeline yet; staying on the current checkout")
            return
        head = g("rev-parse", "HEAD").stdout.strip()
        main = g("rev-parse", "origin/main").stdout.strip()
        if head == main:
            note(log_path, f"update: already on origin/main {main[:8]}")
            return
        r = g("checkout", "--quiet", "--detach", "origin/main")
        note(log_path, f"update: {'moved' if r.returncode == 0 else 'could not move'} from {head[:8]} to origin/main {main[:8]}")
    except (OSError, subprocess.TimeoutExpired) as exc:
        note(log_path, f"update: skipped ({exc})")


def wants_update(args, show) -> bool:
    """The built-in show follows origin/main. A show with its own show.json changes only when asked."""
    if args.no_update or BUYER:
        return False
    return args.update or show.feeds is None


def say(text: str) -> None:
    """A line for a person watching. pythonw.exe has no console, so there it says nothing."""
    if sys.stdout is not None:
        if hasattr(sys.stdout, "reconfigure"):
            sys.stdout.reconfigure(errors="replace")
        print(text, flush=True)


def stop_tree(pid: int) -> None:
    """Stop a process and everything it started (ffmpeg, the voice), with no window."""
    try:
        if os.name == "nt":
            subprocess.run(["taskkill", "/T", "/F", "/PID", str(pid)], capture_output=True, timeout=60,
                           creationflags=NO_WINDOW)
        else:
            os.kill(pid, 9)
    except (OSError, subprocess.TimeoutExpired):
        pass


def _failed(out: Path, run_day: date, step: str, reason: str, log_path: Path) -> None:
    sys.path.insert(0, str(HERE))
    from ynt.pipeline import write_failed
    write_failed(out, run_day, step, reason, log_path)


def _pass_on(lines) -> None:
    for line in lines:
        say(line.decode("utf-8", "replace").rstrip())


def run_episode(child: list[str], out: Path, run_day: date, log_path: Path,
                limit: float = CHILD_LIMIT_SECONDS) -> int:
    """Run the episode in a child process. A child past the time limit is stopped with all it started,
    and a child that ends without explaining itself gets a FAILED.txt, so every run ends in
    READY.txt or FAILED.txt."""
    # The child has no window of its own, so its lines are passed on here, one by one, to a person watching.
    watched = sys.stdout is not None
    proc = subprocess.Popen(child, creationflags=NO_WINDOW, env=dict(os.environ, PYTHONIOENCODING="utf-8"),
                            stdout=subprocess.PIPE if watched else None,
                            stderr=subprocess.STDOUT if watched else None)
    reader = threading.Thread(target=_pass_on, args=(proc.stdout,), daemon=True) if watched else None
    if reader:
        reader.start()
    try:
        rc = proc.wait(timeout=limit)
    except subprocess.TimeoutExpired:
        stop_tree(proc.pid)
        try:
            proc.wait(timeout=60)
        except subprocess.TimeoutExpired:
            pass
        minutes = limit / 60
        note(log_path, f"time limit: the run passed {minutes:g} minutes and was stopped")
        if not (out / "READY.txt").exists() and not (out / "FAILED.txt").exists():
            _failed(out, run_day, "time limit",
                    f"the run took longer than {minutes:g} minutes and was stopped before it finished", log_path)
        return 3
    if reader:
        reader.join(timeout=10)
    if rc not in (0, 2) and not (out / "FAILED.txt").exists():
        _failed(out, run_day, "start", f"the run stopped with exit code {rc} before it could explain", log_path)
    return rc


def main() -> int:
    ap = argparse.ArgumentParser(description="Make today's Yesterday's News Today episode. Never uploads.")
    ap.add_argument("--date", help="run day, YYYY-MM-DD (default: today on this machine)")
    ap.add_argument("--story-day", help="day the stories come from (default: the day before the run day)")
    ap.add_argument("--script", help="a hand-checked script JSON to voice instead of drafting one")
    ap.add_argument("--home", help="studio folder (default: %%USERPROFILE%%\\studio\\yesterdays-news-today)")
    ap.add_argument("--force", action="store_true", help="make it again even if today's episode is ready")
    ap.add_argument("--no-update", action="store_true", help="keep the code as it is (always so with a show.json)")
    ap.add_argument("--update", action="store_true", help="get the newest code first, also with a show.json")
    ap.add_argument("--child", action="store_true", help=argparse.SUPPRESS)
    ap.add_argument("--out-dir", help="write the episode here instead of out\\<run day> (for test runs)")
    ap.add_argument("--log", help=argparse.SUPPRESS)
    args = ap.parse_args()

    home = studio_home(args.home)
    os.environ["YNT_HOME"] = str(home)      # ynt.show reads show.json from here
    run_day = date.fromisoformat(args.date) if args.date else date.today()
    story_day = date.fromisoformat(args.story_day) if args.story_day else run_day - timedelta(days=1)
    (home / "logs").mkdir(parents=True, exist_ok=True)
    log_path = Path(args.log) if args.log else home / "logs" / f"run-{run_day.isoformat()}-{datetime.now():%H%M%S}.log"

    sys.path.insert(0, str(HERE))
    if args.update and BUYER:
        say("This copy does not update itself. Nothing was changed. Run it again without --update.")
        return 2
    try:
        from ynt.show import SHOW, need_own_show  # (a bad show.json stops the run here, in plain words)
        if BUYER:
            need_own_show(home)
    except (ValueError, OSError) as exc:
        out = Path(args.out_dir) if args.out_dir else home / "out" / run_day.isoformat()
        out.mkdir(parents=True, exist_ok=True)
        (out / "FAILED.txt").write_text(f"The show settings could not be used.\n{shown(exc)}\n", encoding="utf-8")
        note(log_path, f"show settings: {exc}")
        say(f"The show settings could not be used. {exc}")
        return 2

    if not args.child:
        if wants_update(args, SHOW):
            self_update(log_path)
        else:
            note(log_path, "update: off; running the code already here")
        say(f"Making {SHOW.name} for {run_day}. This takes a few minutes.")
        child = [sys.executable, str(HERE / "run_daily.py"), "--child", "--log", str(log_path),
                 "--date", run_day.isoformat(), "--story-day", story_day.isoformat(), "--home", str(home)]
        if args.script:
            child += ["--script", args.script]
        if args.force:
            child.append("--force")
        if args.out_dir:
            child += ["--out-dir", args.out_dir]
        out = Path(args.out_dir) if args.out_dir else home / "out" / run_day.isoformat()
        rc = run_episode(child, out, run_day, log_path)
        for name in ("READY.txt", "FAILED.txt"):
            if (out / name).exists():
                say(f"\n{(out / name).read_text(encoding='utf-8').strip()}\nFolder: {out}")
                break
        return rc

    sys.path.insert(0, str(HERE))
    from ynt.pipeline import run
    from ynt.tools import lower_own_priority
    lower_own_priority()
    return run(home, run_day, story_day, None if BUYER else REPO / ".githooks" / "pre-commit-canonical", log_path,
               script_file=Path(args.script) if args.script else None, force=args.force,
               out_dir=Path(args.out_dir) if args.out_dir else None)


if __name__ == "__main__":
    sys.exit(main())
