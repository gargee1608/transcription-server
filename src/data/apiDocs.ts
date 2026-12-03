import { API_ENDPOINT } from './sampleData.ts'

export type DocTab = {
  id: string
  label: string
  request: string
  response: string
}

export const API_DOCS: DocTab[] = [
  {
    id: 'transcribe',
    label: 'Transcribe',
    request: `# Sample only — this endpoint is not implemented.
curl -X POST ${API_ENDPOINT} \\
  -H "Authorization: Bearer $CTS_API_KEY" \\
  -H "Accept: application/json" \\
  -F "file=@briefing.wav" \\
  -F "source_language=en" \\
  -F "translate=false"`,
    response: `{
  "request_id": "CTS-18422",
  "demo": true,
  "status": "sample",
  "detected_language": "en",
  "model": "large-v3",
  "duration_ms": 4800,
  "text": "Canberra desk, afternoon operations. The south-east relay is clear.",
  "note": "Static sample. No audio was transcribed."
}`,
  },
  {
    id: 'translate',
    label: 'Translate',
    request: `# Sample only — this endpoint is not implemented.
curl -X POST ${API_ENDPOINT} \\
  -H "Authorization: Bearer $CTS_API_KEY" \\
  -F "file=@briefing.wav" \\
  -F "source_language=en" \\
  -F "target_language=hi" \\
  -F "translate=true"`,
    response: `{
  "request_id": "CTS-18422",
  "demo": true,
  "status": "sample",
  "detected_language": "en",
  "target_language": "hi",
  "model": "large-v3",
  "text": "Canberra desk, afternoon operations.",
  "translation": "कैनबरा डेस्क, दोपहर का संचालन।",
  "note": "Static sample. No audio was transcribed."
}`,
  },
  {
    id: 'languages',
    label: 'Languages',
    request: `# Sample only — this endpoint is not implemented.
curl ${API_ENDPOINT.replace('/transcribe', '/languages')} \\
  -H "Authorization: Bearer $CTS_API_KEY"`,
    response: `{
  "demo": true,
  "languages": [
    { "code": "en", "name": "English", "enabled": true },
    { "code": "hi", "name": "Hindi", "enabled": true },
    { "code": "gu", "name": "Gujarati", "enabled": true }
  ],
  "note": "Static sample. The list is not served."
}`,
  },
  {
    id: 'models',
    label: 'Models',
    request: `# Sample only — this endpoint is not implemented.
curl ${API_ENDPOINT.replace('/transcribe', '/models')} \\
  -H "Authorization: Bearer $CTS_API_KEY"`,
    response: `{
  "demo": true,
  "default": "large-v3",
  "models": ["tiny", "base", "small", "medium", "large-v3"],
  "note": "Static sample. Weights are not loaded."
}`,
  },
]
