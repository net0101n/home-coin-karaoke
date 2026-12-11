# 희철이네 Web노래방

집에서 쓰는 코인노래방 웹앱. https://net0101n.github.io/home-coin-karaoke/ 에서 열고, 안드로이드 크롬에서는 상단 배너의 **설치**를 누르면 홈 화면 앱으로 설치된다.

## 무엇이 들어있나

- **연령별 베스트**: 10대·20대·30대·40대·50대 이상·가족·행사 탭. 총 57곡.
- **채널 검색**: 곡 제목·가수로 목록을 바로 걸러 주고, 없으면 은성 반주기(@Walkmedia90)·어깨너머 통기타(@oggetong) 채널 안 검색으로 넘긴다. 유튜브 주소를 붙여넣어 담을 수도 있다.
- **무대**: 유튜브 IFrame API로 화면 안 재생, 진행바, 반주 처음/일시정지/다음 곡/새로고침(광고 넘기기 시도).
- **가사**: 애국가·생일 축하합니다·고향의 봄·한잔 더는 내장, 나머지는 lrclib.net에서 자동으로 찾아 싱크 표시. 크기·싱크(±0.5초) 조절, 직접 입력 저장.
- **예약·채점**: 대기열, 우선예약, 60~100점 채점과 명예의 전당. 기록은 localStorage에 남는다.
- **PWA**: manifest.webmanifest, sw.js(오프라인 셸), icon 192/512/maskable, apple-touch-icon.

## 곡을 추가하려면

`index.html` 안의 `var CATALOG = [...]` 에 `{id:"유튜브 11자리", t:"제목", a:"가수", g:"40s|30s|20s|10s|50s|family", d:"4:12", ch:"채널"}` 를 넣는다.
넣기 전에 **그 영상이 다른 사이트에서 재생되는지** 반드시 확인한다. TJ·금영 공식 영상은 유튜브가 외부 재생을 막아 오류 150이 뜬다.
확인 방법: `https://www.youtube.com/embed/<ID>` 를 열어 재생되면 통과, "동영상을 재생할 수 없음/오류 150"이면 제외.

## 파일

- `index.html` — 앱 전체(CSS·JS 포함, 단일 파일)
- `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png`, `favicon-32.png`
- `.nojekyll` — GitHub Pages의 Jekyll 처리 비활성화
