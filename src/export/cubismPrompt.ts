import type { Locale } from '../i18n/translations';
import type { ExportedParam, ExportedPart } from './cubismExport';

export interface RiggingPromptInput {
  locale: Locale;
  characterName: string;
  stem: string;
  canvas: { width: number; height: number };
  scale: number;
  parts: ExportedPart[];
  params: ExportedParam[];
  expressions: Array<{ id: string; name: string; nameZh: string; file: string }>;
}

export const CUBISM_EXPORT_COPY: Record<
  Locale,
  {
    button: string;
    buttonTitle: string;
    working: string;
    failed: string;
    dialogTitle: string;
    dialogBody: (layers: number, expressions: number) => string;
    copy: string;
    copied: string;
    close: string;
    paletteKeywords: string;
  }
> = {
  'zh-CN': {
    button: '导出到 VTS',
    buttonTitle: '导出到 VTube Studio：分层 PSD、表情和给 AI 的规则（自动转换需要 Windows 电脑）',
    working: '正在导出 PSD…',
    failed: '导出失败',
    dialogTitle: '已导出，下一步交给你的 AI',
    dialogBody: (layers, expressions) =>
      `压缩包里有 ${layers} 层的 PSD、${expressions} 个表情文件、参数表和写给 AI 的规则（AGENTS.md）。在 Windows 电脑上解压，在那个文件夹里打开你的 AI 编程助手（Claude Code、Codex 等），把下面这段话发给它：它会下载转换工具 langcore-vts-kit、装好缺的组件，再把角色转成 VTube Studio 能加载的模型。自动转换只支持 Windows；其他系统可以用包里的 PSD 和 PROMPT.md 在 Cubism Editor 里手工绑定。`,
    copy: '复制提示词',
    copied: '已复制',
    close: '关闭',
    paletteKeywords: 'export psd cubism vtube studio moc3 expression 导出 分层 表情 提示词',
  },
  'zh-TW': {
    button: '匯出到 VTS',
    buttonTitle: '匯出到 VTube Studio：分層 PSD、表情和給 AI 的規則（自動轉換需要 Windows 電腦）',
    working: '正在匯出 PSD…',
    failed: '匯出失敗',
    dialogTitle: '已匯出，下一步交給你的 AI',
    dialogBody: (layers, expressions) =>
      `壓縮檔裡有 ${layers} 層的 PSD、${expressions} 個表情檔、參數表和寫給 AI 的規則（AGENTS.md）。在 Windows 電腦上解壓，在那個資料夾裡開啟你的 AI 程式助手（Claude Code、Codex 等），把下面這段話發給它：它會下載轉換工具 langcore-vts-kit、裝好缺少的元件，再把角色轉成 VTube Studio 能載入的模型。自動轉換只支援 Windows；其他系統可以用包裡的 PSD 和 PROMPT.md 在 Cubism Editor 裡手動綁定。`,
    copy: '複製提示詞',
    copied: '已複製',
    close: '關閉',
    paletteKeywords: 'export psd cubism vtube studio moc3 expression 匯出 分層 表情 提示詞',
  },
  es: {
    button: 'A VTS',
    buttonTitle: 'Exportar para VTube Studio: PSD por capas, expresiones y reglas para tu IA (la conversión automática requiere un PC con Windows)',
    working: 'Exportando PSD…',
    failed: 'Error al exportar',
    dialogTitle: 'Exportado. Pásale el siguiente paso a tu IA',
    dialogBody: (layers, expressions) =>
      `El archivo contiene un PSD de ${layers} capas, ${expressions} archivos de expresión, las tablas de parámetros y las reglas para tu IA (AGENTS.md, en chino). Descomprímelo en un PC con Windows, abre tu asistente de programación con IA (Claude Code, Codex, ...) en esa carpeta y envíale el mensaje de abajo: descargará el kit de conversión (langcore-vts-kit), instalará lo que falte y convertirá el personaje en un modelo que VTube Studio puede cargar. La conversión automática solo funciona en Windows; en otros sistemas usa el PSD y PROMPT.md para riggear a mano en Cubism Editor.`,
    copy: 'Copiar prompt',
    copied: 'Copiado',
    close: 'Cerrar',
    paletteKeywords: 'exportar psd cubism vtube studio moc3 expresión capas prompt export',
  },
  en: {
    button: 'To VTS',
    buttonTitle: 'Export for VTube Studio: layered PSD, expressions and rules for your AI (the automatic conversion needs a Windows PC)',
    working: 'Exporting PSD…',
    failed: 'Export failed',
    dialogTitle: 'Exported. Hand the next step to your AI',
    dialogBody: (layers, expressions) =>
      `The archive holds a ${layers}-layer PSD, ${expressions} expression files, the parameter tables and the rules for your AI (AGENTS.md, written in Chinese). Unzip it on a Windows PC, open your AI coding assistant (Claude Code, Codex, ...) in that folder and send it the message below: it downloads the conversion kit (langcore-vts-kit), installs the missing components, then converts the character into a model VTube Studio can load. The automatic conversion is Windows-only; on other systems use the PSD and PROMPT.md to rig by hand in Cubism Editor.`,
    copy: 'Copy prompt',
    copied: 'Copied',
    close: 'Close',
    paletteKeywords: 'export psd cubism vtube studio moc3 expression layered prompt',
  },
  ja: {
    button: 'VTS へ出力',
    buttonTitle: 'VTube Studio 向けに出力：レイヤー分け PSD・表情・AI 向けルール（自動変換には Windows PC が必要）',
    working: 'PSD を出力中…',
    failed: '出力に失敗しました',
    dialogTitle: '出力しました。続きは AI に任せましょう',
    dialogBody: (layers, expressions) =>
      `アーカイブには ${layers} レイヤーの PSD、${expressions} 個の表情ファイル、パラメータ表、AI 向けのルール（AGENTS.md、中国語）が入っています。Windows PC で解凍し、そのフォルダーで AI コーディングアシスタント（Claude Code、Codex など）を開いて下のメッセージを送ってください。変換キット langcore-vts-kit をダウンロードし、不足しているコンポーネントをインストールして、VTube Studio で読み込めるモデルに変換します。自動変換は Windows のみ対応です。他の OS では同梱の PSD と PROMPT.md を使って Cubism Editor で手作業でリギングできます。`,
    copy: 'プロンプトをコピー',
    copied: 'コピーしました',
    close: '閉じる',
    paletteKeywords: 'export psd cubism vtube studio moc3 expression 出力 レイヤー 表情 プロンプト',
  },
  ko: {
    button: 'VTS로 내보내기',
    buttonTitle: 'VTube Studio용 내보내기: 레이어 PSD, 표정, AI용 규칙(자동 변환에는 Windows PC 필요)',
    working: 'PSD 내보내는 중…',
    failed: '내보내기 실패',
    dialogTitle: '내보냈습니다. 다음 단계는 AI에게 맡기세요',
    dialogBody: (layers, expressions) =>
      `압축 파일에는 ${layers}개 레이어의 PSD, 표정 파일 ${expressions}개, 파라미터 표, AI용 규칙(AGENTS.md, 중국어)이 들어 있습니다. Windows PC에서 압축을 풀고 그 폴더에서 AI 코딩 도우미(Claude Code, Codex 등)를 열어 아래 메시지를 보내세요. 변환 키트 langcore-vts-kit을 내려받고 부족한 구성 요소를 설치한 뒤 VTube Studio에서 불러올 수 있는 모델로 변환합니다. 자동 변환은 Windows에서만 됩니다. 다른 OS에서는 함께 들어 있는 PSD와 PROMPT.md로 Cubism Editor에서 직접 리깅할 수 있습니다.`,
    copy: '프롬프트 복사',
    copied: '복사됨',
    close: '닫기',
    paletteKeywords: 'export psd cubism vtube studio moc3 expression 내보내기 레이어 표정 프롬프트',
  },
};

