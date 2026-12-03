export type ComputeType = 'int8' | 'int8_float16' | 'float16' | 'float32'

export type ModelConfig = {
  computeType: ComputeType
  beamSize: string
  vad: boolean
  conditionOnPrevious: boolean
}

export type ModelStatus = 'Ready' | 'Standby' | 'Staged'

export type AiModel = {
  id: string
  name: string
  version: string
  size: string
  languages: string
  gpu: string
  vram: string
  status: ModelStatus
  enabled: boolean
  isDefault: boolean
  accuracy: string
  speed: string
  config: ModelConfig
}

export type Availability = 'Available' | 'Limited'

export type LanguageEntry = {
  name: string
  code: string
  model: string
  availability: Availability
  enabled: boolean
}

export type JobStatus = 'Waiting' | 'Processing' | 'Completed' | 'Failed'

export type QueueJob = {
  id: string
  audioName: string
  sourceLanguage: string
  targetLanguage: string
  model: string
  status: JobStatus
  duration: string
  submitted: string
  size: string
  note: string
}

export type ProcessingPreference = 'balanced' | 'latency' | 'accuracy'

export type ServerSettings = {
  serverName: string
  serverAddress: string
  serverPort: string
  defaultModelId: string
  defaultSourceLanguage: string
  defaultTargetLanguage: string
  autoDetect: boolean
  translationEnabled: boolean
  showOriginal: boolean
  sideBySide: boolean
  processingPreference: ProcessingPreference
  preferGpu: boolean
  maxConcurrent: string
  audioStorage: boolean
  transcriptStorage: boolean
  permanentHistory: boolean
  tempCleanup: boolean
  contentLogging: boolean
}

export type ApiLimits = {
  perMinute: string
  concurrent: string
  maxUploadMb: string
}

export type RangeKey = '1h' | '6h' | '24h'

export type TelemetryPoint = {
  label: string
  cpu: number
  gpu: number
  ram: number
  vram: number
  active: number
}

export const PRIVACY_STATEMENT =
  'Audio files and generated transcripts are processed temporarily. No audio or transcript content is permanently stored.'

export const AUDIO_FORMATS = ['WAV', 'MP3', 'M4A', 'FLAC', 'OGG', 'WEBM'] as const

export const AUDIO_EXTENSIONS = /\.(wav|mp3|m4a|flac|ogg|webm)$/i

export const API_ENDPOINT = 'https://cts.canberra.internal/v1/transcribe'

export const INITIAL_API_KEY = 'cts_demo_4f8a9c21e6b047d0a1b2c3d4e5f60718'

export const INITIAL_API_LIMITS: ApiLimits = {
  perMinute: '120',
  concurrent: '8',
  maxUploadMb: '500',
}

export const PREFERENCE_LABELS: Record<ProcessingPreference, string> = {
  balanced: 'Balanced',
  latency: 'Low latency',
  accuracy: 'High accuracy',
}

export const CURRENT_LOAD = {
  cpu: 34,
  gpu: 62,
  ram: 29,
  ramUsedGb: 18.4,
  ramTotalGb: 64,
  vram: 40,
  vramUsedGb: 9.6,
  vramTotalGb: 24,
  gpuName: 'NVIDIA L4',
  uptime: '41d 06h 22m',
  totalRequests: 14286,
  completedRequests: 13941,
  failedRequests: 327,
}

export const INITIAL_SETTINGS: ServerSettings = {
  serverName: 'Canberra Transcription Server',
  serverAddress: 'cts.canberra.internal',
  serverPort: '8443',
  defaultModelId: 'large-v3',
  defaultSourceLanguage: 'en',
  defaultTargetLanguage: 'hi',
  autoDetect: true,
  translationEnabled: true,
  showOriginal: true,
  sideBySide: true,
  processingPreference: 'balanced',
  preferGpu: true,
  maxConcurrent: '8',
  audioStorage: false,
  transcriptStorage: false,
  permanentHistory: false,
  tempCleanup: true,
  contentLogging: false,
}

const readyConfig = (beamSize: string, computeType: ComputeType): ModelConfig => ({
  computeType,
  beamSize,
  vad: true,
  conditionOnPrevious: true,
})

