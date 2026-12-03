# 프로젝트 카테고리 선택 화면

final result: passed

- Frame 1597882979.png와 Frame 1597882980.png의 1920×1080 시안을 브라우저의 BRANDING 및 REDESIGN 상태와 비교했다. 가운데 제목과 대괄호 안 작업물 수, 위아래 흐린 항목을 확인했다. 기존 고정 헤더와 양쪽 내비게이션, Hero 별빛 배경을 사용했다.
- Hero에서 내려갈 때 원석이 위로 빠지는 동안 카테고리가 숨겨져 있었다. 도착하면 BRANDING [3]이 나타났고 휠로 REDESIGN [2]으로 이동했다. REDESIGN을 클릭했을 때 원석 하강 뒤 중외제약부터 시작했다.
- 390×844에서 CLONE CODING과 작업물 수가 화면 안에 들어오고 방향키를 연속으로 눌러도 카테고리 화면이 중앙에 고정되는 것을 확인했다. CLONE CODING을 클릭하면 오렌지 카드가 열렸고, 헤더의 Project는 SWEATIE로 이동했다.
- 작업물 카테고리 윤곽선은 흰색 39%로 표시된다. 확인한 브라우저 화면에 콘솔 오류와 경고가 없었으며 빌드와 Sites 테스트 4개가 통과했다.

---

# Continuous background, persistent titles and visible back control — latest QA

final result: passed

This record supersedes earlier hover-title fading and the separate Branding background wall.

## Requested changes and evidence

- User issue captures: C:/Users/user/AppData/Local/Temp/codex-clipboard-4c041fdf-a8c6-44da-abba-9c6f4f9fd195.png and codex-clipboard-00bda57d-eae8-4f91-92c7-a17d121eb40e.png show the diagonal/vertical background boundary. codex-clipboard-61ddae6b-be40-49ab-a081-7ebd13b73873.png shows the missing hovered category name. codex-clipboard-04cc1d7c-c68d-4e67-8543-96f48fcf8bf8.png shows the absence of a visible back arrow.
- The finite background wall was removed completely. The category and Branding views now share one uninterrupted background color, grain and ceiling-light field. Their lighting positions follow the same camera turn. The list still travels on its real perpendicular CSS3D plane.
- Category titles remain visible at their original brightness and scale smoothly from 1 to 1.05; the underlying illustration/background still darkens by approximately 75%. No per-frame canvas repaint or React state update was added.
- A visible Phosphor left arrow immediately before BRANDING returns to the cube. It has a 32px desktop button and 44px mobile target, an accessible name and keyboard focus outline.
- Opening and closing both use a 1750ms quintic smootherstep, previously 1350ms. The temporary wide lens is based on horizontal field of view, so portrait transitions also keep both spatial anchors visible.

## Rendered verification

- Flow: #projects → native Branding Learn More → #branding → visible left-arrow button → #projects.
- Small in-app browser new tabs only. Desktop 1280 × 720 and mobile 390 × 844 CSS pixels. Browser screenshots are softened by the small hosted view in some desktop captures; the user screenshots are cropped at a different size, so comparisons target the reported edge and missing controls rather than exact pixel alignment.
- Captured opening at progress 0.2535, 0.5088 and 0.8432; no rectangular or diagonal backdrop boundary remains. Final desktop midpoint: progress 0.5454, FOV 69.771, duration 1750ms. Mobile midpoint: progress 0.5607, FOV 138.377; both outgoing cube and incoming list remain visible rather than an empty interval.
- Visible arrow click produced the reverse animation. At completion: roomView=categories, cameraYaw=0 and document overflow restored. #branding direct reload also exposes the visible back control.
- Branding mouse hover kept its title visible. Actual Tab navigation checked the other category controls; Clone coding &Tool design reached titleScale=1.05, imageScale=1.085 and angularSpeed=0. The two-line title stayed inside its face and Learn More remained usable.
- Mobile back target measured 44 × 44px. All three rows fit: content scrollHeight=clientHeight; horizontal overflow absent. Desktop back target measured 32 × 32px immediately before the label.
- Identity, meaningful content, no framework overlay, screenshots, interactions and inspected console error/warning logs passed.