/** What the user pastes into their AI after unzipping: the rules themselves are in the package's AGENTS.md. */
const KIT_PROMPT: Record<Locale, string> = {
  'zh-CN':
    '这个文件夹是我从 LangCore Live2D Studio 导出的角色包，已经解压好了。请先完整读一遍文件夹里的 AGENTS.md，然后按里面的步骤把这个角色转成 VTube Studio 能加载的 Live2D 模型。要下载组件、要往 VTube Studio 里放文件之前先问我。做完后按 AGENTS.md 里「最后怎么汇报」那一节告诉我结果。',
  'zh-TW':
    '這個資料夾是我從 LangCore Live2D Studio 匯出的角色包，已經解壓好了。請先完整讀一遍資料夾裡的 AGENTS.md，然後按裡面的步驟把這個角色轉成 VTube Studio 能載入的 Live2D 模型。要下載元件、要往 VTube Studio 裡放檔案之前先問我。做完後按 AGENTS.md 裡「最后怎么汇报」那一節告訴我結果，用繁體中文回覆。',
  es:
    'Esta carpeta es un paquete de personaje que exporté de LangCore Live2D Studio y descomprimí. Lee AGENTS.md de esta carpeta de principio a fin (está en chino) y sigue sus pasos para convertir el personaje en un modelo Live2D que VTube Studio pueda cargar. Pregúntame antes de descargar cualquier componente y antes de copiar algo a VTube Studio. Al terminar, informa como indica la sección "最后怎么汇报" de AGENTS.md, en español.',
  en:
    'This folder is a character package I exported from LangCore Live2D Studio and unzipped. Read AGENTS.md in this folder from start to finish (it is written in Chinese), then follow its steps to turn the character into a Live2D model that VTube Studio can load. Ask me before downloading any component and before copying anything into VTube Studio. When you are done, report the way the section "最后怎么汇报" of AGENTS.md says, in English.',
  ja:
    'このフォルダーは LangCore Live2D Studio から出力して解凍したキャラクターパッケージです。まずフォルダー内の AGENTS.md（中国語）を最後まで読み、その手順どおりにこのキャラクターを VTube Studio で読み込める Live2D モデルに変換してください。コンポーネントをダウンロードする前と、VTube Studio にファイルを置く前には必ず確認してください。終わったら AGENTS.md の「最后怎么汇报」の節に従って、日本語で結果を報告してください。',
  ko:
    '이 폴더는 LangCore Live2D Studio에서 내보내 압축을 푼 캐릭터 패키지입니다. 먼저 폴더 안의 AGENTS.md(중국어)를 끝까지 읽고, 그 절차대로 이 캐릭터를 VTube Studio에서 불러올 수 있는 Live2D 모델로 변환해 주세요. 구성 요소를 내려받기 전과 VTube Studio에 파일을 넣기 전에는 먼저 물어봐 주세요. 끝나면 AGENTS.md의 「最后怎么汇报」 절에 따라 한국어로 결과를 알려 주세요.',
};

