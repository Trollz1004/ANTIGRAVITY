"""Yesterday's News Today: the daily episode pipeline that runs on the studio node.

Hooks are pulled from public feeds and checked against their own pages, a script is drafted
and gated, a local open-source voice reads it, the frames are drawn here, ffmpeg encodes,
and the finished episode is checked before anyone sees it. The pipeline never uploads.
"""

__version__ = "1.0.0"
