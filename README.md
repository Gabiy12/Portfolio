# JGHT developer portfolio

A responsive Next.js and TypeScript portfolio for John Gabriel H. Toyco, founder of 2ycho tech in Bantayan Island, Cebu. Visitors can explore thirteen case studies, compare services, request a proposal and reserve a consultation in Philippine time.

## Run locally

Use Node.js 22 LTS or 24 LTS and npm. From the project root run the following commands.

```sh
npm ci
npm run dev
```

Open [the local portfolio](http://localhost:3000). With an empty environment, the public portfolio uses the supplied content and the assistant uses its local FAQ. The forms report that their save service needs configuration. The résumé is a one-page PDF prepared from the supplied biography.

## Firebase setup

1. Create a Firebase project, register a web app, create the default Firestore database and provision Cloud Storage. Enable the Email/Password sign-in provider.
2. Create the administrator account in Firebase Authentication and copy its UID. The application checks that exact UID after verifying the ID token on the server.
3. Copy `.env.example` to `.env.local`. Set the three `NEXT_PUBLIC_FIREBASE_*` variables from the web app settings. Set `FIREBASE_PROJECT_ID`, the exact `FIREBASE_STORAGE_BUCKET` name from the console, and `ADMIN_UID`.
4. On Google infrastructure, assign the server an identity with permission to access the project’s Firestore records, verify users and manage objects in the selected bucket. The application uses Application Default Credentials. On a different host, place `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` in its server secret manager. The key accepts escaped newlines. [Firebase Admin setup](https://firebase.google.com/docs/admin/setup)
5. Sign into the Firebase CLI and deploy the rules to the intended project.

```sh
npx firebase login
npx firebase deploy --only firestore:rules,storage --project YOUR_PROJECT_ID
```

6. Restart the application, open `/admin` and sign in. The initial public content comes from `lib/seed.ts`. The first successful **Save changes** writes the published document. Later edits include a version check to detect concurrent changes.
7. In **Appointments**, enter each bookable date and time in Philippine time. Published times appear immediately on the consultation calendar. Canceling a booking closes its time. Explicitly reopen a time to make it available again.

## Editing the portfolio

| Dashboard area | Use |
| --- | --- |
| Profile | Update the introduction details, portrait, résumé, biography, education, GitHub username and search metadata. |
| Projects and categories | Add a unique URL slug, assign filter categories, enter confirmed status and case-study information, and upload media. The company feature links to the 2YCHO TECH website. The directory opens on live websites and links directly to each project URL. |
| Services and experience | Maintain the services directory and timeline. Add internships, employment or training with the relevant dates and organization. |
| Clients, certificates and statistics | Add verified entries. Initial client space displays industries. Empty awards and statistics sections stay hidden. Suggested statistic labels are projects developed, businesses served, technologies used and years of experience. |
| Technologies and socials | Manage the grouped personal stack and external profile links. |
| Inquiries and appointments | Read private contact submissions, download inquiry attachments and manage available consultation times. |

The upload endpoint accepts JPG, PNG, WebP, PDF and MP4 up to 10 MB. Image uploads are resized to fit 1800 pixels and compressed to WebP. Published media is served through `/media/<id>`. Public photo, screenshot and résumé fields also accept HTTPS links. Inquiry attachments use a separate private path through the application and accept PDF, PNG or JPEG up to 500 KB.

The hero and About sections use the supplied graduation portrait. Project entries support screenshots, labeled concept illustrations and text covers for linked websites. Replace the portrait or project covers in the dashboard. Uploaded résumé files take precedence over the bundled PDF. Statistics, clients, status labels, education dates, awards and external profiles require confirmed content.

## Integrations

- **Email** — Install Firebase’s Trigger Email extension on the `mail` collection and configure the SMTP transport and sender. Set `NOTIFY_EMAIL` to the administrator’s recipient address. A successful booking or inquiry transaction also enqueues its notification when enabled. Review the extension’s delivery records separately from the submission itself. [Trigger Email setup](https://firebase.google.com/docs/extensions/official/firestore-send-email)
- **Portfolio assistant** — Set server-only `AI_API_KEY` and optionally `AI_MODEL` for the OpenAI chat-completions endpoint. The model selects from answers grounded in the current published content. An invalid selection, timeout or missing key uses the FAQ response.
- **GitHub** — Set the confirmed username in Profile. Public repositories and recent public events come from GitHub REST. Set server-only `GITHUB_TOKEN` with permission to query public GitHub GraphQL data for the contribution calendar. Loading, unavailable and empty states are handled independently of the rest of the site.

## Data and access

The browser sends submissions to Next.js route handlers. Direct browser access to all Firestore and Storage paths is denied by the included rules. Public endpoints return published portfolio information and available appointment identifiers. The authenticated administrator endpoint handles private records.

| Location | Contents |
| --- | --- |
| `portfolio/published` | Versioned public content |
| `inquiries/{id}` | Proposal, contact data and optional private attachment |
| `slots/{YYYY-MM-DDTHH:mm}` | Administrator-published availability in Asia/Manila |
| `bookings/{slot}` | Private appointment and contact information |
| `mail/{id}` | Optional notification queue |
| Storage `published/{id}` | Uploaded public portfolio assets |

The booking transaction reads the slot and booking, checks the time against UTC+8, creates the booking and closes availability in the same commit. The form confirms success only after the server responds with a saved record.

## Deployment guide

The public [GitHub Pages portfolio](https://gabiy12.github.io/Portfolio/) uses a static export. Run `npm run build:pages` to build it. The command prints the output directory. Publish its contents, including `.nojekyll`, to the root of the `gh-pages` branch. The main branch contains the editable source. The Pages edition includes the project directory, case studies, certificates, résumé and theme controls. Its contact section links to the company website. Firebase administration, form submissions, scheduling and the server-side assistant require the Node deployment below.

1. Choose a host that supports a persistent Next.js Node server or the native Next.js server runtime. The contact API, private dashboard and Firebase Admin SDK need server execution. [Next.js deployment](https://nextjs.org/docs/app/getting-started/deploying)
2. Configure the Firebase services and rules above. Set the HTTPS production origin in `SITE_URL`. Set the production environment variables in the host settings before the build. Firebase web configuration is compiled into the client bundle. Server credentials belong in server-only variables.
3. From the application root, install and build.

```sh
npm ci
npm run lint
npm run build
npm start
```

4. Route HTTPS traffic for the domain to the Node server. For a managed Next.js host, use `npm run build` as the build command and its native Next.js runtime. Add the production hostname to Firebase Authentication’s authorized domains. Set the host request-body limit to accommodate your chosen upload sizes.
5. Visit `/admin`, publish verified content, then submit a test proposal and reserve a test appointment. Verify receipt in the private dashboard and, if configured, delivery in the email extension. Review `/sitemap.xml`, `/robots.txt` and `/opengraph-image` on the production origin.

## Verification

`npm run lint` checks application source. `npm run build` includes TypeScript checks and the production bundle. Playwright covers desktop, tablet and mobile widths, both themes, navigation, images, search, gallery filters, company and live website links, every case study, résumé, assistant and form transitions. Screenshots are saved in [qa/screenshots](qa/screenshots). The [reference analysis](qa/reference/README.md) and its captures stay outside published assets.

To run the public suite against an existing preview, set `QA_URL` to the origin, then run `npm test`. Windows uses Edge by default. On other platforms run `npx playwright install chromium`. Override the browser channel with `QA_BROWSER_CHANNEL` if necessary.

For the complete Firebase suite, use a Java 21+ runtime and three terminals. The included demo server uses loopback and the isolated `demo-jght` Firebase project.

```sh
# Terminal 1
npx firebase emulators:start --only auth,firestore,storage --project demo-jght

# Terminal 2
node qa/demo-server.mjs
```

```powershell
# Terminal 3 on Windows
$env:QA_FIREBASE = "1"
npm test
```

On macOS/Linux, run `QA_FIREBASE=1 npm test` in the third terminal. The integration suite creates temporary demo accounts and records. It exercises sign-in, authorization, project creation/update/deletion, proposal persistence, booking contention, public media retrieval and Firestore/Storage client rules. Stop the demo server and emulators after the run. Production deployment uses the production Firebase settings.
