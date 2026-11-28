# kingazato

## YouTube Agent plugin — installed

This repo contains a project-local install of the
[youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill)
Claude plugin (`youtube-agent` v1.0.0, MIT — see `LICENSE` and
`UPSTREAM-README.md` for the upstream docs).

In Claude Code the equivalent global install is:

```
/plugin marketplace add Jakeschincariol/youtube-agent-skill
/plugin install youtube-agent
```

There is no Claude Code CLI in every environment (e.g. Arena Agent Mode),
so the plugin is vendored here instead, exactly as the upstream README
recommends for project-local use: the marketplace/plugin manifests plus
the `skills/` and `templates/` folders live at the repo root, so anyone
cloning this repo gets the installed plugin without a separate install
step. The plugin's `source` is `"./"` (see `.claude-plugin/marketplace.json`),
so this layout *is* the installed plugin.

### Layout

```
.claude-plugin/marketplace.json   # marketplace: youtube-agent-skill
.claude-plugin/plugin.json        # plugin: youtube-agent v1.0.0
skills/yt-*/SKILL.md              # the eleven skills
skills/yt-*/ *.py, hooks.json     # the six Python tools (stdlib only)
templates/voice.md                # voice profile template
LICENSE                           # MIT, Jake Schincariol (upstream)
UPSTREAM-README.md                # upstream README, verbatim
```

### The eleven skills

| command | what it does |
| --- | --- |
| `/yt-script` | One idea into a script. Five hooks off 21 formulas, scored, then the spoken script with retention beats marked. |
| `/yt-package` | Title and thumbnail as one pairing, linted for truncation, duplication and vagueness. |
| `/yt-edit` | A transcript into an edit decision list: dead air, filler cues, retakes, with timecodes. |
| `/yt-comment` | The comment section triaged into four piles, then replies in your voice. Says which one to pin. |
| `/yt-plan` | A week that fits the hours you actually have. One anchor, one cheap one, three Shorts. |
| `/yt-viral` | What is working in your niche, ranked by multiple over each channel's own median. |
| `/yt-retention` | Your retention export read properly: hook leak, the cliffs, the slide, and what to change. |
| `/yt-shorts` | The Shorts already inside a long video, with a new first line written for each. |
| `/yt-seo` | The description, the tags that are worth having, and the three queries this should win. |
| `/yt-chapters` | Chapters from a transcript, validated against YouTube's own rules so they render. |
| `/yt-audit` | The whole channel, ending in ONE fix rather than twenty. |

### The six tools

Every tool runs on a clean Python 3 with no dependencies:

```bash
python3 skills/yt-script/hookscore.py --hook "one line"        # 5-property hook panel
python3 skills/yt-package/title.py --title "..." --thumb "..." # title + thumbnail linter
python3 skills/yt-edit/deadair.py transcript.srt               # edit decision list
python3 skills/yt-chapters/chapters.py transcript.srt          # validated chapters
python3 skills/yt-retention/retention.py retention.csv         # where they left, and why
python3 skills/yt-viral/swipe.py collected.json --min 2.0      # outliers by own-channel multiple
```

Verified on install: all six tools run, all three JSON manifests parse,
and all 11 `SKILL.md` frontmatter names match their folders.

### One-time setup

Spend ten minutes on `templates/voice.md`. Copy it to
`~/.claude/youtube/voice.md` and fill it in, or send three of your own
videos and say "write my voice.md from these". Every skill reads that
file — you have to say the words out loud, so a script in the wrong
voice is worse than no script.

### Fine print

Nothing here publishes. These skills write; you upload. Every output
ends in a block you copy and the question: ship it, or change it?
`hookscore.py` is a heuristic, not a predictor — a low score is a reason
to look again, a high score is not a promise. `/yt-viral` reads public
listings only; it never logs in as you.