export const INITIAL_MODELS: AiModel[] = [
  {
    id: 'tiny',
    name: 'Faster-Whisper tiny',
    version: 'tiny',
    size: '75 MB',
    languages: '99 languages',
    gpu: 'Optional · CPU capable',
    vram: '1 GB',
    status: 'Standby',
    enabled: true,
    isDefault: false,
    accuracy: 'Draft',
    speed: 'Fastest',
    config: readyConfig('1', 'int8'),
  },
  {
    id: 'base',
    name: 'Faster-Whisper base',
    version: 'base',
    size: '145 MB',
    languages: '99 languages',
    gpu: 'Optional · CPU capable',
    vram: '1 GB',
    status: 'Standby',
    enabled: true,
    isDefault: false,
    accuracy: 'Light',
    speed: 'Very fast',
    config: readyConfig('1', 'int8'),
  },
  {
    id: 'small',
    name: 'Faster-Whisper small',
    version: 'small',
    size: '488 MB',
    languages: '99 languages',
    gpu: 'CUDA 12 · comfortable on CPU',
    vram: '2 GB',
    status: 'Ready',
    enabled: true,
    isDefault: false,
    accuracy: 'Good',
    speed: 'Fast',
    config: readyConfig('3', 'int8'),
  },
  {
    id: 'medium',
    name: 'Faster-Whisper medium',
    version: 'medium',
    size: '1.5 GB',
    languages: '99 languages',
    gpu: 'CUDA 12 · 5 GB VRAM recommended',
    vram: '5 GB',
    status: 'Ready',
    enabled: true,
    isDefault: false,
    accuracy: 'High',
    speed: 'Moderate',
    config: readyConfig('5', 'int8_float16'),
  },
  {
    id: 'large-v3',
    name: 'Faster-Whisper large-v3',
    version: 'large-v3',
    size: '3.1 GB',
    languages: '99 languages',
    gpu: 'CUDA 12 · 10 GB VRAM recommended',
    vram: '10 GB',
    status: 'Ready',
    enabled: true,
    isDefault: true,
    accuracy: 'Highest',
    speed: 'Thorough',
    config: readyConfig('5', 'float16'),
  },
]

export const INITIAL_LANGUAGES: LanguageEntry[] = [
  { name: 'English', code: 'en', model: 'All bundled models', availability: 'Available', enabled: true },
  { name: 'Hindi', code: 'hi', model: 'small and larger', availability: 'Available', enabled: true },
  { name: 'Gujarati', code: 'gu', model: 'small and larger', availability: 'Available', enabled: true },
  { name: 'Marathi', code: 'mr', model: 'small and larger', availability: 'Available', enabled: true },
  { name: 'Bengali', code: 'bn', model: 'medium and larger', availability: 'Available', enabled: true },
  { name: 'Tamil', code: 'ta', model: 'medium and larger', availability: 'Available', enabled: true },
  { name: 'Telugu', code: 'te', model: 'medium and larger', availability: 'Available', enabled: true },
  { name: 'Kannada', code: 'kn', model: 'large-v3', availability: 'Limited', enabled: true },
  { name: 'Malayalam', code: 'ml', model: 'large-v3', availability: 'Limited', enabled: true },
  { name: 'Punjabi', code: 'pa', model: 'large-v3', availability: 'Limited', enabled: true },
  { name: 'Spanish', code: 'es', model: 'All bundled models', availability: 'Available', enabled: true },
  { name: 'French', code: 'fr', model: 'All bundled models', availability: 'Available', enabled: true },
  { name: 'German', code: 'de', model: 'All bundled models', availability: 'Available', enabled: true },
  { name: 'Arabic', code: 'ar', model: 'medium and larger', availability: 'Available', enabled: true },
  { name: 'Japanese', code: 'ja', model: 'large-v3', availability: 'Available', enabled: true },
  { name: 'Chinese', code: 'zh', model: 'large-v3', availability: 'Available', enabled: true },
]

