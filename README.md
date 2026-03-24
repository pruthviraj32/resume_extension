# Resume Match Analyzer

A Chrome extension that analyzes how well your resume matches a job description using transparent, rule-based ATS-style scoring. Everything runs 100% locally in your browser -- no data is ever sent to any external server.

## Features

- **Resume Upload**: Supports PDF, DOCX, and TXT files with automatic text extraction
- **Auto Job Extraction**: Detects and extracts job descriptions from LinkedIn, Greenhouse, Lever, Workday, Indeed, and generic career pages
- **Manual Paste Mode**: Paste a job description directly if auto-detection doesn't work
- **ATS-Style Scoring**: Transparent weighted scoring across 6 keyword categories (0-100)
- **Missing Keywords**: See exactly which keywords from the job description are missing from your resume, prioritized by importance
- **Matching Keywords**: See which keywords already match
- **Actionable Suggestions**: Get specific improvement tips like "Add Python to your skills section"
- **Analysis History**: Last 5 analyses saved locally
- **Detailed Report**: Full-page view with category breakdown, export, and copy-to-clipboard
- **Dark Mode**: Toggle between light and dark themes
- **Privacy First**: All processing happens locally -- zero network calls

## Install Locally in Chrome

1. **Build the extension**:
   ```bash
   npm install
   npm run build
   ```

2. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable **Developer mode** (toggle in the top-right)
   - Click **Load unpacked**
   - Select the `dist/` folder from this project

3. The extension icon will appear in your toolbar. Pin it for easy access.

## Development

```bash
# Install dependencies
npm install

# Build once
npm run build

# Watch mode (rebuilds on file changes)
npm run dev
```

After making changes, go to `chrome://extensions/` and click the reload icon on the extension card.

## Build for Production

```bash
npm run build
```

Output goes to `dist/`. This folder is the complete extension -- you can zip it for distribution or load it unpacked.

## How the Scoring Works

The scoring engine uses a transparent, rule-based approach with no AI or black-box models.

### 1. Keyword Extraction

The job description is analyzed to extract:
- Individual keywords (e.g., "Python", "Kubernetes")
- Multi-word phrases (e.g., "machine learning", "PCB bring-up")
- Stop words (common filler words) are removed

### 2. Categorization

Each keyword is classified into one of six categories:

| Category | Weight | Examples |
|---|---|---|
| Technical Skills | 3.0x | Python, React, microservices, embedded systems |
| Tools & Platforms | 3.0x | AWS, Docker, Altium, JIRA |
| Experience | 2.5x | "5+ years", senior, cross-functional |
| Education & Certs | 2.0x | Bachelor's, AWS Certified, PMP |
| Other Requirements | 1.5x | Uncategorized JD-specific terms |
| Soft Skills | 1.0x | Leadership, communication, teamwork |

### 3. Matching

Each JD keyword is checked against your resume using:
- Case-insensitive exact matching
- Basic stemming (e.g., "designing" matches "design")
- Phrase matching (words appear near each other)
- Singular/plural handling

### 4. Score Calculation

```
For each category:
  categoryScore = (matchedKeywords / totalKeywords) * categoryWeight

finalScore = sum(categoryScores) / sum(categoryWeights) * 100
```

The score is clamped to 0-100 and classified as:
- **Strong Match**: 70-100
- **Moderate Match**: 40-69
- **Weak Match**: 0-39

## Testing the Extension

### Quick Test

1. Build and load the extension (see install steps above)
2. Upload any resume (PDF, DOCX, or TXT)
3. Open a job posting on LinkedIn, Indeed, Greenhouse, or any career page
4. Click the extension icon
5. The analysis runs automatically

### Manual Paste Test

1. Upload a resume
2. Click the extension on any page
3. Click "Paste manually"
4. Paste a job description
5. Click "Use This Description"

### Test Cases

**Test 1 -- Strong Match**: Upload a resume that closely matches the job description keywords. Expect 70%+ score.

**Test 2 -- Weak Match**: Upload a resume from a different field entirely. Expect < 40% score.

**Test 3 -- Platform Extraction**: Open job pages on each supported platform (LinkedIn, Greenhouse, Lever, Workday, Indeed) and verify the job description is extracted.

**Test 4 -- Manual Paste**: Paste a job description manually and verify the analysis works.

**Test 5 -- File Types**: Test uploading PDF, DOCX, and TXT resume files.

## Project Structure

```
src/
├── popup/              # Popup React app (main extension UI)
│   ├── App.tsx         # Orchestrator component
│   └── components/     # UI components (Header, MatchScore, etc.)
├── results/            # Detailed results page (opens in new tab)
├── content/            # Content script for JD extraction
│   └── extractors/     # Platform-specific extractors
├── background/         # Service worker for message routing
├── parsers/            # Resume file parsers (PDF, DOCX, TXT)
├── scoring/            # ATS scoring engine
│   ├── analyzer.ts     # Main orchestrator
│   ├── keywords.ts     # Keyword extraction
│   ├── categorizer.ts  # Keyword classification + dictionaries
│   ├── matcher.ts      # Resume-vs-JD matching
│   ├── scorer.ts       # Weighted score calculation
│   └── suggestions.ts  # Improvement suggestions
├── storage/            # chrome.storage.local abstraction
├── types/              # TypeScript type definitions
└── utils/              # Text normalization utilities
```

### Key File Locations

| What | Where |
|---|---|
| Scoring logic | `src/scoring/scorer.ts` |
| Keyword dictionaries | `src/scoring/categorizer.ts` |
| Job extraction | `src/content/extractors/` |
| Resume parsing | `src/parsers/` |
| Chrome manifest | `public/manifest.json` |

## Tech Stack

- Chrome Extension Manifest V3
- React 18 + TypeScript
- Vite 5 (build)
- Tailwind CSS 3 (styling)
- pdfjs-dist (PDF extraction)
- mammoth (DOCX extraction)
- chrome.storage.local (persistence)

## Extending

The architecture supports future additions:

- **AI Suggestions**: Add an optional LLM integration in `src/scoring/suggestions.ts`
- **Cover Letter Generation**: New module in `src/` using the analysis result
- **Multi-Resume Support**: Extend `src/storage/resume.ts` to store multiple resumes
- **Keyword History**: Already partially supported via analysis history
- **New Job Platforms**: Add a new file in `src/content/extractors/` and register it in the router

## Privacy

This extension:
- Processes everything locally in your browser
- Never sends resume or job data to any server
- Uses only `chrome.storage.local` for persistence
- Requires only `activeTab`, `storage`, and `scripting` permissions
