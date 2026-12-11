import React, { useState, useSyncExternalStore } from 'react';
import { Loader2, Square } from 'lucide-react';
import { getSpeechEngine, type SpeechEngineId } from '../engine/speech';
import { useI18n, type Locale } from '../i18n/translations';
import { StudioSlider } from './StudioSlider';

interface SpeechDict {
  tab: string;
  title: string;
  placeholder: string;
  speak: string;
  stop: string;
  sample: string;
  settings: string;
  engine: string;
  engineBrowser: string;
  engineCloud: string;
  voice: string;
  voiceAuto: string;
  rate: string;
  pitch: string;
  endpoint: string;
  apiKey: string;
  model: string;
  cloudVoice: string;
  provider: string;
  voiceCustom: string;
  englishOnly: string;
  remoteHint: string;
  cloudHint: string;
  speaking: string;
  preparing: string;
  idle: string;
  unsupported: string;
  configMissing: string;
}

const DICT: Record<Locale, SpeechDict> = {
  'zh-CN': {
    tab: '说话',
    title: '语音朗读',
    placeholder: '输入要朗读的文字，回车朗读…',
    speak: '朗读',
    stop: '停止',
    sample: '你好，我是语核酱！今天也一起加油吧。',
    settings: '语音设置',
    engine: '语音引擎',
    engineBrowser: '浏览器内置',
    engineCloud: '云端 API',
    voice: '音色',
    voiceAuto: '自动匹配',
    rate: '语速',
    pitch: '音高',
    endpoint: '接口地址',
    apiKey: 'API Key',
    model: '模型',
    cloudVoice: '音色 ID',
    remoteHint: '网络音色不提供字词进度，口型按估算时间轴驱动，可能略有偏差。',
    provider: '服务商',
    voiceCustom: '自定义…',
    englishOnly: '该服务商只有英文音色',
    cloudHint: '兼容 OpenAI /audio/speech 接口。密钥只保存在本机浏览器。',
    speaking: '正在朗读…',
    preparing: '正在准备语音…',
    idle: '待命',
    unsupported: '当前浏览器不支持语音合成',
    configMissing: '请先填写云端接口地址与 API Key',
  },
  'zh-TW': {
    tab: '說話',
    title: '語音朗讀',
    placeholder: '輸入要朗讀的文字，Enter 朗讀…',
    speak: '朗讀',
    stop: '停止',
    sample: '你好，我是語核醬！今天也一起加油吧。',
    settings: '語音設定',
    engine: '語音引擎',
    engineBrowser: '瀏覽器內建',
    engineCloud: '雲端 API',
    voice: '音色',
    voiceAuto: '自動配對',
    rate: '語速',
    pitch: '音高',
    endpoint: '介面位址',
    apiKey: 'API Key',
    model: '模型',
    cloudVoice: '音色 ID',
    remoteHint: '網路音色不提供字詞進度，口型按估算時間軸驅動，可能略有偏差。',
    provider: '服務商',
    voiceCustom: '自訂…',
    englishOnly: '該服務商只有英文音色',
    cloudHint: '相容 OpenAI /audio/speech 介面。金鑰只保存在本機瀏覽器。',
    speaking: '正在朗讀…',
    preparing: '正在準備語音…',
    idle: '待命',
    unsupported: '目前瀏覽器不支援語音合成',
    configMissing: '請先填寫雲端介面位址與 API Key',
  },
  es: {
    tab: 'Hablar',
    title: 'Lectura en voz alta',
    placeholder: 'Escribe el texto que dirá y pulsa Enter…',
    speak: 'Hablar',
    stop: 'Detener',
    sample: '¡Hola! Soy tu compañera de stream. ¡Vamos a dar lo mejor hoy!',
    settings: 'Ajustes de voz',
    engine: 'Motor',
    engineBrowser: 'Integrado del navegador',
    engineCloud: 'API en la nube',
    voice: 'Voz',
    voiceAuto: 'Automática',
    rate: 'Velocidad',
    pitch: 'Tono',
    endpoint: 'Endpoint',
    apiKey: 'Clave de API',
    model: 'Modelo',
    cloudVoice: 'ID de voz',
    remoteHint: 'Las voces en red no informan el avance por palabra, así que la boca sigue una línea de tiempo estimada.',
    provider: 'Proveedor',
    voiceCustom: 'Personalizada…',
    englishOnly: 'Este proveedor solo ofrece voces en inglés',
    cloudHint: '/audio/speech compatible con OpenAI. La clave solo se guarda en este navegador.',
    speaking: 'Hablando…',
    preparing: 'Preparando voz…',
    idle: 'En espera',
    unsupported: 'Este navegador no admite síntesis de voz',
    configMissing: 'Primero completa el endpoint y la clave de API',
  },
  en: {
    tab: 'Speak',
    title: 'Voice readout',
    placeholder: 'Type text to speak, press Enter…',
    speak: 'Speak',
    stop: 'Stop',
    sample: 'Hi, I am LangCore-chan! Let us do our best today.',
    settings: 'Voice settings',
    engine: 'Engine',
    engineBrowser: 'Browser built-in',
    engineCloud: 'Cloud API',
    voice: 'Voice',
    voiceAuto: 'Auto match',
    rate: 'Rate',
    pitch: 'Pitch',
    endpoint: 'Endpoint',
    apiKey: 'API key',
    model: 'Model',
    cloudVoice: 'Voice ID',
    remoteHint: 'Network voices report no word progress, so the mouth follows an estimated timeline.',
    provider: 'Provider',
    voiceCustom: 'Custom…',
    englishOnly: 'This provider only ships English voices',
    cloudHint: 'OpenAI-compatible /audio/speech. The key stays in this browser only.',
    speaking: 'Speaking…',
    preparing: 'Preparing voice…',
    idle: 'Idle',
    unsupported: 'Speech synthesis is not supported in this browser',
    configMissing: 'Fill in the cloud endpoint and API key first',
  },
  ja: {
    tab: '話す',
    title: '音声読み上げ',
    placeholder: '読み上げるテキストを入力し、Enter で再生…',
    speak: '再生',
    stop: '停止',
    sample: 'こんにちは、語核ちゃんです！今日も一緒に頑張りましょう。',
    settings: '音声設定',
    engine: '音声エンジン',
    engineBrowser: 'ブラウザ内蔵',
    engineCloud: 'クラウド API',
    voice: '音声',
    voiceAuto: '自動選択',
    rate: '話速',
    pitch: 'ピッチ',
    endpoint: 'エンドポイント',
    apiKey: 'API キー',
    model: 'モデル',
    cloudVoice: '音声 ID',
    remoteHint: 'ネットワーク音声は単語の進行を返さないため、口型は推定タイムラインで動きます。',
    provider: 'プロバイダー',
    voiceCustom: 'カスタム…',
    englishOnly: 'このプロバイダーは英語音声のみ',
    cloudHint: 'OpenAI 互換の /audio/speech に対応。キーはこのブラウザにのみ保存されます。',
    speaking: '読み上げ中…',
    preparing: '音声を準備中…',
    idle: '待機中',
    unsupported: 'このブラウザは音声合成に対応していません',
    configMissing: '先にエンドポイントと API キーを入力してください',
  },
  ko: {
    tab: '말하기',
    title: '음성 읽기',
    placeholder: '읽을 텍스트를 입력하고 Enter 를 누르세요…',
    speak: '읽기',
    stop: '정지',
    sample: '안녕하세요, 어핵짱입니다! 오늘도 함께 힘내요.',
    settings: '음성 설정',
    engine: '음성 엔진',
    engineBrowser: '브라우저 내장',
    engineCloud: '클라우드 API',
    voice: '음색',
    voiceAuto: '자동 선택',
    rate: '속도',
    pitch: '음높이',
    endpoint: '엔드포인트',
    apiKey: 'API 키',
    model: '모델',
    cloudVoice: '음색 ID',
    remoteHint: '네트워크 음성은 단어 진행 정보를 주지 않아 입 모양은 추정 타임라인으로 움직입니다.',
    provider: '제공자',
    voiceCustom: '직접 입력…',
    englishOnly: '이 제공자는 영어 음성만 제공합니다',
    cloudHint: 'OpenAI 호환 /audio/speech 를 지원합니다. 키는 이 브라우저에만 저장됩니다.',
    speaking: '읽는 중…',
    preparing: '음성을 준비하는 중…',
    idle: '대기 중',
    unsupported: '이 브라우저는 음성 합성을 지원하지 않습니다',
    configMissing: '먼저 클라우드 엔드포인트와 API 키를 입력하세요',
  },
};