## Evidence files

All evidence below is under C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/:

- branding-seamless-mid.png: final desktop midpoint.
- branding-seamless-0.png / branding-seamless-1.png / branding-seamless-2.png: early, middle and late opening frames.
- branding-seamless-mobile.png: mobile midpoint after responsive lens correction.
- branding-back-arrow.png / branding-back-mobile.png: visible back control.
- cube-title-hover.png / cube-two-line-hover.png: persistent hovered titles, including the two-line face.
- branding-polish-comparison.png: user-reported seam beside the corrected transition. Source is a cropped 1240 × 951 issue capture; rendered desktop is 1280 × 720, each downsampled without stretching.

## Checks and remaining limits

- npm run build: passed. npm run test:sites: 4/4 passed. git diff --check: passed. Existing large Three.js bundle advisory remains non-blocking.
- Source scan found no reduced-motion or matchMedia branch. All hover and transition effects run unconditionally under either motion preference; no system setting was changed.
- No actionable P0/P1/P2 findings remain. Existing page gutters, profile typography and photo, Hero lighting, cube finish, row previews and other category selection behavior were preserved.
- Physical touch hardware and other browser engines were not tested. Mobile button layout and mouse/keyboard activation were exercised; touch handling was source-reviewed.

---


# Branding room and 75% face hover — latest QA

final result: passed

## Source and rendered evidence

- Source: C:/Users/user/AppData/Local/Temp/codex-clipboard-b302d821-99ff-4091-9bfb-1eb4f7378031.png (734 × 414). Cube hover source: codex-clipboard-17b25cb6-a6d4-4ff1-9a7f-88e99f0d8dfe.png in the same directory.
- Preview: http://127.0.0.1:4173/#projects → Branding Learn More → #branding.
- Desktop: small in-app browser new tab, 1280 × 720 CSS pixels, devicePixelRatio 1. Mobile: 390 × 844. No full-screen browser or system motion setting was used.
- Desktop evidence: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/branding-preview.png. FUSELAB preview active, all photos loaded.
- Same-state comparison: outputs/branding-reference-comparison.png, source left and rendered page right. Rendered 1280 × 720 image normalized to 734 × 414; combined canvas 1468 × 414. Aspect ratios differ by less than 0.3%.
- Focused comparison: outputs/branding-detail-comparison.png. Equal 640 × 180 crops from the normalized full-view comparison show the title, Korean copy, tilted photo, separator glow and arrow without stretching the crops.
- Motion evidence: outputs/branding-transition.png, roomProgress 0.5729, camera yaw -0.89991 radians, FOV 68.890 degrees. The outgoing cube and perpendicular incoming wall are both visible; this is a perspective camera turn, not a flat slide.
- Mobile evidence: outputs/branding-mobile.png. Three rows fit within one screen, content scrollHeight equals clientHeight; no horizontal overflow. This screenshot precedes the final desktop separator glow intensity refinement; the layout and controls are unchanged.
- Cube hover evidence: outputs/cube-hover-dark75.png.

## Findings and iteration history

- [P2, fixed] Native focus on a projected cube button scrolled the CSS renderer internally by 50px and shifted the room upward. Changed its overflow to clip. Renderer scrollTop=0 and settled room top=0 after the fix.
- [P1, fixed] Browser hit testing failed for the room at exactly 90 degrees despite correct visual projection. The same portal-owned DOM is projected during motion and moved into a normal DOM layer at rest. Confirmed real mouse hover, row clicks, keyboard focus and image load state afterward; no duplicated UI.
- [P2, fixed] First-row rhythm was lower than the reference and the green separator was too faint. Reduced the list's upper gap and increased the soft glow; recaptured and compared the final full view and focused crop.
- [P1, fixed] The original narrow lens left a blank interval between the cube and the perpendicular wall. Temporarily widen the camera lens while turning, then restore 27.5 degrees. Extended the wall beyond the widened viewport and bounded its light falloff. The final motion screenshot shows both spatial anchors and no exposed top edge of the wall.
- No actionable P0/P1/P2 findings remain.

## Required fidelity surfaces

