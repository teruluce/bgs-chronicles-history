export interface CuratorNote {
  era: string;
  label: string;
  subtitle: string;
  origin: 'requested' | 'discovered';
  swatch: string;
  designEvolution: string;
  techEvolution: string;
  contentEvolution: string;
  historicalQuirks: string[];
  featuredPages?: Array<{path: string; label: string}>;
  restorationCaveat?: string;
}

export const FEATURE_LABELS: Record<string, string> = {
  dark_or_curse_mode: 'ダーク／呪いモード切替',
  burnt_cursed_paper: '呪いの焦げ紙演出',
  parchment: '羊皮紙テクスチャ',
  tea_stain: '紅茶染めの古紙',
  paper_wrinkle: '紙のシワ・ノイズ生成',
  magic_dust: '魔法の粉・粒子演出',
  mobile_css: '共通 mobile.css',
  site_search: 'サイト内検索',
  timeline: '年表ページ',
  connections: '相関図ページ',
  archives: '資料室ページ',
};

export const CURATOR_NOTES: Record<string, CuratorNote> = {
  f96301ce: {
    era: '第一期：萌芽',
    label: 'SNSリンク集',
    subtitle: '夜のパークを意識した1ファイルのリンクページ',
    origin: 'requested',
    swatch: 'linear-gradient(135deg, #1a2a6c 0%, #b21f1f 50%, #fdbb2d 100%)',
    designEvolution:
      'システムフォントと青・赤・金の放射状グラデーション、半透明ガラス調カードによる単一ページのリンク集。',
    techEvolution:
      'HTML1ファイルのみ（CSSインライン、JSなし）。外部フォント未使用の素朴な構成。',
    contentEvolution:
      'アカウント名「teru_luce_」のInstagram・Xへの導線のみで構成された最古の記録。',
    historicalQuirks: [
      '「魔法のようなグラデーション」とコメントされた実験的な背景表現。',
      'icon.jpgを参照しているが同コミットに画像ファイルが含まれていない。',
    ],
    restorationCaveat:
      'icon.jpg はコミット履歴に存在しないため復元不可。AI補完は行わず「未収録の素材」表示で欠落を明示している。',
  },
  e5e5fe00: {
    era: '第一期：萌芽',
    label: '魔法のポートフォリオ実験版',
    subtitle: '「The Magical Portfolio」とローディング画面の試作',
    origin: 'discovered',
    swatch: '#0a0f1d',
    designEvolution:
      'SNSリンク集のわずか22分後に刷新。暗色背景（--bg-dark）、#loaderローディング画面、魔法の粒子演出が登場。',
    techEvolution:
      '初めて写真ファイル（IMG_2226.jpeg）を格納し、Noto Serif JPの明朝体表現へ移行。',
    contentEvolution:
      'リンク集からポートフォリオ表現へと目的が変化し始めた過渡期の一枚。',
    historicalQuirks: [
      'タイトルが「teru_luce_ | The Magical Portfolio」と英語主体。',
      'ローディング演出のため、再読込ボタンで当時の立ち上がり挙動を再現できる。',
    ],
  },
  ddb0a807: {
    era: '第一期：萌芽',
    label: '写真ポートフォリオ',
    subtitle: '生成り紙面・ダークモード・写真4枚のギャラリー',
    origin: 'requested',
    swatch: '#F4F1EB',
    designEvolution:
      '温かみのある背景（#F4F1EB）とCormorant Garamond＋Noto Serif JPの書体構成を採用し、ダークモード切替も備えた。',
    techEvolution:
      '写真4点（DSC00234_Original.jpeg等）をルート直下に配置。背景色トランジション（0.8s）と粒子系演出を内蔵。',
    contentEvolution:
      'まだBGS記事はなく、純粋な写真ポートフォリオ「teru_luce_ | Photography」として成立。',
    historicalQuirks: [
      '画像ファイル名がカメラ書き出しの _Original.jpeg のまま混在。',
      '以降のBGSサイトの書体・ダークモード設計の原型がここで登場している。',
    ],
  },
  b29d4040: {
    era: '第一期：萌芽',
    label: '初期BGS記事の登場',
    subtitle: '記念すべき最初のBGS記事「bgs-tot.html」誕生',
    origin: 'requested',
    swatch: '#F4F1EB',
    designEvolution:
      'トップは写真ポートフォリオのまま維持しつつ、記事側で縦読み中心のBGSレポート体裁を模索。',
    techEvolution:
      '初の複数HTML構成（index.html + bgs-tot.html）。ファイル数は6点。',
    contentEvolution:
      '写真ポートフォリオ更新の11分後にタワー・オブ・テラーの考察記事（bgs-tot.html）が追加された。',
    historicalQuirks: [
      'トップのタイトルは引き続き「teru_luce_ | Photography」。',
      'サブページから「BGS: Tower of Terror | teru_luce_」の表記が始まっている。',
    ],
    featuredPages: [
      {path: 'index.html', label: 'トップ（写真館）'},
      {path: 'bgs-tot.html', label: '初BGS記事（ToT）'},
    ],
  },
  '160833bd': {
    era: '第二期：TDS BGS期',
    label: '初期BGSサイト',
    subtitle: '「TDS BGS & Photography」と羊皮紙風背景への移行',
    origin: 'requested',
    swatch: '#E2D7C5',
    designEvolution:
      'トップが#E2D7C5の羊皮紙色・放射状ビネットへ変化し、サイト名が「TDS BGS & Photography | HOME」に統合。',
    techEvolution:
      'HTML4ページ（index、bgs-tot、bgs-sindbad、profile）と画像6点の計10ファイル構成。',
    contentEvolution:
      'プロフィールページやシンドバッド記事が加わり、写真館からBGS中心のWebサイトへ舵を切った時点。',
    historicalQuirks: [
      'index.htmlにh1要素が存在せず、構成の試行錯誤がそのまま残っている。',
      'SVGノイズ（feTurbulence）等を用いた紙面表現が記事側にも展開され始める。',
    ],
    featuredPages: [
      {path: 'index.html', label: 'ホーム'},
      {path: 'bgs-tot.html', label: 'タワー・オブ・テラー'},
      {path: 'bgs-sindbad.html', label: 'シンドバッド'},
      {path: 'profile.html', label: 'プロフィール'},
    ],
  },
  '522ed061': {
    era: '第二期：TDS BGS期',
    label: '「BGS Chronicles」初命名',
    subtitle: 'ブランド名「BGS Chronicles」が初めて登場した日',
    origin: 'discovered',
    swatch: '#1a1510',
    designEvolution:
      '暗色背景（--bg-dark）とMontserrat＋Noto Serif JPを用いた重厚なポータルへ一時転換。',
    techEvolution:
      '46ファイル・HTML16ページへ急拡大。ランド・シー双方の初期記事が一気に増えた時期。',
    contentEvolution:
      'タイトルが「BGS Chronicles | 冒険とイマジネーションの記録」に改められた歴史的節目。',
    historicalQuirks: [
      'この直後の2日間で暗色系から再び羊皮紙系へと大きく揺れ動いている。',
      '一部CSS変数名やフォント指定が混在しており、急速な実験期の様子が伺える。',
    ],
  },
  '99edf07b': {
    era: '第三期：羊皮紙・古紙実験期',
    label: 'BGS Chronicles初期版',
    subtitle: '羊皮紙・紅茶染めの古紙・呪いの焦げ紙が集う初期完成形',
    origin: 'requested',
    swatch: '#EAD9BC',
    designEvolution:
      '羊皮紙（#EAD9BC）、Alex Brush＋Cinzel＋Cormorant Garamondの装飾書体。profile.htmlの「紅茶をこぼしたぐちゃぐちゃ羊皮紙スクロール」、bgs-tot.htmlの「呪いの焦げ紙（curse-mode）」など初期を代表する演出が揃う。',
    techEvolution:
      '56アーカイブファイル（HTML18、画像37）。インラインSVGのfeTurbulence＋feDiffuseLightingで紙のシワと焦げを動的生成。',
    contentEvolution:
      '「東京ディズニーリゾート アトラクション背景設定（BGS）資料集」としてランド・シー横断の資料集へ拡張。',
    historicalQuirks: [
      'index.htmlのbodyに旧暗色版から残った変数名 --text-light がそのまま使われている。',
      'bgs-tdlhistory.htmlが参照する tdl-entrance-sunset.jpg は同コミットに未収録。',
      'bgs-tot.html の呪い夜モード（curse-mode）は蛍光グリーンの光る付箋演出を含む。',
    ],
    featuredPages: [
      {path: 'index.html', label: 'トップ（羊皮紙）'},
      {path: 'bgs-tot.html', label: 'ToT（呪い・焦げ紙）'},
      {path: 'profile.html', label: 'プロフィール（紅茶古紙）'},
      {path: 'bgs-haunted.html', label: 'ホーンテッドマンション'},
      {path: 'bgs-tdlhistory.html', label: 'TDL史（画像欠落あり）'},
    ],
    restorationCaveat:
      'bgs-tdlhistory.html が参照する tdl-entrance-sunset.jpg はコミットツリー内に存在せず復元不可。欠落状態のまま明示して保存している。なおコミット時刻はUTC 2026-05-31 15:39:15（JST 2026-06-01 00:39:15）。',
  },
  '752da1cb': {
    era: '第四期：古新聞・活版確立期',
    label: '古新聞・活版デザイン転換',
    subtitle: '#F5EDD8の新聞紙面とPlayfair Displayの登場',
    origin: 'discovered',
    swatch: '#F5EDD8',
    designEvolution:
      '現在版まで続く--paper: #F5EDD8とPlayfair Display・Playfair Display SC・Special Eliteの新聞／資料館システムがここで確立。',
    techEvolution:
      'HTML19ページ・65アーカイブファイル。粒子の魔法演出は姿を消し、紙面と活版のコントラストへ集中。',
    contentEvolution:
      '副題が「バックグラウンドストーリー資料集」となり、都市伝説寄りのSEOタイトルから抑制された資料館調へ移行。',
    historicalQuirks: [
      '「Bgs electricalparade」など拡張子なし・スペース含みの初期ファイル名が残存。',
      '本アーカイブの外枠デザインもこの系統の色彩・書体設計を継承している。',
    ],
  },
  f3038630: {
    era: '第四期：古新聞・活版確立期',
    label: 'スマホ最適化・共通CSS導入',
    subtitle: 'PR #29 共通mobile.cssによる全ページ一括最適化',
    origin: 'discovered',
    swatch: '#EDE0C4',
    designEvolution:
      'PC・スマートフォン双方での閲覧体験を整え、モバイル時の見出し・余白・写真トリミングを標準化。',
    techEvolution:
      '単一HTML完結型から初めて外部CSS（mobile.css）を分離。画像最適化により総容量が73.2MB→18.6MBへ大幅軽量化。',
    contentEvolution:
      'HTML23ページ。タイトル表記が「ディズニーBGS資料集｜…」へSEOを意識した表現に調整された。',
    historicalQuirks: [
      '6〜9月の比較的静かな更新期を経て、10月からPRベースの開発・校閲フローが本格化。',
    ],
  },
  '32c33643': {
    era: '第五期：活版・機能拡張期',
    label: '活版印刷タイポグラフィ刷新',
    subtitle: 'PR #89 活版組版・共有CSS/JSの本格化',
    origin: 'discovered',
    swatch: '#E0CFB0',
    designEvolution:
      'デスクトップ版とモバイル版の組版バランスを見直し、活版印刷らしい見出し・行間・文字組みへ洗練。',
    techEvolution:
      'CSSが9本、JSが1本、画像108点（レスポンシブ画像を含む152アーカイブファイル）へ成長。',
    contentEvolution:
      'タイトルが再び「BGS Chronicles｜…」へ統一され、ブランド名と資料性の両立が完成に近づく。',
    historicalQuirks: [
      'PC・タブレット表示での余白設計や写真フォーカスが細やかに調整された時期。',
    ],
  },
  '9a8e3c53': {
    era: '第五期：活版・機能拡張期',
    label: 'サイト内検索・目次統一',
    subtitle: 'PR #128 全記事横断検索と掲載順・番号体系の整備',
    origin: 'discovered',
    swatch: '#F5EDD8',
    designEvolution:
      'トップ掲載順・L/S/Wの分類番号・参考資料の折りたたみ書式が統一され、資料館としての回遊性が向上。',
    techEvolution:
      'CSS13本・HTML29ページ・188ファイル。静的生成と検索インデックスの運用が確立。',
    contentEvolution:
      'ホテルミラコスタやパーク別記事の増補が進み、個別の読み物から体系的なアーカイブへ移行。',
    historicalQuirks: [
      'このコミットから `./` 形式の相対ディレクトリリンクが使われ始める。',
    ],
  },
  '20b514c2': {
    era: '第六期：調査資料館化',
    label: '調査デスク・年表・相関図・資料室',
    subtitle: 'PR #180 単なる記事集から「調べる資料館」へ拡張',
    origin: 'discovered',
    swatch: '#F5EDD8',
    designEvolution:
      '年表（timeline.html）、相関図（connections.html）、資料室（archives.html）を活版・古紙の世界観で新設。',
    techEvolution:
      '437ファイル（HTML37・CSS19・JS18・画像300超）。データJSONを元に各研究ビューを駆動する構成へ発展。',
    contentEvolution:
      '記事同士の時代関係・人物関係・原典史料を横断的に辿れる調査基盤が整った。',
    historicalQuirks: [
      '翌日のPR #193で新聞トップデザイン（Newspaper Index）の統合が行われる直前の姿。',
    ],
    featuredPages: [
      {path: 'index.html', label: 'トップ'},
      {path: 'timeline.html', label: '年表'},
      {path: 'connections.html', label: '相関図'},
      {path: 'archives.html', label: '資料室'},
    ],
  },
  '12b6298d': {
    era: '第六期：調査資料館化',
    label: '現在版',
    subtitle: 'PR #201 新聞トップ統合とS14増補までを経た最新保存版',
    origin: 'requested',
    swatch: '#F5EDD8',
    designEvolution:
      '新聞トップデザイン統合（PR #193）、モバイル見出し最適化、原本写真からの再トリミングを経た現行の資料館デザイン。',
    techEvolution:
      '473アーカイブファイル（リポジトリ全体588ファイル、HTML38・CSS19・JS18・画像427）。外部解析タグ・トラッカーは0件。',
    contentEvolution:
      'S14学会史・人物・物証を資料室・年表・相関図へ連携し、「東京ディズニーランドとシーの物語を読む資料集」として成熟。',
    historicalQuirks: [
      '最初のSNSリンク集（f96301ce）から約7ヶ月・1,087コミットを経て到達した時点。',
      'このアーカイブ自体は独立プロジェクトとして保存しており、公開サイトとGitHubリポジトリは一切変更していない。',
    ],
    featuredPages: [
      {path: 'index.html', label: 'トップ（新聞版）'},
      {path: 'bgs-sea.html', label: 'S14・TDS編'},
      {path: 'timeline.html', label: '年表'},
      {path: 'connections.html', label: '相関図'},
      {path: 'archives.html', label: '資料室'},
      {path: 'profile.html', label: 'プロフィール'},
    ],
  },
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDateJstShort(dateJst: string): string {
  return dateJst.slice(0, 10).replace(/-/g, '.');
}