export const PASSAGES: Record<string, string> = {
  en: 'Canberra desk, afternoon operations. The south-east relay is clear, queue depth is nominal, and this passage is a static sample for the interface. No audio was transcribed.',
  hi: 'कैनबरा डेस्क, दोपहर का संचालन। दक्षिण-पूर्व रिले स्पष्ट है, कतार सामान्य है, और यह अंश इंटरफ़ेस के लिए एक स्थिर नमूना है। कोई ऑडियो ट्रांसक्राइब नहीं किया गया।',
  gu: 'કેનબરા ડેસ્ક, બપોરનું સંચાલન. દક્ષિણ-પૂર્વ રિલે સ્પષ્ટ છે, કતાર સામાન્ય છે, અને આ ફકરો ઇન્ટરફેસ માટે સ્થિર નમૂનો છે. કોઈ ઑડિયો ટ્રાન્સક્રાઇબ થયો નથી.',
  mr: 'कॅनबेरा डेस्क, दुपारचे संचालन. आग्नेय रिले स्पष्ट आहे, रांग सामान्य आहे, आणि हा उतारा इंटरफेससाठी एक स्थिर नमुना आहे. कोणताही ऑडिओ ट्रान्सक्राइब झालेला नाही.',
  bn: 'ক্যানবেরা ডেস্ক, বিকেলের পরিচালনা। দক্ষিণ-পূর্ব রিলে পরিষ্কার, সারি স্বাভাবিক, এবং এই অনুচ্ছেদটি ইন্টারফেসের জন্য একটি স্থির নমুনা। কোনো অডিও প্রতিলিপি করা হয়নি।',
  ta: 'கான்பெரா மேசை, பிற்பகல் செயல்பாடு. தென்கிழக்கு தொடர்பு தெளிவாக உள்ளது, வரிசை இயல்பாக உள்ளது, இது இடைமுகத்திற்கான நிலையான மாதிரி உரை. எந்த ஒலியும் எழுத்தாக்கப்படவில்லை.',
  te: 'కాన్‌బెర్రా డెస్క్, మధ్యాహ్న కార్యకలాపాలు. ఆగ్నేయ రిలే స్పష్టంగా ఉంది, క్యూ సాధారణంగా ఉంది, ఇది ఇంటర్‌ఫేస్ కోసం స్థిర నమూనా. ఏ ఆడియో లిప్యంతరం చేయబడలేదు.',
  kn: 'ಕ್ಯಾನ್‌ಬೆರಾ ಡೆಸ್ಕ್, ಮಧ್ಯಾಹ್ನದ ಕಾರ್ಯಾಚರಣೆ. ಆಗ್ನೇಯ ರಿಲೇ ಸ್ಪಷ್ಟವಾಗಿದೆ, ಸರತಿ ಸಾಮಾನ್ಯವಾಗಿದೆ, ಇದು ಸಂಪರ್ಕಸಾಧನಕ್ಕಾಗಿ ಸ್ಥಿರ ಮಾದರಿ. ಯಾವುದೇ ಆಡಿಯೊವನ್ನು ಲಿಪ್ಯಂತರ ಮಾಡಲಾಗಿಲ್ಲ.',
  ml: 'കാൻബറ ഡെസ്ക്, ഉച്ചയ്ക്കുള്ള പ്രവർത്തനം. തെക്കുകിഴക്കൻ റിലേ വ്യക്തമാണ്, ക്യൂ സാധാരണമാണ്, ഇത് ഇന്റർഫേസിനുള്ള സ്ഥിരമായ മാതൃകയാണ്. ഓഡിയോ ഒന്നും ട്രാൻസ്ക്രൈബ് ചെയ്തിട്ടില്ല.',
  pa: 'ਕੈਨਬਰਾ ਡੈਸਕ, ਦੁਪਹਿਰ ਦਾ ਸੰਚਾਲਨ। ਦੱਖਣ-ਪੂਰਬੀ ਰਿਲੇ ਸਾਫ਼ ਹੈ, ਕਤਾਰ ਸਧਾਰਨ ਹੈ, ਅਤੇ ਇਹ ਟੁਕੜਾ ਇੰਟਰਫੇਸ ਲਈ ਇੱਕ ਸਥਿਰ ਨਮੂਨਾ ਹੈ। ਕੋਈ ਆਡੀਓ ਟ੍ਰਾਂਸਕ੍ਰਾਈਬ ਨਹੀਂ ਕੀਤਾ ਗਿਆ।',
  es: 'Mesa de Canberra, operaciones de la tarde. El enlace del sudeste está despejado, la cola es normal y este párrafo es una muestra estática de la interfaz. No se transcribió ningún audio.',
  fr: 'Bureau de Canberra, opérations de l’après-midi. La liaison sud-est est claire, la file est normale, et ce passage est un échantillon statique de l’interface. Aucun audio n’a été transcrit.',
  de: 'Canberra-Leitstelle, Nachmittagsbetrieb. Die Südoststrecke ist frei, die Warteschlange ist normal, und dieser Abschnitt ist eine statische Musteransicht. Es wurde kein Audio transkribiert.',
  ar: 'مكتب كانبرا، عمليات بعد الظهر. وصلة الجنوب الشرقي واضحة، والطابور ضمن الحد الطبيعي، وهذه الفقرة عينة ثابتة للواجهة. لم يُنسخ أي ملف صوتي.',
  ja: 'キャンベラデスク、午後の運用です。南東の中継は明瞭で、待ち行列は平常であり、この文章は画面確認用の固定サンプルです。音声は文字起こしされていません。',
  zh: '堪培拉值班台，下午运行。东南中继清晰，队列正常，本段文字是界面用的静态样本。没有音频被转写。',
}