- Typography: Unbounded Variable provides the wide geometric project titles; existing Pretendard remains for body text and navigation. Size, hierarchy, weight and two-line descriptions were compared at normalized scale. The exact reference display font was not supplied; the close font match is a P3 refinement only.
- Layout: three full-width rows, circular arrows, photo centered near 64% of row width, matching card tilt and balanced vertical bands. Desktop header/page gutters intentionally remain 60px/120px; these user tokens take precedence over the screenshot's narrower apparent margins. Mobile gutters are 24px.
- Colors: existing near-black/white/lime tokens, subdued separators, center lime glow and filled lime active arrow. Cube face art is multiplied by 0.25 after the colorspace conversion, giving approximately 75% display-space darkening while preserving readable native button text.
- Imagery: individual generated monochrome photographs, including the right-facing athletic portrait matching the reference's art direction. No screenshot or whole-page image is used as UI. SWEATIE and EAT GO use coordinated supporting subjects; all three photos were inspected and loaded. Arrows use Phosphor Icons.
- Copy: BRANDING, SWEATIE, FUSELAB, EAT GO and the reference Korean description are present. PORTFOLIO header and its approved navigation remain. No implementation instructions appear in the page.

## Behavior and regression checks

- Branding Learn More changes #projects to #branding; camera settles at yaw -1.57080 with FOV 27.5. Duplicate input is disabled during the turn.
- FUSELAB native button click, SWEATIE mouse hover without click, and EAT GO selection each show the correct card, lime separator and arrow. All three images complete with nonzero natural dimensions.
- PROJECTS and Escape reverse the camera and restore document overflow. Browser Back returns from #branding to #projects. Direct #branding reload works. Home navigation is deferred until the spatial return completes.
- Actual Tab from CONTACT reaches Branding without moving the page: scrollY=2527, reveal progress=1. Enter opens the room. A direct automation press on an unfocused visually-hidden category control can scroll the test page; validation uses the real Tab path instead.
- Redesign selection retains #projects and its existing selection status; the other three destination href fields remain null. Brand project rows are previews only; project details were not requested.
- Page identity, nonblank content, no framework overlay, screenshot evidence, interaction proof and console health passed. Inspected warning/error logs are empty.
- Source scan found no prefers-reduced-motion, reducedMotion, reduced-motion or matchMedia branches. Animation preference values therefore share the same code path; system preference was not changed during QA.
- Existing portrait, profile fonts, Hero lighting, marquee, glass tablet transition and sequential profile fade were preserved.
- npm run build passed. npm run test:sites passed 4/4. git diff --check passed. The existing approximately 1MB Three.js bundle advisory is non-blocking. No new low-value tests were added.

Remaining test limits: physical touch hardware, other browser engines and motion-preference emulation were not tested. Mouse/keyboard behavior and responsive layout were tested in the small in-app browser; touch toggle behavior was source-reviewed. No deployment was performed.

---


# Surface lighting and Learn More — latest QA

final result: passed

## Reference and implementation

- User references: codex-clipboard-eb2c18cb-cb79-4dff-acce-ec6d9f6f1eab.png, codex-clipboard-e7948422-b1a2-4581-9af3-4956cb1920dd.png, codex-clipboard-6d850491-2865-4431-9c1e-3c84a9c4fb04.png in C:/Users/user/AppData/Local/Temp/.
- Button reference: C:/Users/user/Downloads/btn ref.mp4, 196 × 102 pixels, duration 3.867 seconds. Examined a full contact sheet and 16 frames over 0–0.65s. The motion is a rounded fill rising from the bottom with vertically exchanging text. The local video review helper was stopped afterward; the reference clip is not in the portfolio assets.
- Preview: http://127.0.0.1:4173/#home and #projects.

## Changes verified