const ENGINE_ITEMS: Array<{ id: SpeechEngineId; labelKey: 'engineBrowser' | 'engineCloud' }> = [
  { id: 'browser', labelKey: 'engineBrowser' },
  { id: 'cloud', labelKey: 'engineCloud' },
];

interface CloudVoicePreset {
  name: string;
  /** 仅中文界面展示的音色描述 */
  labelZh?: string;
}

interface CloudProvider {
  id: string;
  label: string;
  baseUrl: string;
  models: string[];
  defaultModel: string;
  /** 音色 id 是否需要加模型名前缀（硅基流动要求 `模型名:音色名`） */
  prefixWithModel?: boolean;
  englishOnly?: boolean;
  voices: CloudVoicePreset[];
}

/** 常见 OpenAI 兼容 TTS 服务商及其内置音色（2026-12 核对官方文档） */
const CLOUD_PROVIDERS: CloudProvider[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o-mini-tts', 'tts-1', 'tts-1-hd'],
    defaultModel: 'gpt-4o-mini-tts',
    voices: [
      { name: 'alloy' },
      { name: 'ash' },
      { name: 'ballad' },
      { name: 'coral' },
      { name: 'echo' },
      { name: 'fable' },
      { name: 'onyx' },
      { name: 'nova' },
      { name: 'sage' },
      { name: 'shimmer' },
      { name: 'verse' },
      { name: 'marin' },
      { name: 'cedar' },
    ],
  },
  {
    id: 'siliconflow',
    label: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1',
    models: ['FunAudioLLM/CosyVoice2-0.5B', 'fnlp/MOSS-TTSD-v0.5'],
    defaultModel: 'FunAudioLLM/CosyVoice2-0.5B',
    prefixWithModel: true,
    voices: [
      { name: 'anna', labelZh: '沉稳女声' },
      { name: 'bella', labelZh: '激情女声' },
      { name: 'claire', labelZh: '温柔女声' },
      { name: 'diana', labelZh: '欢快女声' },
      { name: 'alex', labelZh: '沉稳男声' },
      { name: 'benjamin', labelZh: '低沉男声' },
      { name: 'charles', labelZh: '磁性男声' },
      { name: 'david', labelZh: '欢快男声' },
    ],
  },
  {
    id: 'groq',
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    models: ['playai-tts', 'playai-tts-arabic'],
    defaultModel: 'playai-tts',
    englishOnly: true,
    voices: [
      'Aaliyah', 'Adelaide', 'Angelo', 'Arista', 'Atlas', 'Basil', 'Briggs', 'Calum',
      'Celeste', 'Cheyenne', 'Chip', 'Cillian', 'Deedee', 'Eleanor', 'Fritz', 'Gail',
      'George', 'Graham', 'Hera', 'Jade', 'James', 'Jason', 'Judy', 'Mamaw',
      'Mason', 'Mikail', 'Mitch', 'Nia', 'Nyx', 'Olivia', 'Orion', 'Phoebe',
      'Quinn', 'Remy', 'Thunder', 'Zoe',
    ].map((name) => ({ name: `${name}-PlayAI` })),
  },
];

