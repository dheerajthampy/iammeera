# Prof. Meera Thampy — Academic Portfolio

A responsive, static academic portfolio built with HTML, CSS, and vanilla JavaScript. No build step or package installation is required; the site is ready to publish on GitHub Pages.

## Preview locally

The page loads its editable content with `fetch()`, so open it through a local web server rather than directly as a `file://` URL. From this folder, run:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. Stop the server with `Ctrl+C`.

## Edit the content

All lists are JSON files in `data/`. Keep the existing field names and JSON syntax (double quotes, commas between items, and no trailing comma).

### Add or update a video

Edit `data/videos.json`. Copy the ID portion from a YouTube URL such as `https://www.youtube.com/watch?v=AbCdEfGhIjK` and set `videoId` to `AbCdEfGhIjK`. Set `placeholder` to `false` and remove or update the placeholder `note`. Each entry includes:

- `title`, `description`
- `category` (`vlsi-fpga`, `core-electronics`, or `lab-walkthroughs`) and `categoryLabel`
- `videoId`
- `placeholder` and `note` (used to identify sample entries)

The three starter IDs (`YOUR_ID_001`–`YOUR_ID_003`) are placeholders, not real lectures. The videos section provides category filters and loads embeds lazily.

### Add a paper or project

Add an object to `data/publications.json` with `type`, `title`, `venue`, `date`, `summary`, `citation`, and `bibtex`. Use empty strings for unavailable venue/date fields. The page provides one-click citation and BibTeX copy buttons.

### Add a career entry

Add an object to `data/career.json` with `role`, `organization`, and `period`. Use `detail` for an optional department/location line and set `current` to `true` for the current position. Entries render in the order they appear in the file.

### Add an FDP, conference, or workshop

Add an object to `data/fdps.json` with `title`, `type`, `date`, `duration`, and `organizer`. Use an empty string when a detail was not provided.

### Add a headshot

Place the image at `assets/profile.jpg`, then change the profile image `src` in `index.html` from `./assets/profile.svg` to `./assets/profile.jpg`. Keep the SVG as a ready-to-restore monogram placeholder if desired.

## Publish with GitHub Pages

1. Push the site to a GitHub repository.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Merge the workflow in `.github/workflows/pages.yml` into `main`. Every push to `main` will deploy the site.
4. Check the **Actions** tab for the deployment result, then open the Pages URL shown in the `github-pages` environment.

Paths to CSS, JavaScript, JSON, and images are relative to the site, so the page also works when published under a GitHub Pages project subpath. Google Fonts load from Google Fonts when network access is available; local system font fallbacks are included.