- Removed the isolated left green spill and downward running reflection/streaks from Hero. Only the centered surface pool, contact shadow and ceiling light remain.
- Project floor light is now a thicker, softly rounded oval. Its position adapts to the responsive cube scale so it stays just beneath the cube on portrait screens.
- Reduced green illumination on the cube substantially: area light 2.4 → 0.15, green environment panel 1.4 → 0.12, indirect fill 0.025 → 0.0015. The joined rounded geometry and motion remain intact.
- Face hover fades out the category name, slightly dims the illustration, and reveals a centered outlined Learn More button. The illustration retains its subtle zoom. This supersedes the old green title-fill hover.
- Native HTML buttons use the same camera and cube transforms through CSS3DRenderer. Moving from canvas to the button keeps the face hovered and the cube paused. Hover/focus fills the pill from below and exchanges the text vertically in 500ms, using an inverted monochrome palette appropriate to the dark page.
- Touch behavior is implemented as first tap to reveal, next button tap to select; outside tap or scroll clears it. Physical touch hardware was not available, so this branch is source-reviewed rather than claimed as a hardware test.

## Browser verification

- Small in-app browser new tabs only, desktop 1280 × 720 and mobile 390 × 844.
- Page identity, meaningful content, no framework overlay, screenshot evidence, console health and interaction proof passed. No app warning/error in inspected logs.
- Desktop face-to-button hover: hovered=redesign, angularSpeed=0; button :hover remained true and the fill transform reached the identity matrix. Category text disappeared fully while the image stayed slightly darkened.
- Mouse click on Learn more about Redesign updated the existing selection/status to Redesign. Tab from CONTACT reached Branding; Enter on Learn more about Branding selected Branding. Real destination URLs remain null as previously requested, with no invented project pages.
- Mobile button measured about 126.8 × 45.7 CSS pixels. It stayed centered on the visible face, clicked successfully, and the cube still dragged without changing selection. Outside click cleared hovered and released dragging.
- Mobile endpoint scrollY=maxScroll=2962. Horizontal overflow absent: scrollWidth=clientWidth=375. All four cover textures loaded.
- Home navigation returned scrollY=0. The final Hero screenshot confirms no left light blob or vertical reflection trails.

## Evidence and checks

- Hero: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/hero-floor-light-preview.png.
- Button outline: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/project-learn-more-outline.png.
- Button filled hover: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/project-learn-more-hover.png.
- Mobile: C:/Users/user/Documents/Codex/2026-11-04/x20/work/project-learn-more-mobile.png.
- npm run build passed. npm run test:sites passed 4/4. The existing large bundle advisory remains non-blocking.
- Source scan contains no prefers-reduced-motion, reducedMotion, reduced-motion or matchMedia gating. Removed Hero spill/streak shader expressions are absent. No animation preference setting was changed.
- Existing full-color portrait, approved typography, desktop gutters and prior sequential fade transition were preserved.

Remaining limits: physical touch and other browser engines were not tested. Small in-app screenshot scaling can soften text. No blocking findings remain.

---

# Earlier implementation records

# Cube joins and floor reflection — latest QA

final result: passed

- Replaced open horizontal cap materials with the same opaque physical body finish as the four sides. The level camera keeps the flat top/bottom out of view; entrance float scales with reveal to preserve that framing.
- Removed painted face borders and shared the body color/material finish. Curved joins use smoothly increasing roughness and softer clearcoat so specular bands do not resemble separate rails. Geometry inspection found 528 shared boundary vertices with identical normals (maximum difference 0).
- Replaced the lower PointLight with a 10 × 8 RectAreaLight, expanded the green environment reflector to a horizontal 14 × 14 panel, and added soft indirect floor bounce based on local height shared across all six material groups. Rotation cannot collapse this lower fill into a single corner dot. Float height still modulates its strength.
- Rounded trim hit-testing resolves to the adjacent category, preserving whole-cube hover pause and click selection.
- Small in-app browser only, CSS viewports 1280 × 720 and 390 × 844. Checked Branding/Redesign, AI Creative/Clone coding&Tool design, and AI Creative straight-on. The lower light remains continuous in each inspected angle.
- Final desktop screenshot: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/cube-finish-preview.png. Mobile evidence: C:/Users/user/Documents/Codex/2026-11-04/x20/work/cube-finish-mobile.png.
- No blank page, framework overlay, console warning/error or horizontal overflow. Mobile scrollY=maxScroll=2962, progress=1 and all four images ready.
- Clicked the rounded lower trim: Clone coding&Tool design selected. Drag changed yaw from −4.02910 to −3.20666 while preserving selection; release confirmed dragging=false, hover continued to stop rotation and animate only the active face.
- npm run build passed; npm run test:sites passed 4/4. Existing large bundle advisory remains; no build failures.
- No motion-preference branch was introduced. Prior fade, typography, gutters, original portrait and category destination scope are unchanged.
- Physical touch devices and other browser engines were not tested. No outstanding blocking findings.