export const INITIAL_JOBS: QueueJob[] = [
  {
    id: 'CTS-18422',
    audioName: 'southeast-relay-1422.wav',
    sourceLanguage: 'English',
    targetLanguage: 'Hindi',
    model: 'large-v3',
    status: 'Processing',
    duration: '—',
    submitted: '12:41:08',
    size: '18.4 MB',
    note: 'Sample queue entry. Playback and transcription are not running.',
  },
  {
    id: 'CTS-18421',
    audioName: 'desk-brief-hindi.m4a',
    sourceLanguage: 'Hindi',
    targetLanguage: 'English',
    model: 'large-v3',
    status: 'Processing',
    duration: '—',
    submitted: '12:40:51',
    size: '6.2 MB',
    note: 'Sample queue entry. Playback and transcription are not running.',
  },
  {
    id: 'CTS-18420',
    audioName: 'gujarati-field-note.wav',
    sourceLanguage: 'Gujarati',
    targetLanguage: 'English',
    model: 'medium',
    status: 'Waiting',
    duration: '—',
    submitted: '12:40:22',
    size: '11.0 MB',
    note: 'Sample queue entry. No audio is stored.',
  },
  {
    id: 'CTS-18419',
    audioName: 'tamil-feed-09.flac',
    sourceLanguage: 'Tamil',
    targetLanguage: 'English',
    model: 'large-v3',
    status: 'Completed',
    duration: '6.4 s',
    submitted: '12:36:11',
    size: '22.1 MB',
    note: 'Sample completed job. The transcript text is not retained.',
  },
  {
    id: 'CTS-18418',
    audioName: 'bengali-evening.webm',
    sourceLanguage: 'Bengali',
    targetLanguage: 'English',
    model: 'large-v3',
    status: 'Failed',
    duration: '1.2 s',
    submitted: '12:31:05',
    size: '3.4 MB',
    note: 'Sample failure: unsupported bitrate flag in the demo set.',
  },
  {
    id: 'CTS-18417',
    audioName: 'arabic-bridge.m4a',
    sourceLanguage: 'Arabic',
    targetLanguage: 'English',
    model: 'large-v3',
    status: 'Completed',
    duration: '7.8 s',
    submitted: '12:28:44',
    size: '14.2 MB',
    note: 'Sample completed job. The transcript text is not retained.',
  },
  {
    id: 'CTS-18416',
    audioName: 'ja-ops-channel.wav',
    sourceLanguage: 'Japanese',
    targetLanguage: 'English',
    model: 'large-v3',
    status: 'Waiting',
    duration: '—',
    submitted: '12:27:19',
    size: '9.7 MB',
    note: 'Sample queue entry. No audio is stored.',
  },
  {
    id: 'CTS-18415',
    audioName: 'pa-checkin.wav',
    sourceLanguage: 'Punjabi',
    targetLanguage: 'Hindi',
    model: 'large-v3',
    status: 'Processing',
    duration: '—',
    submitted: '12:24:02',
    size: '10.3 MB',
    note: 'Sample queue entry. Playback and transcription are not running.',
  },
  {
    id: 'CTS-18414',
    audioName: 'zh-briefing.mp3',
    sourceLanguage: 'Chinese',
    targetLanguage: 'English',
    model: 'large-v3',
    status: 'Completed',
    duration: '4.9 s',
    submitted: '12:22:03',
    size: '5.5 MB',
    note: 'Sample completed job. The transcript text is not retained.',
  },
  {
    id: 'CTS-18413',
    audioName: 'fr-coordination.wav',
    sourceLanguage: 'French',
    targetLanguage: 'English',
    model: 'small',
    status: 'Failed',
    duration: '0.6 s',
    submitted: '12:18:37',
    size: '2.1 MB',
    note: 'Sample failure: file header marked truncated.',
  },
  {
    id: 'CTS-18412',
    audioName: 'de-handover.flac',
    sourceLanguage: 'German',
    targetLanguage: 'English',
    model: 'base',
    status: 'Completed',
    duration: '3.3 s',
    submitted: '12:11:55',
    size: '16.8 MB',
    note: 'Sample completed job. The transcript text is not retained.',
  },
  {
    id: 'CTS-18411',
    audioName: 'es-relay-south.mp3',
    sourceLanguage: 'Spanish',
    targetLanguage: 'English',
    model: 'medium',
    status: 'Waiting',
    duration: '—',
    submitted: '12:06:28',
    size: '7.4 MB',
    note: 'Sample queue entry. No audio is stored.',
  },
]

