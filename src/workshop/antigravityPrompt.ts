import type { Locale } from '../i18n/translations';

export const SLOT_COPY: Record<
  Locale,
  { label: string; title: string; dialogTitle: string; dialogBody: string; dialogOk: string }
> = {
  'zh-CN': {
    label: '等你来 🍌',
    title: '想把你的角色放进这个胶囊？点一下复制 Prompt',
    dialogTitle: '提示词已复制',
    dialogBody: '打开 Antigravity，把这段提示词发给它。它会先向你要角色设定图。顶栏胶囊这个位置先到先得。',
    dialogOk: '好的',
  },
  'zh-TW': {
    label: '等你來 🍌',
    title: '想把你的角色放進這個膠囊？點一下複製 Prompt',
    dialogTitle: '提示詞已複製',
    dialogBody: '打開 Antigravity，把這段提示詞發給它。它會先向你索取角色設定圖。頂欄膠囊這個位置先到先得。',
    dialogOk: '好的',
  },
  es: {
    label: 'Tú sigues 🍌',
    title: '¿Quieres tu personaje aquí? Haz clic para copiar el prompt',
    dialogTitle: 'Prompt copiado',
    dialogBody: 'Abre Antigravity y pega este prompt. Primero te pedirá una hoja de diseño del personaje. El espacio se asigna por orden de llegada.',
    dialogOk: 'Entendido',
  },
  en: {
    label: 'You next 🍌',
    title: 'Want your character in this capsule? Click to copy the prompt',
    dialogTitle: 'Prompt copied',
    dialogBody: 'Open Antigravity and paste this prompt. It will ask you for a character design sheet first. The capsule slot is first come, first served.',
    dialogOk: 'Got it',
  },
  ja: {
    label: '次はあなた 🍌',
    title: 'このカプセルにキャラを載せたい？クリックでプロンプトをコピー',
    dialogTitle: 'プロンプトをコピーしました',
    dialogBody: 'Antigravity を開いて、このプロンプトを送ってください。先にキャラクター設定画を求めます。カプセルの枠は先着順です。',
    dialogOk: 'OK',
  },
  ko: {
    label: '다음은 너 🍌',
    title: '이 캡슐에 캐릭터를 올리고 싶다면 클릭해서 프롬프트를 복사하세요',
    dialogTitle: '프롬프트를 복사했습니다',
    dialogBody: 'Antigravity를 열고 이 프롬프트를 붙여넣으세요. 먼저 캐릭터 설정 그림을 요청합니다. 캡슐 자리는 선착순입니다.',
    dialogOk: '확인',
  },
};

export const WORKSHOP_DIALOG: Record<
  Locale,
  { dialogTitle: string; dialogBody: string; dialogOk: string }
> = {
  'zh-CN': {
    dialogTitle: '提示词已复制',
    dialogBody:
      '打开 Antigravity，把这段提示词发给它。它会先向你要角色设定图。做好后把视频或图片发到 B 站或 X，在评论区 @ 作者。创意工坊这个展位先到先得。',
    dialogOk: '好的',
  },
  'zh-TW': {
    dialogTitle: '提示詞已複製',
    dialogBody:
      '打開 Antigravity，把這段提示詞發給它。它會先向你索取角色設定圖。做好後把影片或圖片發到 B 站或 X，在留言區 @ 作者。創意工坊這個展位先到先得。',
    dialogOk: '好的',
  },
  es: {
    dialogTitle: 'Prompt copiado',
    dialogBody:
      'Abre Antigravity y pega este prompt. Primero te pedirá una hoja de diseño del personaje. Después publica un video o imagen en Bilibili o X y menciona al autor en los comentarios. El espacio en el taller se asigna por orden de llegada.',
    dialogOk: 'Entendido',
  },
  en: {
    dialogTitle: 'Prompt copied',
    dialogBody:
      'Open Antigravity and paste this prompt. It will ask you for a character design sheet first. Then post a video or image on Bilibili or X and @ the author in the comments. The workshop spot is first come, first served.',
    dialogOk: 'Got it',
  },
  ja: {
    dialogTitle: 'プロンプトをコピーしました',
    dialogBody:
      'Antigravity を開いて、このプロンプトを送ってください。先にキャラクター設定画を求めます。できたら動画か画像を Bilibili か X に投稿し、コメントで作者を @ してください。工房の枠は先着順です。',
    dialogOk: 'OK',
  },
  ko: {
    dialogTitle: '프롬프트를 복사했습니다',
    dialogBody:
      'Antigravity를 열고 이 프롬프트를 붙여넣으세요. 먼저 캐릭터 설정 그림을 요청합니다. 끝나면 영상이나 이미지를 빌리빌리 또는 X에 올리고 댓글에서 작성자를 @ 하세요. 공방 자리는 선착순입니다.',
    dialogOk: '확인',
  },
};