const normalizeBaseUrl = (url: string): string => url.trim().replace(/\/+$/, '').toLowerCase();

function matchCloudProvider(baseUrl: string): CloudProvider | null {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) return null;
  return CLOUD_PROVIDERS.find((p) => normalizeBaseUrl(p.baseUrl) === normalized) ?? null;
}

function cloudVoiceId(provider: CloudProvider, model: string, name: string): string {
  return provider.prefixWithModel ? `${model.trim() || provider.defaultModel}:${name}` : name;
}

/** 供移动端 Dock / 抽屉标题复用同一份文案 */
export function useSpeechDict(): SpeechDict {
  const { locale } = useI18n();
  return DICT[locale];
}

const inputStyle: React.CSSProperties = {
  background: 'var(--md-sys-color-surface-container-high)',
  color: 'var(--md-sys-color-on-surface)',
};

/** 语音设置块：与朗读输入框一起放在「说话」页签 / 抽屉里 */
export const SpeechSettingsBlock: React.FC<{ onPickSample?: (text: string) => void }> = ({
  onPickSample,
}) => {
  const d = useSpeechDict();
  const { locale } = useI18n();
  const engine = getSpeechEngine();
  const state = useSyncExternalStore(engine.subscribe, engine.getSnapshot);
  const { settings, voices } = state;
  const isCloud = settings.engine === 'cloud';
  const [forceCustomVoice, setForceCustomVoice] = useState(false);

  const provider = matchCloudProvider(settings.cloudBaseUrl);
  const presetVoiceIds = provider
    ? provider.voices.map((v) => cloudVoiceId(provider, settings.cloudModel, v.name))
    : [];
  const isPresetVoice = presetVoiceIds.includes(settings.cloudVoice);
  const showCustomVoice = !provider || forceCustomVoice || !isPresetVoice;
  const selectedVoice = voices.find((v) => v.voiceURI === settings.voiceURI) ?? null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1 p-1 rounded-full" style={inputStyle}>
        {ENGINE_ITEMS.map((item) => {
          const active = settings.engine === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => engine.updateSettings({ engine: item.id })}
              className="md3-interactive flex-1 h-7 rounded-full text-[11.5px] font-medium cursor-pointer whitespace-nowrap"
              style={{
                background: active ? 'var(--md-sys-color-primary)' : 'transparent',
                color: active
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {d[item.labelKey]}
            </button>
          );
        })}
      </div>

      {!isCloud && (
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
            {d.voice}
          </span>
          <select
            value={settings.voiceURI}
            onChange={(e) => engine.updateSettings({ voiceURI: e.target.value })}
            className="h-8 px-2 rounded-[10px] text-[12px] outline-none"
            style={inputStyle}
          >
            <option value="">{d.voiceAuto}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.label}
              </option>
            ))}
          </select>
          {selectedVoice && !selectedVoice.local && (
            <span className="text-[10.5px] leading-snug text-[var(--md-sys-color-on-surface-variant)] opacity-80">
              {d.remoteHint}
            </span>
          )}
        </label>
      )}

      {isCloud && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
            {d.provider}
          </span>
          <div className="flex items-center gap-1 flex-wrap">
            {CLOUD_PROVIDERS.map((p) => {
              const active = provider?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setForceCustomVoice(false);
                    engine.updateSettings({
                      cloudBaseUrl: p.baseUrl,
                      cloudModel: p.defaultModel,
                      cloudVoice: cloudVoiceId(p, p.defaultModel, p.voices[0].name),
                    });
                  }}
                  className="md3-interactive px-2.5 h-7 rounded-full text-[11px] font-medium cursor-pointer"
                  style={{
                    background: active
                      ? 'var(--md-sys-color-secondary-container)'
                      : 'var(--md-sys-color-surface-container)',
                    color: active
                      ? 'var(--md-sys-color-on-secondary-container)'
                      : 'var(--md-sys-color-on-surface-variant)',
                    border: '1px solid var(--md-sys-color-outline-variant)',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={settings.cloudBaseUrl}
            onChange={(e) => engine.updateSettings({ cloudBaseUrl: e.target.value })}
            placeholder={d.endpoint}
            className="h-8 px-2 rounded-[10px] text-[12px] outline-none select-text"
            style={inputStyle}
          />
          <input
            type="password"
            value={settings.cloudApiKey}
            onChange={(e) => engine.updateSettings({ cloudApiKey: e.target.value })}
            placeholder={d.apiKey}
            autoComplete="off"
            className="h-8 px-2 rounded-[10px] text-[12px] outline-none select-text"
            style={inputStyle}
          />
          <input
            type="text"
            list="speech-cloud-models"
            value={settings.cloudModel}
            onChange={(e) => engine.updateSettings({ cloudModel: e.target.value })}
            placeholder={d.model}
            className="h-8 px-2 rounded-[10px] text-[12px] outline-none select-text"
            style={inputStyle}
          />
          <datalist id="speech-cloud-models">
            {(provider?.models ?? []).map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>

          <span className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
            {d.voice}
          </span>
          {provider && (
            <select
              value={showCustomVoice ? '__custom__' : settings.cloudVoice}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setForceCustomVoice(true);
                  return;
                }
                setForceCustomVoice(false);
                engine.updateSettings({ cloudVoice: e.target.value });
              }}
              className="h-8 px-2 rounded-[10px] text-[12px] outline-none"
              style={inputStyle}
            >
              {provider.voices.map((v) => {
                const id = cloudVoiceId(provider, settings.cloudModel, v.name);
                const label =
                  v.labelZh && locale.startsWith('zh') ? `${v.name} · ${v.labelZh}` : v.name;
                return (
                  <option key={id} value={id}>
                    {label}
                  </option>
                );
              })}
              <option value="__custom__">{d.voiceCustom}</option>
            </select>
          )}
          {showCustomVoice && (
            <input
              type="text"
              value={settings.cloudVoice}
              onChange={(e) => engine.updateSettings({ cloudVoice: e.target.value })}
              placeholder={d.cloudVoice}
              className="h-8 px-2 rounded-[10px] text-[12px] outline-none select-text"
              style={inputStyle}
            />
          )}

          {provider?.englishOnly && (
            <p className="text-[10.5px] leading-snug text-[var(--md-sys-color-on-surface-variant)] opacity-80">
              {d.englishOnly}
            </p>
          )}
          <p className="text-[10.5px] leading-snug text-[var(--md-sys-color-on-surface-variant)] opacity-80">
            {d.cloudHint}
          </p>
        </div>
      )}

      <StudioSlider
        label={d.rate}
        value={settings.rate}
        min={0.6}
        max={1.6}
        step={0.05}
        defaultValue={1}
        unit="×"
        onChange={(v) => engine.updateSettings({ rate: v })}
      />

      {!isCloud && (
        <StudioSlider
          label={d.pitch}
          value={settings.pitch}
          min={0.6}
          max={1.4}
          step={0.05}
          defaultValue={1}
          unit="×"
          onChange={(v) => engine.updateSettings({ pitch: v })}
        />
      )}

      {onPickSample && (
        <button
          type="button"
          onClick={() => onPickSample(d.sample)}
          className="md3-interactive self-start px-2.5 h-7 rounded-full text-[11px] font-medium cursor-pointer"
          style={inputStyle}
        >
          {d.sample}
        </button>
      )}
    </div>
  );
};