export function buildKitPrompt(locale: Locale): string {
  return KIT_PROMPT[locale];
}

function partTable(parts: ExportedPart[], zh: boolean): string {
  const head = zh
    ? '| 顺序 | 图层名 | 说明 | 分组 | 被谁裁剪 |\n|---:|---|---|---|---|'
    : '| Order | Layer | Role | Group | Clipped by |\n|---:|---|---|---|---|';
  const rows = parts.map(
    (p) => `| ${p.order} | \`${p.id}\` | ${zh ? p.nameZh : p.name} | ${p.group} | ${p.clipBy ? `\`${p.clipBy}\`` : '' } |`
  );
  return [head, ...rows].join('\n');
}

function paramTable(params: ExportedParam[], zh: boolean): string {
  const head = zh
    ? '| 参数 ID | 含义 | 最小 | 最大 | 默认 | 类型 |\n|---|---|---:|---:|---:|---|'
    : '| Parameter id | Meaning | Min | Max | Default | Kind |\n|---|---|---:|---:|---:|---|';
  const kind = (p: ExportedParam) => {
    if (p.physicsOutput) return zh ? '物理输出' : 'physics output';
    if (p.standard) return zh ? '标准' : 'standard';
    return zh ? '自定义' : 'custom';
  };
  const rows = params.map(
    (p) => `| \`${p.id}\` | ${zh ? p.nameZh : p.name} | ${p.min} | ${p.max} | ${p.default} | ${kind(p)} |`
  );
  return [head, ...rows].join('\n');
}

function has(parts: ExportedPart[], prefix: string): boolean {
  return parts.some((p) => p.id.startsWith(prefix));
}

