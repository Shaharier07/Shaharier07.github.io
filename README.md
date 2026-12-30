# SQA Lead portfolio

The portfolio website of Md. Munam Shaharier, an SQA Lead focused on AI-driven testing.

**Live: https://shaharier07.github.io**

The site is built with React, TypeScript and Vite. Vite is the tool that runs the site on your computer and builds the files you publish. You can change almost all text without knowing React: it is in plain files in `src/data`.

## 1. Run it

You need Node.js 22.18 or newer (`node -v` shows your version).

```bash
npm install                       # once
npx playwright install chromium   # once, for the tests and for npm run assets
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site at http://localhost:5173 and updates it as you edit |
| `npm run build` | Checks the types, then writes the finished site to `dist` |
| `npm run preview` | Serves `dist` at http://localhost:4173, including the not-found page. Run the build first |
| `npm test` | Runs the Playwright tests. Stop `npm run preview` first, because only one preview can run at a time |
| `npm run assets` | Rebuilds the resume PDF and the link preview image |
| `npm run sync:github` | Refreshes the saved list of GitHub repositories |

A mistake in a data file, such as a missing field, stops the build and prints the file and line.

## 2. Optional content

- **Photo.** `photo` in `src/data/site.ts`, with the file in `public/images`. A 4:5 photo of at least 1000 px wide fits best. For another shape, `photoFocus` sets the point that is never cropped. With `photo: null` the frame shows the initials.
- **Project status and screenshots.** Fields `status` and `screenshots` of each project in `src/data/projects.ts`. Check first that a client screen may be shown.
- **Phone.** `phone: null` in `src/data/site.ts` hides the number on the site. Run `npm run assets` afterwards to take it out of the resume too.
- **Placeholders.** `showPlaceholders: true` in `src/data/site.ts` marks every gap in the content while you edit. Keep it `false` on the live site.

## 3. Change the content

| What you want to change | Where |
| --- | --- |
| Name, role, headline, intro, email, profile links, page title and description | `src/data/site.ts`. For another GitHub account, change both `github` and `githubUser` |
| About text | `src/data/about.ts`. `craft`, `tools`, `lens` and `words` are what the drawings show. They repeat words of the texts, so change both together |
| Footer | `src/data/footer.ts` holds the title and the links. `openToOpportunities: false` in `src/data/site.ts` hides "Open to opportunities" |
| Add a job | `src/data/experience.ts`. Add an entry to `jobs`, newest first. Keep `current: true` only on your present job. The page draws them as a path from the first job to the present one. `sketch` chooses the small drawing, and `projects` links to project pages |
| Add a project | `src/data/projects.ts`. Copy an entry in `projects` and edit it. `slug` becomes the page address: `my-project` gives `/projects/my-project`. Use lowercase letters, numbers and hyphens. The page is created for you. With `illustration: null` and no screenshots the project shows its text only. `stages` are the steps of its drawing. A link with `button: true` stands out as a button. The order in the file is the order on the page |
| 6amMart drawing: parts, steps and testing areas | `src/data/marketplace.ts`. The names of the testing areas are also the scope of the project |
| Add a screenshot | Put the image in `public/images`, then add `{ src: 'images/name.png', alt: 'What the image shows' }` to `screenshots` of the project. Do not start `src` with a slash. The first screenshot replaces the drawing on the project card |
| Comet cursor | `src/components/Cursor.tsx` moves the head, `src/utils/comet.ts` draws the tail: `life`, `reach` and `moteCount` at its top set how long the tail is and how many sparks it has. To turn it off, delete `<Cursor />` in `src/layouts/SiteLayout.tsx`. The background light then no longer follows the mouse |
| Background light | `src/components/Ambient.tsx`. The strength and place of the lights in each section are in `src/styles/index.css`, under `data-mood` |
| Cards of the agent network | `src/data/agents.ts`. Names must match `agentPhases` in `src/data/ai.ts`. The texts come from the agent files in the QA-agent-skills repository. There are no figures on purpose: add only results you can show |
| Coloured words | `src/components/Highlight.tsx` colours the words you name. The words of the headline are in `headlineWords` in `src/data/site.ts` |
| Client engagement section | `src/data/clients.ts`. `stages` are the stops on the bridge, each with the number of `items` that belong to it. If you add or remove an item, change that number too |
| Education and publications | `src/data/education.ts`. A publication needs its `doi`, which becomes the link. The drawing takes its years from the first degree and the first publication |
| Describe a GitHub repository | `src/data/repositories.ts`. Add the exact repository name with an `about` text. `testing: true` puts it in the "Testing work" list. The order in the file is the order on the page |
| Skills | `src/data/skills.ts`. Names in `skillEvidence` must match the names in `skillGroups` exactly. The places of the stars are in `src/components/constellations/sky.ts`. If a group does not fit its places there, all groups are drawn as simple lists |
| AI testing section | `src/data/ai.ts`. `agentRequests` holds the example requests and the agents each one starts. The workflow, skills and planned items are in the same file |
| Leadership section | `src/data/leadership.ts` |
| Automation section and code samples | `src/data/automation.ts`. `skillSteps` says at which of the five files each skill is used, `stepCode` joins the files to the code samples |
| Menu labels and menu order | `src/data/navigation.ts`. Do not change the `id` values |
| Order of the sections on the home page | `src/pages/HomePage.tsx`. Keep the menu in the same order |
| Section headings and the line under them | The matching file in `src/sections` |
| Colours | The top of `src/styles/index.css`. `--type-cool`, `--type-mid` and `--type-warm` colour headings and key words, `--comet-…` the cursor, `--light-…` and `--spot…` the background light |

Two numbers appear in several places. Your experience is `experience` at the top of `src/data/site.ts`: all texts and the resume take it from there. The number of AI agents is counted from `agentPhases` in `src/data/ai.ts`, so change it only there.

### Resume and preview image

Run `npm run assets` after you edit the content. It rebuilds two files from `src/data`:

- the resume PDF, saved in `public` at the path in `resumeFile` (`src/data/site.ts`).
- `public/og.png`, the image shown when someone shares your link.

The layout of the resume is in `scripts/resume.ts`. It uses the fonts in `scripts/fonts`, which are the site's font with a fixed weight, so that the text in the PDF can be selected and searched. After a change, check that the resume still has two pages.

To use your own resume, replace the PDF and keep the file name. **Running `npm run assets` again overwrites it**, so keep a copy somewhere else.

The build does not run this command. Commit both files so they get published.

### GitHub repositories

`npm run sync:github` saves your public repositories, without forks, to `src/data/github.json`. Do not edit that file by hand.

The page shows the saved list first, then loads the live list from GitHub in the visitor's browser. If GitHub cannot be reached, the saved list stays. New repositories therefore appear without a new build, and the command only keeps the saved copy fresh.

## 4. Contact form

The form always checks for a name, a valid email address and a message of at least 10 characters. What happens next depends on `VITE_CONTACT_ENDPOINT`:

- **Not set:** the button says "Open in email app". It opens the visitor's email app with the message filled in, addressed to `email` in `src/data/site.ts`. The visitor still has to press send.
- **Set:** the button says "Send message". The form sends the name, email and message to that address as JSON and shows whether it worked. If it fails, the text stays in the form.

To connect Formspree:

1. Create a form at https://formspree.io and copy its address, like `https://formspree.io/f/your-id`.
2. To test on your computer, copy `.env.example` to `.env`, set `VITE_CONTACT_ENDPOINT` to that address and restart `npm run dev`.
3. Set the same variable at your host (section 5) and deploy again.
4. Send yourself a test message. If it fails, turn off CAPTCHA in the Formspree form settings, because this form cannot show Formspree's CAPTCHA page. A hidden field already stops simple bots.

