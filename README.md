Resume Waitlist — Frontend with S3 & DynamoDB

A minimal React (Vite) app to record a short intro video (30s–1min), collect user details, upload video to S3, and store form data to DynamoDB.

Features
- 📝 Form: name, email, contact number, optional notes
- 🎥 Video recorder with live preview (30–60 seconds)
- ☁️ Upload video directly to S3 (via resource URL)
- 💾 Submit form data to DynamoDB (via resource URL)
- 🎨 Clean Notion-like UI

Run locally
1. Install

```bash
cd /Users/Shared/Data/Practice/resume-upload
npm install
```

2. Dev server

```bash
npm run dev
```

3. Open http://localhost:5173

How it works
1. Enter S3 bucket URL and DynamoDB endpoint at the top (optional)
2. Fill in your name and email
3. Click "Start Recording" to record your intro
4. Click "Stop" when done
5. Add any optional notes
6. Click "Submit"
7. Video uploads to S3 (if URL provided)
8. Form data POSTs to DynamoDB endpoint (if URL provided)

Resource URLs
- **S3 Bucket URL**: `https://my-bucket.s3.amazonaws.com` — videos uploaded as `intro_[timestamp].webm`
- **DynamoDB Endpoint**: Any HTTP POST endpoint that accepts JSON. Frontend sends:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "contact": "+1 555 555 5555",
  "other": "optional notes",
  "videoUrl": "https://my-bucket.s3.amazonaws.com/intro_1234567890.webm",
  "timestamp": "2026-01-31T12:00:00Z"
}
```

Building for production

```bash
npm run build
npm run preview
```

Files
- `src/App.jsx` — main layout
- `src/components/WaitlistForm.jsx` — form, S3 upload, DynamoDB submission
- `src/components/VideoRecorder.jsx` — MediaRecorder UI
- `src/styles.css` — minimal clean styles



