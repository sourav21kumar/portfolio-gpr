# Gayani Polireddy portfolio

The source for https://gayanipolireddy.com. The site has two modes:

- **Developer Mode** at `/`
- **Creator Mode** at `/creator`

Each mode has a light and a dark theme. The site uses Angular 22 with standalone components and signals. The build prerenders both pages to static HTML. GitHub Pages hosts the result.

## Requirements

- Node.js 22.22.3 or later, or Node.js 24.15 or later
- Google Chrome. It is only for `npm run brand-assets`.

## Run the site on your computer

```bash
npm install
npm start
```

Open http://localhost:4200. The page reloads when you save a file.

## Build the site

```bash
npm run build
```

The output goes to `dist/portfolio/browser`. The build does these steps:

1. Angular prerenders `/`, `/creator` and the not-found page.
2. `scripts/postbuild.mjs` prepares the output for GitHub Pages:
   - It renames the creator page to `creator.html` and the not-found page to `404.html`.
   - It writes `robots.txt` and `sitemap.xml`.
   - It stops the build if a page does not have its title, canonical link or JSON-LD.

## Deploy

```bash
npm run deploy                                # build, then publish to the gh-pages branch
npm run deploy:history                        # show the published builds
npm run rollback --rollback-version=1         # publish the previous build again
```

## Change the content

All text and links are in `src/app/data/`. You do not need to change a component to change the content.

| File | Content |
| --- | --- |
| `profile.data.ts` | Name, email, photos, social links, resume file |
| `journey.data.ts` | Work history, summary and education |
| `tech-stack.data.ts` | Tech stack categories and items |
| `tech-icons.data.ts` | Icons for the tech stack items |
| `creator-stats.data.ts` | Numbers in the Creator Mode stats |
| `videos.data.ts` | Instagram videos in the Creator Mode grid |
| `social-links.data.ts` | Connect buttons in the footer |
| `seo.data.ts` | Page titles, descriptions and share images |

Images and the resume are in `public/assets/`.

### Add a video

1. Open the video on Instagram and copy the code from the URL. For `https://www.instagram.com/reel/DehTliJNqs4/`, the code is `DehTliJNqs4`.
2. Open `src/app/data/videos.data.ts`.
3. Add an entry at the top of `VIDEO_LIST`. The list is newest first.

   ```ts
   {
     code: "DehTliJNqs4",
     caption: "Navratri Day 5 😌",
     views: "1.2K"
   },
   ```

   `views` is optional. Leave it out to hide the view count.

NOTE: The code can contain only letters, digits, `-` and `_`. The grid does not load the embed for a code with other characters.

## Change the logo or the share images

The favicons, the app icons and the Open Graph images come from the lotus logo. After a change to the logo, run this command:

```bash
npm run brand-assets
```

The script writes the files to `public/`. Commit them.

## Project structure

```
src/
  index.html             Shared head tags and the theme script
  styles.css             Theme tokens, keyframes and shared classes
  app/
    app.component.*      Page frame, header and mode loaders
    app.routes.ts        "/", "/creator" and the not-found page
    core/                Mode, theme and SEO services
    data/                All content
    shared/              Parts that both modes use
    developer/           Developer Mode sections
    creator/             Creator Mode sections
    not-found/           Page for unknown addresses
public/                  Favicons, manifest, images and resume
scripts/                 Postbuild and brand asset scripts
```
