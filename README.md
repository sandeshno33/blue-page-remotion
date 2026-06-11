# Blue Page — 22-Second Ad (Remotion Project)

## Quick Start

```bash
npm install
npm start        # Opens Remotion Studio (localhost:3000)
npm run render   # Renders to out/BluePage.mp4
```

## Project Structure

```
blue-page-remotion/
├── src/
│   ├── index.jsx       # Entry point (registerRoot)
│   ├── Root.jsx        # Composition registry
│   └── BluePage.jsx    # Main animation (all 4 sections)
├── public/
│   └── assets/
│       ├── home-screen.png    # App home / worker listings
│       ├── workers-list.png   # Scrollable workers list
│       ├── profile-page.png   # Sandesh sharma profile
│       ├── earnings.png       # My Earnings page
│       ├── add-profile.png    # Add Profile form
│       ├── logo.png           # Blue Page logo (ReBUzz.png)
│       └── voiceover.wav      # Generated audio
├── remotion.config.ts
├── package.json
└── README.md
```

## Timeline

| Section | Frames | Time | Content |
|---------|--------|------|---------|
| 1 | 0–180 | 0–6s | Problem (warning glow) → Phone springs in with search |
| 2 | 180–390 | 6–13s | Workers list scroll → Profile page + Call button |
| 3 | 390–540 | 13–18s | Earnings pulse → Add Profile form |
| 4 | 540–660 | 18–22s | Phone zooms left → Logo + Download badges slide in |

## Tweaks in Antigravity / Remotion Studio

- **OST text**: Edit the string inside `<OSTText>` tags in `BluePage.jsx`
- **Animation timing**: Change `delay` parameter in `useSpr()` calls
- **Colors**: Search `#1a6dff` (blue) or `#22c55e` (green) to update brand colors
- **Section transitions**: Adjust `from` and `durationInFrames` in `<Sequence>` tags
- **Phone position**: Modify `top`/`left` absolute values on the phone wrapper divs

## Requirements

- Node.js 18+
- npm 8+
