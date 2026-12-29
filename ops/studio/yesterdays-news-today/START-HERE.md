# Daily News Video Maker: start here

This makes one short news video a day on your own Windows PC, with your show's name on it. It never posts anything. You watch the video, then you post it.

Setup takes about 10 minutes and about 3 GB of space. You copy and paste each step into PowerShell. To open it, press Start, type `PowerShell` and press Enter.

## Know this first

- It needs two good stories. If it can't find two, it makes no video that day and tells you what each source said. It never makes a story up.
- **NASA news alone usually isn't enough on weekends and holidays.** Add more sources, or let it look back a few days. "Pick your sources" below shows how.
- It tries to skip stories about violence, death, health and elections. It also skips stories about children, schools, hospitals and charity. It looks for words, so it can miss one. Watch each video before you post it.
- It reads and speaks English only.
- Its script is 100 to 145 words, taken from full sentences in your feeds. A feed that gives only headlines or a few words is not enough.
- Use only sources you own or have permission to use.
- It works best with your own news. YouTube says a channel that only reads out other people's feeds can't earn money there. `LICENSE.txt` has the link.

## 1. Unpack it

Save `DailyNewsVideoMaker.zip` in your Downloads folder. Then paste this:

```powershell
Expand-Archive "$env:USERPROFILE\Downloads\DailyNewsVideoMaker.zip" "$env:USERPROFILE"
cd "$env:USERPROFILE\NewsVideo"
```

You now have a folder called `NewsVideo`. Everything stays in there.

## 2. Set it up

```powershell
powershell -ExecutionPolicy Bypass -File app\setup.ps1 -Apply
```

It needs two free programs, Python 3.12 and ffmpeg. If you don't have one, it stops and shows you the command that gets it. Paste that command, wait for it to finish, then run the setup line again. If you already have them, it leaves them alone. The Python command puts 3.12 next to any other Python you have and doesn't change which one your PC uses. ffmpeg adds its own folder to your PATH, the list of places Windows looks for programs. That is normal.

Then it gets the voice, the caption tool and the fonts. It says nothing for about a minute while it installs packages. Leave it alone and it carries on. **If the last line starts with `[setup]` and says `done`, it worked.**

You can ignore these two warnings:

- `The local_dir_use_symlinks argument is deprecated and ignored`
- `You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN`. You don't need one.

## 3. Name your show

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

- The name must fit on two lines of 15 letters. It can't have a word the program skips, such as School or Kids. If it does, the program tells you which word.
- NASA's feed is a good first test. To add your own site, put a comma after the NASA line and add another line like it.
- `"permission": true` is you saying that you read that site's terms and they allow this. A source without it stops the run.

### Pick your sources

You can have as many as you want in one show. Give each one a name and an address that starts with `https://`. The examples here take the place of everything in `show.json`. Don't paste them under what is already there. The program works out what kind each source is:

- **Your own website.** Give the address of its front page or blog. If the site has a news feed, the program finds it.
- **Any news feed.** RSS and Atom both work.
- **A data service (an API) that answers in JSON and needs no key.** Most WordPress sites have one at `/wp-json/wp/v2/posts`.

This show has two sources and looks back seven days:

```json
{"name": "Lake County Minute",
 "days": 7,
 "feeds": [
   {"name": "NASA", "url": "https://www.nasa.gov/news-release/feed/", "permission": true},
   {"name": "NASA Science", "url": "https://science.nasa.gov/wp-json/wp/v2/posts", "permission": true}
 ]}
```

- `"days"` can be 1 to 7. Leave it out and the show uses only the day before. With more days the video says "from the last seven days". A story is never used in two videos.
- Every story needs a headline, a link to its own page, a date and at least one full sentence.
- If a data service uses names the program doesn't know, it tells you the names it found. Then you say which is which:

```json
{"name": "Lake County Minute",
 "feeds": [
   {"name": "My Service", "url": "https://example.com/api/stories", "permission": true,
    "fields": {"list": "data.rows", "title": "head", "link": "page", "date": "day", "summary": "words"}}
 ]}
```

## 4. Make a video

```powershell
cd "$env:USERPROFILE\NewsVideo"
.\venv\Scripts\python.exe app\run_daily.py
```

It shows each step as it works. It took 3 to 4 minutes on our test PCs. At the end it names the folder with your video, title, description and cover picture.

- `READY.txt` in that folder means the video passed its checks. Watch and listen to it before you post it.
- `FAILED.txt` means there is no video today. It says why in plain words.
- `sources.txt` says what came from each source. If one is down or has moved, it says so, and the others still count.

### Make today's video again

It makes one video a day. If you change `show.json` after today's video is done, tell it to start over:

```powershell
cd "$env:USERPROFILE\NewsVideo"
.\venv\Scripts\python.exe app\run_daily.py --force
```

The new video takes the old one's place. The old one is moved to the `work` folder.

When you post it, tell the site that the voice is made by a computer, if it asks.

## 5. Make one every day by itself (if you want)

Press Start, type `PowerShell`, right-click it and pick **Run as administrator**. Then paste this. Change `05:00` to the time you want:

```powershell
cd "$env:USERPROFILE\NewsVideo"
powershell -ExecutionPolicy Bypass -File app\schedule.ps1 -At 05:00 -Apply
```

It runs hidden. No window opens. If the PC is off at that time, it runs when the PC is next on. Look for the new video in `NewsVideo\out`.

To stop it, paste this in the same kind of window:

```powershell
Unregister-ScheduledTask -TaskName 'DailyNewsVideo' -Confirm:$false
```

## Good to know

- Your copy never changes by itself.
- `LICENSE.txt` says what you may do with it. `PARTS.txt` lists the free parts it downloads and who made them.

## Stuck?

Email contact@youandinotai.com. That is our company inbox. Send the words from `FAILED.txt`, or the last lines PowerShell showed.