---

# Prior refinement records

# Profile fade and cube hover refinement — latest QA

final result: passed

This revision supersedes the folding transition and hover slowdown described in the historical category QA below.

## Changes verified

- About fades out in place during progress 0–0.18. The title/caption fade in during 0.18–0.34, so the two text-heavy sections do not overlap. The profile transform remains none; perspective, translation and rotation were removed from this transition. Title shrink/upward movement and cube growth remain as previously requested.
- Credential separators use independent 1px pseudo-elements with transparent endpoints and full center color at 12%–88%. Text and layout are unaffected.
- Replaced the flat face overlays with four materials applied directly to a RoundedBoxGeometry, radius 0.13, seven rounding segments. Removed the white LineSegments wireframe. A very low-contrast texture boundary and physical reflections distinguish faces.
- Each face has independent hover progress. GPU texture sampling scales only its illustration from 1 to 1.085 while the label fills with the shared lime accent from left to right. The static 1024px canvases are not repainted or uploaded on every animation frame.
- Hover pauses both yaw and floating at their current values. Leaving reverses illustration/text effects and resumes motion smoothly. Drag and selection work with rounded geometry material indices.

## Evidence and checks

- Environment: small Codex in-app browser new tabs only. CSS viewports 1280 × 720 and 390 × 844; no external/full-screen browser.
- Desktop default: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/category-rounded-preview.png.
- Desktop hover: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/category-hover-preview.png.
- Profile separators: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/profile-divider-preview.png.
- Mobile: C:/Users/user/Documents/Codex/2026-11-04/x20/work/category-rounded-mobile.png.
- Page identity, meaningful content, absence of framework overlays, screenshot inspection and console health passed. Final browser logs contain no errors or warnings.
- Branding hover: rotationY remained −0.81975 and floatHeight remained 0.03498 across observations; angularSpeed was exactly 0. Illustration scale reached 1.0849, while every other face remained at 1. Moving to Redesign animated it up and Branding back down independently.
- Pointer leave: hovered became empty, angular speed resumed toward −0.11 and illustration progress decayed toward 0.
- Mobile click selected Branding. Drag changed yaw from −0.75741 to 0.06502 without changing the selection. Release was confirmed with dragging=false.
- Mobile final arrival: scrollY=maxScroll=2962, progress=1, cubeReveal=1, assetsReady=4. No horizontal overflow: document scrollWidth=clientWidth=375.
- About navigation restores opacity=1 and transform=none. Reverse/forward navigation and the wheel-driven transition were exercised. The overlapping initial crossfade was then changed to sequential opacity intervals to remove ghosted text.
- Existing profile colors, portrait, typography, 60px/120px desktop gutters and category destination placeholders were preserved.
- npm run build: passed. npm run test:sites: 4/4 passed. Vite's large Three.js chunk advisory remains non-blocking.
- Source audit: no motion-preference queries or reduced-motion branches in authored source. OS preferences were not toggled; equality is established from the absence of preference-dependent branches.

Remaining limits: physical touch hardware and other browser engines were not tested. Small in-app captures may soften text. No remaining blocking findings.

---

# Historical category QA before this refinement

# Project Category — design and interaction QA

final result: passed

## Target and evidence

