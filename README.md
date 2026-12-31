# 2027 元旦快乐

A New Year's Eve page with a 500-particle community trophy, rising lanterns, fireworks, and a one-click lucky-wish draw. The trophy is a decorative animation; it does not collect or store avatars or personal data.

The blessing draw combines 100 curated phrases in each of three categories and 10 personal closings for 10 million possible messages, and avoids repeats during the current page session.

## Run locally

Serve this directory with any static web server, for example:

```sh
python3 -m http.server 4173
```

## Deploy

The GitHub Actions workflow in `.github/workflows/pages.yml` deploys the site to GitHub Pages whenever a commit is pushed to `main`.

For the first deployment, enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository. Then run the `Deploy to GitHub Pages` workflow from the Actions tab if it does not start automatically.