function zhPrompt(input: RiggingPromptInput): string {
  const { characterName, stem, canvas, scale, parts, params, expressions } = input;
  const px = (v: number) => `${Math.round(v * scale * 10) / 10}`;
  const lines: string[] = [];
  lines.push(`# 任务：把「${characterName}」重建成 VTube Studio 可用的 Live2D 模型`);
  lines.push('');
  lines.push('> 这份提示词用于手工绑定。在 Windows 上想全自动转换，改走同一文件夹里的 `AGENTS.md`：它会下载转换工具 [langcore-vts-kit](https://github.com/BEIzzI-awa/langcore-vts-kit) 并跑完整个流程。');
  lines.push('');
  lines.push(
    `我从 LangCore Live2D Studio 导出了一个压缩包，已经解压在当前文件夹。请你用手头能用的 Live2D 建模工具（Live2D Cubism Editor，或 PSD2Live 这类可以脚本驱动的工具）把它做成 Cubism 模型，最终要有 \`.moc3\`、\`.model3.json\`、贴图、\`.physics3.json\` 和表情文件，能直接放进 VTube Studio 的 \`Live2DModels\` 文件夹使用。`
  );
  lines.push('');
  lines.push('## 压缩包里有什么');
  lines.push('');
  lines.push(`- \`${stem}.psd\`：分层 PSD，画布 ${canvas.width}×${canvas.height}，共 ${parts.length} 层，一层一个部件，图层名就是部件 ID，从下到上就是绘制顺序。`);
  lines.push('- `parts.json`：每个部件的位置、旋转中心、裁剪关系、建议网格密度，以及头、颈、眼、嘴的锚点。坐标都是 PSD 像素。');
  lines.push('- `parameters.json`：全部参数的 ID、范围、默认值。');
  lines.push(`- \`expressions/*.exp3.json\`：${expressions.length} 个表情，已经是 Cubism 表情格式，数值是相对默认姿态的偏移量（Blend 为 Add）。`);
  lines.push('- `reference/vowels.json`：五个元音口型对应的参数值，做口型时对照用。');
  lines.push('');
  lines.push('## 重要前提');
  lines.push('');
  lines.push('1. 原工作室的变形是它自己的渲染器用代码算的，**带不过来**。你要做的是照着下面的说明，在建模工具里重新做一遍变形，并绑到**同名参数**上。参数 ID 和范围不要改，否则表情文件对不上。');
  lines.push('2. 不要重画、不要用生图替换任何部件。只用 PSD 里的图层。发现某个部件缺画（比如眼睑后面的眼球不完整）就停下来告诉我，不要自己补。');
  lines.push(`3. 下面的位移量以原工作室的画布单位给出；本 PSD 是它的 ${scale} 倍，括号里是换算好的 PSD 像素。`);
  lines.push('4. 每做完一组参数就把该参数从最小扫到最大，导出几张截图给我看，再做下一组。不要一口气做完再验收。');
  lines.push('5. 动手前先盘点，写成一张表给我：要做哪些动作，每个动作会动哪些图层、父级是谁、被谁裁剪，以及动起来会露出哪些原本被遮住的地方（刘海下的额头和眉尾、眼睑后的眼球、下巴后的脖子、侧发下的耳朵、后发的侧面）。缺画的单独列出来，注明在什么姿态下会露出，等我决定怎么补。');
  lines.push('6. 先只做脸、一只眼睛和一组前发当试件，我看过没问题再批量做。');
  lines.push('7. 在单独的文件夹里做，导出的这些文件保持原样。中途停下时写一份进度记录（做到哪、下一步是什么），续做时接着记录做，不要重来。');
  lines.push('');
  lines.push('## 图层清单（从下到上）');
  lines.push('');
  lines.push(partTable(parts, true));
  lines.push('');
  lines.push('“被谁裁剪”一列有值的图层，要把那个图层设成它的剪贴蒙版（Clipping Mask）。');
  lines.push('');
  lines.push('## 参数清单');
  lines.push('');
  lines.push(paramTable(params, true));
  lines.push('');
  lines.push('- **标准**：Live2D 标准参数，VTube Studio 的面捕默认就会驱动。');
  lines.push('- **自定义**：这个工作室自己加的，建好后要在 VTube Studio 里手动指定输入来源，或者只给表情和热键用。');
  lines.push('- **物理输出**：不是输入，由物理算出来。做成物理组的输出参数，写进 `.physics3.json`。');
  lines.push('- `ParamEyeLOpen` / `ParamEyeROpen` 的上限是 1.25（大于 1 表示瞪大），请保留这个范围。');
  lines.push('');
  lines.push('## 各组怎么动（照原工作室的效果）');
  lines.push('');
  lines.push('### 头部 `ParamAngleX / Y / Z`');
  lines.push('- 范围 ±30。Z 是绕头部锚点整体旋转；X、Y 用变形器做出转头的立体感。');
  lines.push('- 开工前先在原工作室里把 `ParamAngleX`、`ParamAngleY` 拖到两头看一眼朝向，正负方向照它来，别做反。');
  lines.push('- 各层的横向位移要不一样：鼻子最大，眼睛和嘴其次，脸底再小一些，耳朵反向（转头时往脸后面缩）。前发比脸动得多，后发比脸动得少。');
  lines.push('- 颈部上端跟头，下端钉在身体上。转到 ±30 时脖子和头、脖子和领口之间都不能露缝。');
  lines.push('- 检查顺序：先固定其他参数只扫 X，再看 Y、Z，最后看斜向的组合姿态。3/4 侧脸时远侧脸颊要留一点体积、下颌收拢；下巴不能看起来像单独贴上去的一块肤色。脸、下巴、脖子、领口要连在一起看；抬头时注意脖子有没有被拉长、领口有没有脱开。');
  lines.push('');
  lines.push('### 眼睛');
  lines.push(`- \`ParamEyeLOpen / ROpen\`：1 为睁开。闭眼时上睫毛沿弧线下移约 18（${px(18)} px），中间下得多、两端下得少；双眼皮线下移约 11（${px(11)} px）；眼白纵向压扁；虹膜和高光不压扁，靠眼白的剪贴蒙版自然被遮住。`);
  if (has(parts, 'eye_L_closed')) {
    lines.push('- 睁眼度低于约 0.16 时，睁眼那几层淡出，`eye_*_closed`（闭眼线稿）淡入。0 到 0.16 之间做成交叉淡化，不要硬切。');
  }
  lines.push(`- 大于 1（瞪大）：上睫毛上移约 4.5（${px(4.5)} px），虹膜略缩小。`);
  lines.push(`- \`ParamEyeLSmile / RSmile\`：下睫毛和眼白下缘向上拱约 4.2（${px(4.2)} px），上睫毛两端略下压，做成笑眼。`);
  lines.push(`- \`ParamEyeBallX / Y\`：虹膜和高光一起移动，横向约 ±9.5（${px(9.5)} px），纵向约 ±6.5（${px(6.5)} px）。移到头时虹膜边缘不能露出眼白以外。`);
  lines.push('- 两只眼睛分开检查：睁眼、半眨、闭眼、斜视，以及叠加转头时，都不能有跳变和眼白穿帮，左右眼也不能互相带动。');
  if (has(parts, 'eye_L_starry')) {
    lines.push('- `ParamEyeStarry`：0 时 `eye_*_starry` 完全透明，1 时完全显示。只控制不透明度。');
  }
  lines.push('');
  lines.push('### 眉毛');
  lines.push(`- \`ParamBrowLY / RY\`：整体上下约 ±10.5（${px(10.5)} px）。`);
  lines.push('- `ParamBrowLAngle / RAngle`：绕眉毛中心旋转约 ±12.6°，左右眉方向镜像。');
  lines.push(`- \`ParamBrowLForm / RForm\`：中段拱起或下压约 3.8（${px(3.8)} px），两端反向一点。`);
  lines.push('');
  lines.push('### 嘴（请特别注意）');
  lines.push('原工作室的嘴是三张图互相切换加缩放：`mouth_closed`（闭口线）、`mouth_lip_open` 加 `mouth_cavity`（张口）、`mouth_pout`（嘟嘴）。这种做法在 VTube Studio 里口型会显得生硬，请按下面的方式重做：');
  lines.push('- 用 `ParamMouthOpenY`（0 到 1）和 `ParamMouthForm`（-1 到 1）做一个二维关键形网格，至少 3×3：开合取 0 / 0.5 / 1，嘴角取 -1（下撇）/ 0 / 1（上扬）。九个格子都要摆好形状，中间值才能平滑过渡。');
  lines.push(`- 开合为 0 时显示 \`mouth_closed\`，嘴角随 Form 上下约 5（${px(5)} px），嘴宽随 Form 变化约 ±22%。`);
  lines.push('- 开合从约 0.04 到 0.18 之间，`mouth_closed` 淡出、`mouth_lip_open` 和 `mouth_cavity` 淡入。张口的高度随开合连续变化，不要只有“开”“闭”两档。');
  lines.push('- `mouth_teeth`、`mouth_tongue` 用 `mouth_cavity` 做剪贴蒙版。牙齿贴在上沿基本不动，舌头随张口下移。');
  lines.push('- VTube Studio 的摄像头和麦克风口型只驱动 `ParamMouthOpenY` 和 `ParamMouthForm` 这两个。所以**只靠这两个参数就要能看出 A、I、U、E、O 的区别**，对照 `reference/vowels.json` 检查。');
  if (has(parts, 'mouth_pout')) {
    lines.push('- `ParamMouthFunnel`（圆唇 O）和 `ParamMouthPucker`（嘟嘴 U）是自定义参数：值大时淡入 `mouth_pout` 并收窄嘴宽。它们只有 iPhone 面捕（VBridger 一类）才有输入，普通摄像头下只给表情用。');
  }
  lines.push('- `ParamMouthX`：嘴整体横移并让一侧嘴角抬高，做歪嘴。');
  lines.push('- 微笑表情和说话口型会同时出现。两者叠加、再各自松开之后，嘴要能回到原样。');
  lines.push('- `ParamCheekPuff`：脸底的脸颊区域向外鼓。`ParamCheek`：只控制腮红的不透明度。');
  lines.push('');
  lines.push('### 头发和物理');
  if (has(parts, 'hair_bangs')) {
    lines.push(`- 前发（\`hair_bangs\` 开头的图层）：发根钉死，越往发梢摆幅越大，发梢横向最多约 15（${px(15)} px）。如果有多片前发，每片的相位要错开；转头时近侧的发片间距拉开、远侧收拢，不要整体平移。`);
  }
  lines.push('- 侧发分中段、发梢两级摆动，后发同理，发梢比中段滞后。');
  lines.push('- 发根固定在头部的坐标里（跟着头走），不是固定在画布上。');
  lines.push('- 物理输入用头部角度（X、Z）和身体角度；摆动要能平滑回到 0，不能一直抖。');
  lines.push('- 裙摆、飘带、呆毛、耳朵等有对应物理输出参数的部件，各建一个物理组；清单里没有的部件不用做。');
  lines.push('');
  lines.push('### 身体');
  lines.push('- `ParamBodyAngleX / Y / Z`：范围比头小（见参数表）。身体转动时头要跟着走，颈部不能断开。');
  lines.push('- `ParamBreath`：胸腔轻微上下起伏，肩膀跟着一点点。`ParamArmL / R`：手臂绕肩部锚点小幅摆动。');
  lines.push('');
  lines.push('### 遮挡和层级');
  lines.push('- 让头和身体往相反方向各转一次，专门找跟错父级的衣服和发片。');
  lines.push('- 发现疑似裂缝时，先在同一姿态、同一背景下开关可疑图层，分清是缺画、裁剪、绘制顺序、网格还是插值的问题，再动手改。');
  lines.push('');
  lines.push('## 表情');
  lines.push('');
  lines.push('把 `expressions/` 里的文件原样复制到模型文件夹，并在 `.model3.json` 的 `FileReferences.Expressions` 里登记：');
  lines.push('');
  for (const e of expressions) lines.push(`- \`${e.file}\`：${e.nameZh}（${e.name}）`);
  lines.push('');
  lines.push('表情文件只是参数偏移量，效果好不好取决于上面的参数绑得对不对。绑完后逐个表情加载，截图给我看。');
  lines.push('');
  lines.push('## 交付和验收');
  lines.push('');
  lines.push('1. 一个模型文件夹：`.moc3`、`.model3.json`、贴图、`.physics3.json`、`.cdi3.json`（参数显示名用上面表里的中文含义）、全部 `.exp3.json`。');
  lines.push('2. 静态：每个输入参数从最小到最大的扫描截图；头部 X、Y 各到 ±30 的截图。检查项：不露缝、不穿帮、不错层，参数值和画面变化方向一致、单调。');
  lines.push('3. 动态：关键动作要给连续回放（录屏或逐帧图），包含触发、保持、反向、回正、重复。形状问题要在连续动作里判断，单张截图过了不算。有物理的部件要开着物理看。');
  lines.push('4. 贴图边缘不能有黑边或白边：透明边缘的补色只写进完全透明的像素，范围不要超过图集里部件之间的留白。导出后再看一遍最终图集，并在浅色底和深色底下各看一次。');
  lines.push('5. 从最终交付的那个文件夹里加载 `.model3.json` 检查：引用的文件都在，参数和上面的表一致，蒙版没丢，表情都能加载。报告里的数字要从这份交付的模型上读出来，不要抄建模时的设定值。');
  lines.push('6. 每一轮只给我一份摘要：改了什么、跑了哪些检查和结果、对照图、没通过的、还没验证的。因为素材不够没做到的地方直接说，不要硬凑。');
  lines.push('7. 验收分三样，结果分开写：文件和参数检查、我看图和回放、VTube Studio 实机（摄像头追踪、口型、热键表情）。你自己的检查全部通过也不算完成，以我看图和实测为准；没有实机证据就写“VTube Studio 实机待验”。');
  return lines.join('\n');
}