- Flow: About → profile folds upward → large centered category heading alone → heading shrinks upward while the cube grows → four-face rotation, hover, drag and selection.
- Reference: C:/Users/user/AppData/Local/Temp/codex-clipboard-b3078fdb-1328-4915-96db-59efbf3f6ee6.png, 514 × 288 pixels.
- Final implementation: http://127.0.0.1:4173/#projects.
- Desktop screenshot: C:/Users/user/Documents/Codex/2026-11-04/x20/outputs/category-preview.png, 1265 × 712 pixels from a 1280 × 720 CSS viewport.
- Full-view combined comparison: C:/Users/user/Documents/Codex/2026-11-04/x20/work/category-comparison.png. Reference left; final implementation right, normalized to 514 × 288 each. Native IAB capture/frame scaling is normalized rather than assuming screenshot pixels equal CSS pixels.
- Focused combined cube comparison: C:/Users/user/Documents/Codex/2026-11-04/x20/work/category-cube-comparison.png. Both actual image regions were enlarged for material, labels, edges and cover inspection.
- Title-only entrance: C:/Users/user/Documents/Codex/2026-11-04/x20/work/category-title-intro.png.
- Mobile final: C:/Users/user/Documents/Codex/2026-11-04/x20/work/category-mobile.png; CSS viewport 390 × 844, native capture 375 × 812.
- All browser actions used temporary small in-app browser tabs. No full-screen browser, external Chrome or standalone Playwright session was used.
- Captures show a fully revealed cube with Branding/Redesign visible. Rotation and reflections vary over time, so the source has no exact shared animation timestamp.

## Findings and comparison history

No outstanding P0/P1/P2 findings.

1. [P2, fixed] The first mobile floor pool stretched across almost the full screen. Scaled the pool, core, haze and reflection width by the responsive aspect ratio. The final mobile capture shows a centered oval pool and no horizontal overflow.
2. [P2, fixed] Early cube materials were too uniformly black; a broad test reflection then washed out the faces. Adjusted physical studio reflection panels into softer diagonal bands, kept dark material bases and lime lower-edge light. The final focused comparison shows readable labels, glossy dark surfaces and generated artwork on both visible faces.
3. [P2, fixed] Intermediate camera settings made the cube too narrow relative to the reference. Kept equal geometry dimensions and changed camera distance/FOV to preserve a roughly half-height cube with the reference's wider two-face composition. Final full-view comparison places the cube at approximately the same vertical extent and centered position.
4. Screenshot timing: the first saved capture preceded GPU upload of image textures. Re-captured only after assetsReady=4 and a subsequent rendered frame; final comparison includes the actual artwork. This was a capture issue, not a persistent missing-asset state.

## Required fidelity surfaces

- Fonts/typography: retained self-hosted Pretendard and the approved portfolio typography. Final heading is 52.48px at 1280px CSS width; the large entrance uses scale 1.62, then returns to scale 1. The caption remains a restrained one-line desktop description and wraps on mobile. Four face labels are rendered sharply into 1024px textures; the longest label uses two lines.
- Spacing/layout: shared desktop tokens remain header 60px / page 120px, explicitly overriding narrower reference margins. Header, heading, cube and floor light share the horizontal center. The cube occupies approximately half the desktop viewport height. Responsive cube scale fits portrait widths; no top/bottom caps are rendered. About's original portrait/text alignment and approved layout remain intact.
- Colors/tokens: near-black, white, muted gray and shared lime accent. The overhead white beam, glossy reflections and concentrated lime floor pool reproduce the reference mood. Pool brightness and cube lower light vary subtly with the float height.
- Image quality: four real generated transparent PNG assets are used, not CSS placeholder illustrations. Branding uses overlapping black/lime cards; Redesign uses dark chrome/lime browser imagery; AI Creative uses a chrome ribbon; Clone coding&Tool design uses editor/tool windows. All four decoded textures report ready. Source artwork was not supplied separately, so generated artwork follows the art direction rather than claiming identical source pixels.
- Copy/content: Project Category and the reference description are present. The four category names match the user's wording. Header remains PORTFOLIO as explicitly requested earlier, although the reference image contains SURDIO.LEE. No unsolicited destination page or modal was added.

## Browser checks

| Check | Result |
| --- | --- |
| Page identity | Correct local URL and portfolio document title |
| Meaningful content | Header, title, caption and four category controls present |
| Framework overlay | None |
| Console health | No app warnings/errors in final browser log |
| Screenshot evidence | Source/final full and focused comparisons opened together |
| Interaction proof | Hover, drag, click selection, keyboard selection and reverse navigation passed |
| Responsive layout | 1280 × 720 and 390 × 844 passed; 320 × 568 About also fits |
| Horizontal overflow | Absent at tested mobile and desktop widths |

## Interaction evidence