## 5. Deploy

Push the project to a GitHub repository first. `dist` and `.env` are not committed: the host builds the site, and you enter the variables there.

| Variable | Value |
| --- | --- |
| `VITE_SITE_URL` | The full address of the live site, including any subfolder. Example: `https://example.com` |
| `VITE_CONTACT_ENDPOINT` | Optional. See section 4 |
| `VITE_BASE` | Only for a site in a subfolder. Example: `/portfolio/`, with a slash at the start and the end |

`VITE_SITE_URL` adds the link preview image, the canonical link (it tells search engines the main address of a page) and `sitemap.xml`. Without it the site works, but shared links have no image and there is no sitemap. If you do not know the address yet, deploy once, set it, then deploy again.

The variables are read during the build, so a change needs a new deploy. Visitors can see their values. Do not put secrets in them.

The build writes a complete HTML file for every page, plus `404.html` for unknown addresses. Each project page is written twice, as `projects/<slug>/index.html` and `projects/<slug>.html`, so its address works with and without a slash at the end. All three hosts below serve these files without extra settings. Do not add the "send everything to index.html" rule that many React guides suggest: unknown addresses would then show the home page file instead of `404.html`.

### Vercel

1. Import the repository. Choose the framework preset **Vite**.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_SITE_URL` and, if you use it, `VITE_CONTACT_ENDPOINT`. Leave `VITE_BASE` out.

Vercel takes the Node.js version from `package.json`.

### Netlify

1. Import the repository.
2. Build command: `npm run build`. Publish directory: `dist`.
3. Add `VITE_SITE_URL` and, if you use it, `VITE_CONTACT_ENDPOINT`. Leave `VITE_BASE` out.
4. Add `NODE_VERSION` with the value `24`, so the Node.js version is always new enough.

### GitHub Pages

The repository name decides the address:

| | User site | Project site |
| --- | --- | --- |
| Repository name | `Shaharier07.github.io` | Any other name, such as `portfolio` |
| Address | `https://shaharier07.github.io/` | `https://shaharier07.github.io/portfolio/` |
| `VITE_BASE` | Not needed | `/portfolio/` |
| `VITE_SITE_URL` | `https://shaharier07.github.io` | `https://shaharier07.github.io/portfolio` |

