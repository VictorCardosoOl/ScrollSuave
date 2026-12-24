import type { EasingMode } from "@/lib/tauri";

export interface LandingFeature {
  index: string;
  title: string;
  description: string;
  featured?: boolean;
  stageMetric: string;
  stageMode: EasingMode;
  stageRatio: number;
}

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface LandingPreset {
  id: string;
  label: string;
  mode: EasingMode;
  durationMs: number;
  stepPx: number;
  ratio: number;
}

export const WINDOWS_INSTALLER_URL = "/downloads/SmoothScroll_1.36.0_x64-setup.exe";
export const WINDOWS_INSTALLER_FILENAME = "SmoothScroll_1.36.0_x64-setup.exe";

export const LANDING_COPY = {
  brand: "SmoothScroll",
  version: "v1.36.0",
  nav: {
    ariaLabel: "Navegação principal da landing page",
    skipToContent: "Pular para o conteúdo principal",
    menuLabel: "Menu",
    closeLabel: "Fechar",
    drawerLeftMeta: "MOTOR 120–240 HZ",
    drawerRightMeta: "WINDOWS 10 / 11",
    links: [
      { href: "#laboratorio", label: "Laboratório" },
      { href: "#recursos", label: "Recursos" },
      { href: "#criador", label: "Criador & Pix" },
      { href: "#faq", label: "FAQ" },
    ],
    openApp: "Baixar para Windows",
    backToSite: "Ver Landing Page",
    buyCoffee: "Pagar um café",
  },
  hero: {
    index: "01",
    eyebrow: "Motor 120 Hz · Código Aberto · Windows",
    titlePrefix: "Rolagem sedosa no Windows,",
    titleAccent: "sem atrito.",
    subtitle:
      "Elimine os saltos travados da roda do mouse com curvas físicas de precisão a 120–240 Hz, perfis por aplicativo e zero telemetria.",
    primaryCta: "Baixar para Windows",
    secondaryCta: "Testar Física no Navegador",
    trustNote: "Windows 10 e 11 (64-bit) · Instalador direto (.exe · 5 MB) · Gratuito",
    scrollCueLabel: "Role para sentir a inércia",
    appsLabel: "Funciona com fluidez nos seus aplicativos favoritos",
    apps: [
      "Google Chrome",
      "VS Code",
      "Figma",
      "Notion",
      "Adobe Photoshop",
      "Windows Explorer",
      "Slack",
      "Discord",
    ],
  },
  manifesto: {
    index: "02",
    eyebrow: "Manifesto de Precisão",
    segments: [
      { text: "Cada volta da roda do mouse deveria parecer" },
      { text: "movimento contínuo,", accent: true },
      {
        text: "nunca saltos bruscos de linha em linha. O SmoothScroll traduz gestos mecânicos em",
      },
      { text: "fluidez de 120–240 Hz", accent: true },
      { text: "com inércia calibrada, respeito ao touchpad e" },
      { text: "zero atrito.", accent: true },
    ],
    metrics: [
      { value: "120–240 Hz", label: "Cadência sincronizada ao monitor" },
      { value: "0 ms", label: "Latência extra no Modo Jogo" },
      { value: "100% Local", label: "Sem nuvem, conta ou telemetria" },
    ],
  },
  lab: {
    index: "03",
    eyebrow: "Laboratório Interativo",
    title: "Sinta a curva de desaceleração em tempo real.",
    subtitle:
      "Alterne entre predefinições ou ajuste passo e duração nos controles abaixo para visualizar a física do motor SmoothScroll.",
    curveLabel: "Curva de easing ativa",
    durationLabel: "Duração da animação",
    stepLabel: "Tamanho do passo",
    msUnit: "ms",
    pxUnit: "px",
    openFullSettings: "Abrir painel completo de ajustes",
    sandbox: {
      eyebrow: "Teste Tátil Comparativo · Use a Roda do Mouse Aqui",
      simulateBtn: "Simular Impulso",
      nativeLabel: "Windows Padrão",
      nativeMeta: "Saltos secos · 3 linhas",
      smoothLabel: "SmoothScroll Ativo",
      smoothMeta: "Interpolação contínua",
      hint: "Passe o cursor sobre o comparador e gire a roda do mouse (ou clique em Simular Impulso).",
      sampleLines: [
        "01 · Captura bruta do entalhe mecânico (WM_MOUSEWHEEL)",
        "02 · Subdivisão temporal sincronizada ao VSync (120–240 Hz)",
        "03 · Curva de desaceleração progressiva sem perda de precisão",
        "04 · Preservação intacta dos gestos nativos do touchpad",
        "05 · Desativação instantânea em tela cheia (0 ms Modo Jogo)",
        "06 · Perfis independentes por aplicativo e monitor externo",
        "07 · Execução silenciosa em Rust nativo na bandeja do sistema",
        "08 · Zero telemetria, zero conta em nuvem, 100% código aberto",
      ],
    },
    presets: [
      {
        id: "default",
        label: "Padrão",
        mode: "CubicOut",
        durationMs: 220,
        stepPx: 144,
        ratio: 3,
      },
      {
        id: "mac",
        label: "Estilo Mac",
        mode: "ExponentialOut",
        durationMs: 360,
        stepPx: 120,
        ratio: 4.5,
      },
      {
        id: "gsap",
        label: "GSAP Editorial",
        mode: "QuinticOut",
        durationMs: 480,
        stepPx: 110,
        ratio: 4,
      },
      {
        id: "snappy",
        label: "Ágil",
        mode: "CubicOut",
        durationMs: 140,
        stepPx: 165,
        ratio: 2.5,
      },
      {
        id: "linear",
        label: "Linear",
        mode: "Linear",
        durationMs: 180,
        stepPx: 130,
        ratio: 1,
      },
    ] satisfies LandingPreset[],
  },
  features: {
    index: "04",
    eyebrow: "Arquitetura & Precisão",
    focusBadge: "EM FOCO",
    engineTag: "RUST · 120–240 HZ",
    stageWindowTitle: "SmoothScroll Engine · Telemetria",
    stageProgressLabel: "Sincronia de Rolagem",
    title: "Desenhado para desaparecer no seu fluxo de trabalho.",
    subtitle:
      "Escrito em Rust nativo para latência mínima e consumo irrisório de CPU — cada detalhe pensado para monitores de alta taxa de atualização.",
    items: [
      {
        index: "01",
        title: "Interpolação nativa a 120–240 Hz",
        description:
          "Sincronização precisa com a taxa de atualização do monitor, transformando cada entalhe físico da roda do mouse em movimento contínuo sem engasgos.",
        featured: true,
        stageMetric: "240 Hz · VSync",
        stageMode: "ExponentialOut",
        stageRatio: 4.5,
      },
      {
        index: "02",
        title: "Perfis por aplicativo e monitor",
        description:
          "Defina suavidade diferente para navegador, editor de código ou apps de design — e desative automaticamente onde preferir rolagem nativa.",
        stageMetric: "Perfis · Multi-App",
        stageMode: "CubicOut",
        stageRatio: 3,
      },
      {
        index: "03",
        title: "Roda horizontal e zoom suave",
        description:
          "Suavize rolagem lateral, remapeie Shift + roda e ganhe zoom fluido com Ctrl + roda no Figma, Photoshop e planilhas.",
        stageMetric: "2D + Zoom Fluido",
        stageMode: "QuinticOut",
        stageRatio: 4,
      },
      {
        index: "04",
        title: "Modo Jogo inteligente",
        description:
          "Detecta títulos em tela cheia automaticamente e pausa a interceptação para manter 0 ms de latência extra nas partidas.",
        stageMetric: "0.0 ms · Bypass",
        stageMode: "Linear",
        stageRatio: 1,
      },
      {
        index: "05",
        title: "Zero telemetria, 100% local",
        description:
          "Nenhuma coleta de dados, nenhuma conta obrigatória e backup instantâneo em JSON local para levar suas configurações para outra máquina.",
        stageMetric: "100% Local · JSON",
        stageMode: "CubicOut",
        stageRatio: 2.8,
      },
      {
        index: "06",
        title: "Código aberto e transparente",
        description:
          "Motor auditável, leve na bandeja do sistema e distribuído gratuitamente para toda a comunidade Windows.",
        stageMetric: "Rust · Open Source",
        stageMode: "ExponentialOut",
        stageRatio: 4.2,
      },
    ] satisfies LandingFeature[],
  },
  creator: {
    index: "05",
    eyebrow: "Projeto Independente",
    title: "Feito com cuidado artesanal no Brasil.",
    role: "Desenvolvedor independente · Criador do BRASIL █ ARTE",
    bio: "O SmoothScroll é desenvolvido de forma independente por Victor Cardoso à frente do estúdio BRASIL █ ARTE, com foco em performance nativa, tipografia limpa e ferramentas que tornam o dia a dia no computador mais agradável.",
    githubLabel: "GitHub",
    repoLabel: "Repositório",
    repoShort: "VictorCardosoOl/ScrollSuave",
    emailLabel: "Contato",
    copyEmail: "Copiar e-mail",
    emailCopied: "E-mail copiado!",
    pixTitle: "Pagar um café",
    pixTag: "PIX",
    pixDescription:
      "Se o SmoothScroll deixou seu dia mais fluido, apoie o projeto independente direto pela chave Pix abaixo:",
    pixKeyLabel: "Chave Pix · Celular",
    pixCopyKey: "Copiar chave Pix",
    pixShowQr: "Ver QR Code Pix",
    copied: "Copiado!",
    pixCopiedToast: "Chave Pix 11977440146 copiada!",
  },
  install: {
    index: "06",
    eyebrow: "Instalação & Dúvidas",
    title: "Instale em segundos via Winget.",
    command: "winget install SmoothScroll",
    copyCommandAria: "Copiar comando winget install SmoothScroll",
    copiedToast: "Comando winget copiado!",
    faqs: [
      {
        question: "O SmoothScroll funciona em monitores 144 Hz e 240 Hz?",
        answer:
          "Sim. O motor em Rust adapta o ritmo de quadros à taxa de atualização real do seu monitor, mantendo a animação estável em 60 Hz, 120 Hz, 144 Hz e 240 Hz.",
      },
      {
        question: "Interfere em jogos ou aplicativos de precisão?",
        answer:
          "Não. O Modo Jogo pausa automaticamente a suavização em jogos tela cheia e você pode criar regras personalizadas por aplicativo em segundos.",
      },
      {
        question: "Ele funciona com touchpad além do mouse?",
        answer:
          "Sim — o SmoothScroll detecta a origem do evento e mantém os gestos nativos do touchpad de precisão intactos enquanto suaviza apenas a roda do mouse.",
      },
      {
        question: "O aplicativo é realmente gratuito e sem anúncios?",
        answer:
          "Sim, 100% gratuito, código aberto e sem telemetria. Se quiser apoiar o desenvolvimento contínuo, basta pagar um café pelo Pix 11977440146.",
      },
    ] satisfies LandingFaqItem[],
  },
  finalCta: {
    title: "Deixe cada rolagem no seu Windows naturalmente fluida.",
    subtitle:
      "Baixe gratuitamente ou explore o painel interativo de configurações agora mesmo.",
    primaryCta: "Baixar SmoothScroll",
    secondaryCta: "Explorar Configurações",
    footnote: "Windows 10 & 11 (64-bit) · Sem telemetria · v1.36.0",
  },
  footer: {
    tagline: "Rolagem 120 Hz · Windows · Código Aberto",
    established: "WINDOWS · 120–240 HZ",
    colophon:
      "Motor de rolagem fluida desenvolvido de forma independente por Victor Cardoso, unindo física nativa em Rust, silêncio visual e zero telemetria.",
    openApp: "Painel do App",
    github: "GitHub",
    pix: "Apoiar via Pix",
    backToTop: "Voltar ao topo",
  },
} as const;
