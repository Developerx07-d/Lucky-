# 🌸 Sakura — Anime Social

A cool, interactive Instagram‑style social app **for anime fans**, built as a self‑contained
single‑page web app (no build step, no external assets). Open `index.html` in a browser or
serve the folder with any static server.

```
python3 -m http.server 8000      # then visit http://localhost:8000
```

## What makes it cool ✨
- **Animated aurora + falling sakura petals** ambient background.
- **Stories** row with gradient rings → full‑screen story viewer with auto‑advancing
  progress bars, tap/arrow navigation, and keyboard controls.
- **Feed** of anime posts with genre badges, verified tags, and glassmorphism cards.
- **Double‑tap to like** 💖 with a floating heart burst (just like Instagram).
- **Like / Comment / Share / Save** interactions, live like counts, and a comment sheet.
- **Genre filter chips** (Shonen, Shojo, Mecha, Isekai, Slice of Life, Horror, Sports…).
- **Live search** across captions, anime titles, tags, and users.
- **Profile drawer** with stats, bio, and a post grid.
- **Create‑post modal** — pick a vibe emoji, caption, anime, genre, and tags → posts to the top of your feed.
- **4 switchable themes**: Neon, Sakura, Otaku, Sunset 🎨.
- **Subtle WebAudio sound effects** (toggleable 🔊) generated in‑browser — no audio files.
- **Toast notifications** and responsive layout with a mobile bottom nav.

## Files
| File | Purpose |
|------|---------|
| `index.html` | Markup / structure |
| `styles.css` | Themes, glassmorphism, neon glow, petals & animations |
| `app.js`     | Data + all interactivity (stories, likes, comments, profiles, themes) |

Made with 🌸 on Arena.ai — tap a post twice to love it.
