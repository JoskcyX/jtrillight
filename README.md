# JTrilight

**A personal Bible study and journaling application.**

JTrilight is a lightweight web application that combines Bible reading, personal journaling, progress tracking, and AI-assisted writing tools in one place.

The application is built around a simple, accessible experience, with optional cloud synchronization through Firebase and AI-powered features delivered through a secure Netlify serverless function.

## Features

- **Bible Library:** Complete King James Version (KJV), containing all 31,102 verses, bundled locally for offline access.
- **Daily Scripture:** Automatically selects a new daily Bible verse, with preference given to selected books while retaining coverage across the entire Bible.
- **Bible Explorer:** Browse books, chapters, and verse ranges. Select passages of up to eight verses for practice.
- **Personal Journal:** Write and manage daily journal entries.
- **Progress Tracking:** Track journaling activity and maintain daily streaks.
- **Cloud Synchronization:** Securely synchronize journal entries and progress across devices using Firebase Authentication and Cloud Firestore.
- **AI-Assisted Features:** Generate Bible verse recommendations, discover meaningful words, and identify key words from journal entries.
- **Offline Support:** Core application functionality and Bible content remain accessible without Firebase configuration.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Netlify Functions |
| Hosting | Netlify |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI Integration | Groq API |
| Bible Translation | King James Version (KJV) |

## Project Structure

```text
JTrilight/
├── public/
│   ├── index.html
│   └── kjv.json
├── netlify/
│   └── functions/
│       └── ai.js
├── firestore.rules
├── netlify.toml
└── README.md
```

## Architecture

JTrilight uses a lightweight frontend architecture supported by serverless and managed cloud services.

- The frontend is served as a static application through Netlify.
- Firebase Authentication handles Google sign-in.
- Cloud Firestore stores user-specific journal entries and progress.
- Netlify Functions provide a server-side interface for AI requests.
- Groq processes AI requests through its API.

AI credentials are stored as Netlify environment variables and are never exposed directly to the client.

The application can also operate without Firebase configuration. In this mode, journal data remains in the browser, cloud synchronization is unavailable, and AI-powered features are disabled.

## Getting Started

### Prerequisites

Before configuring the application, ensure you have:

- A GitHub account or access to a Git repository.
- A Netlify account.
- A Firebase project.
- A Groq API key.

### 1. Configure Firebase

Firebase provides authentication and cloud synchronization.

1. Visit the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Navigate to **Authentication → Sign-in method**.
3. Enable Google as a sign-in provider and configure a support email.
4. Navigate to **Firestore Database** and create a database in production mode.
5. Open the Firestore Rules editor, copy the contents of `firestore.rules`, and publish the rules.
6. Navigate to **Project Settings → General → Your Apps**.
7. Register a Web application and copy the Firebase configuration.

Open `public/index.html` and locate:

```javascript
const FIREBASE_CONFIG = { ... };
```

Replace the placeholder configuration with your Firebase project credentials, including:

- `apiKey`
- `authDomain`
- `projectId`
- `appId`

After deployment, add your Netlify domain under:

**Authentication → Settings → Authorized domains**

This is required for Google authentication to work on the deployed application.

### 2. Configure AI Integration

JTrilight uses the Groq API to power its AI-assisted features.

1. Visit the [Groq Console](https://console.groq.com/).
2. Navigate to API Keys.
3. Generate an API key.
4. Store the key securely in Netlify environment variables.

Do not add API credentials to frontend files or commit them to version control.

### 3. Deploy to Netlify

There are two supported deployment methods.

**Option A: GitHub Deployment (Recommended)**

1. Push the project to a GitHub repository.
2. Open the [Netlify Dashboard](https://app.netlify.com/).
3. Select **Add new site → Import an existing project**.
4. Connect your GitHub repository.
5. Deploy the project.

The existing `netlify.toml` configuration defines the publish directory and serverless functions directory. No additional build command is required.

**Option B: Netlify CLI**

Install the Netlify CLI and authenticate:

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

Deploying only the `public/` directory through Netlify Drop is not recommended, as this excludes the serverless AI function.

### 4. Configure Environment Variables

Navigate to:

**Netlify Dashboard → Site Configuration → Environment Variables**

Add the following variables:

| Variable | Description | Required |
|---|---|---|
| `AI_API_KEY` | Groq API key | Yes, for AI features |
| `FIREBASE_API_KEY` | Firebase Web API key | Yes, for configured Firebase integration |
| `ALLOWED_EMAILS` | Comma-separated list of authorized Google email addresses | Strongly recommended |
| `AI_MODEL` | AI model identifier. Defaults to `llama-3.3-70b-versatile` | No |
| `AI_BASE_URL` | API endpoint. Defaults to `https://api.groq.com/openai/v1` | No |

After configuring the environment variables, trigger a new deployment.

**Access Control**

The `ALLOWED_EMAILS` variable restricts access to AI functionality to specified email addresses. Add authorized email addresses as a comma-separated list.

### 5. Alternative AI Provider: xAI

The application can also be configured to use xAI instead of Groq.

Update the Netlify environment variables:

| Variable | Value |
|---|---|
| `AI_BASE_URL` | `https://api.x.ai/v1` |
| `AI_API_KEY` | Your xAI API key |
| `AI_MODEL` | A supported Grok model identifier |

No changes to the application source code are required.

## Running Locally

Install the Netlify CLI if it is not already available:

```bash
npm install -g netlify-cli
```

Start the local development environment:

```bash
netlify dev
```

The application will be available at:

```text
http://localhost:8888
```

Configure the required environment variables in your local Netlify environment before testing Firebase synchronization or AI functionality.

## Data Synchronization

JTrilight uses Firebase Authentication to associate journal data with individual user accounts.

On the first Google sign-in, existing local journal entries and cloud records are reconciled. If both locations contain existing data, the application allows the user to choose which dataset to retain.

Journal entries are merged using the most recent edit for each day.

Cloud data access is governed by the Firestore security rules defined in `firestore.rules`.

## Security and Privacy

Security is handled through the application's server-side and Firebase configurations.

- AI API credentials are stored in Netlify environment variables.
- AI requests are processed through a Netlify serverless function rather than directly from the browser.
- Firestore security rules restrict access to user-specific journal data.
- Google Authentication provides the identity used for cloud synchronization.
- The Firebase Web API key included in the frontend is a public configuration identifier, not a private credential.
- Journal text submitted to the AI-powered word selection feature is transmitted to the configured AI provider for processing.

Administrators should review Firebase security rules and configure AI access restrictions before making the application publicly available.

## Installing on Mobile

JTrilight can be added to a mobile device's home screen through the browser:

- **Android:** Open the application in Chrome, select the browser menu, and choose **Add to Home screen**.
- **iOS:** Open the application in Safari, select Share, and choose **Add to Home Screen**.

---

**JTrilight**  
*Scripture, reflection, and personal growth.*