export const SpeechPanel: React.FC = () => {
  const d = useSpeechDict();
  const engine = getSpeechEngine();
  const state = useSyncExternalStore(engine.subscribe, engine.getSnapshot);
  const [text, setText] = useState('');

  const { settings, status, error, browserAvailable } = state;
  const busy = status === 'preparing' || status === 'speaking';
  const isCloud = settings.engine === 'cloud';

  const handleSpeak = (): void => {
    if (!text.trim() || busy) return;
    void engine.speak(text);
  };

  const statusText = ((): string => {
    if (error) {
      if (error.code === 'unsupported') return d.unsupported;
      if (error.code === 'config') return d.configMissing;
      return error.message;
    }
    if (status === 'speaking') return d.speaking;
    if (status === 'preparing') return d.preparing;
    if (!isCloud && !browserAvailable) return d.unsupported;
    return d.idle;
  })();

  const statusColor =
    error || (!isCloud && !browserAvailable)
      ? 'var(--md-sys-color-error)'
      : status === 'speaking'
        ? 'var(--md-sys-color-primary)'
        : 'var(--md-sys-color-on-surface-variant)';

  return (
    <div className="flex flex-col gap-2.5">
      <div
        className="rounded-[14px] p-2 flex flex-col gap-1.5"
        style={{
          background: 'var(--md-sys-color-surface-container-low)',
          border: '1px solid var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="flex items-start gap-1.5">
          <textarea
            value={text}
            rows={3}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSpeak();
              }
            }}
            placeholder={d.placeholder}
            className="flex-1 min-w-0 resize-none bg-transparent text-[12.5px] leading-snug outline-none select-text"
            style={{ color: 'var(--md-sys-color-on-surface)' }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {statusText !== d.idle && (
            <p
              className="min-w-0 flex-1 px-1 text-[10.5px] font-medium truncate"
              style={{ color: statusColor }}
              aria-live="polite"
            >
              {statusText}
            </p>
          )}
          <button
            type="button"
            onClick={() => (busy ? engine.stop() : handleSpeak())}
            disabled={!busy && !text.trim()}
            className="md3-interactive ml-auto h-8 px-3 rounded-full text-[12px] font-medium flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-default"
            style={{
              background: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
            }}
          >
            {status === 'preparing' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : busy ? (
              <Square className="w-3 h-3 fill-current" />
            ) : null}
            <span>{busy ? d.stop : d.speak}</span>
          </button>
        </div>
      </div>

      <SpeechSettingsBlock onPickSample={setText} />
    </div>
  );
};
