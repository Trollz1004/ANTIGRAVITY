# Daily News Video Maker: start here

This makes one short news video a day on your own Windows PC, with your show's name on it. It never posts anything. You watch the video, then you post it.

Setup takes about 10 minutes and about 3 GB of space. You copy and paste each step into PowerShell. To open it, press Start, type `PowerShell` and press Enter.

## Know this first

- It needs two good stories from the day before. If it can't find two, it makes no video that day and tells you why.
- **NASA news alone usually isn't enough on weekends and holidays.** Add more feeds if you want a video every day.
- It skips stories about crime, death, health and elections.
- Use only feeds you own or have permission to use.

## 1. Get three free programs

```powershell
winget install --exact --id Git.Git
winget install --exact --id Python.Python.3.12 --scope user
winget install --exact --id Gyan.FFmpeg
```

You need Python 3.12 even if you have a newer Python. Now **close PowerShell and open it again**, so it can find them.

## 2. Download the video maker

```powershell
mkdir "$env:USERPROFILE\NewsVideo"
cd "$env:USERPROFILE\NewsVideo"
git clone --filter=blob:none --sparse https://github.com/Trollz1004/ANTIGRAVITY.git repo
git -C repo sparse-checkout set ops/studio/yesterdays-news-today .githooks
```

## 3. Set it up

```powershell
powershell -ExecutionPolicy Bypass -File repo\ops\studio\yesterdays-news-today\setup_studio.ps1 -StudioHome "$env:USERPROFILE\NewsVideo" -Apply
```

This gets the voice, the caption tool and the fonts. All of them are free. It is finished when the last line starts with `done`. If a program from step 1 is missing, it stops and says which one.

## 4. Name your show

```powershell
notepad "$env:USERPROFILE\NewsVideo\show.json"
```

Say yes to making a new file. Paste this in, change it to yours, and save:

```json
{"name": "Lake County Minute",
 "hashtags": ["LakeCountyMinute", "LocalNews"],
 "feeds": [
   {"name": "NASA", "url": "https://www.nasa.gov/news-release/feed/", "permission": true}
 ]}
```

- The name must fit on two lines of 15 letters.
- NASA's feed is a good first test. To add your own site, put a comma after the NASA line and add another line like it.
- `"permission": true` is you saying that you read that site's terms and they allow this. A feed without it stops the run.

## 5. Make a video

```powershell
cd "$env:USERPROFILE\NewsVideo"
.\venv\Scripts\python.exe repo\ops\studio\yesterdays-news-today\run_daily.py --home "$env:USERPROFILE\NewsVideo"
```

It shows each step as it works. It took 3 minutes on our test PC. At the end it names the folder with your video, title, description and cover picture.

- `READY.txt` in that folder means the video passed its checks. Watch and listen to it before you post it.
- `FAILED.txt` means there is no video today. It says why in plain words.

When you post it, tell the site that the voice is made by a computer, if it asks.

## Updates

Your copy stays as it is. It never changes by itself. To get the newest version, add `--update` to the end of the step 5 command.

## Stuck?

Email joshlcoleman@gmail.com. Send the words from `FAILED.txt`, or the last lines PowerShell showed.
