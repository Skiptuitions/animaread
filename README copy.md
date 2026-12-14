# AnimaPrivate

Private, cloud-deployable reading app prototype. This initial version imports EPUB files and extracts chapters. AI scene generation, narration, authentication, and persistent cloud storage are not implemented yet.

## Run locally for development only

```bash
npm install
npm run dev
```

This runs the web app locally for development. It does not provide cloud AI processing.

## Deploy

Push this repository to a private GitHub repository and import it into Vercel. The app's server-side EPUB parser then runs on Vercel. Add authentication and cloud storage before uploading personal books to a deployed instance.

## Important

- Do not commit `.env` or real API keys.
- The current parser has a 15 MB upload limit.
- This is a starter prototype, not a finished Anima replacement.
- For a genuinely private deployment, add authentication and private storage before use.
