# 요셉의 들과 마을을 어떻게 연결할까

## 가장 먼저 살릴 경험

야곱에게 옷을 받는 아이의 손, 꿈의 이삭, 형들이 일하는 들을 차례로 본다. 다음 날은 같은 들에서도 짐승이 귀를 돌리는 소리나 빵을 굽는 연기가 길을 고르게 한다. 굳이 따라가지 않아도 이야기는 이어진다. 관찰하고 돌아오면 수첩에 장소가 남고, 장작불에 올릴 음식의 선택이 늘어난다.

이 문서는 개발자 설명과 실제 게임에서 관찰한 문제를 구분해 적은 설계 노트다. 아래의 적용과 시험은 이 게임을 위한 판단이다. 원작의 지도나 등장인물, 연출 장면, 자산은 쓰지 않는다. 성경 인물의 말과 장절, 프롤로그의 순서, 원래의 색과 빛은 유지한다.

## 자유와 이야기

| 살펴본 자료 | 요셉 편에서 확인한 점 | 적용 및 시험 기준 |
|---|---|---|
| 닌텐도는 높은 곳에서 다음 목적지를 찾고 직접 이동 경로를 고르게 한다. [야생의 숨결 탐험 소개](https://zelda.nintendo.com/features/) | 지도에는 정보가 많지만 들에서 방향을 정할 때는 작은 글씨와 길 안내에 기대게 된다. | 멀리서 보이는 실루엣, 가까이서 들리는 소리, 현장에서 직접 하는 일을 연결한다. 능선 뒤의 목표가 벽 너머로 들키지 않아야 한다. |
| 록스타의 롭 넬슨은 황야에서 혼자 지낼 자유와 야영지 안팎의 관계를 함께 설명한다. [인터뷰](https://gamesbeat.com/red-dead-redemption-a-deep-dive-into-rockstars-game-design/) · [야영지와 사람](https://gamesbeat.com/red-dead-redemption-a-deep-dive-into-rockstars-game-design/3/) | 낮에 일했던 형제가 꿈으로 들어가자 밤 생활 동작이 겹쳤다. 마을에서는 문 안팎과 집주인의 허락이 별개였다. | 장면이 맡은 배우를 생활 동작에서 잠시 빼고 다음 동작까지 잇는다. 문 앞을 떠나거나 밤에 다시 찾아와도 주민의 사생활을 지킨다. |
| 스스로 궁금해서 떠나는 탐험을 설계한 개발자 발표. [모비우스 디지털 GDC 발표 소개](https://www.gdcvault.com/play/1027008) | 꿈에서 주요 행동을 마치면 다른 길을 살필 틈이 적었다. | 본래 목표를 건드리지 않고 옆길로 돌아 별자리를 걷거나 물에 꽃을 피운다. 건너뛰기와 재방문도 같은 세이브에서 시험한다. |

## 손, 눈, 귀에 전달되는 신호

| 영역과 출처 | 설계 판단과 확인할 장면 |
|---|---|
| 보행과 승마. [록스타의 말 제작 발표](https://media.gdcvault.com/GDC+2021/making_horses_gdc2021.pdf) · [야생의 숨결의 말 개발자](https://www.nintendo.co.jp/jobs/keyword/40.html) | 걷기와 달리기의 주기를 잇는 코드가 이미 있다. 가속과 감속 중 방향 전환을 막지 않는다. 눈앞에 비켜갈 폭이 보일 때만 고삐를 살짝 돕고, 넓은 벽이나 모퉁이 뒤를 미리 돌아가지 않는다. 좁은 길과 급반전, 정지 후 재출발을 따로 시험한다. |
| 자세 전환. [유비소프트 라 포르주의 동작 연결 연구](https://www.ubisoft.com/en-us/studio/laforge/news/6xXL85Q3bF2vEj76xmnmIu/introducing-learned-motion-matching) | 이전 자세와 다음 진행 방향이 함께 맞아야 한다. 이 게임은 관절 각도와 손의 목표점을 직접 계산한다. 물건이 한쪽 손에서 다른 손으로 넘어가는 중간과, 건너뛴 직후에 남는 동작을 살핀다. |
| 시야와 타격. [여러 제작진의 카메라·소리·동작 분석](https://blog.playstation.com/2022/10/04/game-developers-explain-what-makes-god-of-war-2018s-combat-tick/) | 달릴 때는 앞이 보여야 하고, 천천히 볼 때는 대상이 보여야 한다. 좁은 집 안에서 벽을 통과하는지와 관찰 중 조준·몸 낮추기·취소 입력이 충돌하는지 본다. 소리와 손동작은 물건에 닿는 순간을 따른다. |
| 소리. [게릴라 게임즈 오디오 팀 인터뷰](https://blog.playstation.com/archive/2017/08/31/how-guerrilla-games-created-horizon-zero-dawns-remarkable-3d-audio-and-sound/) | 짐승의 상태와 움직임에서 소리가 나도록 한다. 떨어져 있거나 화면 밖이어도 방향을 가늠할 수 있고, 무음에서도 풀·먼지·자세로 같은 상황을 읽을 수 있어야 한다. |
| 조작과 가독성. [닌텐도 UI 디자이너](https://www.nintendo.co.jp/jobs/keyword/150.html) · [Xbox 글자 표시](https://learn.microsoft.com/en-gb/xbox/accessibility/xbox-accessibility-guidelines/101) · [조절 가능한 어려움](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/108) | 작게 늘어놓은 단추를 모두 외우게 하지 않는다. 동시에 두 손가락을 고정할 필요가 없는 동작, 화면에서 바로 보이는 취소, 멈췄다가 돌아와도 남지 않는 눌림 상태를 확인한다. 필수 이야기 길은 새 조작을 몰라도 통과할 수 있게 둔다. |

## 생태, 일, 음식

- 닌텐도는 기후가 불과 장비, 이동과 음식 선택에 미치는 영향을 설명한다. [환경과 생존 소개](https://www.nintendo.com/en-gb/News/2016/June/Nintendo-gives-players-unprecedented-freedom-of-adventure-in-The-Legend-of-Zelda-Breath-of-the-Wild-1113442.html) 서커 펀치는 바람을 잎과 입자, 풍경 전체가 공유하는 원리로 썼다. [효과 제작기](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) 요셉 편의 풀과 냄새는 이미 바람을 따른다. 같은 바람을 읽으면 접근 방향과 불가에서 할 일을 정할 수 있도록 한다.
- 사냥감이 주변 환경과 어떻게 관계를 맺는지 보고 계획을 세운다. [캡콤의 생태계 소개](https://blog.playstation.com/2017/06/13/monster-hunter-world-journeys-to-ps4-early-2018/) 기록은 직접 본 위치와 시각에서 멈춘다. 뒤늦게 찾아가는 길에 동물이 떠났을 수도 있다. 보이지 않는 동물의 현재 위치는 알려 주지 않는다.
- 음식, 일, 주민의 소지품이 마을의 생활방식을 말해 준다. [게릴라의 마을 제작기](https://blog.playstation.com/2021/11/22/horizon-forbidden-west-an-authentic-world/) 일터에서 만져 본 그릇을 요리 장면에서 가깝게 본다. 식재료를 꺼냈다가 그만둔 경우, 직접 요리한 경우, 빠르게 마친 경우의 주머니를 각각 비교한다.
- 기기별로 선명도와 처리량을 비교한다. [WebGL 개발 지침](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) 털과 잎은 거리에 따라 단계를 나누고, 시야 안의 양이 한 마리일 때와 무리일 때를 모두 검사한다. [서비스 워커 갱신](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)에서는 새로 시작한 경우와 기존 저장에서 돌아온 경우를 분리한다.

## 동물의 몸과 디딤

[GBIF 관찰 기록 API](https://techdocs.gbif.org/en/openapi/v1/occurrence)에서 종별로 검색하고, 관찰과 사진 양쪽의 이용조건을 따로 보았다. [iNaturalist Open Data](https://github.com/inaturalist/inaturalist-open-data)의 CC0 자료 중 눈으로 실루엣을 읽을 수 있는 사진과 이 게임을 같은 방향에서 본 장면을 비교했다. 자료의 종명은 모양을 비교할 기준이다. 게임의 동물을 정확한 아종으로 동정하거나 당시의 분포를 추정한 것은 아니다. 사진을 모델의 재질로 쓰지 않는다.

- [FAO의 아와시 양 자료](https://www.fao.org/4/p8550e/P8550E01.htm)에서 본 둥근 옆구리와 길게 내려오는 귀, 짧은 얼굴털을 살렸다. 원래의 밝은 양털과 얼룩 변종을 남겼다. [눈과 생활 방식 연구](https://pmc.ncbi.nlm.nih.gov/articles/PMC4643806/)를 바탕으로 말과 양의 동공을 가로로, 작은 고양이의 동공을 세로로 잡았다. 머리 쪽의 털은 눈을 덮지 않게 줄였다.
- 개과, 표범, 치타는 발과 허리의 비율을 따로 정했다. 표범의 불규칙한 고리와 치타의 점을 몸 위에 그려 뛰거나 고개를 숙여도 무늬가 따라 움직인다. [줄무늬하이에나](https://animaldiversity.org/accounts/Hyaena_hyaena/)는 어깨보다 엉덩이가 낮고 다리 쪽에서는 줄의 방향이 달라진다. 사진 표본이 부실했던 [들나귀](https://nationalzoo.si.edu/animals/persian-onager)와 [개코원숭이](https://animaldiversity.org/accounts/Papio_hamadryas/)는 별도의 동물학 자료도 사용했다.
- [몬태나주립대의 말 보행 설명](https://animalrangeextension.montana.edu/equine/locomotion.html)을 참고해 평보는 왼쪽 뒷발부터 같은 쪽 앞발을 거쳐 반대쪽으로, 속보는 대각선 쌍으로 딛는다. 그 순간을 발굽 소리와 공유한다. 내리막에서는 발을 디딜 위치의 지면을 다시 잰다. 풀을 뜯는 동안 턱은 고개와 따로 움직인다.
- `node tests/animals.cjs`는 실제 스크립트 순서로 관절 변환을 계산한다. 46종에서 숫자 오류와 움직임을 살피고, 33종의 눈꺼풀과 턱, 세 탈것의 평지 및 ±14% 직선 경사에서 디딤 순서와 접지점의 이동을 측정한다. 발굽 밑면 전체가 아닌 발뼈의 기준점이며 급회전·가속 중의 측정과도 구분한다. `node tests/fleece.cjs`는 양털과 짧은 털을 포함한 31종과 3가지 변형의 털 재생성, 인덱스, 뼈 가중치 및 눈·뿔·마구에 털이 섞이는지 검사한다.


- [코넬 조류연구소의 깃 구조](https://academy.allaboutbirds.org/feathers-article/)와 [자고새](https://www.allaboutbirds.org/guide/Chukar/id), [비둘기](https://www.allaboutbirds.org/guide/Rock_Pigeon/id)를 참고했다. 접은 날개는 가슴선을 따라 덮깃이 겹치고, 날면 긴 날깃이 손목의 회전을 따라 펼쳐진다. 날갯짓을 멈추고 활강할 때도 직전 각도에서 이어진다. [홍학](https://animals.sandiegozoo.org/animals/flamingo)의 한 다리 휴식, [타조](https://animals.sandiegozoo.org/animals/ostrich)의 두 발가락, [거북이의 등딱지](https://animals.sandiegozoo.org/animals/turtle-and-tortoise)를 각각 비교했다.

## 도성의 새벽과 빵마당

- [메트로폴리탄 미술관 Open Access](https://metmuseum.github.io/)의 [제빵소와 양조장 모형](https://www.metmuseum.org/art/collection/search/544258)에서 일꾼 21cm에 마당 73 × 55cm라는 비율을 얻었다. 게임의 일꾼 키 1.65m에 맞추면 약 5.74 × 4.32m가 된다. 화덕 두 기와 원뿔빵 바구니, 가루를 내는 자리, 치댈 여백을 두었다. [뚜껑 있는 바구니](https://www.metmuseum.org/art/collection/search/556720)와 [두 번째 바구니](https://www.metmuseum.org/art/collection/search/545739)의 치수로 작은 소품을 만들었다.
- [클리블랜드 미술관 공개 API](https://www.clevelandart.org/open-access-api)에서 [물항아리](https://www.clevelandart.org/art/1915.61), [주구가 달린 그릇](https://www.clevelandart.org/art/1915.49), [저장 항아리](https://www.clevelandart.org/art/1920.1985), [배 그림 항아리](https://www.clevelandart.org/art/1914.639)의 높이·지름·입구 폭을 읽었다. 굽과 몸통의 곡선, 장식, 색은 기존 그림체에 맞춰 그렸다. 시대가 다른 자료도 있어 고증의 범위는 형태와 비율에 한정한다.
- `python3 tools/collection.py`로 CC0 및 퍼블릭 도메인 여부와 단위를 확인하고 필요한 숫자만 `js/collection.js`로 옮긴다. 게임은 네트워크 연결이나 API 키 없이 이 자료를 쓴다. 소장품 이미지는 배포하지 않는다.
- 이네트가 새벽과 오후에 빵을 치대며 의뢰 중에도 마당 안에서 만날 수 있다. `l_axe`의 목적지는 화덕 앞 햇볕이 드는 곳으로 옮겼다. 바깥에서 낮은 담을 사이에 두고 조리할 수 없게 했다.

## 들에서 바라보고 따라가기

- [와선과 매컴의 말 주의 단서 연구](https://pmc.ncbi.nlm.nih.gov/articles/PMC4123162/)에서 말은 다른 말의 머리가 향한 쪽을 이용하며 눈이나 귀가 가려지면 선택에 차이가 나타났다. 게임에서는 귀와 고개가 향하는 쪽을 플레이어도 읽을 수 있게 연출했다. 다른 종으로 확장한 움직임, 접근 거리와 반응 시간은 게임을 위해 정했다.
- 작은 지도를 길게 누르거나 Z로 시선을 당긴다. 기록할 때 화면에 실제로 그린 짐승의 몸통이나 머리까지 언덕과 벽이 가리지 않는지 확인한다. 안개, 모래, 비, 밤은 식별 거리를 줄인다. 수첩에 남긴 삽화는 게임에서 움직이는 모델을 종이에 옮긴 그림이다. 지도에는 흔적의 위치와 마지막 관찰 지점을 따로 남긴다.
- 고개를 숙인 짐승은 시야가 낮다. 모래, 돌, 풀과 이동 속도가 발소리를 바꾸고 벽 너머에서는 소리가 약해진다. 앞서 놀란 개체의 방향을 다른 개체가 살핀 뒤 몸을 돌린다. 모이고 달아나는 동작은 게임 시간에 맞춘다.
- `tests/vigilance.py`는 같은 거리에서 벽과 언덕, 살금살금 걷기, 질주를 각각 시험한다. `tests/fieldnotes.py`는 작은 지도 누르기와 길게 누르기, 두 손가락 확대, 가림, 관찰, 발자국, 지도, 저장 후 다시 불러오기를 검사한다.

## 양에게 손이 닿는 순간

- 처음에는 짧은 털을 촘촘히 뿌리는 데 집중했다. 멀리 물러나니 등과 가슴의 윤곽선이 작은 몸을 그대로 따라가서 갓 깎은 양처럼 보였다. [실제 양의 윤곽과 목 주변](https://www.inaturalist.org/photos/736862473)과 나란히 두고 등, 목 아래, 앞가슴, 옆구리의 양털 덩어리부터 다시 빚었다. 귀, 눈가와 다리 아래쪽에는 짧은 털만 남겼다.
- [FAO의 아와시 양모 자료](https://www.fao.org/4/aj003e/AJ003E09.htm)에 인용된 두 무리의 열두 달 자란 양털 다발 길이는 평균 13.75cm와 10.05cm다. 다발의 길이와 몸 밖으로 부푸는 두께는 다르다. 게임에서는 다리와 얼굴이 가려지지 않게 굽은 털을 겹쳤다. 한 마리 가까이에서는 잔털, 멀리서는 등과 옆구리의 굴곡이 먼저 읽히게 했다.
- 쓰다듬으면 요셉이 어깨 쪽으로 발을 옮긴다. 손의 목표는 그 프레임에 실제로 변형한 몸 표면에서 구한다. 새끼에게는 무릎을 더 굽힌다. 어른 양의 털을 깎으면 해당 개체의 기록에 상태가 남는다. 물과 먹이가 충분한 날을 두 번 지나면 다시 복실해진다. 이 기간은 게임 시간에 맞췄다.
- 고센에서 재회한 뒤에는 기존 양과 염소를 지킨다. 오래된 가족 우리에 비어 있는 첫 기록만 채운다. 사용자가 지은 우리는 이름이 같아도 바꾸지 않는다. 염소가 모두 다른 곳으로 옮겨졌다면 건초대에 남은 털로도 부탁을 마칠 수 있다.

## 건너뛰지 않고 걷기

- [데이비드 볼로의 GDC 발표](https://media.gdcvault.com/gdc2018/presentations/bollo_david_inertialization_high_performance.pdf)와 [애니메이션 전환 참고 문서](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-blend-nodes-in-unreal-engine)를 읽고, 제스처를 취소하는 첫 프레임에서도 직전 자세와 속도를 얼마나 이어받는지 살폈다. 이 게임의 해법은 WebGL에 맞춰 직접 만들었다. 손을 뻗고 고개를 돌리는 계산이 끝난 뒤 직전에 보인 방향에서 가장 가까운 회전으로 이어 준다.
- 방향을 꺾어 곡식에 다가설 때 보폭이 갑자기 늘어나면 무릎도 한 프레임에 펴졌다. 접근 속도에 걸어오던 속도를 반영하고, 보폭이 바뀌는 동안 발의 궤적과 걸음 주기가 같은 길이를 쓰도록 했다. 초당 60프레임으로 같은 도입부를 걸으며 기록한 발목의 최고 상대 속도는 약 9.25m/s에서 6.39m/s가 됐다. 상체를 포함한 전체가 실제로 이동한 속도와 구분한 값이다.
- 같은 장소에서는 배우가 다음 위치까지 걸어가고 낯선 장소나 다음 날로 옮겨 갈 때는 암전한다. 개인 집에서 저장한 뒤에는 첫 화면 전에 주민에게 문 옆 자리를 내어 준다. 테스트는 건넛집에서 다시 시작할 때 거리에 있던 주민이 요셉을 밀어내지 않는지 살핀다.
- [브라우저 오디오 시작 조건](https://developer.chrome.com/blog/autoplay/)과 [Web Audio 권장 방식](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)을 따라 음원 준비와 첫 소리 재생을 나눴다. 첫 입력 전에는 음을 내지 않는다. [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API)에서 표준 버튼과 두 스틱을 읽고, 방향키와 화면 조작에도 같은 행동을 연결했다.

## 다시 확인할 장면

- 새 게임에서 꿈을 끝까지 걷고 옷을 건네는 손과 형들의 머리 높이를 본다. 두 번째 꿈 이후 아침에는 바로 움직일 수 있다. 거점 안내 장면은 메뉴에서 직접 고를 수 있다.
- 지도에서 길게 눌러 책갈피를 붙이고 두 지점을 이은 후 저장한다. 주민이 맞아 준 집 안에서도 불러온다. 밤에는 밖에서 문을 두드려도 바로 들어갈 수 없다.
- 작은 지도를 길게 눌러 양에게 초점을 맞춘다. 시야가 막히면 기록하지 않는다. 물을 채우고 양 한 마리에 다가가 손을 얹는다. 울타리 너머로는 손이 닿지 않는다.
- 모닥불에 요리를 맡긴 뒤 아무 버튼도 누르지 않는다. 다음에는 반죽이나 부채질이 보일 때 한 번 눌러 본다. 두 번 모두 음식이 완성돼야 한다. 화면을 닫고 되돌아가면 재료가 사라지거나 보상이 중복되지 않아야 한다.
- 개발 환경에서는 Node로 `tests/*.cjs`를 각각 실행한다. Python Playwright의 `tests/prologue.py`, `tests/performance.py`는 `FPS`로 모의 시계 속도를 바꾼다. `tests/continuity.py`는 동작 도중 방향 전환과 프레임 간격 변화도 시험한다. 이 검사는 기기에서 실제로 초당 몇 장을 표시할 수 있는지를 측정하는 벤치마크와 구분한다.

## 장막으로 넘어가는 첫 프레임

같은 장면을 다시 보면서 카메라가 배우를 놓치는 순간과 완전히 다른 화면이 끼어드는 순간을 따로 다뤘다. 형들이 떠난 뒤 야곱의 장막을 위에서 잡기 직전에, 새 연출이 이전 암전을 인계받기 전에 요셉이 앉은 모습이 한 장 그려졌다.

- [American Cinematographer의 카메라 배치 글](https://theasc.com/post/shot-craft/where-do-you-put-the-camera/)과 [컬럼비아대의 180도 원칙 설명](https://filmglossary.ccnmtl.columbia.edu/term/180-degree-rule/)을 바탕으로 시선을 주고받는 선, 듣는 사람의 반응, 동작이 시작되는 손의 위치를 점검했다. 말하는 사람이 같아도 듣는 사람이 바뀌면 화면에서 필요한 정보가 달라진다.
- [산타모니카 스튜디오의 촬영 설계](https://blog.playstation.com/?p=204690)와 [배에서 이어지는 이야기 제작기](https://blog.playstation.com/archive/2018/08/23/how-god-of-wars-seamless-boat-travel-sequences-were-created/)를 참고해 대화와 이동을 잇는 시점에 특히 주의했다. 다음 화면이 그려질 때까지 마지막으로 완성된 화면 또는 암전을 유지한다. 장막 첫 화면은 위에서 내려다보는 구도에서 밝아진다.
- [가상 촬영 연구](https://team.inria.fr/imagine/files/2019/11/The_Virtual_Cinematographer_A_Paradigm_for_Automat.pdf)와 [가상 카메라의 경로 연구](https://team.inria.fr/imagine/files/2014/10/Mig2015_camera_ready.pdf)를 따라 중요한 인물을 가리는 기둥과 벽을 살폈다. 한 숏의 진행 경로를 미리 살펴 일정하게 비켜 가고, 남는 장애물에는 속도를 줄여 대응한다. 애굽의 수레 행렬은 우물을 지나 길의 접선 방향으로 돈다.
- 형들의 옷과 손이 만나는 순간, 자루에서 은잔이 나타나는 순간, 유다가 고개를 숙이고 대답을 기다리는 시간을 각각 따로 연출했다. [시선과 대화의 연구](https://graphics.cs.wisc.edu/Papers/2012/APMG12a/APMG12a.pdf)도 참고했다. 말을 건 주민은 걷던 속도를 줄이고 대화 뒤에 남은 경로를 이어 간다. 서기관은 쓰던 획을, 도공은 만들던 물건을 기억한다.
- `tests/transitions.py`가 이전 화면 보존과 장막의 첫 여섯 프레임을 검사한다. `tests/framing.py`는 가로와 세로의 13개 주요 장면에서 인물과 손, 소품의 화면 위치와 가림을 확인한다. `tests/conversation.py`는 대화 전후의 위치와 일의 진행을 비교한다. 이것만으로 모든 플레이 경로를 보증할 수는 없다.

## 들판을 한눈에 읽는 거리

[야생의 숨결의 마을과 들판](https://zelda.nintendo.com/features/), [왕국의 눈물의 넓은 전경](https://www.nintendo.com/sg/switch/axn7/index.html)과 [지상 탐험 안내](https://www.nintendo.com/jp/zelda/totk/guide/en/index.html)를 우리 게임의 낮과 저녁 장면과 비교했다. 손에 닿는 풀 한 포기는 밝은 가장자리로 구분되고 그 뒤의 길은 큰 덩어리의 명암으로 읽혔다. 먼 산은 공기의 색을 띠어도 능선이 겹치는 방향을 분간할 수 있었다. 요셉의 초원에서는 언덕과 지평선이 같은 면처럼 보이고 가까운 풀이 사람을 가리는 곳이 있었다.

1. [CEDEC의 거리에 따른 풍경 설계](https://cedec.cesa.or.jp/2017/session/VA/s58eed7182c81b.html)와 [자연의 변화와 인물 표현](https://cedec.cesa.or.jp/2017/session/VA/s58eed8209ffce.html)을 참고했다. 원래 풀과 흙의 색, 붓질 무늬를 유지했다. 이삭과 나뭇잎은 가까이에서 낱개로 보인다. 길과 비탈에는 넓은 구름 그림자가 돈다.
2. [왕국의 눈물 개발자 인터뷰](https://www.nintendo.com/sg/interview/totk/03.html)와 [닌텐도 유럽 연구개발팀의 지형 설명](https://www.nerd.nintendo.com/2024/06/24/TOTK1.html)에서 높이와 멀리 보이는 지형의 관계를 살폈다. 요셉의 언덕 뒤에는 원경용 능선 세 겹을 한 번에 그린다. 기상과 해의 방향이 달라지면 그 사이의 공기와 하늘빛도 달라진다. 이 먼 능선은 배경이며 이동 경계는 그대로다.
3. 지나간 풀의 눌림과 회복을 작은 격자로 기록한다. 걸음, 질주, 동물 발과 바람을 함께 반영한다. 꿈에서 깨어날 때는 이 흔적이 다른 장소로 넘어가지 않게 지운다. 저사양에서는 풀의 양과 효과를 줄인다. `tests/vista.py`가 품질별로 확인한다.
4. 동물의 길이와 높이를 따로 보고 몸통과 다리 비율을 다시 잡았다. 말은 기갑 높이의 기준을 1.49m에 두고 배 아래의 여백과 앞다리 관절 위치, 안장을 함께 손봤다. [샌디에이고 동물원의 하마 설명](https://animals.sandiegozoo.org/animals/hippo)을 참고해 하마는 물속 바닥을 딛고 머리를 올려 숨을 쉰다. 관찰하기 쉽게 잠수 주기를 줄였다. 강가의 기록과 유물에 대해서는 [나일강의 곡식이 곳간 장부에 닿기까지](nile.md)를 참고한다.

## 한 번 보여 주고 물러나는 안내

- 물매를 처음 실제로 돌리기 시작했을 때만 원을 맞추는 시점과 센 돌이 가죽과 뼈에 미치는 영향을 알려 준다. 다음부터 원과 빛으로 타이밍을 알 수 있다. 돌을 바꿔도 설명이 되풀이되지 않는다. 수량과 행동 이름은 그대로 볼 수 있다.
- 물매는 돌, 매끄러운 돌, 부싯돌, 검은 돌(현무암)의 네 단계다. 가벼운 돌은 큰 짐승에게 힘이 약하고, 지나치게 강한 돌은 얻을 수 있는 가죽과 뼈를 줄인다. 던지는 순간의 두 원과 움직이는 머리의 위치를 함께 계산한다. 돌 선택과 가죽 손질은 놀이를 위한 규칙이다.
- 덮쳐 온 짐승을 떼어 낼 때는 **뿌리치기**를 한 번 누른다. 빠르게 연타할 필요가 없다. 입력이 늦으면 요셉이 기운을 조금 더 들여 스스로 빠져나온다.
- 같은 브라우저의 같은 사이트에 도움말 기록을 즉시 남긴다. 이전 저장 칸의 도움말 기록도 읽어 들인다. 조작 안내를 끄거나 저장 공간을 쓸 수 없을 때의 동작도 따로 다룬다. 스토리 대사와 실제로 얻은 물건, 진행 상태는 별개다. 사이트 데이터를 지우거나 새 기기에서 새로 시작하면 이 기록은 없을 수 있다.
- `tests/lessons.py`에서 페이지를 새로 열고 지도, 관찰 수첩, 낚시, 지팡이, 컷신과 작업을 반복한다. `tests/sling.py`가 연습용 질그릇, 움직이는 사냥감, 돌별 손질 결과와 도움말 기록을, `tests/struggle.py`가 덮치기와 탈출을 점검한다. 모바일 화면은 [iPhone Air 표시 해상도](https://www.apple.com/iphone-air/specs/)를 참고한 WebKit 환경에서도 살폈다. 실기기의 발열과 장시간 배터리 사용량은 측정하지 않았다.

## 돌을 딛고 다음 발판으로

동굴 안에서 작은 지도를 누르면 지하 통로가 펼쳐진다. 통로에서 갈 곳을 짚으면 그곳까지 걸을 길이 보인다. 출구로 되짚어 갈 때는 지상에서 가던 길을 덮어쓰지 않는다. 다섯 조각을 모은 뒤에는 여정 메뉴의 **동굴 지도**에서 잊힌 곳간 굴을 짚어 큰 지도로 옮겨 갈 수 있다.

끈기의 바위 굴에서는 발판을 향해 짧게 한 번씩 뛴다. 일곱 번째와 열네 번째 돌이 쉼터다. 발을 헛디디면 바닥에서 쉼터로 돌아갈 수 있다. 저장에는 마지막으로 디딘 돌과 시선 방향이 남는다. 예전 저장에는 몸의 높이가 없어 현재 돌의 위치와 너비로 서 있을 높이를 찾는다.

- 제자리멀리뛰기 실험에서 공중의 팔을 뒤로 보내 몸의 회전을 조절하는 동작이 관찰됐다. [Ashby와 Heegaard의 연구](https://pubmed.ncbi.nlm.nih.gov/12445616/)를 참고해 요셉의 앞무릎과 반대쪽 팔이 먼저 올라가고 팔꿈치는 정점에서 뒤로 넘어가게 했다.
- [파쿠르 착지 연구](https://pmc.ncbi.nlm.nih.gov/articles/PMC3761764/)에서 다룬 앞발 접촉과 무릎 굽힘을 발판의 자세에 활용했다. 발 앞쪽이 닿고, 뒤꿈치가 내려가고, 무릎과 허리가 굽혀진 뒤 다음 발을 준비한다. 이동 거리, 속도, 시간은 모바일에서 한 번의 입력으로 뛰기 좋게 게임 안에서 정했다.
- `tests/caverns.py`는 실제 입력으로 지하 통로를 걷고 저장과 보상을 확인한다. 24·30·60·120fps에서 21개 발판을 차례로 오를 때 카메라가 천장을 뚫는지, 샌들 앞뒤의 높이가 발판과 맞는지, 무게가 실리며 골반이 내려가는지를 따로 확인한다.
