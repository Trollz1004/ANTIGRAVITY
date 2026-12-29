# Yesterday's News Today: the daily studio pipeline

**Making your own show? Go to [START-HERE.md](START-HERE.md).** This page is the long version, with notes about our own studio.

`python build_buyer_zip.py --out <folder>` packs the copy a buyer gets. It stops if a private name is inside. `--final` makes the copy to sell, and is refused while `buyer/LICENSE.txt` is a draft.

Each morning this tries to make one finished vertical video from yesterday's checked news stories, on the studio node STUDIO-4070TI, and a task on the T5500 copies each finished day to `%USERPROFILE%\Videos\yesterdays-news-today\<run day>\` for Josh to look over and post himself. While NASA is the only cleared source, a weekday's stories should usually end in a finished video and a weekend's or holiday's should usually end in `FAILED.txt`, because NASA publishes too little on those days (see "How a day is made"). Nothing in it ever uploads or posts anything.

## What Josh gets

Each run fills `%USERPROFILE%\studio\yesterdays-news-today\out\<run day>\` on STUDIO-4070TI.

The narration is a synthetic voice. When Josh uploads the video, he sets [AI use to Yes in YouTube Studio](https://support.google.com/youtube/answer/14328491).

The video is `yesterdays-news-today-<run day>.mp4`: 1080 by 1920, H.264 video with AAC audio, under 60 seconds. Its closing line is "Links to every source are in the description." with no promise of a next episode, because there is none on weekends and holidays. Next to it are `title.txt`, `description.txt` (each story's headline as NASA's feed gives it, then "Source: NASA" once, then the story's own link), `thumbnail.png` (1280 by 720) and `cover.png` (1080 by 1920).

`READY.txt` means every check passed. `FAILED.txt` means the run stopped; it names the step and says what went wrong in one plain line, and the full log sits next to it as `run.log`. A failed day never leaves a half-made video marked ready, and a run that passes 100 minutes is stopped and marked FAILED too.

The folder also keeps the evidence: `script.txt` (what was voiced), `captions.srt`, `transcript.txt` (what a local transcriber heard in the finished file), `sources.json` (every story looked at, with each check it passed or failed), `checks.json` (duration, size, codecs, loudness, transcript match and the video's SHA-256) and `frames\`, stills pulled from the finished video for a person to look at.

## Bringing a day to the T5500

`pull_to_t5500.ps1` runs on the T5500. For each of the last seven run days it asks the studio whether the day's folder holds `READY.txt` or `FAILED.txt`, and once it does, copies the folder to `%USERPROFILE%\Videos\yesterdays-news-today\<run day>\`. A video is put in place only after its SHA-256 matches the one in `checks.json` (for a day made before the pipeline recorded one, the studio's own SHA-256 of the file). A copy that does not match is kept aside under `_rejected\` and never shown as the day's folder; an older copy that is replaced moves to `_replaced\`. Every run and every copy is logged to `pull-log.txt` in that folder.

It only reads from the studio: it never deletes or changes anything there and never uploads. It reaches the studio with the T5500's existing SSH key for the `studio` host in batch mode, so it never prompts, and no new key, account or password is involved.

`register_pull_task.ps1 -Apply`, run once on the T5500 from an administrator session, registers it as the hidden task `YesterdaysNewsToday-Pull` at 06:00 and again at 12:00 each day. The task touches no tunnel, env file or service. To run it by hand: `Start-ScheduledTask -TaskName YesterdaysNewsToday-Pull`, then read the end of `pull-log.txt`.

The T5500's `studio` SSH host points at the studio's Wi-Fi address, which today is a lease the router hands out and can change. Before registering the pull task, reserve that address for the studio in the router (a free router setting, no account needed). If the lease changes, every pull logs "the studio did not answer" and copies nothing until the address is fixed.

## How a day is made

The stories come from free public feeds that need no sign-in. A source is used only after its terms were read and quoted on the pull request and they allow its feed, the automatic fetch of each story page and use on a channel that may earn money. Each feed's `cleared` flag in `FEEDS` (`ynt/hooks.py`) records that decision. Today only NASA is cleared. NASA's media guidelines (https://www.nasa.gov/nasa-brand-center/images-and-media/) say NASA content used in a factual manner that does not imply endorsement may be used without explicit permission, with NASA acknowledged as the source, and NASA's robots.txt (https://www.nasa.gov/robots.txt) allows all agents. The show reads NASA's text and uses no NASA images or logos, and every description credits NASA and links each story's own page. Reasons to be Cheerful, The Optimist Daily, Good News Network and ScienceDaily stay off under the head chef's hold until their terms are read and cleared: their feeds are not fetched, their stories are never candidates, and a hand-picked story from one of them stops the run before anything is fetched. ScienceDaily's terms allow only the headlines and summaries its feed gives, unedited and with a link, so it is also marked feed only: if it is ever cleared, its source text is the feed's headline and summary alone, nothing from its pages is kept, and the model never sees its stories. YouTube is never a source and nothing is scraped. An item is a candidate for the story day (yesterday on the studio's clock) when its publisher dated it that day or the studio's clock does; the page check below then decides. Paywalled sites, items that trip the house wording guard, items that use a word from the house rule's list for public copy (`HOUSE_RE` in `ynt/text.py`), and topics an unattended good-news recap leaves alone (violence, death, medical and health claims, elections and similar) are skipped.

Each story is then checked against its own page before a word of it is voiced. The page has to open, stay on the same site, carry the same headline, state the story day as its own date (a machine-readable stamp, or a printed date field such as ScienceDaily's), show no paywall, say nothing in its own title and summary that the house rule keeps out, and contain the lead sentence the feed gave. A story that fails any check is not used, and `sources.json` records why. Up to five stories are checked; the run needs at least two that pass. The page is a check only: nothing from its own paragraphs or its own description (the page's og:description) becomes source text or script. Spoken words come only from the publisher's own feed.

The script is about 120 to 140 spoken words. When the claude CLI on the studio is signed in with the official login, it drafts the script from the checked source text of the first three stories it may rewrite; a story from a feed-only source never reaches it. It stays off when an API-key variable is set, and when its own settings file (`settings.json` in `%USERPROFILE%\.claude`, or in `CLAUDE_CONFIG_DIR` when that is set) has an `apiKeyHelper`, an API-key or base-URL entry, or a Bedrock or Vertex switch, or cannot be read; so it only ever runs on the official sign-in. It runs with no tools, no MCP servers and no saved session, because its input carries text from web pages. It must return, with every story sentence, the exact source sentence that line rests on. A model draft is used only when every one of those quotes is in that story's source text word for word, at least 85 percent of each line's longer words (four letters or more) are in its quote, its numbers and names are in its quote, and it carries the same negation words (not, no, never, without) as its quote. Otherwise the plain template drafts the script. The model never writes what goes on screen: the on-screen labels, the thumbnail text and the episode title are always the stories' own headlines, as in the plain template. A story whose headline is longer than 85 characters never goes to the model, and the gates refuse a model draft whose labels are anything but the headlines or that brings a title of its own. When the CLI fails, the log says why: its exit code, the first line of its error output, and its answer when that starts with "API Error", with anything that looks like a key masked.

The plain template reads each story's headline and then the publisher's own sentences, in order: the feed's summary and, for a cleared source that is not feed only (today NASA), the release's full text as the publisher's own feed gives it, cut where NASA's own markup starts pointing at other pages. Earth Observatory items end with a "You may also be interested in:" list, and other items end with an "Explore More" block; the excerpts in them belong to other articles. Release pages also carry link lists ("Related Multimedia", "Learn More and Get Involved"), a "Related Links" list, "Discover More Topics" cards and a "Details" footer; each blurb in them describes another page or picture. Nothing from the first such block on is read by the template or sent to the model. A heading counts as a break between paragraphs, never as part of the next sentence. It starts at the first news paragraph, passing over navigation, bylines, reading-time lines, image ids, picture credits and captions, and it stops at NASA's "-end-" mark and at media contacts. It never reads the page's own paragraphs or description. It reads only whole sentences of 8 to 32 words. It passes over a sentence that points at a picture (the show shows none, so "(above)", "(blue dots below)", "images below", "the above region", a movie, a clip, footage and a line that opens with Above or Below are passed over, and so is a picture credit such as "NASA Earth Observatory images by Lauren Dauphin"), says today or tomorrow (the show airs a day later), tells the reader what to do ("Use", "View", "Explore" and the like), gives a phone number or an email address, touches a topic the show leaves alone, or opens a paragraph by leaning on a sentence before it. When NASA's summary runs a heading into a sentence, the release's own sentence is read instead. An Astronomy Picture of the Day is not used. Headlines lose their double quotes. A headline that says much the same as a summary sentence is not read twice. A story whose headline is longer than 85 characters is left out, and spare checked stories take its place. Stories with more to read come first. The template only hands back a draft that has already passed the gates.

With NASA as the only cleared source, a weekday should usually end READY and a weekend or holiday should usually end in `FAILED.txt`. A replay of NASA's own feed for the 15 story days from November 24 to December 8, 2026 ran each day through the hooks step and the template, with each story page assumed to pass its check. The template built a script that passed every gate on 9 of them: every weekday except Thanksgiving and Monday, November 30. On the other 6, Thanksgiving, the four weekend days and November 30, NASA published fewer than two items the show could use, or only an Astronomy Picture of the Day. Monday, November 30 now fails at the script step: once the related list is cut from the Earth Observatory item, only the Alpenglow story has readable sentences of its own (the Hubble item has none and the other is an Astronomy Picture of the Day), and the show does not borrow another article's. Those days end in `FAILED.txt` at the hooks step or the script step. The real run for story day December 8 on the studio opened all five story pages, every check passed, and the day ended READY. Nothing is made up to fill a thin day.

A hand-checked script can be given with `--script`. Every draft passes the same gates before it is voiced: no links, quotation marks, exclamation marks, filler or hype, nothing on the house wording list or the house rule's list, the show's own opening and closing lines are the only lines without a story, each story comes once and in order, labels stay within 85 characters, and every number and name in a story line or label must appear in that story's source text. If a draft fails, nothing is voiced and the day is marked FAILED.

The voice is Kokoro-82M (voice af_heart), an open-weight model that runs locally on the studio; the description names it and links its model page. If it cannot load, the installed Windows voice reads instead, the log says so, and the description names the Windows voice and makes no Kokoro claim. The voice reads a Roman numeral after a name as its number ("Artemis III" is voiced "Artemis three"); the script and the captions keep NASA's own "III". If the narration runs long, it is read again a little faster, never faster than 1.12 times normal; past that the day fails rather than rush.

The pictures are drawn by this code: moving type, shapes and a slow carbon-weave ground in the house colours, with no stock footage, no outside images, no logos and no faces. Captions are burned in, large, and timed to the voice word by word from a local faster-whisper transcription of the narration. Motion is gentle and nothing flashes. The fonts are Space Grotesk and IBM Plex Sans, both under the SIL Open Font License.

The audio is normalised to about -14 LUFS, with true peaks kept below -1 dBTP. After encoding, the finished file is checked: ffprobe for duration, frame size and codecs; a loudness measurement; a transcript of the finished audio compared word for word with the script; and stills pulled from every segment, each taken after its caption has faded in.

Run any of the three setup or registration scripts without `-Apply` to check inputs and print its plan without changing the machine.

## Sources in a show of your own

A `show.json` can name several sources. `ynt/sources.py` looks at what each address answers with: an RSS or Atom feed, a JSON data service, or a web page whose own feed it then reads (same site only). `"fields"` names a service's own fields when the usual names don't fit. `"days"` (1 to 7) says how many days of stories to use. Links used in a finished video go into `used-stories.txt` and are not used on another day. `sources.txt` in each day's folder says what came from each source, and a source that fails never stops the others. Our own show runs on the same code with its built-in list, which still has only NASA cleared.

## Setting up the studio

Run `setup_studio.ps1 -Apply` once on STUDIO-4070TI. It builds a Python 3.12 venv (with the `py` launcher when it has 3.12, otherwise the per-user Python 3.12 under `%LOCALAPPDATA%\Programs\Python\Python312`) with the packages in `requirements.txt` (the exact set that made the first episode is in `requirements.lock.txt`), downloads the Kokoro model files (pinned by SHA-256), the faster-whisper small.en model and the two fonts. Everything is free and open source; no account or key is involved.

The setup looks for Python 3.12 and ffmpeg before it downloads anything, and stops with the install command for each one that is missing. The pipeline finds them through `YNT_FFMPEG_DIR`, on `PATH`, or in the folder winget uses for the free `Gyan.FFmpeg` package (`winget install Gyan.FFmpeg`).

Then clone this repository into `%USERPROFILE%\studio\yesterdays-news-today\repo` (a sparse clone of `ops/studio` and `.githooks` is enough; the wording guard is read from `.githooks/pre-commit-canonical` on every run and the run fails closed if it is missing).

## Running it

Before anything else on the studio, move its copy of the repo to main. The copy there was left at an older commit of this branch, whose `register_task.ps1` has no `-TestRun` switch:

    git -C "%USERPROFILE%\studio\yesterdays-news-today\repo" fetch origin main
    git -C "%USERPROFILE%\studio\yesterdays-news-today\repo" checkout --detach origin/main

Then run `register_task.ps1 -TestRun -Apply` from that copy, as described below.

The daily command, for a scheduled task or by hand:

    "%USERPROFILE%\studio\yesterdays-news-today\venv\Scripts\pythonw.exe" "%USERPROFILE%\studio\yesterdays-news-today\repo\ops\studio\yesterdays-news-today\run_daily.py" --home "%USERPROFILE%\studio\yesterdays-news-today"

With no `show.json` it first moves the studio's copy of the repo to origin/main once main carries this pipeline. With a `show.json` the code stays as it is unless `--update` is given. Then it makes today's episode from yesterday's stories at below-normal priority, with no window. If today's episode is already marked ready it does nothing. Useful options: `--date` and `--story-day` to make a different day, `--script` for a hand-checked script, `--force` to make a ready day again (the old folder is kept under `work\`), and `--out-dir` for a test run that leaves the real folder alone.

`register_task.ps1 -Apply` registers that command as a hidden daily task (05:00 by default) that runs whether or not anyone is signed in. Every run writes a log to `%USERPROFILE%\studio\yesterdays-news-today\logs\`.

Before calling the daily task live, prove the scheduled path once: `register_task.ps1 -TestRun -Apply`, from an administrator session, runs the same command through the scheduler with the same account and settings, into a fresh folder under `test-runs\`, then removes that one-off task and reports whether the feeds were fetched, which voice read the episode (it should be `Kokoro-82M (af_heart), local`) and whether the day ended in `READY.txt` or `FAILED.txt`. While NASA is the only cleared source, a test run whose story day is a weekend or a holiday can end in `FAILED.txt` for the reason above. The report still shows that the scheduler started the run, which feed was fetched, and the one-line reason.

## Running it as your own show

Put a `show.json` in the studio folder (the `--home` folder) and the video, title, description and file name all carry your show's name, and only your feeds are read. With no `show.json` nothing changes: it is Yesterday's News Today with the sources above.

    {"name": "Lake County Minute",
     "hashtags": ["LakeCountyMinute", "LocalNews"],
     "feeds": [{"name": "My Blog", "url": "https://example.com/feed/", "permission": true}]}

The name has to fit on two lines of 15 letters. `"permission": true` is you saying you read that source's terms and they allow this use; a feed without it stops the run. A mistake in the file ends the day in `FAILED.txt` with the reason in plain words. The story checks, the skipped topics and the wording rules stay on for every show.

## Tests

The pure logic (feed parsing, story selection and dates, the sources whose terms are cleared and the feed-only source, word counts, the 60-second budget, the script gates and the source-sentence check, the house rule words, the template on real headlines, the template on NASA's release text, the model's labels, the drafter's sign-in check and its log line, caption timing, the run's time limit and the video hash) has tests that need only the standard library. The NASA tests read a trimmed copy of NASA's news release feed as it stood at 05:53 UTC on 2026-12-09 (`tests/fixtures`, credited to NASA), and a second trimmed copy of three saved pages (December 1 skywatching, December 7 Roman Orion, November 23 Webb) that holds the link lists, Related Links and topic cards NASA puts after those stories, and one replays story day December 8 from it and must get a draft that passes every gate:

    python -m unittest discover -s ops/studio/yesterdays-news-today/tests -v

`tests/test_render.py` shows that every label up to 85 characters fits the story card, the intro and cover list and the thumbnail. It needs Pillow and the two fonts, so it runs in the studio's venv and is skipped elsewhere.