export const REQUESTS_OVER_TIME = [
  { label: '02:00', requests: 310 },
  { label: '04:00', requests: 220 },
  { label: '06:00', requests: 280 },
  { label: '08:00', requests: 640 },
  { label: '10:00', requests: 910 },
  { label: '12:00', requests: 1040 },
  { label: '14:00', requests: 980 },
  { label: '16:00', requests: 860 },
  { label: '18:00', requests: 720 },
  { label: '20:00', requests: 540 },
  { label: '22:00', requests: 410 },
  { label: '00:00', requests: 260 },
]

export const OUTCOMES = [
  { day: 'Fri', completed: 1896, failed: 44 },
  { day: 'Sat', completed: 980, failed: 21 },
  { day: 'Sun', completed: 864, failed: 17 },
  { day: 'Mon', completed: 2014, failed: 52 },
  { day: 'Tue', completed: 1966, failed: 41 },
  { day: 'Wed', completed: 1688, failed: 33 },
  { day: 'Thu', completed: 1742, failed: 38 },
]

export const LANGUAGE_USAGE = [
  { language: 'English', requests: 4820 },
  { language: 'Hindi', requests: 1910 },
  { language: 'Gujarati', requests: 860 },
  { language: 'Spanish', requests: 740 },
  { language: 'Tamil', requests: 690 },
  { language: 'French', requests: 610 },
  { language: 'Arabic', requests: 540 },
  { language: 'Bengali', requests: 480 },
]

function clamp(value: number, min = 8, max = 92) {
  return Math.max(min, Math.min(max, Math.round(value)))
}

function mix(raw: number, target: number, t: number, min = 8, max = 92) {
  return clamp(raw * (1 - t) + target * t, min, max)
}

function buildSeries(count: number, startMinute: number, step: number, phase: number): TelemetryPoint[] {
  return Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 1 : index / (count - 1)
    const total = startMinute + index * step
    const mins = ((total % 1440) + 1440) % 1440
    const hour = Math.floor(mins / 60)
    const minute = mins % 60
    return {
      label: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      cpu: mix(30 + 16 * Math.sin(index / 2.1 + phase), CURRENT_LOAD.cpu, t),
      gpu: mix(44 + 20 * Math.sin(index / 2.5 + phase + 0.7), CURRENT_LOAD.gpu, t),
      ram: mix(32 + 10 * Math.sin(index / 3.1 + phase + 0.2), CURRENT_LOAD.ram, t, 18, 70),
      vram: mix(36 + 18 * Math.sin(index / 2.3 + phase + 1.1), CURRENT_LOAD.vram, t),
      active: clamp(8 + 6 * Math.sin(index / 1.8 + phase), 2, 22),
    }
  })
}

export const TELEMETRY: Record<RangeKey, TelemetryPoint[]> = {
  '1h': buildSeries(12, 11 * 60 + 50, 5, 0.3),
  '6h': buildSeries(12, 7 * 60 + 15, 30, 1.2),
  '24h': buildSeries(12, 12 * 60 + 45 - 11 * 120, 120, 0.15),
}

export function languageByCode(code: string) {
  return INITIAL_LANGUAGES.find((language) => language.code === code)
}

export function maskApiKey(key: string) {
  if (key.length <= 13) return key
  return `${key.slice(0, 9)}••••••••••••${key.slice(-4)}`
}