- At desktop end: scrollY=maxScroll=2527; category progress=1, cubeReveal=1, fold=1, headingScale=1, assetsReady=4. At mobile end: scrollY=maxScroll=2962 with the same completed state. There is no scroll interval after the final reveal.
- Title-only state: desktop scrollY=1737, progress=0.3904, fold=1, headingScale=1.62, cubeReveal=0. The heading/caption are alone in the center before cube growth starts.
- Profile fold sample: translateY about −49px, rotateX about 31°, opacity about 0.91 during the first folding phase. The complete profile then disappears before the cube is visible.
- Automatic yaw decreases at 0.11 radians/second. Hover approaches 0.0176 radians/second; observed 0.02034 after hover settling. Pointer-out restores normal speed smoothly.
- Final camera interaction: click selected Branding. Horizontal drag changed yaw from approximately −0.826 to −1.591 without changing selected=branding. Pointer release was confirmed with dragging=false; no accidental click occurred on drag.
- Keyboard: Tab from CONTACT reaches Branding; Enter selects it and updates aria-pressed plus the live status. Focusing a category rotates that face toward the viewer.
- Home navigation returned scrollY=0 and restored the floating tablet; About navigation restored progress=0 for the category transition, profile inner transform=none and full profile layout. About destination was 1231 at desktop width. At 320 × 568, profile skills end at approximately y=535.6 within the viewport.
- Deep #projects reload resolves the responsive geometry and reaches the exact endpoint. In-page About/Projects links use explicit smooth scrolling through the same transition.
- Touch vertical scrolling is preserved by touch-action:pan-y and horizontal gesture detection. Physical touch hardware was not available for interaction testing.

## Validation and implementation checklist

- npm run build: passed. Vite reports its existing large Three.js bundle advisory; no build error.
- npm run test:sites: 4/4 passed, including static assets and prepared build output.
- git diff --check: passed before final documentation update; rechecked during final handoff.
- Authored source scan: no prefers-reduced-motion, reducedMotion, reduced-motion or matchMedia branches. OS preference was not toggled; identical animation behavior is supported by the absence of preference-dependent code, not claimed as an interactive OS test.
- Existing full-color transparent profile image and typography preserved.
- Category destinations intentionally remain null until the next requested sections exist.
- No deployment performed.

## Follow-up polish and test limits

- [P3] The generated cover subjects, exact card perspective, optical edge softness and reflection pattern differ slightly from the supplied flattened artwork. Real reflections and rotation are dynamic.
- Small in-app captures may soften text when normalized; the app uses live HTML type and high-resolution image textures.
- Other browser engines and physical touch devices were not tested.
- WORK, CONTACT and the category destination pages remain future work as requested.

## Responsive portfolio

final result: passed

- Compared the attached open-menu reference with the 1280 × 800 menu in a single browser review. The generated violet planet occupies the left pane. The navigation and contact links sit in the right pane, with the diamond cropped at the lower corner. At 375 × 667 the artwork and menu stack in a single column. The original artwork, stone position, fonts, and icons are adapted to the portfolio.
- At 1280px, the menu opens and Escape returns focus to the toggle. At 1281px, the open dialog closes and the existing inline links return. At 375px, tapping Profile or Project closes the menu and reaches the selected section.
- On the ordinary local page, menu → Project → Branding showed the textured obsidian at 375 × 667. WebGL was live, and the water canvas was ready. The responsive photo group measured 0.65 opacity with the original overlay gradient. Period, Unit, and Tools appeared below the project actions while the description was hidden. At 768, 1440, and 1920px, the photo group was fully opaque and the description was visible.
- At 375 × 667 and 410 × 943, the profile was centered in the space below the header. Both layout row gaps measured 36px, and the portrait and contact list bottoms matched. The last pass checked 375 × 560 after reducing outer padding and aligning the Award and License contents to their row starts. The profile fit the viewport and both first record rows began at the same height. The 1024 × 768 profile also fit without horizontal or vertical overflow.
- Verified using responsive viewport sizes in the Codex in-app browser. Physical-device rendering and the original black silhouette were not reproduced. The build and four Sites tests passed. No browser errors or warnings appeared in the final project flow.