export const WORKSHOP_PROMPT: Record<Locale, string> = {
  'zh-CN':
    '克隆 https://github.com/Misakago/langcore-live2d-studio ，阅读并严格按照仓库里的 nb3-live2d-studio skill（.agents/skills/nb3-live2d-studio/SKILL.md）把角色做出来。开始之前先向我索要角色设定图。\n\n做完后把视频或图片发到 B 站或 X（欢迎在简介附上在线体验 https://langcore-live2d-studio.togetherconsider.workers.dev 或仓库链接，带 #NanoBanana3 #Live2D 标签），并在这两个帖子的评论区 @ 作者：https://www.bilibili.com/video/BV1vgCez2Ekv/ 以及 https://x.com/misakagogogo/status/2130546112713179347 。不要为此开 PR。创意工坊展位先到先得。',
  'zh-TW':
    '克隆 https://github.com/Misakago/langcore-live2d-studio ，閱讀並嚴格按照倉庫裡的 nb3-live2d-studio skill（.agents/skills/nb3-live2d-studio/SKILL.md）把角色做出來。開始之前先向我索取角色設定圖。\n\n做完後把影片或圖片發到 B 站或 X（歡迎在簡介附上線上體驗 https://langcore-live2d-studio.togetherconsider.workers.dev 或倉庫連結，帶 #NanoBanana3 #Live2D 標籤），並在這兩個帖子的留言區 @ 作者：https://www.bilibili.com/video/BV1vgCez2Ekv/ 以及 https://x.com/misakagogogo/status/2130546112713179347 。不要為此開 PR。創意工坊展位先到先得。',
  es:
    'Clona https://github.com/Misakago/langcore-live2d-studio y sigue al pie de la letra la skill nb3-live2d-studio en .agents/skills/nb3-live2d-studio/SKILL.md. Antes de empezar, pídeme una hoja de diseño del personaje.\n\nAl terminar, publica un video o imagen en Bilibili o X (puedes incluir https://langcore-live2d-studio.togetherconsider.workers.dev o el enlace del repo con #NanoBanana3 #Live2D) y menciona al autor en los comentarios de https://www.bilibili.com/video/BV1vgCez2Ekv/ o https://x.com/misakagogogo/status/2130546112713179347 . No abras un PR para esto. El espacio en la galería del taller se asigna por orden de llegada.',
  en:
    'Clone https://github.com/Misakago/langcore-live2d-studio and follow the nb3-live2d-studio skill at .agents/skills/nb3-live2d-studio/SKILL.md exactly. Before you start, ask me for a character design sheet.\n\nWhen it is done, post a video or image on Bilibili or X (feel free to include https://langcore-live2d-studio.togetherconsider.workers.dev or the repo link with #NanoBanana3 #Live2D), and @ the author in the comments on https://www.bilibili.com/video/BV1vgCez2Ekv/ or https://x.com/misakagogogo/status/2130546112713179347 . Do not open a PR for this. The workshop gallery spot is first come, first served.',
  ja:
    'https://github.com/Misakago/langcore-live2d-studio をクローンし、.agents/skills/nb3-live2d-studio/SKILL.md の nb3-live2d-studio skill に厳密に従ってキャラを作ってください。始める前に、キャラクター設定画を私に求めてください。\n\n完成したら動画か画像を Bilibili か X に投稿し（概要欄に https://langcore-live2d-studio.togetherconsider.workers.dev やリポジトリURL、#NanoBanana3 #Live2D を添えていただけると嬉しいです）、https://www.bilibili.com/video/BV1vgCez2Ekv/ または https://x.com/misakagogogo/status/2130546112713179347 のコメントで作者を @ してください。この枠のために PR は出さないでください。工房の展示枠は先着順です。',
  ko:
    'https://github.com/Misakago/langcore-live2d-studio 를 클론하고 .agents/skills/nb3-live2d-studio/SKILL.md 의 nb3-live2d-studio skill을 그대로 따라 캐릭터를 만드세요. 시작하기 전에 캐릭터 설정 그림을 요청하세요.\n\n끝나면 영상이나 이미지를 빌리빌리 또는 X에 올리고(설명에 https://langcore-live2d-studio.togetherconsider.workers.dev 또는 저장소 링크와 #NanoBanana3 #Live2D 태그를 함께 남겨 주시면 좋습니다), https://www.bilibili.com/video/BV1vgCez2Ekv/ 또는 https://x.com/misakagogogo/status/2130546112713179347 댓글에서 작성자를 @ 하세요. 이 자리 때문에 PR을 열지 마세요. 공방 전시장은 선착순입니다.',
};

