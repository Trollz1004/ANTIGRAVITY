# Yesterday's News Today: the daily studio pipeline

Every morning this makes one finished vertical video from yesterday's checked news stories, on the studio node STUDIO-4070TI, and leaves it in a dated folder for Josh to look over and post himself. It never uploads or posts anything.

## What Josh gets

Each run fills `%USERPROFILE%\studio\yesterdays-news-today\out\<run day>\` on STUDIO-4070TI.

The video is `yesterdays-news-today-<run day>.mp4`: 1080 by 1920, H.264 video with AAC audio, under 60 seconds. Next to it are `title.txt`, `description.txt`, `thumbnail.png` (1280 by 720) and `cover.png` (1080 by 1920).

`READY.txt` means every check passed. `FAILED.txt` means the run stopped; it names the step and says what went wrong in one plain line, and the full log sits next to it as `run.log`. A failed day never leaves a half-made video marked ready.

The folder also keeps the evidence: `script.txt` (what was voiced), `captions.srt`, `transcript.txt` (what a local transcriber heard in the finished file), `sources.json` (every story looked at, with each check it passed or failed), `checks.json` (duration, size, codecs, loudness, transcript match) and `frames\`, stills pulled from the finished video for a person to look at.

To bring a finished day to the T5500, run this on the T5500. It creates `%USERPROFILE%\Videos\yesterdays-news-today\<run day>\`:

    mkdir "%USERPROFILE%\Videos\yesterdays-news-today"
    scp -r studio:studio/yesterdays-news-today/out/<run day> "%USERPROFILE%\Videos\yesterdays-news-today\"

## How a day is made

The stories come from free public feeds that need no sign-in: Reasons to be Cheerful, The Optimist Daily, Good News Network, NASA and ScienceDaily. YouTube is never a source and nothing is scraped. Only items from the story day (yesterday, on the studio's clock) are considered. Paywalled sites, items that trip the house wording guard, and topics an unattended good-news recap leaves alone (violence, death, medical treatment claims, elections and similar) are skipped.

Each story is then checked against its own page before a word of it is voiced. The page has to open, stay on the same site, carry the same headline, state the story day as its own date, show no paywall, and contain the lead sentence the feed gave. A story that fails any check is not used, and `sources.json` records why. The run needs at least two stories that pass.

The script is about 120 to 140 spoken words. When the claude CLI on the studio is signed in with the official login, it drafts the script from the checked source text. Otherwise a plain template reads each story's headline and its publisher's one-line summary. A hand-checked script can be given with `--script`; `hand-scripts\` keeps the ones used so far. Every draft passes the same gates before it is voiced: no links, quotation marks, exclamation marks, filler or hype, nothing on the house wording list, and every number and name in a story line must appear in that story's source text. If a draft fails, nothing is voiced and the day is marked FAILED.

The voice is Kokoro-82M (voice af_heart), an open-weight model that runs locally on the studio; the description names it and links its model page. If it cannot load, the installed Windows voice reads instead, the log says so, and the description names the Windows voice and makes no Kokoro claim. If the narration runs long, it is read again a little faster, never faster than 1.12 times normal; past that the day fails rather than rush.

The pictures are drawn by this code: moving type, shapes and a slow carbon-weave ground in the house colours, with no stock footage, no outside images, no logos and no faces. Captions are burned in, large, and timed to the voice word by word from a local faster-whisper transcription of the narration. Motion is gentle and nothing flashes. The fonts are Space Grotesk and IBM Plex Sans, both under the SIL Open Font License.

The audio is normalised to about -14 LUFS, with true peaks kept below -1 dBTP. After encoding, the finished file is checked: ffprobe for duration, frame size and codecs; a loudness measurement; a transcript of the finished audio compared word for word with the script; and stills pulled from every segment, each taken after its caption has faded in.

## Setting up the studio

Run `setup_studio.ps1` once on STUDIO-4070TI. It builds a Python 3.12 venv with the packages in `requirements.txt` (the exact set that made the first episode is in `requirements.lock.txt`), downloads the Kokoro model files (pinned by SHA-256), the faster-whisper small.en model and the two fonts. Everything is free and open source; no account or key is involved.

Then clone this repository into `%USERPROFILE%\studio\yesterdays-news-today\repo` (a sparse clone of `ops/studio` and `.githooks` is enough; the wording guard is read from `.githooks/pre-commit-canonical` on every run and the run fails closed if it is missing).

## Running it

The daily command, for a scheduled task or by hand:

    "%USERPROFILE%\studio\yesterdays-news-today\venv\Scripts\pythonw.exe" "%USERPROFILE%\studio\yesterdays-news-today\repo\ops\studio\yesterdays-news-today\run_daily.py"

It first moves the studio's copy of the repo to origin/main once main carries this pipeline, then makes today's episode from yesterday's stories at below-normal priority, with no window. If today's episode is already marked ready it does nothing. Useful options: `--date` and `--story-day` to make a different day, `--script` for a hand-checked script, `--force` to make a ready day again (the old folder is kept under `work\`), and `--out-dir` for a test run that leaves the real folder alone.

`register_task.ps1` registers that command as a hidden daily task (05:00 by default) that runs whether or not anyone is signed in. Every run writes a log to `%USERPROFILE%\studio\yesterdays-news-today\logs\`.

## Tests

The pure logic (feed parsing, story selection and dates, word counts, the 60-second budget, the script gates, caption timing) has tests that need only the standard library:

    python -m unittest discover -s ops/studio/yesterdays-news-today/tests -v
