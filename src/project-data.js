const brandingCover = { image: 'images/categories/branding-portrait.png', tone: 'monochrome' };
const redesignCover = { image: 'images/categories/redesign-building.png', tone: 'blue' };
const vibeCover = { image: 'images/projects/3Droom-bg-img.png' };
const fuselabBackground = { image: 'images/projects/fuselab-bg-img.png', photoPosition: '88% 53%' };

const showFuselab = false;

export const projectCategories = [
  {
    name: 'BRANDING',
    cover: brandingCover,
    projects: [
      {
        name: 'SWEATIE',
        image: 'images/projects/SWEATIE-bg.img.png',
        photoPosition: '75% 30%',
        mark: 'images/detail/sweatie-mark.png',
        tagline: 'Beyond the run, Grow with joy.',
        metadata: {
          Period: '2025. 06 - 2025. 09',
          Unit: 'Team · 2 members',
          Tools: 'Figma / Ps / Ai / Pr / Blender / HTML / CSS / JS',
        },
        description: 'SWEATIE는 런닝을 통해 함께 성장하고\n즐거움을 나누는 반응형 런닝 커뮤니티 플랫폼입니다.',
        urls: [['Process View', 'https://r00neyj.github.io/sweatie_process_page/'], ['Web View', 'https://r00neyj.github.io/Sweatie_Brand_Web/']],
      },
      {
        name: 'EAT-GO',
        image: 'images/projects/eatgo-bg.img.png',
        photoPosition: '86% 100%',
        mark: 'images/detail/eatgo-mark.png',
        tagline: 'Craft Your Healthy Diet.',
        metadata: {
          Period: '2025. 09 - 2025. 11',
          Unit: 'Team · 3 members',
          Tools: 'Figma / Ps / Ai / HTML / CSS / JS',
        },
        description: 'EATGO는 자동화 식단 기록 시스템을 기반으로\n식단관리에 도움을 주는 다이어트 보조 모바일 애플리케이션입니다.',
        urls: [['Process View', 'https://r00neyj.github.io/Eatgo_Process/']],
      },
      ...(showFuselab ? [{
        name: 'fuse.lab',
        ...fuselabBackground,
        tagline: 'Ideas into working products.',
        unitQualifier: '(Leader)',
        metadata: {
          Period: '2026. 10 - 2026. 12',
          Unit: 'Team · 3 members',
          Tools: 'HTML / CSS / JS / PHP / GSAP / Three.js',
        },
        description: 'fuse.lab은 기획, 디자인, 개발의 과정을 하나의 팀에서\n유기적으로 연결하여 아이디어를 실현하는 에이전시 플랫폼입니다.',
        urls: [['Web View', 'https://fuselab.mycafe24.com/']],
      }] : []),
    ],
  },
  {
    name: 'REDESIGN',
    cover: redesignCover,
    projects: [
      {
        name: 'JW중외제약',
        image: 'images/projects/jw-bg.img.png',
        photoPosition: '62% 60%',
        mark: 'images/detail/jw-mark.png',
        tagline: 'Innovation for Better Tomorrow.',
        metadata: {
          Period: '2026. 08 - 2026. 10',
          Unit: 'Personal',
          Tools: 'Figma / Ps / HTML / CSS / JS',
        },
        description: 'JW중외제약의 기업 정보를 명확하게 전달하고\n접근성을 개선한 반응형 웹사이트 리디자인 프로젝트입니다.',
        urls: [
          // ['Process View', 'https://lee-geon-gyu.github.io/JW_Redesign_Process/'],
          ['Web View', 'https://lee-geon-gyu.github.io/JW_Redesign/'],
        ],
      },
      {
        name: 'CJ올리브영',
        image: 'images/projects/oliveyoung-bg.img.png',
        photoPosition: '66% 80%',
        mark: 'images/detail/oliveyoung-mark.png',
        tagline: 'Today’s Beauty, Everyday Radiance.',
        metadata: {
          Period: '2025. 11 - 2026. 01',
          Unit: 'Personal',
          Tools: 'Figma / Ps / HTML / CSS / JS',
        },
        description: 'CJ올리브영의 브랜드 감성과 제품 경험을\n재해석한 반응형 웹사이트 리디자인 프로젝트입니다.',
        urls: [
          // ['Process View', 'https://lee-geon-gyu.github.io/OY_Redesign_Process/'],
          ['Web View', 'https://lee-geon-gyu.github.io/OY_Redesign/'],
        ],
      },
    ],
  },
  {
    name: 'VIBE CODING',
    cover: vibeCover,
    projects: [
      {
        name: 'BEYOND THE FRAME',
        titleStyle: 'italic',
        titleFontSize: 'clamp(28px, min(8vw, 12svh), 136px)',
        image: vibeCover.image,
        photoPosition: '63% 56%',
        tagline: 'A Portfolio Beyond the Screen.',
        metadata: {
          Period: '2026. 08 - 2026. 10',
          Unit: 'Personal',
          Tools: 'Codex(GPT) / Blender / React(JavaScript) / Three.js / GLSL / Python / Web Audio API',
        },
        description: '스크롤을 넘어 직접 걸으며 발견하는 포트폴리오,\n디자인과 인터랙션을 하나로 연결한 3D 인터랙티브 갤러리입니다.',
        urls: [['Web View', 'https://lee-geon-gyu.github.io/3D-Room/']],
      },
      {
        name: 'DIVE',
        image: 'images/projects/dive-bg.img.png',
        photoPosition: '75% 82%',
        mark: 'images/detail/dive-mark.png',
        tagline: 'Journey to Inspiration.',
        metadata: {
          Period: '2026. 06 - 2026. 08',
          Unit: 'Personal',
          Tools: 'Codex(GPT) / Figma / React(TypeScript) / React Router / GSAP / Three.js / Tailwind CSS',
        },
        description: 'DIVE는 정보를 더 깊이 탐색하고 한눈에 확인하는\n반응형 퍼블리싱 & 디자인 가이드 웹 플랫폼입니다.',
        urls: [['Web View', 'https://lee-geon-gyu.github.io/DIVE_Web_React_Ts/']],
      },
    ],
  },
  {
    name: 'CLONE CODING',
    cover: redesignCover,
    projects: [
      {
        name: 'E1 오렌지 카드',
        image: 'images/projects/OrangeCard-bg-img.png',
        photoPosition: '84% 100%',
        mark: 'images/detail/orange-card-mark.png',
        tagline: 'Recreating the Original.',
        metadata: {
          Period: '2025. 05 - 2025. 06',
          Unit: 'Personal',
          Tools: 'HTML / CSS / JS',
        },
        description: 'E1오렌지카드 웹사이트의 레이아웃과\n인터랙션을 분석하고 구현한 클론 코딩 프로젝트입니다.',
        urls: [['Web View', 'https://lee-geon-gyu.github.io/OC_Clone_Coding/']],
      },
    ],
  },
  {
    name: 'ART WORK',
    cover: fuselabBackground,
    projects: [
      {
        name: 'POSTER',
        image: 'images/projects/Poster-bg-img.png',
        photoPosition: '86% 50%',
        titleStyle: 'italic',
        tagline: 'A Campaign for a Smoke-Free Life.',
        metadata: {
          Period: '2025. 10 - 2025. 11',
          Unit: 'Personal',
          Tools: 'Adobe Photoshop',
        },
        description: '금연을 위한 캠페인 포스터입니다.\n담배를 찾는 순간, 정말 필요한 건 도움의 손길이 아닐까요?',
        urls: [['Design View', `${new URL('./assets/artwork/anti-smoking-poster.pdf', import.meta.url).href}#zoom=170,290,85`]],
      },
      {
        name: 'INFOGRAPHIC',
        image: 'images/projects/Infographic-bg-img.png',
        titleStyle: 'italic',
        tagline: 'Revealing the Harms of Tobacco.',
        metadata: {
          Period: '2025. 11 - 2025. 12',
          Unit: 'Personal',
          Tools: 'Adobe Illustrator',
        },
        description: '담배의 유해 성분과 간접흡연 위험을 한눈에 정리하고,\n금연 후 변화와 실천 방법을 지표와 차트로 안내합니다.',
        urls: [['Design View', `${new URL('./assets/artwork/anti-smoking-infographic.pdf', import.meta.url).href}#zoom=75,160,0`]],
      },
    ],
  },
  { name: 'RASTER', cover: brandingCover, projects: [] },
  { name: 'VECTOR', cover: redesignCover, projects: [] },
];

export const projectWorks = projectCategories.flatMap(({ projects }, categoryIndex) => (
  projects.map((project, projectIndex) => ({ categoryIndex, projectIndex, project }))
));

export const projectCategoryOptions = projectCategories.flatMap(({ name, projects }, categoryIndex) => (
  projects.length ? [{
    name,
    categoryIndex,
    count: projects.length,
    firstWorkIndex: projectWorks.findIndex((work) => work.categoryIndex === categoryIndex),
  }] : []
));