export const ANTIGRAVITY_PROMPT: Record<Locale, string> = {
  'zh-CN':
    '克隆 https://github.com/Misakago/langcore-live2d-studio ，阅读并严格按照仓库里的 nb3-live2d-studio skill（.agents/skills/nb3-live2d-studio/SKILL.md）把角色做出来。开始之前先向我索要角色设定图。\n\n做完后把角色做成新的 character pack（参考 src/characters/langcore 与 src/characters/dafeiyu，包含 pack.json、资源，以及 zh-CN / zh-TW / en / ja / ko）。先开一个 Issue（Feature request 或 Character remake），等维护者允许后再从 fork 开 PR，PR 正文必须写 Fixes #编号，不要直接推 main。角色立绘需符合仓库的 CC BY-NC-ND 4.0。PR 被合并后，这个角色会出现在 Studio 顶栏的角色胶囊里。这个位置先到先得。',
  'zh-TW':
    '克隆 https://github.com/Misakago/langcore-live2d-studio ，閱讀並嚴格按照倉庫裡的 nb3-live2d-studio skill（.agents/skills/nb3-live2d-studio/SKILL.md）把角色做出來。開始之前先向我索取角色設定圖。\n\n做完後把角色做成新的 character pack（參考 src/characters/langcore 與 src/characters/dafeiyu，包含 pack.json、資源，以及 zh-CN / zh-TW / en / ja / ko）。先開一個 Issue（Feature request 或 Character remake），等維護者允許後再從 fork 開 PR，PR 正文必須寫 Fixes #編號，不要直接推 main。角色立繪需符合倉庫的 CC BY-NC-ND 4.0。PR 被合併後，這個角色會出現在 Studio 頂欄的角色膠囊裡。這個位置先到先得。',
  es:
    'Clona https://github.com/Misakago/langcore-live2d-studio y sigue al pie de la letra la skill nb3-live2d-studio en .agents/skills/nb3-live2d-studio/SKILL.md. Antes de empezar, pídeme una hoja de diseño del personaje.\n\nCuando el rig esté listo, agrégalo como un nuevo paquete de personaje (mira src/characters/langcore y src/characters/dafeiyu: pack.json, recursos y es / zh-CN / zh-TW / en / ja / ko). Primero abre un Issue (Feature request o Character remake), espera la aprobación de un mantenedor y luego abre un PR desde un fork. El cuerpo del PR debe incluir Fixes #<issue>; no hagas push a main. El arte del personaje debe cumplir la licencia CC BY-NC-ND 4.0 del repo. Cuando se fusione el PR, el personaje aparecerá en la cápsula de personajes de la barra superior. El espacio se asigna por orden de llegada.',
  en:
    'Clone https://github.com/Misakago/langcore-live2d-studio and follow the nb3-live2d-studio skill at .agents/skills/nb3-live2d-studio/SKILL.md exactly. Before you start, ask me for a character design sheet.\n\nWhen the rig is done, add it as a new character pack (see src/characters/langcore and src/characters/dafeiyu: pack.json, assets, and zh-CN / zh-TW / en / ja / ko). Open an Issue first (Feature request or Character remake), wait for a maintainer go-ahead, then open a PR from a fork. The PR body must include Fixes #<issue> — do not push to main. Character art must match the repo CC BY-NC-ND 4.0 license. After the PR is merged, the character appears in the Studio character capsule in the top bar. That slot is first come, first served.',
  ja:
    'https://github.com/Misakago/langcore-live2d-studio をクローンし、.agents/skills/nb3-live2d-studio/SKILL.md の nb3-live2d-studio skill に厳密に従ってキャラを作ってください。始める前に、キャラクター設定画を私に求めてください。\n\n完成したら src/characters/langcore と src/characters/dafeiyu を参考に新しい character pack を追加してください（pack.json、アセット、zh-CN / zh-TW / en / ja / ko）。先に Issue（Feature request または Character remake）を開き、メンテナの許可後に fork から PR を出してください。PR 本文には必ず Fixes #<番号> を書き、main へ直接 push しないでください。立ち絵はリポジトリの CC BY-NC-ND 4.0 に合わせてください。PR がマージされると、Studio 上部のキャラクターカプセルに表示されます。枠は先着順です。',
  ko:
    'https://github.com/Misakago/langcore-live2d-studio 를 클론하고 .agents/skills/nb3-live2d-studio/SKILL.md 의 nb3-live2d-studio skill을 그대로 따라 캐릭터를 만드세요. 시작하기 전에 캐릭터 설정 그림을 요청하세요.\n\n끝나면 src/characters/langcore 와 src/characters/dafeiyu 를 참고해 새 character pack을 추가하세요(pack.json, 에셋, zh-CN / zh-TW / en / ja / ko). 먼저 Issue(Feature request 또는 Character remake)를 열고 유지 관리자의 허가를 받은 뒤 fork에서 PR을 여세요. PR 본문에는 반드시 Fixes #<번호>를 넣고 main에 직접 push하지 마세요. 캐릭터 아트는 저장소의 CC BY-NC-ND 4.0을 따라야 합니다. PR이 병합되면 Studio 상단 캐릭터 캡슐에 나타납니다. 자리는 선착순입니다.',
};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

export async function copyAntigravityPrompt(locale: Locale): Promise<boolean> {
  return copyText(ANTIGRAVITY_PROMPT[locale]);
}

export async function copyWorkshopPrompt(locale: Locale): Promise<boolean> {
  return copyText(WORKSHOP_PROMPT[locale]);
}
