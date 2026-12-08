# JTrilight: Netlify + Firebase + Groq

A static web app (`public/index.html`) plus one Netlify Function (`netlify/functions/ai.js`).

- **Journal, progress and streak sync** through Firebase (free Spark plan).
- **AI buttons** (AI verse, AI word, diary word picker) call your own Netlify Function, which talks to **Groq**. Your key never reaches the browser.
- Works without any setup too: with no Firebase settings it runs fully offline in your browser (no sync, no AI).

---

## The Bible (built in, no API needed)
`public/kjv.json` holds the complete King James Version (31,102 verses, public domain), so there is nothing to sign up for and it works offline after the first load. Netlify compresses it to about 1.2 MB.

- **Daily verse:** every new day draws a fresh random verse from the whole Bible. About 3 in 4 picks come from the Psalms, Proverbs, Isaiah, the Gospels and the Epistles; the rest come from anywhere. Verses already shown are not repeated.
- **Browse the whole Bible:** on the Verse tab choose any book, chapter and verse range (up to 8 verses) and tap **Practise this passage**.
- **Random verse** and **Another verse** also draw from the whole Bible.

## Words
- **Word of the day** comes from `public/words.json`: about 2,500 harder words drawn from a published GRE word collection ([Xatta-Trone/gre-words-collection](https://github.com/Xatta-Trone/gre-words-collection)), with everyday words removed using a word-frequency list. Definitions and examples come from Princeton WordNet 3.1; pronunciations come from CMUdict.
- Everyone gets the same word on the same day (a fixed shuffle of the list), and it cycles through the whole list before repeating.
- When you are online, today's word is also looked up live in the free [Dictionary API](https://dictionaryapi.dev) (Wiktionary based) to give a sharper definition, an example sentence and the IPA. If that service is down, the bundled entry is used, so it always works offline.
- Keep `words.json` append-only if you edit it. Your mastered words and sentences are saved by position, and the app migrates them automatically only when words are added at the end.

## Phone performance
The sky adapts to the device. Low-memory or few-core phones start in a lighter mode (1x resolution, fewer clouds, no twinkle or rays, 24 fps), and any phone drops to lighter modes by itself if the frame rate stays low. A sky-coloured gradient is always painted behind the canvas, so it can never turn black.

## 1. Firebase (sync + login), about 10 minutes

1. Go to https://console.firebase.google.com and click **Add project**. You can turn Analytics off.
2. **Build > Authentication > Get started > Sign-in method > Google > Enable**, pick a support email, **Save**.
3. **Build > Firestore Database > Create database**. Choose production mode and a region near you.
4. Open the **Rules** tab, replace everything with the contents of `firestore.rules`, then **Publish**.
5. **Project settings (gear icon) > General > Your apps > Web (</>)**. Register an app, then copy the `firebaseConfig` values.
6. Open `public/index.html`, find `const FIREBASE_CONFIG={...}` and paste in `apiKey`, `authDomain`, `projectId` and `appId`.
7. After you deploy (step 3), add your Netlify address (for example `your-site.netlify.app`) at
   **Authentication > Settings > Authorized domains > Add domain**. Without this, Google sign-in is refused.

## 2. Groq (the AI), about 2 minutes

1. Create a free key at https://console.groq.com (API Keys > Create). Keys start with `gsk_`.
2. You'll paste it into Netlify in the next step. Never put it in `index.html`.

## 3. Deploy to Netlify

**Option A: GitHub (recommended)**
1. Push this folder to a GitHub repository.
2. In Netlify: **Add new site > Import an existing project**, pick the repo. Leave the build command empty. `netlify.toml` already sets the publish folder and functions folder.

**Option B: Netlify CLI**
```
npm i -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```
(Dragging only `public/` onto Netlify Drop also works, but then the AI function is not deployed.)

**Environment variables** (Site configuration > Environment variables):

| Name | Value |
|---|---|
| `AI_API_KEY` | your Groq key (`gsk_...`) |
| `FIREBASE_API_KEY` | the same `apiKey` you pasted into `index.html` |
| `ALLOWED_EMAILS` | your Google email (comma-separate to allow more). Strongly recommended, so nobody else can use your AI credits |
| `AI_MODEL` | optional, default `llama-3.3-70b-versatile` |
| `AI_BASE_URL` | optional, default `https://api.groq.com/openai/v1` |

After adding variables, **redeploy** once.

**"Exposed secrets" build failure:** Netlify fails a deploy if the value of any environment variable appears in your code. The Firebase web key must appear in `index.html`, and `AI_MODEL` / `AI_BASE_URL` match defaults in `ai.js`, so `netlify.toml` lists them in `SECRETS_SCAN_OMIT_KEYS`. `AI_API_KEY` is deliberately not listed. If the scan still fails, the log names the variable and file: remove that value from the file (never paste the Groq key into code).

### Using xAI Grok instead of Groq
Set `AI_BASE_URL` = `https://api.x.ai/v1`, `AI_API_KEY` = your xAI key, and `AI_MODEL` = a Grok model name from xAI's docs. No code change is needed.

## 4. First run
Open your site, go to **Journal > Cloud backup > Sign in with Google**. If this device already has entries and the cloud also has data, you'll be asked which to keep. Journal entries are always merged, newest edit wins per day.

## Testing locally
```
netlify dev
```
Then open the printed address (http://localhost:8888).

## Notes
- Firestore stores your diary text under your account only (see `firestore.rules`).
- The diary-word feature sends the entry text to Groq to choose a word.
- The Firebase `apiKey` in `index.html` is not a secret; the security comes from the Firestore rules and the sign-in.
- You can install the site on your phone: Chrome menu > Add to Home screen, or Safari Share > Add to Home Screen.