This repository is the user site, https://shaharier07.github.io. Every push to `main` builds and publishes it through `.github/workflows/deploy.yml`, usually within two minutes. The **Actions** tab shows the progress.

The workflow takes both values from the Pages settings, so it also works for a project site or a custom domain without changes. In a new repository, first open **Settings > Pages** and set **Source** to **GitHub Actions**. On a free account the repository must be public.

To use the contact endpoint, open **Settings > Secrets and variables > Actions > Variables**, add `VITE_CONTACT_ENDPOINT` and run the workflow again.

The output folder is `dist`, and the build command is `npm run build`, as on the other hosts.

To try a subfolder build on your computer, run `VITE_BASE=/portfolio/ npm run build`, then `npm run preview` with the same `VITE_BASE=/portfolio/` in front, and open http://localhost:4173/portfolio/.

On a project site, search engines do not look for `robots.txt` in a subfolder, so they will not find `sitemap.xml` through it. Submit the sitemap address in Google Search Console yourself.

### After the first deploy

Open the home page, open a project page and reload it, open an address that does not exist, and download the resume.

## 6. Folders

```text
index.html        The HTML shell of every page
vite.config.ts    Build settings
public/           Files published as they are: icon, images, resume, og.png
scripts/          The assets, sync:github and page-writing scripts, the resume layout and its fonts
src/data/         All content. Start here
src/sections/     The sections of the home page
src/pages/        Home page, project page, not-found page
src/components/   Smaller parts: buttons, cards, contact form, header, footer
src/layouts/      The frame around every page
src/hooks/        Shared behaviour: theme, active menu item, GitHub list
src/utils/        Small helpers
src/styles/       Colours and base styles
src/seo.ts        Page titles, descriptions and link preview tags
tests/            Playwright tests
dist/             The finished site. Created by the build, not committed
```
