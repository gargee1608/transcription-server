# Canberra Transcription Server

Phase 1 interface for an enterprise transcription console. The app is frontend only: every figure, job, and passage is sample data held in the browser. No model is loaded, no audio is uploaded, and no transcript is stored.

## Run

```bash
npm install
npm run dev
```

The dev server listens on [http://localhost:43117](http://localhost:43117).

```bash
npm run build
```

`npm run build` typechecks with `tsc -b` and writes a production bundle to `dist/`.

## Pages

- Dashboard — sample counters, host status, charts, and the current queue window
- Transcription — local file name preview, demo timer, and a static sample result
- New translation request — provider cards, automatic default routing, and a sample result
- Request history — session-only sample requests and their text. Not a permanent store
- AI Models — Faster-Whisper catalogue cards, default selection, and session-only configuration
- Language management — searchable catalogue with availability filters and enable switches
- Translation settings — default languages, display toggles, and a static side-by-side preview
- Processing queue — filterable sample jobs with view, retry, and cancel
- Server monitoring — sample gauges, time series, and a health checklist
- API management — planned endpoint, sample key, limits, and documentation snippets
- Privacy and security — no-storage policy and session-only switches
- Settings — server identity, the default translation provider, processing preferences, and save / reset

Request history is sample data for the current browser session. Audio and transcripts are not permanently stored.

## Phase 2 notes

Transcription is not implemented. Pages read and write in-memory sample data only.

Swap points when a Faster-Whisper service exists:

- `src/data/sampleData.ts` — static catalogues (models, languages, queue, telemetry, passages).
- `src/services/transcriptionService.ts` — `runDemoTranscription()` is the only call the Transcription screen will make. Replace it with a client that posts audio and returns the same `TranscriptionResult` shape.
- `src/data/providers.ts` — provider catalogue and the rules that map a request onto Whisper Local, ElevenLabs, or the Private API.
- `src/state/DemoStore.tsx` — session state for toggles, settings, the sample queue, the default provider, and request history.

Request history must stay temporary. Do not turn it into a permanent transcript store. Audio and generated text are processed temporarily and are not permanently stored.