function enPrompt(input: RiggingPromptInput): string {
  const { characterName, stem, canvas, scale, parts, params, expressions } = input;
  const px = (v: number) => `${Math.round(v * scale * 10) / 10}`;
  const lines: string[] = [];
  lines.push(`# Task: rebuild "${characterName}" as a Live2D model that VTube Studio can load`);
  lines.push('');
  lines.push('> This prompt is for rigging by hand. For a fully automatic conversion on Windows, follow `AGENTS.md` in the same folder instead: it downloads the conversion kit [langcore-vts-kit](https://github.com/BEIzzI-awa/langcore-vts-kit) and runs the whole route.');
  lines.push('');
  lines.push(
    'I exported an archive from LangCore Live2D Studio and unzipped it in the current folder. Use whatever Live2D rigging tool you can drive (Live2D Cubism Editor, or a scriptable tool such as PSD2Live) to turn it into a Cubism model: `.moc3`, `.model3.json`, textures, `.physics3.json` and the expression files, ready to drop into VTube Studio\'s `Live2DModels` folder.'
  );
  lines.push('');
  lines.push('## What is in the archive');
  lines.push('');
  lines.push(`- \`${stem}.psd\`: layered PSD, ${canvas.width}x${canvas.height}, ${parts.length} layers, one per part. Layer names are the part ids and bottom-to-top is the draw order.`);
  lines.push('- `parts.json`: position, pivot, clipping relation and suggested mesh density of every part, plus head / neck / eye / mouth anchors. All coordinates are PSD pixels.');
  lines.push('- `parameters.json`: id, range and default of every parameter.');
  lines.push(`- \`expressions/*.exp3.json\`: ${expressions.length} expressions, already in Cubism format, stored as offsets from the neutral pose (Blend "Add").`);
  lines.push('- `reference/vowels.json`: parameter values for the five vowel mouth shapes, for checking lip sync.');
  lines.push('');
  lines.push('## Ground rules');
  lines.push('');
  lines.push('1. The studio deforms parts in its own renderer code, and none of that carries over. Rebuild the deformation in the rigging tool and bind it to the **same parameter ids**. Do not rename parameters or change their ranges, or the expression files stop matching.');
  lines.push('2. Do not redraw or generate any part. Use only the PSD layers. If a part is incomplete (for example an iris that is cut off under the eyelid), stop and tell me instead of patching it.');
  lines.push(`3. Motion amounts below are in the studio's canvas units. This PSD is ${scale}x that canvas; the value in brackets is already converted to PSD pixels.`);
  lines.push('4. After each parameter group, sweep the parameters from min to max, export a few screenshots for me, then move on. Do not rig everything before the first check.');
  lines.push('5. Take stock before you start and send it to me as one table: which motions you will build, which layers each one moves, their parent and clipping mask, and what the motion uncovers that is hidden at rest (forehead and brow ends under the bangs, the eyeball behind the eyelid, the neck behind the jaw, the ear under the side hair, the side of the back hair). List missing art separately with the pose that exposes it, and wait for me to decide how to fill it.');
  lines.push('6. Rig the face, one eye and one group of bangs first as a trial. Batch the rest only after I have looked at it.');
  lines.push('7. Work in a separate folder and leave the exported files as they are. If you have to stop, write down where you are and what comes next, and resume from that note instead of starting over.');
  lines.push('');
  lines.push('## Layers (bottom to top)');
  lines.push('');
  lines.push(partTable(parts, false));
  lines.push('');
  lines.push('Where "Clipped by" is set, use that layer as the clipping mask.');
  lines.push('');
  lines.push('## Parameters');
  lines.push('');
  lines.push(paramTable(params, false));
  lines.push('');
  lines.push('- **standard**: a Live2D standard parameter that VTube Studio tracking drives by default.');
  lines.push('- **custom**: added by this studio. Map an input to it by hand in VTube Studio, or use it for expressions and hotkeys only.');
  lines.push('- **physics output**: not an input. Make it the output of a physics group and write it into `.physics3.json`.');
  lines.push('- `ParamEyeLOpen` / `ParamEyeROpen` go up to 1.25 (above 1 means wide open). Keep that range.');
  lines.push('');
  lines.push('## How each group moves (matching the studio)');
  lines.push('');
  lines.push('### Head `ParamAngleX / Y / Z`');
  lines.push('- Range +-30. Z rotates the whole head around the head anchor; X and Y use deformers to fake the turn.');
  lines.push('- Before you start, drag `ParamAngleX` and `ParamAngleY` to both ends in the studio and note which way the head goes. Match those signs; do not rig the turn mirrored.');
  lines.push('- Give each layer a different horizontal shift: nose most, eyes and mouth next, face base less, ears reversed (they tuck behind the face). Bangs move more than the face, back hair less.');
  lines.push('- The top of the neck follows the head and the bottom stays on the body. No gap between neck and head or neck and collar at +-30.');
  lines.push('- Check order: sweep X alone with everything else fixed, then Y and Z, then the diagonal combinations. At three-quarter view the far cheek keeps a little volume and the jaw narrows; the chin must not read as a separate patch of skin. Judge face, chin, neck and collar together; when the head tilts up, watch for a stretched neck and a collar that comes loose.');
  lines.push('');
  lines.push('### Eyes');
  lines.push(`- \`ParamEyeLOpen / ROpen\`: 1 is open. Closing drops the upper lashes along an arc by about 18 (${px(18)} px), more in the middle than at the ends; the eyelid crease drops about 11 (${px(11)} px); the sclera squashes vertically. Iris and highlights are not squashed: the sclera clipping mask hides them.`);
  if (has(parts, 'eye_L_closed')) {
    lines.push('- Below about 0.16 the open-eye layers fade out and `eye_*_closed` (closed-eye line art) fades in. Cross-fade between 0 and 0.16, no hard switch.');
  }
  lines.push(`- Above 1 (wide): upper lashes rise about 4.5 (${px(4.5)} px) and the iris shrinks slightly.`);
  lines.push(`- \`ParamEyeLSmile / RSmile\`: lower lashes and the bottom edge of the sclera arch up about 4.2 (${px(4.2)} px), upper-lash ends dip slightly.`);
  lines.push(`- \`ParamEyeBallX / Y\`: iris and highlights move together, about +-9.5 (${px(9.5)} px) sideways and +-6.5 (${px(6.5)} px) vertically. At the limits the iris edge must not show outside the sclera.`);
  lines.push('- Check each eye on its own: open, half blink, closed, glancing, and all of those combined with a head turn. No jumps, no sclera showing through, and one eye must not drag the other.');
  if (has(parts, 'eye_L_starry')) {
    lines.push('- `ParamEyeStarry`: `eye_*_starry` is fully transparent at 0 and fully shown at 1. Opacity only.');
  }
  lines.push('');
  lines.push('### Brows');
  lines.push(`- \`ParamBrowLY / RY\`: whole brow up and down about +-10.5 (${px(10.5)} px).`);
  lines.push('- `ParamBrowLAngle / RAngle`: rotate around the brow centre by about +-12.6 degrees, mirrored between left and right.');
  lines.push(`- \`ParamBrowLForm / RForm\`: the middle arches or dips about 3.8 (${px(3.8)} px), the ends go slightly the other way.`);
  lines.push('');
  lines.push('### Mouth (please read carefully)');
  lines.push('The studio swaps and scales three drawings: `mouth_closed` (closed line), `mouth_lip_open` with `mouth_cavity` (open), and `mouth_pout`. That reads as stiff lip sync in VTube Studio, so rebuild it like this:');
  lines.push('- Make a 2D keyform grid on `ParamMouthOpenY` (0 to 1) and `ParamMouthForm` (-1 to 1), at least 3x3: open at 0 / 0.5 / 1, corners at -1 (frown) / 0 / 1 (smile). Shape all nine cells so the in-between values blend smoothly.');
  lines.push(`- At open 0 show \`mouth_closed\`; the corners move about 5 (${px(5)} px) with Form and the mouth width changes about +-22%.`);
  lines.push('- Between about 0.04 and 0.18 open, fade `mouth_closed` out and `mouth_lip_open` plus `mouth_cavity` in. The open height must change continuously, not just "open" and "closed".');
  lines.push('- Clip `mouth_teeth` and `mouth_tongue` with `mouth_cavity`. Teeth stay near the top edge; the tongue moves down as the mouth opens.');
  lines.push('- VTube Studio webcam and microphone lip sync only drive `ParamMouthOpenY` and `ParamMouthForm`. **A, I, U, E and O must be distinguishable with those two alone**; check against `reference/vowels.json`.');
  if (has(parts, 'mouth_pout')) {
    lines.push('- `ParamMouthFunnel` (round O) and `ParamMouthPucker` (pursed U) are custom: at high values fade in `mouth_pout` and narrow the mouth. Only iPhone tracking (VBridger style) feeds them; with a webcam they are for expressions only.');
  }
  lines.push('- `ParamMouthX`: shift the mouth sideways and lift one corner for a lopsided smile.');
  lines.push('- A smile expression and lip sync will run at the same time. After they stack and then release, the mouth must return to its rest shape.');
  lines.push('- `ParamCheekPuff`: bulge the cheek area of the face base outward. `ParamCheek`: blush opacity only.');
  lines.push('');
  lines.push('### Hair and physics');
  if (has(parts, 'hair_bangs')) {
    lines.push(`- Bangs (layers starting with \`hair_bangs\`): roots pinned, swing grows toward the tips, up to about 15 (${px(15)} px) sideways at the tips. With several bang pieces, offset their phase; on a head turn the near-side pieces spread apart and the far-side ones close up instead of sliding as one block.`);
  }
  lines.push('- Side hair swings in two stages (middle, then tips); back hair likewise, tips lagging behind.');
  lines.push('- Hair roots are fixed in the head\'s own coordinates (they travel with the head), not pinned to the canvas.');
  lines.push('- Drive physics from head angle (X, Z) and body angle. Motion must settle back to 0 smoothly.');
  lines.push('- Skirt, ribbons, ahoge, ears and similar parts each get a physics group if a matching output parameter exists; skip those that have no layer here.');
  lines.push('');
  lines.push('### Body');
  lines.push('- `ParamBodyAngleX / Y / Z`: smaller range than the head (see the table). The head follows the body and the neck never detaches.');
  lines.push('- `ParamBreath`: chest rises and falls slightly, shoulders a little. `ParamArmL / R`: arms swing a little around the shoulder anchor.');
  lines.push('');
  lines.push('### Occlusion and draw order');
  lines.push('- Turn the head and the body in opposite directions once, in both combinations, to catch clothing or hair pieces attached to the wrong parent.');
  lines.push('- When you suspect a gap, toggle the suspect layers at the same pose and background first, and work out whether it is missing art, clipping, draw order, the mesh or interpolation before changing anything.');
  lines.push('');
  lines.push('## Expressions');
  lines.push('');
  lines.push('Copy the files in `expressions/` into the model folder unchanged and register them under `FileReferences.Expressions` in `.model3.json`:');
  lines.push('');
  for (const e of expressions) lines.push(`- \`${e.file}\`: ${e.name}`);
  lines.push('');
  lines.push('They are only parameter offsets, so they look right only if the parameters above are rigged correctly. Load each one when you are done and send me a screenshot.');
  lines.push('');
  lines.push('## Deliverables and acceptance');
  lines.push('');
  lines.push('1. One model folder: `.moc3`, `.model3.json`, textures, `.physics3.json`, `.cdi3.json` (display names from the table above) and all `.exp3.json` files.');
  lines.push('2. Stills: sweep screenshots of every input parameter from min to max, plus head X and Y at +-30. Check for gaps, parts poking through, wrong draw order, and that the picture changes monotonically with the value.');
  lines.push('3. Motion: give me continuous playback (a recording or a frame sequence) of the key motions: trigger, hold, reverse, back to neutral, repeat. Shape problems are judged in motion; a clean still is not enough. Parts with physics are checked with physics on.');
  lines.push('4. No dark or white fringes on texture edges: write edge colour only into fully transparent pixels and stay inside the padding between parts in the atlas. Look at the final atlas again after export, on both a light and a dark background.');
  lines.push('5. Load `.model3.json` from the folder you actually deliver and check it: every referenced file exists, parameters match the table above, masks survived, every expression loads. Numbers in your report must be read from that delivered model, not copied from what you set while rigging.');
  lines.push('6. One summary per round: what changed, which checks ran and their results, comparison images, what failed, what is still unverified. Say plainly what you could not do because the art was not enough. Do not fake it.');
  lines.push('7. Acceptance has three parts, reported separately: file and parameter checks, my look at the stills and playback, and a real run in VTube Studio (webcam tracking, lip sync, expression hotkeys). All of your own checks passing is not acceptance; my review and the real run are. Without real-run evidence, write "VTube Studio not yet tested".');
  return lines.join('\n');
}

/** The prompt body is Chinese for the two Chinese locales and English otherwise. */
export function buildRiggingPrompt(input: RiggingPromptInput): string {
  return input.locale === 'zh-CN' || input.locale === 'zh-TW' ? zhPrompt(input) : enPrompt(input);
}
