/* =====================================================================
   희철's 노래방 — app.js
   · 탐색(밝은 스튜디오) / 무대(몰입형) 분리
   · YouTube IFrame API 실측 재생 + 광고 감지·새로고침
   · lrclib 싱크 가사, 예약, 채점, 화면 켜둠, 절전
   ===================================================================== */
(function () {
  'use strict';

  /* =========================================================
     0. 데이터
     ========================================================= */
  var AGES = [
    { k: 'all', label: '전체' },
    { k: '10s', label: '10대' },
    { k: '20s', label: '20대' },
    { k: '30s', label: '30대' },
    { k: '40s', label: '40대' },
    { k: '50s', label: '50대 이상' },
    { k: 'family', label: '가족·행사' }
  ];

  var MOODS = [
    { k: 'all', label: '전체 보기', sub: 'ALL', cover: 'qZGbzi1Lcys' },
    { k: 'female', label: '20·30 여성 인기', sub: 'HER PICKS', cover: 'qLF_80fx7Kw' },
    { k: 'ballad', label: '발라드 · 새벽 감성', sub: 'BALLAD', cover: 'GpLpwOcdb3o' },
    { k: 'party', label: '신나는 파티', sub: 'PARTY', cover: '0rUO0pxJKdw' },
    { k: 'love', label: '사랑 · 고백', sub: 'LOVE', cover: 'Q1PMjjeYnlg' },
    { k: 'memory', label: '추억의 노래방', sub: 'MEMORY', cover: 'Eg-HVY6pQBk' },
    { k: 'family', label: '가족 · 행사', sub: 'FAMILY', cover: 'FZ-QsOQflmY' }
  ];

  /* 모든 곡은 2026-12-11 YouTube IFrame API로 화면 재생을 실측 확인했습니다.
     sec = 실측 영상 길이(초). TJ노래방 공식 채널 영상은 전부 오류 150으로 제외했습니다.
     v = 따라부르기용 원곡(가이드 보컬) 영상 ID. 2026-12-12 한국에서 IFrame API로
         82곡 전부 화면 재생을 실측했고(오류 150 없음), MR과 길이가 가장 가까운
         음원·가사·공식 채널 영상을 골랐습니다. */
  var CATALOG = [
    /* 10대 */
    { id: 'qZGbzi1Lcys', t: 'Ditto', a: 'NewJeans', g: '10s', sec: 186, v: 'sBvD1OhIIsw', ch: 'oncezen mixes', m: ['party', 'female'] },
    { id: 'keCpWykkVbg', t: 'Hype Boy', a: 'NewJeans', g: '10s', sec: 175, v: 'jM-K-h9gUdM', ch: 'cherrys cool karaoke', m: ['party', 'female'] },
    { id: 'T_8coSTD1jA', t: 'LOVE DIVE', a: 'IVE', g: '10s', sec: 180, v: 'Y8JFxS1HlDo', ch: 'Made Instrumental', m: ['party', 'female'] },
    { id: 'DLaE5SEqKjU', t: 'Drama', a: 'aespa', g: '10s', sec: 220, v: 'D8VEhcPeSlc', ch: 'KPOP INSTRUMENTALS', m: ['party'] , alt: ['kPGdOPgh3CU'] },
    { id: 'cOCSg7hkU20', t: 'Seven', a: '정국', g: '10s', sec: 185, v: 'Vs64cZbeY88', ch: 'Sing Along!', m: ['party'] , alt: ['hq4GUxVeh7M', 'znDERtRcq9M'] },
    { id: '0rUO0pxJKdw', t: 'Dynamite', a: '방탄소년단', g: '10s', sec: 199, v: 'BflFNMl_UWY', ch: 'BANGTANTV', m: ['party'] },
    { id: 'go4Wrb3mZBQ', t: 'How You Like That', a: 'BLACKPINK', g: '10s', sec: 192, v: 'ioNng23DkIM', ch: 'Mi Balmz Karaoke Track', m: ['party', 'female'] },
    { id: 'yjNXb6ri-Pw', t: '첫 만남은 계획대로 되지 않아', a: 'TWS', g: '10s', sec: 153, v: 'QxHIwPmjfjE', ch: 'ONECOER', m: ['party'] },
    { id: 'LW5fQzGiUKw', t: '에피소드', a: '이무진', g: '10s', sec: 205, v: 'MjXeOAouF3w', ch: 'Dani Remedy', m: ['ballad'] },
    { id: 'cGIqKQj6KIs', t: '사랑인가 봐', a: '멜로망스', g: '10s', sec: 189, v: 'McidaTgrQB0', ch: '은성 반주기', m: ['ballad', 'love'] , alt: ['F4eMecJ9Y_U'] },
    { id: 'VcllvzT5TJg', t: 'Attention', a: 'NewJeans', g: '10s', sec: 181, v: 'x8RIixqumUc', ch: 'oncezen mixes', m: ['party', 'female'], alt: ['OEDyl6EL4S8'] },

    /* 20대 */
    { id: 'GpLpwOcdb3o', t: '밤편지', a: '아이유', g: '20s', sec: 253, v: '6744glqD6lk', ch: 'MR. Acoustic', m: ['ballad', 'female'], alt: ['p8zZdl5mKug'] },
    { id: '4WkAVZ_ZsYM', t: '좋은 날', a: '아이유', g: '20s', sec: 236, v: 'V6WWJNpIJN4', ch: '어깨너머 통기타', m: ['female', 'party'], alt: ['ccqycCN5JTI'] },
    { id: 'fffhc7JAYvE', t: '너의 모든 순간', a: '성시경', g: '20s', sec: 241, v: 'evOsUf9en-Y', ch: '진짜 반주 올려요', m: ['ballad', 'love'], alt: ['Ja4cIsLZ8YI'] },
    { id: 'S2EIX7hGxNc', t: '모든 날, 모든 순간', a: '폴킴', g: '20s', sec: 215, v: '64uidOIH2vY', ch: '어깨너머 통기타', m: ['love', 'ballad'], alt: ['ZQXq4Kv5ppQ'] },
    { id: '3i9Va1OPChM', t: '주저하는 연인들을 위해', a: '잔나비', g: '20s', sec: 265, v: '_C1aQZNUoaY', ch: '진짜 반주 올려요', m: ['ballad', 'female'], alt: ['eo9lV1mb7CU'] },
    { id: 'jtspgzwwlI0', t: '사건의 지평선', a: '윤하', g: '20s', sec: 301, v: 'Q4c1dwxW0rs', ch: '진짜 반주 올려요', m: ['ballad', 'female'], alt: ['buXuKj0qmtM'] },
    { id: 'Q1PMjjeYnlg', t: '선물', a: '멜로망스', g: '20s', sec: 261, v: 'qYYJqWsBb1U', ch: '진짜 반주 올려요', m: ['love', 'ballad'], alt: ['2Y7EbvijtcE'] },
    { id: 'FebQCsS0I44', t: '양화대교', a: '자이언티', g: '20s', sec: 243, v: 'uLUvHUzd4UA', ch: '라라노래방', m: ['ballad'] , alt: ['_5lD6MflAA8', 'eLU5cXRoxFk'] },
    { id: 'v_9jE9dbbBk', t: '취중고백', a: '김민석', g: '20s', sec: 229, v: 'zFl56wl3uuw', ch: '진짜 반주 올려요', m: ['love', 'ballad'], alt: ['5C4r7SDw0Jg'] },
    { id: 'f1HYdZfImOU', t: 'Love Lee', a: 'AKMU', g: '20s', sec: 180, v: '4aMwrx0JizM', ch: 'Lirisoo', m: ['party', 'female'] , alt: ['kn__WXShHk8'] },
    { id: 'OtSaoSOhdxI', t: '한숨', a: '이하이', g: '20s', sec: 295, v: '5iSlfF8TQ9k', ch: '어깨너머 통기타', m: ['ballad', 'female'], alt: ['eiPqgzfvF4I'] },
    { id: 'nbfcMUasAw0', t: '비도 오고 그래서', a: '헤이즈', g: '20s', sec: 221, v: 'afxLaQiLu-o', ch: '싱잇 Singit', m: ['ballad', 'love', 'female'], alt: ['6BVWj-LfAks'] },
    { id: 'qLF_80fx7Kw', t: 'Square (2017)', a: '백예린', g: '20s', sec: 263, v: '4iFP_wd6QU8', ch: '어송포유', m: ['female', 'ballad'], alt: ['LjwxsxPyeGw'] },
    { id: 'ugJwr-prZHw', t: '사계', a: '태연', g: '20s', sec: 201, v: '4HG_CJzyX6A', ch: '어라한', m: ['female', 'ballad'], alt: ['pn4pTNDT_Ns'] },
    { id: 'x8xuS0k85TE', t: 'ANTIFRAGILE', a: 'LE SSERAFIM', g: '20s', sec: 205, v: 'oA8QPRqdVYA', ch: 'Made Instrumental', m: ['party', 'female'], alt: ['_GUw7_z7MdY'] },
    { id: 'VNVya9sWMGo', t: 'TOMBOY', a: '(여자)아이들', g: '20s', sec: 197, v: 'Jh4QFaPmdss', ch: 'KPOP INSTRUMENTALS', m: ['party', 'female'], alt: ['k6JEWJA24Tk'] },
    { id: '6ogr3gHpfAk', t: '오늘 헤어졌어요', a: '윤하', g: '20s', sec: 258, v: 'f8ymKHxUV_8', ch: '어깨너머 통기타', m: ['ballad', 'female'], alt: ['enDM1kuFfmE'] },
    { id: 'W09RHlHP6q0', t: 'Super Shy', a: 'NewJeans', g: '20s', sec: 175, v: 'n7ePZLn9_lQ', ch: 'Made Instrumental', m: ['party', 'female'], alt: ['fG7cceDfPQA'] },
    { id: 'lHIcn8isZrA', t: '오랜 날 오랜 밤', a: 'AKMU', g: '20s', sec: 285, v: 'wEQpfil0IYA', ch: '어깨너머 통기타', m: ['ballad', 'female'], alt: ['aJl-_voCAwM'] },
    { id: 'izdJuupft_0', t: '팔레트', a: '아이유', g: '20s', sec: 220, v: 'd9IxdwEFk1c', ch: 'Yonji Vinsumōku', m: ['female'] },

    /* 20대 — 2026-12-12 레드팀 2라운드 추가 (전부 IFrame 재생 실측) */
    { id: 'Q-Wz1K3CIbI', t: '그건 아마 우리의 잘못은 아닐 거야', a: '백예린', g: '20s', sec: 234, v: 'IRNBtocmQ58', ch: 'PROJECT8 TOWN', m: ['female', 'ballad'] , alt: ['kavOd85PdXM', 'Z5zknBpabSE'] },
    { id: 'TwLEUWNyQKs', t: '폰서트', a: '10cm', g: '20s', sec: 198, v: 'qJQA2ZIFKig', ch: '10CM - Topic', m: ['love', 'female'] , alt: ['RJateih0PDA', '7TTn8tPDtk4'] },
    { id: '3xnrYX5jSew', t: '에잇', a: '아이유', g: '20s', sec: 169, v: 'U_fNmN1769k', ch: 'KPOP Special Archive', m: ['female', 'love'] , alt: ['7FvPgsAXmG0', 'tli5kH7p_S8'] },
    { id: 'chTsYw7ypHk', t: '헤어지자 말해요', a: '박재정', g: '20s', sec: 244, v: 'SrQzxD8UFdM', ch: 'romanticfactory', m: ['ballad', 'love'] },
    { id: 'AVf3Mpx2J9I', t: '한 페이지가 될 수 있게', a: 'DAY6', g: '20s', sec: 206, v: 'vnS_jn2uibs', ch: '진짜 반주 올려요', m: ['party', 'love'], alt: ['sz2fTTeaWys'] },
    { id: 'JinY9oMPLxA', t: 'INVU', a: '태연', g: '20s', sec: 209, v: 'AbZH7XWDW_k', ch: 'lonitx', m: ['female', 'party'], alt: ['xAUMIAi5KMg'] },
    { id: 'Jag8hdMcKks', t: '오래된 노래', a: '스탠딩에그', g: '20s', sec: 273, v: 'LMyH5WT7JEM', ch: '진짜 반주 올려요', m: ['love', 'ballad'] , alt: ['sXCK7r9N5Ec'] },
    { id: '_5q6kGmKJJ0', t: 'Beautiful', a: 'Crush', g: '20s', sec: 228, v: 'W0cs6ciCt_k', ch: 'Crush - Topic', m: ['love', 'female'], alt: ['HNEcD3xbizY'] },
    { id: '77z9fwnpRMo', t: '신호등', a: '이무진', g: '20s', sec: 238, v: 'SK6Sm2Ki9tI', ch: 'BlankMusik', m: ['ballad'] , alt: ['2T9LgwK57u0', 'aRnJySvGpQA'] },

    /* 30대 */
    { id: 'Eg-HVY6pQBk', t: '벚꽃 엔딩', a: '버스커버스커', g: '30s', sec: 257, v: '4lce8M3i48U', ch: '어깨너머 통기타', m: ['memory', 'party'], alt: ['uoEMFBTZXFA'] },
    { id: 'Fbr4W5GE_qM', t: '너에게 난, 나에게 넌', a: '자전거 탄 풍경', g: '30s', sec: 231, v: 'SZkkZLSCv44', ch: '어깨너머 통기타', m: ['memory'] },
    { id: 'gt-HD0avICQ', t: '기억의 습작', a: '전람회', g: '30s', sec: 333, v: 'wwhG7pDvADI', ch: '어깨너머 통기타', m: ['memory', 'ballad'] , alt: ['-mkLvfoIt7M'] },
    { id: 'qhaY-LMjRHY', t: '좋은 사람', a: '토이', g: '30s', sec: 272, v: 'b93M_P66zw4', ch: '은성 반주기', m: ['love', 'ballad'] , alt: ['ZhjSC6yQiyI', 'llxqJV6tfX0'] },
    { id: 'OYRXEu03osA', t: '나는 나비', a: 'YB', g: '30s', sec: 215, v: '03tKh-FhkfY', ch: 'RockCrabSinabro', m: ['party'] , alt: ['rHWx4qMKWGw', 'hSuOV9GkfxU'] },
    { id: '49D_hVpQh8w', t: '거리에서', a: '성시경', g: '30s', sec: 279, v: '8WYz-UEcLks', ch: '시현이', m: ['ballad', 'love'] , alt: ['QyVqpVhS3Es', '0AfxOWOkvzQ'] },
    { id: 'm9hAqpMAIdM', t: '여행을 떠나요', a: '조용필', g: '30s', sec: 209, v: 'jlYy6pB8ixc', ch: '은성 반주기', m: ['memory', 'party'] , alt: ['xg376UrsAX4'] },
    { id: 'CazxTstnZ9k', t: '사랑했나봐', a: '윤도현', g: '30s', sec: 242, v: 'unu7P7BTy18', ch: '어깨너머 통기타', m: ['ballad', 'love'], alt: ['ILWImsB6SeE'] },
    { id: '9PUB6WqZugY', t: '비와 당신', a: '박중훈', g: '30s', sec: 228, v: 'XWaLGYjOSP4', ch: '어깨너머 통기타', m: ['memory', 'ballad'] , alt: ['ek81DNDWDpg', 'K_Pz5CIe98Q'] },
    { id: 'pm7KUBTAuGo', t: '날씨의 요정', a: '신인류', g: '30s', sec: 227, v: 'pdb0iAoSmfg', ch: '이 바보야', m: ['ballad'] },
    { id: 'ImpdSYQpshM', t: '두사람', a: '성시경', g: '30s', sec: 258, v: 'GtYO-9I4dUQ', ch: 'MR', m: ['love', 'ballad'] , alt: ['eWMBkHWqq78', 'KPyxfhcGhbI'] },
    { id: 'XncGHCau54U', t: '희재', a: '성시경', g: '30s', sec: 281, v: 'aWXy974QLCk', ch: 'Release - Topic', m: ['ballad', 'love'], alt: ['N2vufhC9uak'] },
    { id: 'uwcG5Y7R3WA', t: '소녀', a: '오혁', g: '30s', sec: 227, v: 'rZRLwkf1c4Q', ch: '진짜 반주 올려요', m: ['memory', 'ballad'] , alt: ['XurKv_9JETg', 'rvaQlnTQuZg'] },
    { id: '_BegycZzBaA', t: '좋니', a: '윤종신', g: '30s', sec: 329, v: 'b1kQvZhQ6_M', ch: '진짜 반주 올려요', m: ['ballad', 'love'], alt: ['HlfpRGI_x3k'] },
    { id: 'nV2tkWs2G9A', t: '왜 그래', a: '김현철', g: '30s', sec: 272, v: 'n-r3KorZEhs', ch: 'Kim Hyun Chul - Topic', m: ['memory', 'party'], alt: ['zyn3zs2ljjU'] },

    /* 40대 */
    { id: '7DtGGZP96RE', t: '서른 즈음에', a: '김광석', g: '40s', sec: 284, v: 'L7lED8RtdAI', ch: 'RockCrabSinabro', m: ['memory', 'ballad'], alt: ['LqZLO-X23Qg'] },
    { id: 'jlosNKIupHs', t: '사랑했지만', a: '김광석', g: '40s', sec: 279, v: 'ZZEv8ZB6G_s', ch: '어깨너머 통기타', m: ['ballad', 'memory'] , alt: ['s-L1wE5H2Hg', 'BFVF0WoK4t4'] },
    { id: 'o23VIAZK5a8', t: '광화문 연가', a: '이문세', g: '40s', sec: 226, v: 'eL5kww1v2R0', ch: '어깨너머 통기타', m: ['memory'] , alt: ['pi50Liy-XIM', 'CllWrSkJ2Tg'] },
    { id: 'hX6mbx91hMQ', t: '붉은 노을', a: '이문세', g: '40s', sec: 221, v: 'YPxFfc84GDE', ch: '어깨너머 통기타', m: ['memory'] , alt: ['IhIXeTB9UTQ'] },
    { id: 'wwvM_Z6iiPw', t: '그대와 영원히', a: '이문세', g: '40s', sec: 264, v: 'bYk-p89kV58', ch: '어깨너머 통기타', m: ['memory'] , alt: ['9FdnsH0etK4'] },
    { id: 'tV-oouSsO8k', t: '내 사랑 내 곁에', a: '김현식', g: '40s', sec: 273, v: '7uj3nZ730_s', ch: 'B.B Factory', m: ['memory'] , alt: ['kVLfDxAsLsY', 'fNa_Etyjre0'] },
    { id: '4F76G_01sfg', t: '천일동안', a: '이승환', g: '40s', sec: 308, v: 'mMVdPKvokVc', ch: '어깨너머 통기타', m: ['memory', 'ballad'] , alt: ['e-als98ze7I'] },
    { id: 'VHWbb6as7oo', t: '미소 속에 비친 그대', a: '신승훈', g: '40s', sec: 294, v: 'k4X0z_LvDDs', ch: '신승훈 Official', m: ['memory'] , alt: ['i8qhTc-CmW0', 'YTbcP7Qm4vU'] },
    { id: 'NFfA2iRfd90', t: 'Never Ending Story', a: '부활', g: '40s', sec: 237, v: 'VWqcR2cSBnk', ch: '어깨너머 통기타', m: ['memory'] , alt: ['zC7ZQIgaC3U'] },
    { id: 'waWA2S5g9Ew', t: '제발', a: '들국화', g: '40s', sec: 268, v: 'cOC8CJfKcvw', ch: '은성 반주기', m: ['memory'] , alt: ['TsjBbHzed98'] },
    { id: '_QU9lZuPqqY', t: '아침 이슬', a: '양희은', g: '40s', sec: 217, v: 'N4ivxYJJDpg', ch: '어깨너머 통기타', m: ['memory'] , alt: ['Rz5sVzCzJYY', 'mLarvOHCh9A'] },
    { id: 'FFSz49J7dss', t: '너를 위해', a: '임재범', g: '40s', sec: 245, v: '_H0XSpYINmI', ch: '임재범 Official', m: ['memory', 'ballad'] , alt: ['hKFl-4sGfRo'] },
    { id: 'YVZ4na-3ON8', t: '한잔 더', a: '바비킴', g: '40s', sec: 228, v: 'PklnqeCxJhU', ch: '은성 반주기', m: ['party', 'memory'], alt: ['mJ6xHJCuCK8'] },

    /* 50대 이상 */
    { id: 'LZI_qrFb3Vo', t: '동반자', a: '태진아', g: '50s', sec: 187, v: '9RTvvdWklCA', ch: 'Tae Jin A - Topic', m: ['memory'] , alt: ['NZYFcGsUYrk', 'Qr_Ia15FHlg'] },
    { id: 'EZlKyYFj_vs', t: '해뜰날', a: '송대관', g: '50s', sec: 141, v: 'VfR-ja6g5Bk', ch: 'MR 노래방', m: ['party'] , alt: ['z9HjyW4Q2bM', 'dBRuIyqzsho'] },
    { id: '3tv1xgC4jFs', t: '무시로', a: '나훈아', g: '50s', sec: 157, v: '3RVupEjkVc4', ch: '어깨너머 통기타', m: ['memory'] , alt: ['BtZ8xHDTnRY'] },
    { id: 'b0JtUOHSYMs', t: '둥지', a: '남진', g: '50s', sec: 209, v: 'OpSGrLPfFbQ', ch: '어깨너머 통기타', m: ['memory'] , alt: ['N16sa-3nD8U', 'ATHYKmv-uvc'] },
    { id: 'm1z0Ogpgzis', t: '동백 아가씨', a: '이미자', g: '50s', sec: 197, v: '2cKR_LY-nuI', ch: '은성 반주기', m: ['memory'] , alt: ['0IIofcipGpA', 'EoX0-Jj3DTw'] },
    { id: 'h0bwxqNYnxs', t: '안동역에서', a: '진성', g: '50s', sec: 223, v: '_SbL5IdeE1s', ch: '어깨너머 통기타', m: ['party'] , alt: ['6odeiCTXKss', '9Rl1tyT0lBk'] },
    { id: '_IPWuF7KIwI', t: '어머나', a: '장윤정', g: '50s', sec: 197, v: 'P3Gde3RwTzA', ch: '어깨너머 통기타', m: ['party'] , alt: ['l-a9_sScLwo'] },
    { id: 'jNao8I3mkgs', t: '이제 나만 믿어요', a: '임영웅', g: '50s', sec: 250, v: 'sLqZxb4xjJw', ch: 'MR. Acoustic', m: ['ballad', 'love'] , alt: ['Ru6u8Yz6E1I'] },
    { id: 'li8kYprWNxo', t: '사랑은 늘 도망가', a: '임영웅', g: '50s', sec: 246, v: 'LKQ-18LoFQk', ch: '어깨너머 통기타', m: ['ballad', 'love'] , alt: ['c7T3Qq3gJDY'] },
    { id: '8mbcgRgaFP4', t: '남자의 인생', a: '나훈아', g: '50s', sec: 233, v: '0hzE0L9B5KA', ch: '어깨너머 통기타', m: ['memory'] , alt: ['j6kIYd55STA', 'tnZhIFhen2Q'] },
    { id: 'VzzBZ980Ue8', t: '열두 줄', a: '김용임', g: '50s', sec: 228, v: 'ov66WRHmvFY', ch: '어깨너머 통기타', m: ['memory'] , alt: ['kuv_KX9JdeI'] },

    /* 가족 · 행사 */
    { id: 'F2WbRcu4WcM', t: '애국가', a: '의식곡', g: 'family', sec: 235, v: 'N3cPl0uZTh4', ch: 'MR', m: ['family'] , alt: ['EmH6J19NUS4'] },
    { id: 'FZ-QsOQflmY', t: '생일 축하합니다', a: '축하곡', g: 'family', sec: 36, v: 'Xf5w8beE8Ow', ch: 'MR', m: ['family'] },
    { id: '_HRC3HGoXu0', t: '고향의 봄', a: '동요', g: 'family', sec: 130, v: 'Q3hQBIpvgD0', ch: 'MR', m: ['family'] },

    /* 동요 — 초등 아이들이 바로 부를 수 있는 곡 (2026-12-12 IFrame 재생 실측 확인) */
    { id: 'jpiRD0djMHg', t: '산토끼', a: '동요', g: 'family', sec: 69, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['yWZJoAwN4Sg'] },
    { id: 'sCNieaRlhXM', t: '곰 세 마리', a: '동요', g: 'family', sec: 68, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['vyzfd5Ochhg'] },
    { id: 'SB4g_wf6l5Q', t: '학교종', a: '동요', g: 'family', sec: 26, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['WQg_LIgQ8jA'] },
    { id: 'O1AH5ABs8MA', t: '나비야', a: '동요', g: 'family', sec: 85, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['vOxg_fR91Cs'] },
    { id: '6jllQ5eC5iI', t: '솜사탕', a: '동요', g: 'family', sec: 107, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['68Z3Ja5fxE4'] },
    { id: 'cXKqG_5oCzc', t: '작은 별', a: '동요', g: 'family', sec: 80, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['7HvHFb5nsYg'] },
    { id: 'SKmLakHmuIg', t: '똑같아요', a: '동요', g: 'family', sec: 66, v: '', ch: 'MUZEMAKER KIDS', m: ['family'], alt: ['4bRb67Kz1W8'] },
    { id: '8m_xhVPhto0', t: '숲 속을 걸어요', a: '동요', g: 'family', sec: 81, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['xzUihm6reH0'] },
    { id: '90PmTSLRZpk', t: '파란 마음 하얀 마음', a: '동요', g: 'family', sec: 96, v: '', ch: '어깨너머 통기타', m: ['family'], alt: ['yt-yvjXab2Q'] },
    { id: 'wE0jqWtLv9k', t: '아기상어 (상어 가족)', a: '동요', g: 'family', sec: 93, v: '', ch: 'Enjoy Your Life!', m: ['family'], alt: ['Rvjj5fa28eI'] },

    /* 신곡 — 2026-12-12 실측: TJ·금영 공식 영상은 오류 150이라 넣지 않고,
       재생되는 반주(MR)와 원곡 영상만 담았습니다. */
    { id: 'POKTpL49Ebo', t: 'NEON', a: 'A2O LITE', g: '10s', sec: 229, v: 'D968qfUZMUE', ch: 'Made Instrumental', m: ['party'], alt: ['EGMWl3cSPYc'] }
  ];

  var CHANNELS = {
    tj: { name: 'TJ노래방', search: 'https://www.youtube.com/channel/UCZUhx8ClCv6paFW7qi3qljg/search?query=' },
    esung: { name: '은성 반주기', search: 'https://www.youtube.com/@Walkmedia90/search?query=' },
    guitar: { name: '어깨너머 통기타', search: 'https://www.youtube.com/@oggetong/search?query=' },
    yt: { name: '유튜브', search: 'https://www.youtube.com/results?search_query=' }
  };

  /* 내장 가사 — 네트워크가 없어도 바로 부를 수 있는 곡 */
  var BUILTIN = {
    F2WbRcu4WcM: { title: '애국가', text: '동해물과 백두산이 마르고 닳도록\n하느님이 보우하사 우리나라 만세\n\n무궁화 삼천리 화려 강산\n대한 사람 대한으로 길이 보전하세\n\n남산 위에 저 소나무 철갑을 두른 듯\n바람서리 불변함은 우리 기상일세\n\n무궁화 삼천리 화려 강산\n대한 사람 대한으로 길이 보전하세\n\n가을 하늘 공활한데 높고 구름 없이\n밝은 달은 우리 가슴 일편단심일세\n\n무궁화 삼천리 화려 강산\n대한 사람 대한으로 길이 보전하세\n\n이 기상과 이 맘으로 충성을 다하여\n괴로우나 즐거우나 나라 사랑하세\n\n무궁화 삼천리 화려 강산\n대한 사람 대한으로 길이 보전하세' },
    'FZ-QsOQflmY': { title: '생일 축하합니다', text: '생일 축하합니다\n생일 축하합니다\n사랑하는 ○○의 생일 축하합니다\n\n생일 축하합니다\n생일 축하합니다\n우리 ○○의 생일 축하합니다' },
    _HRC3HGoXu0: { title: '고향의 봄', text: '나의 살던 고향은 꽃피는 산골\n복숭아꽃 살구꽃 아기 진달래\n\n울긋불긋 꽃대궐 차리인 동네\n그 속에서 놀던 때가 그립습니다\n\n꽃동네 새동네 나의 옛고향\n파란들 남쪽에서 바람이 불면\n\n냇가에 수양버들 춤추는 동네\n그 속에서 놀던 때가 그립니다\n그 속에서 놀던 때가 그립니다' },
    'YVZ4na-3ON8': { title: '한잔 더', text: '오늘도 역시 입이 심심해\n한잔 생각에 침이 고이네\n언제나 필름이 끊기지만\n어쨋든 집은 찾아가니까 Let\'s Go!\n\n첨에는 천천히 한잔씩\n건배해 술잔이 깨질듯이\n밑빠진 독에 물 채우듯이\n계속해 퍼부어 아침까지\n\n약해빠진 겁쟁이들 모두 다 덤벼\n상대방이 누구든지 난 상관없어\n남자라면 원샷 남기면 쪽 팔려\n견뎌 낼 수 있다면 한잔 더\n\n한잔 더 뭘 망설이는데\n어차피 망가지는 건 다 똑같애\n\n난 자신 있는 게임에만 레이스를 걸어\n내 앞에 있는 걸들에게 목숨을 걸어\n비틀비틀대는 꼴이 이미 게임 Set\n어떻하니 이제 시작인데\n\n한잔 더 뭘 망설이는데\n어차피 망가지는 건 다 똑같애\n\n첨에는 천천히 한잔씩\n건배해 술잔이 깨질듯이\n밑빠진 독에 물 채우듯이\n계속해 퍼부어 아침까지\n\n요즘엔 맨 정신에 놀지도 못해\n그래서 난 술에 또 취해\n취해서 차비까지 다 써 나중에 골치 아프게\n에라이 똘아이 같은 J U V I E 야!\n아직도 술이 덜깻어 이런 아이고 내 머리야\n\n쉬지도 못하고 바쁘게 살아가 월화수목금토\n하루쯤 잊자고 마시긴 했지만 끝내 난 또 구토\n\n한잔 더 뭘 망설이는데\n어차피 어차피 망가지는 건 다 똑같애\n\n첨에는 천천히 한잔씩\n건배해 술잔이 깨질듯이\n밑빠진 독에 물채우듯이\n계속해 퍼부어 아침까지\n\n첨에는 천천히 한잔씩\n건배해 술잔이 깨질듯이\n밑빠진 독에 물채우듯이\n계속해 퍼부어 아침까지' },
    '7DtGGZP96RE': { title: '서른 즈음에', text: '또 하루 멀어져간다\n내뿜은 담배 연기처럼\n작기만한 내 기억속에\n무얼 채워 살고 있는지\n점점 더 멀어져간다\n머물러 있는 청춘인 줄 알았는데\n비어가는 내 가슴 속엔\n\n더 아무것도 찾을 수 없네\n계절은 다시 돌아 오지만\n떠나간 내 사랑은 어디에\n내가 떠나 보낸 것도 아닌데\n내가 떠나 온 것도 아닌데\n조금씩 잊혀져 간다\n\n머물러 있는 사랑인 줄 알았는데\n또 하루 멀어져 간다\n매일 이별하며 살고 있구나\n매일 이별하며 살고 있구나\n점점 더 멀어져 간다\n머물러 있는 청춘인 줄 알았는데\n비어가는 내 가슴 속엔\n더 아무 것도 찾을 수 없네\n\n계절은 다시 돌아 오지만\n떠나간 내 사랑은 어디에\n내가 떠나 보낸 것도 아닌데\n내가 떠나 온 것도 아닌데\n조금씩 잊혀져 간다\n\n머물러 있는 사랑인 줄 알았는데\n또 하루 멀어져 간다\n매일 이별하며 살고 있구나\n매일 이별하며 살고 있구나' },
    CazxTstnZ9k: { title: '사랑했나봐', text: '이별은 만남보다 참 쉬운 건가봐\n차갑기만 한 사람\n내 맘 다 가져간 걸 왜 알지\n못하나 보고 싶은 그 사람\n\n사랑했나봐 잊을 수 없나봐\n자꾸 생각나 견딜 수가 없어\n후회 하나봐 널 기다리나봐\n또 나도 몰래 가슴 설레어와\n\n저기 널 닮은 뒷모습에 기억은\n계절 따라 흩어져 가겠지\n차갑기만 한 사람\n빈 가슴 애태우며 난 기다리겠지\n어설픈 내 사랑은\n\n못되게 눈 돌리며\n외면한 네 모습 모른 척 할래\n한번쯤은 날 뒤돌아보며\n아파했다 믿을래\n\n바보인가 봐 한마디 못하는\n잘 지내냐는 그 쉬운 인사도\n행복한가봐 여전한 미소는\n자꾸만 날 작아지게 만들어\n멀어지는 네 모습처럼\n\n언젠가 다른 사람 만나게 되겠지\n널 닮은 미소 짓는\n하지만 그 사람은 네가 아니라서\n왠지 슬플 것 같아\n\n잊을 수 없는 사람 사랑할 수 없는 사람\n보고 싶은 그 사람 사랑할 수 없는 사람' },
    m9hAqpMAIdM: { title: '여행을 떠나요', text: '푸른 언덕에 배낭을 메고\n황금빛 태양 축제를 여는\n광야를 향해서 계곡을 향해서\n먼동이 트는 이른 아침에\n도시의 소음 수많은 사람\n빌딩 숲속을 벗어나봐요\n\n메아리 소리가 들려오는\n계곡속의 흐르는 물찾아\n그곳으로 여행을 떠나요\n메아리 소리가 들려오는\n계곡속의 흐르는 물찾아\n그곳으로 여행을 떠나요\n\n굽이 또굽이 깊은 산중에\n시원한 바람 나를 반기네\n하늘을 보며 노래부르세\n메아리 소리가 들려오는\n계곡속의 흐르는 물찾아\n그곳으로 여행을 떠나요\n\n먼동이 트는 이른 아침에\n도시의 소음 수많은 사람\n빌딩 숲속을 벗어나봐요\n\n메아리 소리가 들려오는\n계곡속의 흐르는 물찾아\n그곳으로 여행을 떠나요\n여행을 떠나요 즐거운 마음으로\n모두 함께 떠나요\n\n메아리 소리가 들려오는\n계곡속의 흐르는 물찾아\n그곳으로 여행을 떠나요\n메아리 소리가 들려오는\n계곡속의 흐르는 물찾아\n그곳으로 여행을 떠나요' },
    /* lrclib에 가사가 없거나 로마자 표기만 있어 내장한 곡 (2026-12-12) */
    m1z0Ogpgzis: { title: '동백 아가씨', lock: 1, text: '헤일 수 없이 수많은 밤을\n내 가슴 도려내는 아픔에 겨워\n얼마나 울었던가 동백 아가씨\n그리움에 지쳐서 울다 지쳐서\n꽃잎은 빨갛게 멍이 들었소\n\n동백꽃 잎에 새겨진 사연\n말 못할 그 사연을 가슴에 안고\n오늘도 기다리는 동백 아가씨\n가신 임은 그 언제 그 어느 날에\n외로운 동백꽃 찾아 오려나' },
    pm7KUBTAuGo: { title: '날씨의 요정', lock: 1, text: '지나칠 수 없는 날이 있어요\n너무 졸린 만큼 보고 싶은 밤을 세줘요\n내 마음이 낯을 가려 맨살이 뜨거워졌던\n그날 기억 모두 가져갈래요\n\n내 표정은 너에게 잃었어\n나는 나를 멈출 수 없고 너는 나를 멈출 수 있어\n만남 없는 사랑도 어쩜 우린 다 했을지 몰라\n\n우리 지금처럼 날씨 이야기를 해요\n햇살 같은 그대가 가끔 와주면 좋겠어요\n우리 지금처럼 날씨 이야기를 해요\n비가 내려도 낯설지 않을 거예요\n\n내가 기다린 만큼 손을 잡아요\n비가 내린 만큼 보고 싶은 밤을 세줘요\n내 마음이 녹아내려 맨살이 뜨거워졌던\n그대 기억 모두 얘길 해줘요\n\n내 표정은 너에게 물었어\n나는 나를 멈출 수 없고 너는 나를 멈출 수 있어\n만남 없는 이별도 어쩜 우린 다 했을지 몰라\n\n우리 지금처럼 날씨 이야기를 해요\n햇살 같은 그대가 계속 와주면 좋겠어요\n우리 지금처럼 날씨 이야기를 해요\n비가 오네요 다정한 여기 무지개로\n\n있잖아 이토록 새로운 날들이\n복잡한 날씨가 있대도 너랑 있으면\n행복해 지금도 이렇게 좋은데\n어딜 가게 놔두겠어 내 맘이 더 불어지면\n내게 자주 찾아와줘요 이 빛으로' },
    jNao8I3mkgs: { title: '이제 나만 믿어요', lock: 1, text: '무얼 믿은 걸까 부족했던 내게서\n나조차 못 믿던 내게 여태 머문 사람\n무얼 봤던 걸까 가진 것도 없던 내게\n무작정 내 손을 잡아 날 이끈 사람\n\n최고였어\n그대 눈 속에 비친 내 모습\n이제는 내게서 그댈 비춰줄게\n\n궂은 비가 오면\n세상 가장 큰 그대 우산이 될게\n그댄 편히 걸어가요\n걷다가 지치면\n내가 그대를 안고 어디든 갈게\n이제 나만 믿어요\n\n나만 두고 가던, 나만 스쳐 간 행운이 모여\n그대가 되어서 내게 와준 거야\n\n궂은 비가 오면\n세상 가장 큰 그대 우산이 될게\n그댄 편히 걸어가요\n걷다가 지치면\n내가 그대를 안고 어디든 갈게\n이제 나만 믿어요\n\n나의 마지막 주인공이 되어\n다신 누구 앞에서도 그대는 고개 숙이지 마요\n내가 보지 못했던 홀로 고단했던 시간\n고맙고 미안해요 사랑해요\n\n이 세상은 우리를 두고 오랜 장난을 했고\n우린 속지 않은 거야\n\n이제 울지 마요\n좋을 땐 밤새도록 맘껏 웃어요\n전부 그대 거니까\n그대는 걱정 말아요\n이제 나만 믿어요' },
    VzzBZ980Ue8: { title: '열두 줄', lock: 1, text: '가슴을 뜯는 가야금 소리\n달빛 실은 가야금 소리\n한 줄을 퉁기면 옛 님이 생각나고\n또 한 줄을 퉁기면 술맛이 절로 난다\n\n둥기당기 둥기당기당\n둥기당기 둥기당기당\n사랑 사랑 내 사랑아\n어화둥둥 내 사랑아\n열두 줄 가야금에 실은 그 사연\n어느 누가 달래 주리요\n\n가슴을 뜯는 가야금 소리\n구곡간장 애타는 소리\n한 줄을 퉁기면 옛 님이 생각나고\n또 한 줄을 퉁기면 술맛이 절로 난다\n\n둥기당기 둥기당기당\n둥기당기 둥기당기당\n사랑 사랑 내 사랑아\n어화둥둥 내 사랑아\n열두 줄 가야금에 실은 그 사연\n어느 누가 달래 주리요' },

    /* 동요 — 전래 동요라 저작권이 없어 앱에 직접 담았습니다(가사 검색 실패 방지) */
    jpiRD0djMHg: { title: '산토끼', text: '산토끼 토끼야 어디로 가느냐\n깡충깡충 뛰어서 어디로 가느냐\n뒷산에 올라가 콩 따 먹고\n앞산에 내려와 풀 떡 먹고\n깡충깡충 뛰어서 어디로 가느냐' },
    sCNieaRlhXM: { title: '곰 세 마리', text: '곰 세 마리가 한 집에 있어\n아빠 곰 엄마 곰 애기 곰\n아빠 곰은 뚱뚱해\n엄마 곰은 날씬해\n애기 곰은 너무 귀여워\n으쓱으쓱 잘도 한다' },
    SB4g_wf6l5Q: { title: '학교종', text: '학교종이 땡땡땡 어서 모이자\n선생님이 우리를 기다리신다\n학교종이 땡땡땡 어서 모이자\n사이좋게 오늘도 공부 잘하자' },
    O1AH5ABs8MA: { title: '나비야', text: '나비야 나비야 이리 날아오너라\n노랑나비 흰나비 춤을 추며 오너라\n봄바람에 꽃잎도 방긋방긋 웃으며\n참새도 짹짹짹 노래하며 춤춘다' },
    cXKqG_5oCzc: { title: '작은 별', text: '반짝반짝 작은 별 아름답게 비치네\n동쪽 하늘에서도 서쪽 하늘에서도\n반짝반짝 작은 별 아름답게 비치네' },
    VHWbb6as7oo: { title: '미소 속에 비친 그대', lock: 1, text: '너는 장미보다 아름답진 않지만\n그보다 더 진한 향기가\n너는 별빛보다 환하지 않지만\n그보다 더 따사로와\n\n탁자 위에 놓인 너의 사진을 보며\n슬픈 목소리로 불러 보지만\n아무 말도 없는 그댄\n나만을 바라보며 변함없는 미소를 주네\n\n내가 아는 사랑은\n그댈 위한 나의 마음 그리고 그대의 미소\n내가 아는 이별은 슬픔이라 생각했지\n하지만 너무나 슬퍼\n나는 울고 싶지 않아 다시 웃고 싶어졌지\n그런 미소 속에 비친 그대 모습 보면서\n다시 울고 싶어지면\n나는 그대를 생각하며 지난 추억에 빠져 있네 그대여\n\n내가 아는 사랑은\n그댈 위한 나의 마음 그리고 그대의 미소\n내가 아는 이별은 슬픔이라 생각했지\n하지만 너무나 슬퍼\n나는 울고 싶지 않아 다시 웃고 싶어졌지\n그런 미소 속에 비친 그대 모습 보면서\n다시 울고 싶어지면\n나는 그대를 생각하며 지난 추억에 빠져 있네 그대여\n\n울고 싶지 않아 다시 웃고 싶어졌지\n그런 미소 속에 비친 그대 모습 보면서\n다시 울고 싶어지면\n나는 그대를 생각하며 지난 추억에 빠져 있네 그대여' },
    '8mbcgRgaFP4': { title: '남자의 인생', lock: 1, text: '어둑어둑 해질 무렵 집으로 가는 길에\n빌딩 사이 지는 노을 가슴을 짠하게 하네\n광화문 사거리서 봉천동까지\n전철 두 번 갈아타고 지친 하루\n눈은 감고 귀는 반 뜨고 졸면서 집에 간다\n아버지란 그 이름은 그 이름은 남자의 인생\n\n그냥저냥 사는 것이 똑같은 하루하루\n출근하고 퇴근하고 그리고 캔 맥주 한잔\n홍대에서 버스 타고 쌍문동까지 서른아홉 정거장\n운 좋으면 앉아가고 아니면 서고 지쳐서 집에 간다\n남편이란 그 이름은 그 이름은 남자의 인생\n그 이름은 남자의 인생' }
  };

  /* lrclib에 한국어 제목으로 등록되지 않은 곡의 보조 검색 키 (2026-12-12 실측) */
  var LYRIC_KEYS = {
    'Eg-HVY6pQBk': [{ track_name: 'Cherry Blossom Ending', artist_name: 'Busker Busker' }],
    '4WkAVZ_ZsYM': [{ track_name: 'Good Day', artist_name: 'IU' }]
  };

  var K = {
    cur: 'ck.current', queue: 'ck.queue', hist: 'ck.history', credit: 'ck.credit',
    off: 'ck.lyrOffset', offBy: 'ck.lyrOffsetBy', size: 'ck.lyrSize', custom: 'ck.lyrCustom', group: 'ck.group',
    theme: 'hk.theme', vol: 'hk.vol', adAuto: 'hk.adAuto', adMute: 'hk.adMute', adMem: 'hk.adMem', bg: 'hk.bg', install: 'ck.installOff',
    vocal: 'ck.vocalId', rate: 'ck.rate', lyrCache: 'ck.lyrCache'
  };

  /* =========================================================
     1. 도우미
     ========================================================= */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function read(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function fmtPad(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function thumb(id, big) { return 'https://i.ytimg.com/vi/' + id + '/' + (big ? 'hqdefault' : 'mqdefault') + '.jpg'; }
  function nfc(x) { var s = String(x == null ? '' : x); return s.normalize ? s.normalize('NFC') : s; }
  function norm(x) { return nfc(x).toLowerCase().replace(/[\s\-–—.,'"()\[\]·/]/g, ''); }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  function parseYtId(input) {
    var s = String(input || '').trim();
    if (!s) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    var m = s.match(/(?:v=|\/embed\/|\/shorts\/|\/live\/|youtu\.be\/|\/v\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    m = s.match(/([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  /* 반주 채널 이름이 제목·가수에 섞여 들어오면 검색을 엉뚱한 곡으로 보냅니다. */
  var CHANNEL_ONLY = /^(어깨너머\s*통기타|은성\s*반주기|진짜\s*반주\s*올려요|라라노래방|싱잇|Singit|MR\.?\s*Acoustic|YouTube)$/i;
  function isChannelName(x) { return CHANNEL_ONLY.test(nfc(x).trim()); }

  function parseSongTitle(raw) {
    var s = nfc(raw).replace(/\[[^\]]*\]/g, ' ').split(/\s*\/\s*/)[0].replace(/\s*\|\s*/g, ' - ');
    var parts = s.split(/\s+-\s+/);
    function tidy(x) {
      return x
        .replace(/\((?:[^)]*(?:karaoke|노래방|MR|TJ|KY|금영|태진|inst|원곡|가사|lyrics|cover|커버|official|live|라이브|직캠|fancam|자막|고퀄리티|멜로디)[^)]*)\)/ig, ' ')
        .replace(/\([^)]*[A-Za-z]{2,}[^)]*\)/g, ' ')
        .replace(/\(\s*\d[\d\s.,:]*\)/g, ' ')
        .replace(/(어깨너머\s*통기타|은성\s*반주기|진짜\s*반주\s*올려요|라라노래방|싱잇|Singit|MR\.?\s*Acoustic|TJ\s*노래방|KY\s*노래방|금영\s*노래방|태진\s*노래방|노래방|반주|MR|가사포함|가사첨부|가사|lyrics|karaoke|instrumental|inst\.?|official|cover|커버|뮤직비디오|M\/V|MV|live|라이브|직캠|팬캠|fan\s*cam|1시간|반복재생|연속재생)/ig, ' ')
        .replace(/^[\s\-–—·|,]+|[\s\-–—·|,]+$/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var track = tidy(parts[0] || ''), artist = tidy(parts[1] || '');
    return { track: track || tidy(s), artist: artist };
  }

  /* =========================================================
     2. 상태
     ========================================================= */
  var st = {
    current: read(K.cur, null),
    queue: read(K.queue, []),
    history: read(K.hist, []),
    credit: read(K.credit, 10),
    offset: read(K.off, 0),
    baseOffset: read(K.off, 0),
    offsets: read(K.offBy, {}),
    size: read(K.size, 22),
    custom: read(K.custom, {}),
    group: read(K.group, 'all'),
    mood: 'all',
    theme: read(K.theme, 'dark'),
    bg: read(K.bg, 'video'),
    adAuto: read(K.adAuto, true),
    adMute: read(K.adMute, true),
    adMem: read(K.adMem, {}),
    vol: read(K.vol, 80),
    vocals: read(K.vocal, {}),
    rate: read(K.rate, 1)
  };
  if (!Array.isArray(st.queue)) st.queue = [];
  if (!Array.isArray(st.history)) st.history = [];
  if (!st.custom || typeof st.custom !== 'object' || Array.isArray(st.custom)) st.custom = {};
  if (!st.adMem || typeof st.adMem !== 'object' || Array.isArray(st.adMem)) st.adMem = {};
  if (!st.offsets || typeof st.offsets !== 'object' || Array.isArray(st.offsets)) st.offsets = {};
  if (!st.vocals || typeof st.vocals !== 'object' || Array.isArray(st.vocals)) st.vocals = {};
  Object.keys(st.vocals).forEach(function (k) {
    var e = st.vocals[k];
    if (!e || typeof e !== 'object' || typeof e.id !== 'string' || e.id.length !== 11) delete st.vocals[k];
  });
  Object.keys(st.offsets).forEach(function (k) {
    var v = st.offsets[k];
    if (typeof v !== 'number' || !isFinite(v)) delete st.offsets[k];
    else st.offsets[k] = clamp(Math.round(v * 10) / 10, -8, 8);
  });
  if (!AGES.some(function (a) { return a.k === st.group; })) st.group = 'all';
  /* 저장값이 깨져 있어도 앱이 멈추지 않게 형태를 보정합니다. */
  if (!st.current || typeof st.current !== 'object' || !st.current.id || typeof st.current.id !== 'string') st.current = null;
  st.queue = st.queue.filter(function (s) { return s && typeof s === 'object' && typeof s.id === 'string' && s.id.length === 11; });
  st.history = st.history.filter(function (h) { return h && typeof h === 'object' && typeof h.score === 'number' && isFinite(h.score); });
  st.credit = (typeof st.credit === 'number' && isFinite(st.credit)) ? clamp(Math.round(st.credit), 0, 999) : 10;
  st.offset = (typeof st.offset === 'number' && isFinite(st.offset)) ? clamp(st.offset, -8, 8) : 0;
  st.baseOffset = (typeof st.baseOffset === 'number' && isFinite(st.baseOffset)) ? clamp(st.baseOffset, -8, 8) : 0;
  st.size = (typeof st.size === 'number' && isFinite(st.size)) ? clamp(st.size, 16, 38) : 22;
  st.vol = (typeof st.vol === 'number' && isFinite(st.vol)) ? clamp(st.vol, 0, 100) : 80;
  st.rate = (typeof st.rate === 'number' && isFinite(st.rate)) ? st.rate : 1;
  if (['dark', 'light'].indexOf(st.theme) < 0) st.theme = 'dark';
  if (['video', 'art'].indexOf(st.bg) < 0) st.bg = 'video';

  function save() {
    write(K.cur, st.current); write(K.queue, st.queue);
    write(K.hist, st.history); write(K.credit, st.credit);
  }

  function songById(id) { for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i]; return null; }
  /* 붙여넣은 제목·가수로 카탈로그의 재생 확인된 반주를 찾습니다. */
  function findSongByName(title, artist) {
    var nt = norm(title || ''), na = norm(artist || '');
    if (!nt) return null;
    var best = null, bestScore = 0;
    for (var i = 0; i < CATALOG.length; i++) {
      var s = CATALOG[i], st2 = norm(s.t), sa = norm(s.a);
      if (!st2) continue;
      var sc = 0;
      if (st2 === nt) sc = 100;
      else if (nt.length >= 3 && (nt.indexOf(st2) >= 0 || st2.indexOf(nt) >= 0)) sc = 70 - Math.abs(st2.length - nt.length);
      if (sc && na && (na.indexOf(sa) >= 0 || sa.indexOf(na) >= 0)) sc += 30;
      if (sc > bestScore) { bestScore = sc; best = s; }
    }
    return bestScore >= 60 ? best : null;
  }
  function nowId() { return (st.current && (st.current.baseId || st.current.id)) || ''; }

  /* ---------- 재생 모드 · 따라부르기 ----------
     기본은 반주(MR)입니다. 따라부르기는 유튜브에서 보컬만 실시간으로 빼거나 넣을 수 없어,
     곡마다 미리 골라 둔 ‘원곡(가이드 보컬)’ 영상으로 바꿔 트는 방식입니다. */
  var playMode = 'mr';
  var RATES = [0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15];
  function nearestRate(v) {
    var best = 1, gap = 9;
    RATES.forEach(function (r) { var d = Math.abs(r - v); if (d < gap) { gap = d; best = r; } });
    return best;
  }
  function savedVocal(s) {
    if (!s) return null;
    var e = st.vocals[s.baseId || s.id] || st.vocals[s.id];
    return (e && e.id) ? e : null;
  }
  function vocalEntry(s) {
    var saved = savedVocal(s);
    if (saved) return vocalBroken[saved.id] ? null : { id: saved.id, mine: true };
    var c = songById(s.baseId || s.id) || songById(s.id);
    if (c && c.v && !vocalBroken[c.v]) return { id: c.v, mine: false };
    return null;
  }
  function vocalId(s) { var e = vocalEntry(s); return e ? e.id : ''; }
  /* 화면에 실제로 걸린 유튜브 영상 ID (모드에 따라 달라집니다) */
  function activeId() {
    if (!st.current) return '';
    return playMode === 'vocal' ? (vocalId(st.current) || st.current.id) : st.current.id;
  }
  function saveVocal(s, id) {
    if (!s || !id) return;
    st.vocals[s.baseId || s.id] = { id: id, at: new Date().toISOString() };
    write(K.vocal, st.vocals);
  }

  /* ---------- 곡별 가사 싱크 ----------
     곡(대체 반주 포함) 단위로 ±0.5초 조정값을 따로 기억합니다. 저장값이 없는 곡은
     기존 전역 설정(st.baseOffset)을 그대로 써서 예전 동작과 호환됩니다. */
  function offsetKey(s, m) {
    var b = (s && (s.baseId || s.id)) || '';
    var mode = m || playMode;
    return b ? (mode === 'vocal' ? b + '#v' : b) : '';
  }
  function savedOffset(id) {
    var v = st.offsets[id];
    return (typeof v === 'number' && isFinite(v)) ? v : null;
  }
  function offsetLabel(v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '초'; }
  function renderOffset() {
    var el = $('#lyrOff');
    if (el) el.textContent = offsetLabel(st.offset);
    var saved = $('#lyrSaved');
    if (!saved) return;
    var v = savedOffset(offsetKey(st.current));
    if (v === null) {
      saved.textContent = '이 곡에 맞춘 싱크는 이 브라우저에 곡별로 기억합니다.' +
        (playMode === 'vocal'
          ? ' 원곡 가사는 기본 0초에서 시작합니다.'
          : (st.baseOffset ? ' 저장값이 없는 곡은 기본 ' + offsetLabel(st.baseOffset) + '로 시작합니다.' : ''));
    } else {
      saved.textContent = '이 곡' + (playMode === 'vocal' ? ' 원곡' : '') + '은 ' + offsetLabel(v) + '로 기억하고 있습니다. 다음에 이 곡을 부르면 자동으로 적용됩니다.';
    }
  }
  function applySongOffset(s) {
    var v = savedOffset(offsetKey(s));
    st.offset = (v === null) ? (playMode === 'vocal' ? 0 : st.baseOffset) : v;
    renderOffset();
    lyr.lastIdx = -2;
    if (lyr.mode === 'synced') paintLyrics(playerTime());
  }
  function altList(s) {
    if (!s) return [];
    var base = songById(s.baseId || s.id);
    var list = (s.alt && s.alt.length ? s.alt : (base && base.alt)) || [];
    return list.slice();
  }
  function adCount(id) { var m = st.adMem[id]; return m && m.n ? m.n : 0; }
  function markAd(id) {
    if (!id) return;
    var m = st.adMem[id] || { n: 0 };
    m.n++; m.t = Date.now();
    st.adMem[id] = m;
    write(K.adMem, st.adMem);
  }

  /* =========================================================
     3. 뷰 전환
     ========================================================= */
  var view = 'find';

  function showView(name) {
    view = name;
    $$('.view').forEach(function (v) { v.classList.toggle('on', v.id === 'view-' + name); });
    $$('.nav button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === name); });
    if (name === 'queue') renderQueue();
    if (name === 'hist') renderHistory();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  var toastTimer = 0;
  function toast(msg, ms) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, ms || 2200);
  }

  /* =========================================================
     3-b. 모달·시트 — 포커스 이동, Esc, 배경 스크롤 잠금
     ========================================================= */
  var modals = [];
  function focusables(root) {
    return $$('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])', root).filter(function (el) {
      if (el.hidden || el.closest('[hidden]')) return false;
      return el.getClientRects().length > 0;
    });
  }
  function openModal(el) {
    if (!el || el.classList.contains('on')) return;
    el.classList.add('on');
    el.setAttribute('aria-hidden', 'false');
    modals.push({ el: el, prev: (document.activeElement && document.activeElement.focus) ? document.activeElement : null });
    document.body.classList.add('modal-open');
    var target = el.querySelector('.inner, .scorecard');
    if (target && target.focus) {
      try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) {} }
    }
  }
  function closeModal(el) {
    if (!el) return;
    var wasOpen = el.classList.contains('on');
    el.classList.remove('on');
    el.setAttribute('aria-hidden', 'true');
    var i = -1;
    for (var k = modals.length - 1; k >= 0; k--) { if (modals[k].el === el) { i = k; break; } }
    if (i >= 0) {
      var m = modals.splice(i, 1)[0];
      if (wasOpen && m.prev && m.prev.focus && document.contains(m.prev)) {
        try { m.prev.focus({ preventScroll: true }); } catch (e) { try { m.prev.focus(); } catch (e2) {} }
      }
    }
    if (!modals.length) document.body.classList.remove('modal-open');
  }
  function closeTopModal() {
    if (!modals.length) return false;
    closeModal(modals[modals.length - 1].el);
    return true;
  }

  /* =========================================================
     4. 탐색 렌더
     ========================================================= */
  function renderMoods() {
    $('#moods').innerHTML = MOODS.map(function (m) {
      var count = m.k === 'all' ? CATALOG.length : CATALOG.filter(function (s) { return s.m.indexOf(m.k) >= 0; }).length;
      return '<button class="mood' + (st.mood === m.k ? ' on' : '') + '" data-mood="' + m.k + '">' +
        '<img loading="lazy" src="' + thumb(m.cover, true) + '" alt="">' +
        '<span>' + esc(m.label) + '<small>' + m.sub + ' · ' + count + '</small></span></button>';
    }).join('');
  }

  function renderAges() {
    $('#ages').innerHTML = AGES.map(function (a) {
      return '<button class="age' + (st.group === a.k ? ' on' : '') + '" data-age="' + a.k + '" role="tab" aria-selected="' + (st.group === a.k) + '">' + esc(a.label) + '</button>';
    }).join('');
  }

  function query() { return $('#q').value.trim(); }

  /* 초성 검색 — 'ㅅㅌㄲ'만 쳐도 산토끼를 찾습니다. */
  var CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  function chosung(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += CHO[Math.floor((c - 0xAC00) / 588)];
    }
    return out;
  }
  /* 검색은 낱말 단위입니다 — '산토끼 동요'처럼 두 낱말을 넣어도 찾습니다.
     예전에는 공백을 지운 '산토끼동요' 한 덩어리로 비교해서 아예 결과가 없었습니다.
     숫자 0과 알파벳 O는 서로 바꾸어도 맞춥니다('A20 LITE' ↔ 'A2O LITE'). */
  function foldNum(s) { return s.replace(/0/g, 'o'); }
  function matchesQuery(s, q) {
    if (!q) return true;
    var hay = norm(s.t) + '|' + norm(s.a) + '|' + norm(s.ch) + '|' + norm(s.t + s.a);
    var hayF = foldNum(hay);
    var words = String(q).split(/\s+/).filter(Boolean);
    var all = words.length > 0 && words.every(function (w) {
      var n = norm(w);
      return hay.indexOf(n) >= 0 || hayF.indexOf(foldNum(n)) >= 0;
    });
    if (all) return true;
    var jamo = q.replace(/\s+/g, '');
    return /^[ㄱ-ㅎ]+$/.test(jamo) && chosung(s.t).indexOf(jamo) >= 0;
  }

  function filtered() {
    var q = query();
    var list = CATALOG.filter(function (s) {
      if (q) return matchesQuery(s, q);
      if (st.mood !== 'all' && s.m.indexOf(st.mood) < 0) return false;
      if (st.group !== 'all' && s.g !== st.group) return false;
      return true;
    });
    return list;
  }

  function renderList() {
    var q = query();
    var items = filtered();
    var mood = MOODS.filter(function (m) { return m.k === st.mood; })[0] || MOODS[0];
    var age = AGES.filter(function (a) { return a.k === st.group; })[0];
    $('#qClear').hidden = !q;
    document.body.classList.toggle('searching', !!q);
    $('#listTitle').textContent = q ? '‘' + q + '’ 검색 결과' : (mood.k === 'all' ? (st.group === 'all' ? '큐레이션' : age.label + ' 인기곡') : mood.label);
    $('#listCount').textContent = items.length + '곡';
    $('#songs').innerHTML = items.length ? items.map(function (s) {
      var now = !!st.current && nowId() === s.id;
      return '<li class="song' + (now ? ' now' : '') + '" data-id="' + s.id + '">' +
        '<span class="art"><img loading="lazy" src="' + thumb(s.id) + '" alt="">' +
          '<span class="eq"><i></i><i></i><i></i></span></span>' +
        '<div class="m"><b>' + esc(s.t) + (now ? '<span class="tag">NOW</span>' : '') + '</b>' +
          '<span>' + esc(s.a) + ' · ' + esc(s.ch) + '</span></div>' +
        '<span class="dur">' + fmt(s.sec) + '</span>' +
        '<div class="acts">' +
          '<button class="sbtn" data-act="add" aria-label="예약에 담기"><svg class="i"><use href="#i-plus"/></svg></button>' +
          '<button class="sbtn go" data-act="now" aria-label="바로 부르기"><svg class="i"><use href="#i-play"/></svg></button>' +
        '</div></li>';
    }).join('') : '<li class="empty tjempty">' +
        '<b class="etitle">‘' + esc(q || mood.label) + '’는 아직 목록에 없어요</b>' +
        '<p class="esub">이 앱은 <b>화면 재생이 확인된 반주</b>만 담습니다. 유튜브에서 마음에 드는 반주를 찾아 주소만 붙여넣으면 바로 부를 수 있어요. TJ·금영 공식 영상은 화면 재생이 막혀(오류 150) 앱에서 틀 수 없습니다.</p>' +
        '<a class="ytlink" href="' + CHANNELS.yt.search + encodeURIComponent((q ? q + ' ' : '') + '반주 MR') + '" target="_blank" rel="noopener">유튜브에서 ‘' + esc(q || '노래방') + '’ 반주 찾기<svg class="i sm"><use href="#i-ext"/></svg></a>' +
        '<div class="links">' +
          '<button class="mini" data-do="paste">주소 붙여넣기</button>' +
          '<a class="mini" href="' + CHANNELS.tj.search + encodeURIComponent(q || '노래방') + '" target="_blank" rel="noopener">TJ노래방 채널</a>' +
        '</div></li>';

    $('#listNote').textContent = items.length
      ? '총 ' + CATALOG.length + '곡 · 2026-12-12 화면 재생 실측 확인 · TJ 공식 채널 영상은 재생 차단(오류 150)으로 제외'
      : '목록에 없어도 유튜브에서 찾아 주소만 붙여넣으면 부를 수 있어요.';

    /* 검색어가 있으면 유튜브에서도 같이 찾아 봅니다(목록에 없는 곡도 바로 띄기 위해). */
    if (q) armLive(q); else liveReset();
  }

  /* ---------- 온라인 검색 (유튜브) ----------
     정적 GitHub Pages 앱은 유튜브 검색 페이지를 직접 읽을 수 없습니다(CORS 헤더가 없습니다).
     그래서 CORS를 허용하는 공개 Invidious 미러를 씁니다.
     2026-12-12 실측: invidious.f5.si → HTTP 200 · Access-Control-Allow-Origin: * · 20건 정상.
     나머지 공개 미러는 403/521/000(죽음)이어서 예비 목록으로만 둡니다.
     미러는 언제든 죽으므로 짧게 여러 곳을 시도하고, 전부 실패하면
     '유튜브에서 찾기 + 주소 붙여넣기'로 안내합니다. */
  var LIVE_HOSTS = [
    'https://invidious.f5.si',
    'https://invidious.protokolla.fi',
    'https://invidious.jing.rocks'
  ];
  var live = { q: '', items: [], state: 'idle', seq: 0, err: '', cache: {}, t: 0 };

  function liveFetch(host, q, ms) {
    return new Promise(function (resolve, reject) {
      var ctl = null, timer = 0;
      try {
        ctl = new AbortController();
        timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms);
      } catch (e) {}
      fetch(host + '/api/v1/search?q=' + encodeURIComponent(q), ctl ? { signal: ctl.signal } : {})
        .then(function (r) { if (!r.ok) throw new Error('http' + r.status); return r.json(); })
        .then(function (d) { clearTimeout(timer); resolve(d); })
        .catch(function (e) { clearTimeout(timer); reject(e); });
    });
  }

  /* 0↔O 혼동·공백·대소문자는 유튜브 검색도 잘 견디지만,
     결과가 비면 한 번 더 바꿔 넣어 봅니다. ('A20 LITE' ↔ 'A2O LITE') */
  function liveVariants(q) {
    var out = [q];
    var sw = q.replace(/0/g, 'O').replace(/o/g, '0');
    if (sw !== q) out.push(sw);
    var sw2 = q.replace(/0/g, 'o');
    if (sw2 !== q && out.indexOf(sw2) < 0) out.push(sw2);
    return out;
  }

  function liveSearch(q) {
    if (!q || q.length < 1) { liveReset(); return; }
    var key = norm(q);
    if (live.cache[key] && Date.now() - live.cache[key].at < 120000) {
      live.q = q; live.items = live.cache[key].items; live.state = 'done'; live.err = '';
      renderLive();
      return;
    }
    var seq = ++live.seq;
    live.q = q; live.items = []; live.state = 'loading'; live.err = '';
    renderLive();
    var variants = liveVariants(q);
    var vi = 0;
    function tryVariants() {
      if (seq !== live.seq) return;
      if (vi >= variants.length) { }
      var vq = variants[vi++];
      function tryHost(i) {
        if (seq !== live.seq) return;
        if (i >= LIVE_HOSTS.length) {
          if (vi < variants.length) { tryVariants(); return; }
          live.state = 'error';
          live.err = '지금은 온라인 검색을 쓸 수 없어요';
          renderLive();
          return;
        }
        liveFetch(LIVE_HOSTS[i], vq, 6500).then(function (d) {
          if (seq !== live.seq) return;
          var items = (Array.isArray(d) ? d : []).filter(function (v) { return v && v.videoId; }).map(function (v) {
            return {
              id: v.videoId,
              t: nfc(v.title || ''),
              a: nfc(v.author || ''),
              sec: parseInt(v.lengthSeconds, 10) || 0,
              views: v.viewCount || 0,
              blocked: /TJ\s*노래방|TJ Karaoke|금영|KY Karaoke|태진/i.test((v.author || '') + ' ' + (v.title || ''))
            };
          });
          if (!items.length) { tryHost(i + 1); return; }
          live.items = items.slice(0, 10);
          live.state = 'done'; live.err = '';
          live.cache[key] = { at: Date.now(), items: live.items };
          renderLive();
        }).catch(function () { tryHost(i + 1); });
      }
      tryHost(0);
    }
    tryVariants();
  }

  function liveReset() {
    live.seq++;
    live.q = ''; live.items = []; live.state = 'idle'; live.err = '';
    renderLive();
  }

  /* 타이핑 중에는 마지막 입력만 검색합니다(420ms). */
  function armLive(q) {
    if (live.q === q && (live.state === 'loading' || live.state === 'done')) return;
    clearTimeout(live.t);
    live.t = setTimeout(function () { liveSearch(q); }, 420);
  }

  function renderLive(errText) {
    var wrap = $('#liveWrap');
    if (!wrap) return;
    var q = live.q;
    var show = !!q && live.state !== 'idle';
    wrap.hidden = !show;
    if (!show) return;
    $('#liveTitle').textContent = '유튜브 검색 결과';
    var box = $('#liveSongs');
    var note = $('#liveNote');
    if (live.state === 'loading') {
      $('#liveCount').textContent = '';
      box.innerHTML = '<li class="empty" style="padding:18px 12px"><b class="etitle">유튜브에서 ‘' + esc(q) + '’ 찾는 중…</b></li>';
      note.textContent = '';
      return;
    }
    if (live.state === 'error') {
      $('#liveCount').textContent = '';
      box.innerHTML = '<li class="empty" style="padding:16px 12px">' +
        '<b class="etitle">' + esc(errText || live.err || '온라인 검색을 쓸 수 없어요') + '</b>' +
        '<p class="esub">앱은 화면 재생이 확인된 반주만 담습니다. 유튜브에서 찾은 주소를 붙여넣으면 바로 부를 수 있어요.</p>' +
        '<div class="links"><button class="mini" data-do="paste">주소 붙여넣기</button>' +
        '<a class="mini" href="' + CHANNELS.yt.search + encodeURIComponent(q + ' 반주 MR') + '" target="_blank" rel="noopener">유튜브에서 찾기</a></div></li>';
      note.textContent = '유튜브에서도 같은 검색어로 찾아 볼 수 있습니다.';
      return;
    }
    var items = live.items;
    $('#liveCount').textContent = items.length + '개';
    box.innerHTML = items.map(function (v) {
      return '<li class="song live" data-live="1" data-id="' + v.id + '">' +
        '<span class="art"><img loading="lazy" src="' + thumb(v.id) + '" alt="">' +
          (v.blocked ? '<span class="blk" title="유튜브에서만 재생">TJ</span>' : '') + '</span>' +
        '<div class="m"><b>' + esc(v.t) + '</b><span>' + esc(v.a) + '</span></div>' +
        '<span class="dur">' + (v.sec ? fmt(v.sec) : '') + '</span>' +
        '<div class="acts">' +
          '<button class="sbtn go" data-act="live" aria-label="이 영상으로 부르기"><svg class="i"><use href="#i-play"/></svg></button>' +
        '</div></li>';
    }).join('');
    note.textContent = '유튜브 검색 결과입니다. 반주(MR)인지 확인하고 고르세요. TJ·금영 공식 영상은 화면 재생이 막혀(오류 150) 앱에서 틀 수 없습니다.';
  }

  function playLive(id) {
    var it = null;
    for (var i = 0; i < live.items.length; i++) if (live.items[i].id === id) { it = live.items[i]; break; }
    if (!it && st.queue.length) it = null;
    if (!it) return;
    var base = { id: it.id, title: it.t, artist: it.a, sec: it.sec || 0, ch: it.a, m: [], alt: [] };
    playSong(base);
    if (it.blocked) toast('TJ·금영 공식 영상은 화면 재생이 막힐 수 있어요 · 안 되면 유튜브에서 열어 주세요', 3200);
    else toast('유튜브 검색 결과로 무대를 엽니다', 2000);
  }

  function updateNowMarkers() {
    $$('#songs .song').forEach(function (li) {
      li.classList.toggle('now', !!st.current && nowId() === li.getAttribute('data-id'));
    });
  }

  /* =========================================================
     5. 예약 · 기록
     ========================================================= */
  function queueItem(s) { return { id: s.id, baseId: s.baseId || s.id, alt: altList(s), title: s.t || s.title, artist: s.a || s.artist || '', dur: s.sec ? fmt(s.sec) : (s.dur || ''), sec: s.sec || 0, ch: s.ch || '', uid: uid() }; }
  function itemSec(s) {
    if (!s) return 0;
    if (s.sec > 0) return s.sec;
    var c = songById(s.id);
    if (c && c.sec > 0) return c.sec;
    var m = String(s.dur || '').split(':');
    if (m.length === 2) return (parseInt(m[0], 10) || 0) * 60 + (parseInt(m[1], 10) || 0);
    return 0;
  }

  function renderQueue() {
    var q = st.queue;
    $('#qCount').textContent = q.length + ' WAITING';
    $('#qBadge').hidden = !q.length;
    $('#qBadge').textContent = q.length;
    $('#tQ').textContent = q.length;
    var total = q.reduce(function (a, s) { return a + itemSec(s); }, 0);
    if ($('#qMeta')) {
      $('#qMeta').innerHTML = q.length
        ? '대기 <b>' + q.length + '곡</b>' + (total ? ' · 약 ' + Math.max(1, Math.round(total / 60)) + '분' : '') + ' · 곡이 끝나면 자동으로 이어집니다'
        : '예약이 비어 있습니다. 찾기에서 곡을 담으면 무대에서 자동으로 이어집니다.';
    }
    $('#queueList').innerHTML = q.length ? q.map(function (s, i) {
      return '<li class="qrow' + (i === 0 ? ' next' : '') + '" data-uid="' + esc(s.uid) + '">' +
        '<span class="no">' + (i === 0 ? 'NEXT' : ('0' + (i + 1)).slice(-2)) + '</span>' +
        '<img loading="lazy" src="' + thumb(s.id) + '" alt="">' +
        '<div class="m"><b>' + esc(s.title) + '</b><span>' + esc(s.artist || '유튜브 영상') + (s.dur ? ' · ' + esc(s.dur) : '') + '</span></div>' +
        '<div class="acts">' +
          (i > 0 ? '<button class="sbtn" data-q="up" aria-label="위로"><svg class="i"><use href="#i-up"/></svg></button>' : '') +
          (i < q.length - 1 ? '<button class="sbtn" data-q="down" aria-label="아래로"><svg class="i"><use href="#i-down"/></svg></button>' : '') +
          '<button class="sbtn go" data-q="now" aria-label="바로"><svg class="i"><use href="#i-play"/></svg></button>' +
          '<button class="sbtn" data-q="del" aria-label="삭제"><svg class="i"><use href="#i-trash"/></svg></button>' +
        '</div></li>';
    }).join('') : '<li class="empty">예약이 비어 있어요.<br>찾기에서 곡을 담아 보세요.</li>';
    renderRail();
    renderQueueSheet();
  }

  function renderHistory() {
    var h = st.history.slice().sort(function (a, b) { return b.score - a.score; });
    $('#rankEmpty').style.display = h.length ? 'none' : 'block';
    $('#rankList').innerHTML = h.slice(0, 10).map(function (r, i) {
      return '<li class="' + (i === 0 ? 'top' : '') + '"><span class="pos">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
        '<div class="rt"><b>' + esc(r.title) + '</b><span>' + esc(r.at) + '</span></div>' +
        '<span class="sc">' + r.score + '<small>점</small></span></li>';
    }).join('');
    $('#histCount').textContent = st.history.length ? st.history.length + ' 기록' : '';
    $('#histList').innerHTML = st.history.length ? st.history.slice().reverse().map(function (r) {
      return '<li><div><b>' + esc(r.title) + '</b><br><span>' + esc(r.at) + '</span></div><span class="hs">' + r.score + '점</span></li>';
    }).join('') : '<li class="empty" style="justify-content:center">기록이 없습니다.</li>';
    var best = h[0];
    $('#railBest').textContent = best ? best.score : '—';
    $('#railBestSong').textContent = best ? best.title : '기록 없음';
  }

  function renderRail() {
    var s = st.current;
    $('#railArt').src = s ? thumb(s.id, true) : 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    $('#railTitle').textContent = s ? (s.title || '—') : '아직 곡을 고르지 않았어요';
    $('#railMeta').textContent = s ? [s.artist, s.dur].filter(Boolean).join(' · ') : '곡을 고르면 여기에 표시됩니다';
    var q = st.queue.slice(0, 4);
    $('#railQueue').innerHTML = q.length ? q.map(function (x, i) {
      return '<div class="rmini"><b>' + (i + 1) + '. ' + esc(x.title) + '</b><span>' + esc(x.artist || '') + '</span></div>';
    }).join('') : '<div class="rmini"><b style="color:var(--ink-4)">예약 없음</b><span></span></div>';
  }

  function renderMini() {
    var s = st.current;
    $('#miniPlayer').classList.toggle('on', !!s);
    document.body.classList.toggle('has-mini', !!s);
    if (!s) return;
    $('#miniArt').src = thumb(s.id);
    $('#miniTitle').textContent = s.title || '—';
    $('#miniMeta').textContent = [s.artist, fmt(playerTime()) + ' / ' + fmt(playerDuration() || s.sec)].filter(Boolean).join(' · ');
  }

  /* =========================================================
     6. 화면 켜둠 · 절전
     ========================================================= */
  var wake = { lock: null, want: true, supported: !!(navigator.wakeLock && navigator.wakeLock.request) };
  var sleepOn = false;

  function needWake() {
    if (!wake.supported || !wake.want) return false;
    if (sleepOn) return true;
    if (!st.current) return false;
    return !$('#stage').classList.contains('hidden') || isPlaying();
  }
  function updateWakeUI() {
    var live = !!wake.lock;
    $('#tWake').classList.toggle('on', live);
    if (!wake.supported) { $('#tWake').title = '이 브라우저는 화면 켜둠을 지원하지 않습니다'; }
  }
  function acquireWake() {
    if (!needWake() || wake.lock) return;
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    try {
      navigator.wakeLock.request('screen').then(function (lock) {
        wake.lock = lock;
        lock.addEventListener('release', function () { wake.lock = null; updateWakeUI(); });
        updateWakeUI();
      }).catch(function () { updateWakeUI(); });
    } catch (e) {}
  }
  function releaseWake() {
    if (wake.lock) { try { wake.lock.release(); } catch (e) {} wake.lock = null; }
    updateWakeUI();
  }
  function syncWake() { if (needWake()) acquireWake(); else releaseWake(); updateWakeUI(); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') syncWake(); });

  function isPlaying() {
    if (mode === 'api' && player && player.getPlayerState) { try { return player.getPlayerState() === 1; } catch (e) { return false; } }
    return false;
  }

  function sleepText() {
    var cur = playerTime(), dur = playerDuration() || (st.current && st.current.sec) || 0;
    var state = mode === 'api' && player ? (isPlaying() ? '재생 중' : '일시정지') : '대기';
    return state + '   ' + fmt(cur) + (dur ? ' / ' + fmt(dur) : '');
  }
  function updateSleepText() {
    var s = st.current;
    $('#sleepTitle').textContent = s ? (s.title + (s.artist ? ' — ' + s.artist : '')) : '곡을 고르지 않았습니다';
    $('#sleepMeta').textContent = s ? sleepText() : '—';
  }
  var sleepHold = 0, sleepSwallow = false, sleepLast = 0;
  function openSleep() {
    if (!st.current) { toast('먼저 곡을 골라 주세요'); return; }
    sleepOn = true;
    updateSleepText();
    $('#sleepOverlay').classList.add('on');
    $('#sleepOverlay').setAttribute('aria-hidden', 'false');
    document.body.classList.add('sleeping');
    syncWake();
  }
  function closeSleep() {
    if (!sleepOn) return;
    sleepOn = false; sleepHold = 0; sleepSwallow = false;
    $('#sleepOverlay').classList.remove('on');
    $('#sleepOverlay').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sleeping');
    syncWake();
  }

  /* =========================================================
     7. YouTube
     ========================================================= */
  var HTTP_OK = /^https?:$/.test(location.protocol);
  var mode = HTTP_OK ? 'api' : 'file';
  var player = null, apiPromise = null, gen = 0;
  var resumeAt = 0;
  var vocalBroken = {};
  var playerStartAt = 0, adLog = [];
  var tickTimer = 0;

  function loadAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (apiPromise) return apiPromise;
    apiPromise = new Promise(function (resolve, reject) {
      var done = false;
      window.onYouTubeIframeAPIReady = function () { done = true; resolve(); };
      var script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = function () { if (!done) reject(new Error('api')); };
      document.head.appendChild(script);
      setTimeout(function () { if (!done) reject(new Error('timeout')); }, 9000);
    });
    return apiPromise;
  }

  function playerTime() {
    if (mode === 'api' && player && player.getCurrentTime) { try { return player.getCurrentTime() || 0; } catch (e) {} }
    return 0;
  }
  function playerDuration() {
    if (mode === 'api' && player && player.getDuration) { try { var d = player.getDuration() || 0; if (d > 0) return d; } catch (e) {} }
    return (st.current && st.current.sec) || 0;
  }

  function mountPlayer(song, autoplay) {
    var s = st.current;
    if (!s) return;
    if (mode === 'file') { showEmbedFallback(s, 'file'); return; }
    var vid = activeId();
    if (!vid) { showEmbedFallback(s, 'api'); return; }
    $('#ytHost').innerHTML = '<div id="ytp' + (++gen) + '" style="width:100%;height:100%"></div>';
    var boxId = 'ytp' + gen;
    $('#ytHost').classList.remove('art');
    AD.cued = false; AD.muted = false; AD.armed = !!autoplay;
    var mountGen = gen;
    loadAPI().then(function () {
      if (player) { try { player.destroy(); } catch (e) {} player = null; }
      player = new window.YT.Player(boxId, {
        videoId: vid,
        width: '100%', height: '100%',
        playerVars: {
          autoplay: autoplay ? 1 : 0, rel: 0, playsinline: 1, modestbranding: 1,
          iv_load_policy: 3, controls: 0, disablekb: 1, fs: 0, origin: location.origin
        },
        events: {
          onReady: function (e) {
            if (mountGen !== gen) return;
            playerStartAt = performance.now();
            AD.cued = false;
            try { e.target.setVolume(st.vol); } catch (err) {}
            try { e.target.setPlaybackRate(playMode === 'vocal' ? rate : 1); } catch (err) {}
            if (resumeAt > 2) {
              var at = resumeAt; resumeAt = 0;
              var d = 0; try { d = e.target.getDuration() || 0; } catch (err) {}
              var to = (d > 12) ? Math.min(at, d - 8) : at;
              try { e.target.seekTo(Math.max(0, to), true); } catch (err) {}
              if (autoplay) { try { e.target.playVideo(); } catch (err) {} }
              setLive(playMode === 'vocal' ? '원곡 보컬 · 이어서' : '반주 준비 중');
            } else {
              if (autoplay) { try { e.target.playVideo(); } catch (err) {} }
              setLive(playMode === 'vocal' ? '원곡 보컬 준비 중' : '반주 준비 중');
            }
          },
          onStateChange: onState,
          onError: onError
        }
      });
    }).catch(function () {
      mode = 'plain';
      showEmbedFallback(s, 'api');
    });
  }

  function syncSwap() {
    var s = st.current, btn = $('#lySwap');
    if (!btn) return;
    var m = s ? findSongByName(s.title || s.t || '', s.artist || s.a || '') : null;
    if (m && s && m.id !== s.id) {
      btn.hidden = false;
      btn.setAttribute('data-id', m.id);
      btn.textContent = '‘' + m.t + '’ 반주로 바꾸기';
    } else btn.hidden = true;
  }

  function showEmbedFallback(song, reason) {
    setLive('화면 재생 불가');
    showAd(false);
    var yt = $('#lyYt');
    if (song) { yt.href = 'https://www.youtube.com/watch?v=' + song.id; yt.hidden = false; }
    syncSwap();
    $('#lyEmpty').hidden = false;
    $('#lyBig').textContent = reason === 'file' ? '앱으로 설치하면 재생됩니다' : '이 영상은 화면에 못 띄워요';
    setLyNote('');
    $('#lyEmptyMsg').textContent = reason === 'file'
      ? '파일로 연 페이지(file://)라 브라우저가 화면 재생을 막습니다. 홈 화면 앱으로 설치하면 재생됩니다.'
      : '이 영상은 화면에 띄울 수 없습니다. 유튜브에서 바로 여세요.';
    $('#lyInner').innerHTML = '';
  }

  function onState(e) {
    var s = e.data;
    if (s === 1) { setLive(playMode === 'vocal' ? '원곡 보컬 재생 중' : '반주 재생 중'); AD.armed = true; }
    /* 프리롤 광고는 상태 2(paused)로 보고됩니다 — '일시정지'라고 적으면 앱이 멈춘 줄 압니다. */
    else if (s === 2) { setLive(AD.on ? '광고 재생 중' : '일시정지'); }
    else if (s === 3) { setLive(AD.on ? '광고 준비 중' : '준비 중'); }
    else if (s === 0) {
      setLive('곡 종료');
      showAd(false);
      if (st.queue.length) { toast('곡이 끝나 다음 곡으로 넘어갑니다'); setTimeout(function () { playNext(true); }, 900); }
      else toast('곡이 끝났어요. 완료를 눌러 채점하거나 다음 곡을 담아 주세요', 3200);
    }
    syncWake();
  }

  function onError(e) {
    var code = e && e.data;
    var msg = {
      2: '주소가 올바르지 않은 영상입니다.',
      5: '브라우저에서 재생할 수 없는 형식입니다.',
      100: '비공개이거나 삭제된 영상입니다.',
      101: '영상 소유자가 화면 내 재생을 막았습니다.',
      150: '영상 소유자가 화면 내 재생을 막았습니다.'
    }[code] || '화면 안에서 재생할 수 없습니다 (오류 ' + code + ')';
    var s = st.current;
    var isTJ = s && /TJ\s*노래방|TJ Karaoke/i.test((s.ch || '') + ' ' + (s.title || ''));
    setLive('재생 불가');
    adLog.push({ at: Date.now(), kind: 'error', code: code, id: s && activeId() });
    /* 따라부르기 영상이 막혔으면 곡을 끊지 않고 반주로 돌아갑니다. */
    if (playMode === 'vocal' && s) {
      var bad = activeId();
      if (bad && savedVocal(s) && savedVocal(s).id === bad) {
        try { delete st.vocals[s.baseId || s.id]; write(K.vocal, st.vocals); } catch (err) {}
      }
      vocalBroken[bad] = 1;
      playMode = 'mr';
      applySongOffset(s);
      syncModeUI();
      mountPlayer(s, true);
      toast('원곡 영상이 화면 재생을 막아 두어 반주로 돌아갑니다', 3200);
      return;
    }
    $('#lyEmpty').hidden = false;
    $('#lyBig').textContent = '이 영상은 화면에 못 띄워요';
    setLyNote('');
    $('#lyEmptyMsg').innerHTML = esc(msg) + (code === 150 || code === 101
      ? '<br><br>TJ노래방 공식 채널 영상은 이렇게 막혀 있습니다(오류 150 실측). 유튜브에서 열거나, 재생되는 MR로 바꿔 주세요.' : '');
    $('#lyInner').innerHTML = '';
    var yt = $('#lyYt');
    if (s) { yt.href = 'https://www.youtube.com/watch?v=' + s.id; yt.hidden = false; }
    syncSwap();
    toast('유튜브에서 열어 반주를 틀어 주세요', 3000);
  }

  function setLive(t) {
    $('#stLive').lastChild.nodeValue = t;
    $('#stLive').classList.toggle('idle', !/재생 중/.test(t));
  }

  function playSong(song) {
    if (!song) return;
    var isNew = !st.current || st.current.id !== song.id;
    /* 기본은 언제나 반주(MR)입니다. 따라부르기는 무대에서 직접 고를 때만 켜집니다. */
    playMode = 'mr';
    resumeAt = 0;
    ab.a = null; ab.b = null; ab.on = false;
    var norm2 = Object.assign({}, song);
    norm2.title = norm2.title || norm2.t || '유튜브 영상';
    norm2.artist = norm2.artist || norm2.a || '';
    norm2.sec = norm2.sec || 0;
    norm2.baseId = norm2.baseId || norm2.id;
    if (!norm2.alt) norm2.alt = altList(norm2);
    st.current = Object.assign(norm2, { uid: song.uid || uid() });
    var usedAlt = false;
    /* 지난번 광고가 있던 영상이면, 대체 반주가 있을 때 그것으로 시작합니다. */
    if (isNew && adCount(st.current.id) > 0 && hasAltNow()) {
      var altId = altCandidates(st.current)[0];
      if (altId) {
        st.current.id = altId;
        st.current.ch = '대체 반주';
        st.current.sec = 0;
        usedAlt = true;
      }
    }
    if (isNew) {
      var savedOff = savedOffset(offsetKey(st.current));
      st.offset = (savedOff === null) ? st.baseOffset : savedOff;
      AD.tries = 0; AD.cued = false;
      lyr.reset();
      renderLyrics();
      $('#lyYt').hidden = true;
      $('#lySwap').hidden = true;
      $('#lyEmptyMsg').textContent = '싱크 가사를 찾는 중입니다…';
    }
    save();
    renderOffset();
    renderStage();
    renderList();
    renderRail();
    renderMini();
    openStage();
    showAd(false);
    mountPlayer(st.current, true);
    loadLyrics(st.current);
    syncModeUI();
    syncWake();
    if (isNew) vibrate(8);
    if (usedAlt) toast('지난번 광고가 있던 영상이라 다른 반주로 시작합니다', 2800);
  }

  function playNext(auto) {
    if (!st.queue.length) { toast('예약이 비어 있어요'); return; }
    var next = st.queue.shift();
    save(); renderQueue();
    playSong(next);
  }

  function restartSong() {
    if (!st.current) { toast('먼저 곡을 골라 주세요'); return; }
    showAd(false);
    if (mode === 'api' && player && player.seekTo) {
      try { player.seekTo(0, true); player.playVideo(); } catch (e) {}
      playerStartAt = performance.now(); AD.tries = 0; AD.cued = false;
      lyr.lastIdx = -2;
      toast('처음부터 다시');
    } else {
      mountPlayer(st.current, true);
      toast('반주를 다시 불러옵니다');
    }
    vibrate(6);
  }

  function togglePause() {
    if (mode !== 'api' || !player) { toast('재생 준비 중입니다'); return; }
    try {
      if (player.getPlayerState() === 1) { player.pauseVideo(); $('#miniToggle').innerHTML = '<svg class="i"><use href="#i-play"/></svg>'; setLive('일시정지'); }
      else { player.playVideo(); AD.armed = true; $('#miniToggle').innerHTML = '<svg class="i"><use href="#i-pause"/></svg>'; setLive(playMode === 'vocal' ? '원곡 보컬 재생 중' : '반주 재생 중'); }
    } catch (e) {}
    syncWake();
  }

  /* ---------- 따라부르기 · 연습 도구 ---------- */
  var ab = { a: null, b: null, on: false };
  var rate = 1;

  function setPlayMode(m, opts) {
    opts = opts || {};
    var s = st.current;
    if (!s) { toast('먼저 곡을 골라 주세요'); return; }
    if (m === playMode) return;
    if (m === 'vocal' && !vocalId(s)) { openVocalSheet(); return; }
    var at = playerTime();
    playMode = m;
    /* 인트로 길이가 다른 두 영상이므로, 같은 지점에서 이어 듣고 싶을 때만 이동합니다. */
    resumeAt = (!opts.fromStart && at > 2) ? at : 0;
    ab.a = null; ab.b = null; ab.on = false;
    applySongOffset(s);
    syncModeUI();
    showAd(false);
    mountPlayer(s, true);
    lyr.lastIdx = -2;
    if (lyr.mode === 'none' && s) loadLyrics(s);
    toast(m === 'vocal'
      ? (resumeAt > 0 ? '따라부르기 · 원곡 보컬로 이어 듣습니다' : '따라부르기 · 원곡(가이드 보컬)으로 바꿨습니다')
      : (resumeAt > 0 ? '반주 MR로 이어 듣습니다' : '반주 MR로 돌아왔습니다'), 2400);
    vibrate(6);
  }

  function syncModeUI() {
    var mr = $('#segMr'), vo = $('#segVocal');
    if (!mr || !vo) return;
    mr.classList.toggle('on', playMode === 'mr');
    vo.classList.toggle('on', playMode === 'vocal');
    mr.setAttribute('aria-pressed', String(playMode === 'mr'));
    vo.setAttribute('aria-pressed', String(playMode === 'vocal'));
    vo.classList.toggle('lacks', !!st.current && !vocalId(st.current));
    $$('.pract').forEach(function (el) { el.hidden = playMode !== 'vocal'; });
    var rv = $('#rateVal'); if (rv) rv.textContent = rate + 'x';
    var av = $('#abVal'); if (av) av.textContent = ab.on ? 'ON' : (ab.a !== null ? 'B?' : 'A-B');
    var tb = $('#tAb'); if (tb) tb.classList.toggle('on', !!ab.on);
    abMark();
  }

  function abMark() {
    var ea = $('#abMa'), eb = $('#abMb');
    if (!ea || !eb) return;
    var dur = playerDuration() || 0;
    ea.hidden = !(ab.a !== null && dur > 0);
    eb.hidden = !(ab.b !== null && dur > 0);
    if (!ea.hidden) ea.style.left = clamp(ab.a / dur * 100, 0, 100) + '%';
    if (!eb.hidden) eb.style.left = clamp(ab.b / dur * 100, 0, 100) + '%';
  }

  function tapAb() {
    if (playMode !== 'vocal') return;
    var cur = playerTime();
    if (ab.a === null) {
      ab.a = cur; ab.b = null; ab.on = false;
      toast('A 지점 ' + fmt(cur) + ' · 이제 멈출 곳에서 한 번 더', 2400);
    } else if (ab.b === null) {
      if (cur - ab.a < 2) { toast('B 지점은 A보다 2초 이상 뒤로 잡아 주세요'); return; }
      ab.b = cur; ab.on = true;
      toast('A ' + fmt(ab.a) + ' ~ B ' + fmt(ab.b) + ' 반복합니다', 2600);
      try { player.seekTo(ab.a, true); } catch (e) {}
    } else {
      ab.a = null; ab.b = null; ab.on = false;
      toast('구간 반복을 껐습니다');
    }
    vibrate(6);
    syncModeUI();
  }

  function setRate(r) {
    rate = nearestRate(r);
    st.rate = rate; write(K.rate, rate);
    try { if (player && player.setPlaybackRate) player.setPlaybackRate(rate); } catch (e) {}
    var rv = $('#rateVal'); if (rv) rv.textContent = rate + 'x';
    toast('연습 속도 ' + rate + 'x' + (rate === 1 ? ' · 원래 빠르기' : ''), 1800);
    vibrate(4);
  }

  function backFive() {
    if (!st.current || mode !== 'api' || !player) { toast('재생 준비 중입니다'); return; }
    var cur = playerTime();
    try { player.seekTo(Math.max(0, cur - 5), true); } catch (e) {}
    toast('5초 되감기', 1200);
    vibrate(4);
  }

  function openVocalSheet() {
    var s = st.current;
    if (!s) { toast('먼저 곡을 골라 주세요'); return; }
    var e = vocalEntry(s);
    $('#vSong').textContent = (s.title || s.t || '') + (s.artist ? ' — ' + s.artist : '');
    $('#vState').textContent = e
      ? (e.mine ? '직접 연결한 원곡 영상으로 부릅니다.' : '이 곡의 원곡(가이드 보컬) 영상이 연결되어 있습니다.')
      : '이 곡은 아직 원곡 영상이 연결되어 있지 않습니다. 주소를 붙여넣거나 유튜브에서 찾아 주세요.';
    var box = $('#vNow');
    if (e) {
      box.innerHTML = '<a href="https://youtu.be/' + e.id + '" target="_blank" rel="noopener">지금 연결된 원곡 영상 열기<svg class="i sm"><use href="#i-ext"/></svg></a>';
      box.hidden = false;
    } else { box.innerHTML = ''; box.hidden = true; }
    var q = ((s.title || s.t || '') + ' ' + (s.artist || '') + ' 원곡').trim();
    $('#vSearch').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
    $('#vUrl').value = '';
    openModal($('#sheetVocal'));
  }

  function connectVocal() {
    var s = st.current;
    if (!s) return;
    var id = parseYtId($('#vUrl').value);
    if (!id) { toast('유튜브 주소나 11자리 영상 ID를 넣어 주세요'); return; }
    saveVocal(s, id);
    delete vocalBroken[id];
    $('#vUrl').value = '';
    closeModal($('#sheetVocal'));
    if (playMode === 'vocal') { syncModeUI(); mountPlayer(s, true); toast('원곡 영상을 바꿨습니다', 2000); }
    else { setPlayMode('vocal'); }
  }

  /* ---------- 광고 감지 · 넘김 ----------
     유튜브는 앱이 광고를 대신 넘기는 것을 API로 허용하지 않습니다(공식 광고 이벤트도 없음).
     그래서 '대신 넘기기'가 아니라, 사람이 실제로 누를 수 있는 유일한 것 — 유튜브가 광고 위에
     직접 그리는 '건너뛰기' — 를 가장 빨리 누를 수 있게 만듭니다.
       1) 광고가 감지되면 플레이어를 16:9 실제 화면으로 저절로 키웁니다(여는 버튼 없음).
          컨테이너 비율을 영상과 같게 두어 '건너뛰기'는 언제나 오른쪽 아래 같은 자리에 있습니다.
       2) 그 자리에 표시를 붙입니다. 표시는 터치를 막지 않으므로 그대로 눌립니다.
       3) 본곡이 시작되면 저절로 가사 무대로 돌아오고, 광고 소리는 자동으로 줄여 둡니다.
       4) 넘기기가 없는 광고는 '다른 반주로 바로' 한 번으로 피합니다. */
  var AD = {
    on: false, open: false, sig: '', at: 0, sec: -1, cued: false,
    tries: 0, autoTimer: 0, muted: false, preview: false, force: '', armed: false
  };

  /* 판정 신호 — 2026-12-12 실측과 커뮤니티 확인을 함께 반영했습니다.
     · 프리롤: 본영상 메타데이터가 아직 없습니다(duration 0). 상태는 -1 → 5(cued) → 2(paused)로
       흐르고, 그동안 playVideo()는 무시됩니다. '길이가 0인데 재생 중이 아님'이 광고의 지문입니다.
     · 미드롤: duration이 본영상과 다르거나 getVideoData().video_id가 본영상과 다릅니다.
     · 느린 버퍼링만으로는 광고라고 단정하지 않습니다(광고 아님 → 'ad-wait'로만 안내). */
  function adSignal(x) {
    if (!x || !x.armed) return '';
    if (x.vid && x.songId && x.vid !== x.songId) return 'ad-id';
    if (x.exp > 40 && x.dur > 4 && Math.abs(x.dur - x.exp) > 25 && x.cur < 30) return 'ad-length';
    /* 2026-12-12 실측: 프리롤 광고는 상태 -1로 보고되면서 getDuration()은 이미 본영상 길이를
       돌려줍니다. 그래서 '길이가 없을 때'만 보면 실제 광고를 통째로 놓칩니다. */
    if (x.state === -1 && x.since > 2) return x.dur ? 'ad-wait' : 'ad-pre';
    if (!x.dur) {
      if (x.state === 2 && x.since > 1.5) return 'ad-pre';
      if (x.state === 5 && x.since > 2) return 'ad-pre';
      if (x.state !== 0 && x.since > 8) return 'ad-wait';
    }
    return '';
  }
  /* 진단용 별칭(읽기 전용) */
  function adEvaluate(x) { return adSignal(x) || null; }

  function rawDur() {
    if (mode === 'api' && player && player.getDuration) { try { return player.getDuration() || 0; } catch (e) {} }
    return 0;
  }

  function adCheck() {
    if (mode !== 'api' || !player || !st.current) return;
    var state;
    try { state = player.getPlayerState(); } catch (e) { return; }
    if (state === 5) AD.cued = true;
    var vd = null;
    try { vd = player.getVideoData ? player.getVideoData() : null; } catch (e) {}
    var x = {
      state: state,
      cur: (function () { try { return player.getCurrentTime() || 0; } catch (e) { return 0; } })(),
      dur: rawDur(),
      exp: st.current.sec || 0,
      vid: vd && vd.video_id,
      songId: activeId(),
      cued: AD.cued,
      armed: AD.armed,
      since: (performance.now() - playerStartAt) / 1000
    };
    var sig = AD.force || adSignal(x);
    if (sig) {
      if (!AD.on) { adEnter(sig); return; }
      AD.sig = sig;
      return;
    }
    if (AD.on && adEnded(x)) adLeave('end');
  }

  /* 본곡이 실제로 시작됐는지 — 광고가 끝나면 자동으로 가사 무대로 돌아오기 위한 판정 */
  function adEnded(x) {
    if (AD.preview) return false;
    if (x.state !== 1 || !x.dur) return false;
    if (x.exp > 40 && Math.abs(x.dur - x.exp) > 25) return false;
    if (x.vid && x.songId && x.vid !== x.songId) return false;
    return performance.now() - AD.at > 900;
  }

  function adEnter(sig) {
    if (!st.current) return;
    var was = AD.on;
    AD.on = true; AD.sig = sig; AD.at = performance.now(); AD.sec = -1; AD.open = true;
    AD.preview = (sig === 'preview');
    if (sig === 'ad-id' || sig === 'ad-length' || sig === 'ad-pre') markAd(st.current.id);
    if (!was) { adLog.push({ at: Date.now(), kind: sig, id: activeId() }); vibrate(6); }
    adMute();
    adRender();
    if (st.adAuto && !AD.preview && !AD.autoTimer) {
      AD.autoTimer = setTimeout(function () {
        AD.autoTimer = 0;
        if (!AD.on || AD.preview) return;
        if (playMode === 'vocal' || !hasAltNow()) return;
        /* 광고가 있었던 영상으로 바꾸면 광고를 또 볼 수 있으니, 깨끗한 후보만 자동 전환합니다. */
        var clean = altCandidates(st.current).filter(function (id) { return adCount(id) === 0; });
        if (!clean.length) return;
        toast('광고가 길어 다른 반주로 바꿉니다', 2400);
        switchAlt('ad');
      }, 6000);
    }
  }

  function adLeave(reason) {
    if (!AD.on && !AD.open) return;
    var wasLive = AD.on && !AD.preview;
    AD.on = false; AD.open = false; AD.sig = ''; AD.preview = false; AD.force = '';
    clearTimeout(AD.autoTimer); AD.autoTimer = 0;
    adUnmute();
    adRender();
    if (reason === 'end' && wasLive) toast('광고가 끝났어요 · 본곡이 시작됩니다', 1800);
  }

  /* 광고 중에는 소리를 줄여 둡니다(광고는 대개 반주보다 큽니다). 본곡이 시작되면 원래 볼륨으로. */
  function adMute() {
    if (!st.adMute || !player || !player.mute || AD.muted) return;
    try { player.mute(); AD.muted = true; } catch (e) {}
  }
  function adUnmute() {
    if (!AD.muted) return;
    AD.muted = false;
    try { player.unMute(); } catch (e) {}
    try { player.setVolume(st.vol); } catch (e) {}
  }

  function adHintText() {
    if (AD.preview) return '지금은 광고가 아니에요. 실제 광고가 나오면 위 영상 오른쪽 아래에 ‘건너뛰기’가 나타납니다.';
    var s = AD.sec || 0;
    if (AD.sig === 'ad-wait') return '광고이거나 영상 준비가 늦어지고 있어요. 조금만 기다리거나 ‘다른 반주로’ 바꿔 보세요.';
    if (s < 5) return '곧 오른쪽 아래에 ‘건너뛰기’가 나타나요. 그 자리를 표시해 두었습니다.';
    if (s < 20) return '표시된 자리의 ‘건너뛰기’를 누르면 바로 시작해요.';
    return hasAltNow()
      ? '건너뛰기가 없는 광고 같아요. ‘다른 반주로 바로’가 가장 빠릅니다.'
      : '건너뛰기가 없는 광고 같아요. ‘새로고침’으로 한 번 더 시도해 보세요.';
  }

  function adRender() {
    var showPanel = !!(AD.on && AD.open);
    var alt = !AD.preview && playMode !== 'vocal' && hasAltNow();
    $('#stage').classList.toggle('adcam', showPanel);
    $('#stAd').hidden = !showPanel;
    $('#adPill').hidden = !(AD.on && !AD.open);
    $('#adPointer').hidden = !showPanel;
    $('#adNow').hidden = !showPanel;
    /* 배경을 앨범 이미지로 두었더라도 광고 중에는 실제 플레이어를 보여 줘야 합니다. */
    $('#ytHost').style.display = (AD.on || st.bg !== 'art') ? '' : 'none';
    if (!showPanel) return;
    $('#adAlt').hidden = !alt;
    $('#stAd').classList.toggle('noalt', !alt);
    $('#adTitle').textContent = AD.preview ? '광고가 나오면 이렇게 넘기세요' : '광고가 나오고 있어요';
    $('#adHintText').textContent = adHintText();
    if ($('#adNowTitle')) $('#adNowTitle').textContent = (st.current && (st.current.title || st.current.t)) || '';
    $('#adTime').textContent = fmt(Math.max(0, AD.sec));
    $('#adOut').href = 'https://www.youtube.com/watch?v=' + (activeId() || '');
    $('#stAd').classList.toggle('long', (AD.sec || 0) >= 20);
    /* 표시 문구는 미리보기와 실제 광고에서 달라야 합니다. */
    var mode = AD.preview ? 'preview' : 'live';
    var ptr = $('#adPointer');
    if (ptr.getAttribute('data-mode') !== mode) {
      ptr.setAttribute('data-mode', mode);
      ptr.innerHTML = AD.preview
        ? '<span class="ap-lbl">건너뛰기 자리<small>광고가 나오면 여기</small></span><span class="ap-ring"></span>'
        : '<span class="ap-lbl">건너뛰기<small>이 자리를 누르세요</small></span><span class="ap-ring"></span>';
    }
  }

  function adTick() {
    if (!AD.on) return;
    var s = Math.floor((performance.now() - AD.at) / 1000);
    if (s === AD.sec) return;
    AD.sec = s;
    if (AD.open) {
      $('#adTime').textContent = fmt(s);
      $('#adHintText').textContent = adHintText();
      $('#stAd').classList.toggle('long', s >= 20);
    } else {
      $('#adPillTime').textContent = fmt(s);
    }
  }

  function adOpenPanel() {
    if (!AD.on) return;
    AD.open = true;
    adRender();
    vibrate(4);
  }

  function hasAltNow() {
    if (!st.current) return false;
    return altList(st.current).some(function (id) { return id !== st.current.id; });
  }

  /* 다른 반주 후보 — 실제로 광고가 적었던 영상을 먼저 씁니다. */
  function altCandidates(s) {
    if (!s) return [];
    var list = altList(s).filter(function (id) { return id && id !== s.id; });
    list.sort(function (a, b) { return adCount(a) - adCount(b); });
    return list;
  }

  function switchAlt(reason) {
    var s = st.current;
    if (!s) return false;
    var cands = altCandidates(s);
    if (!cands.length) { toast('이 곡에는 다른 반주가 없습니다'); return false; }
    var next = cands[0];
    var at = playerTime();
    if (playMode === 'vocal') { playMode = 'mr'; syncModeUI(); }
    adLeave('switch');
    st.current = Object.assign({}, s, { id: next, baseId: s.baseId || s.id, ch: '대체 반주', sec: 0 });
    AD.tries = 0;
    save();
    renderStage(); renderList(); renderRail(); renderMini();
    mountPlayer(st.current, true);
    loadLyrics(st.current);
    if (at > 20) setTimeout(function () { try { if (player && player.seekTo) player.seekTo(at, true); } catch (e) {} }, 1800);
    toast(reason === 'ad' ? '광고를 피해 다른 반주로 바꿨습니다' : '다른 반주로 바꿨습니다', 2400);
    vibrate(8);
    return true;
  }

  function refreshPlayer(keepPos) {
    if (!st.current) { toast('먼저 곡을 골라 주세요'); return; }
    if (mode === 'file') { showEmbedFallback(st.current, 'file'); return; }
    AD.tries++;
    adLeave('retry');
    var at = playerTime();
    mountPlayer(st.current, true);
    if (at > 8) {
      setTimeout(function () {
        try { if (player && player.seekTo) player.seekTo(at, true); } catch (e) {}
      }, 1600);
    }
    toast(AD.tries > 1 ? '한 번 더 걸었습니다 · 계속 나오면 다른 반주로 바꾸세요' : '같은 영상을 다시 걸어 봅니다', 2600);
    vibrate(6);
  }

  /* 다른 곳에서 쓰던 이름 유지 — 켜면 광고 안내, 끄면 정리 */
  function showAd(on, hasAlt, manual) {
    if (on) adEnter(manual ? 'preview' : 'manual');
    else adLeave('off');
  }

  /* =========================================================
     8. 가사
     ========================================================= */
  var lyr = {
    mode: 'none', lines: [], els: [], raw: '', lastIdx: -2, seq: 0,
    reset: function () { this.mode = 'none'; this.lines = []; this.els = []; this.raw = ''; this.lastIdx = -2; }
  };
  var follow = { on: true, timer: 0, until: 0 };

  function parseLRC(text) {
    var out = [];
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var re = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g, m, times = [];
      while ((m = re.exec(line))) {
        times.push(parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + (m[3] ? parseFloat('0.' + m[3]) : 0));
      }
      var content = line.replace(/\[[^\]]*\]/g, '').trim();
      if (!times.length || !content) return;
      times.forEach(function (t) { out.push({ t: t, text: content }); });
    });
    out.sort(function (a, b) { return a.t - b.t; });
    return out;
  }

  function paintLyrics(cur) {
    if (lyr.mode !== 'synced' || !lyr.lines.length) return;
    var t = cur + st.offset;
    var idx = -1;
    for (var i = 0; i < lyr.lines.length; i++) { if (lyr.lines[i].t <= t + 0.18) idx = i; else break; }
    if (idx !== lyr.lastIdx) {
      lyr.lastIdx = idx;
      for (var j = 0; j < lyr.els.length; j++) {
        var el = lyr.els[j];
        if (!el) continue;
        el.classList.toggle('on', j === idx);
        el.classList.toggle('done', j < idx);
        if (j !== idx) el.style.setProperty('--p', j < idx ? '100%' : '0%');
      }
      if (idx >= 0 && lyr.els[idx] && follow.on) scrollToLine(lyr.els[idx]);
    }
    if (idx >= 0 && lyr.els[idx]) {
      var start = lyr.lines[idx].t, end = (lyr.lines[idx + 1] ? lyr.lines[idx + 1].t : start + 4);
      var p = clamp((t - start) / Math.max(0.6, end - start), 0, 1) * 100;
      lyr.els[idx].style.setProperty('--p', p.toFixed(1) + '%');
    }
  }

  function scrollToLine(el) {
    var box = $('#lyScroll');
    if (!box || !el) return;
    var top = el.offsetTop - box.clientHeight * 0.42 + el.offsetHeight / 2;
    follow.until = performance.now() + 700;
    box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function setLyNote(t) {
    var el = $('#lyNote');
    if (!el) return;
    if (!t) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = t;
    el.hidden = false;
  }

  function renderLyrics() {
    var box = $('#lyInner');
    follow.on = true;
    clearTimeout(follow.timer);
    $('#followBtn').classList.remove('on');
    lyr.els = [];
    if (lyr.mode === 'synced') {
      $('#lyEmpty').hidden = true;
      setLyNote('');
      box.innerHTML = lyr.lines.map(function (l, i) {
        return '<p class="ly has-fill" data-i="' + i + '"><span>' + esc(l.text) + '</span><span class="fl" aria-hidden="true">' + esc(l.text) + '</span></p>';
      }).join('');
      lyr.els = $$('#lyInner .ly');
      lyr.lastIdx = -2;
      $('#lyScroll').scrollTop = 0;
      paintLyrics(playerTime());
    } else if (lyr.mode === 'plain') {
      $('#lyEmpty').hidden = true;
      setLyNote('싱크 없는 가사 · 누르면 직접 입력');
      box.innerHTML = lyr.raw.split(/\r?\n/).map(function (line) {
        return line.trim() ? '<p class="ly plain-line">' + esc(line) + '</p>' : '<p class="ly gap"></p>';
      }).join('');
      lyr.els = [];
    } else {
      box.innerHTML = '';
      setLyNote('');
      $('#lyEmpty').hidden = false;
    }
  }

  function setLyricStatus(t) { $('#lyrState').textContent = '가사 상태 — ' + t; }

  function searchLRC(params) {
    var qs = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch('https://lrclib.net/api/search?' + qs, { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (a) { return Array.isArray(a) ? a : []; })
      .catch(function () { return []; });
  }

  function hangul(t) { var m = String(t || '').match(/[가-힣]/g); return m ? m.length : 0; }

  /* ---------- 가사 언어·제목 검증 ----------
     lrclib의 제목 검색은 느슨해서 ‘벚꽃 엔딩’을 일본곡의 부제(…엔딩 테마)와
     이어 주기도 합니다. 그래서 (1) 한국어 곡에는 한글이 있는 가사만,
     (2) 일본어 가나·중국어 한자가 섞인 가사는 버리고, (3) 제목이 실제로 같은
     후보만 받습니다. 통과하는 후보가 없으면 엉뚱한 가사 대신 ‘찾지 못함’입니다. */
  var RE_HANGUL = /[가-힣]/g, RE_KANA = /[\u3040-\u30ff]/g;
  var RE_HAN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g, RE_LATIN = /[A-Za-z]/g;

  function scriptCount(t) {
    var s = String(t || '');
    return {
      h: (s.match(RE_HANGUL) || []).length,
      k: (s.match(RE_KANA) || []).length,
      c: (s.match(RE_HAN) || []).length,
      l: (s.match(RE_LATIN) || []).length
    };
  }
  function expectsKorean(song) { return !!song && /[가-힣]/.test(String(song.title || '')); }
  function lyricLangOk(text, song) {
    var body = String(text || '');
    if (body.replace(/\s/g, '').length < 8) return false;
    var c = scriptCount(body), total = c.h + c.k + c.c + c.l;
    if (total < 6) return false;
    if (c.k >= 4 && c.k / total > 0.02) return false;              /* 일본어 가사 */
    if (c.c >= 10 && c.c / total > 0.3 && c.h < 4) return false;    /* 중국어 가사 */
    if (expectsKorean(song)) {
      if (c.h < 8 || c.h / total < 0.1) return false;               /* 로마자·영어·번역 가사 */
    } else if (c.h < 4 && c.l < 8) {
      return false;
    }
    return true;
  }

  /* 제목 비교 — ‘Episode (에피소드)’, ‘BREATHE 한숨’처럼 번역·원제가 붙은 표기는
     인정하되, ‘고백하기 좋은 날’처럼 다른 곡 제목에 포함된 경우는 인정하지 않습니다. */
  function stripParens(t) { return nfc(t).replace(/[\(（][^\)）]*[\)）]/g, ' '); }
  function titleSegments(t) {
    var segs = [];
    var rest = nfc(t).replace(/[\(（]([^\)）]*)[\)）]/g, function (_, inner) { segs.push(inner); return ' '; });
    segs.unshift(rest);
    return segs.map(function (x) { return norm(x); }).filter(Boolean);
  }
  function titleMatch(expected, cand) {
    var e = norm(stripParens(expected));
    if (!e || !cand) return false;
    if (titleSegments(cand).indexOf(e) >= 0) return true;
    var c = norm(stripParens(cand));
    if (!c || c.indexOf(e) < 0) return false;
    var rest;
    if (c.indexOf(e) === 0) rest = c.slice(e.length);
    else if (c.slice(-e.length) === e) rest = c.slice(0, c.length - e.length);
    else return false;
    return /^[a-z0-9!?.,&'\s-]*$/i.test(rest) && rest.length <= 40;
  }
  function artistMatch(hint, cand) {
    var a = norm(hint), b = norm(cand);
    if (!a || !b) return false;
    return a === b || a.indexOf(b) >= 0 || b.indexOf(a) >= 0;
  }
  function durScore(item, song) {
    var d = Number(item && item.duration), sec = Number(song && song.sec);
    if (!isFinite(d) || !isFinite(sec) || !d || !sec) return 0;
    var gap = Math.abs(d - sec);
    if (gap <= 8) return 3;
    if (gap <= 20) return 1;
    if (gap > 90) return -3;
    return 0;
  }
  function lyricScore(item, song, trackHints, artistHint) {
    var s = 0;
    if (artistHint && artistMatch(artistHint, item.artistName)) s += 6;
    if ((trackHints || []).some(function (h) { return titleMatch(h, item.trackName); })) s += 4;
    s += durScore(item, song);
    if ((item.syncedLyrics || '').trim()) s += 1;
    if (expectsKorean(song)) s += Math.min(3, scriptCount((item.syncedLyrics || '') + (item.plainLyrics || '')).h / 30);
    /* 가족이 같이 보는 앱이라 원곡·일반 버전을 먼저 고릅니다. */
    var tn = nfc(item.trackName || '');
    if (/\bexplicit\b|19\+|성인/i.test(tn)) s -= 8;
    else if (/\bclean\b/i.test(tn)) s += 1;
    if (/\blive\b|라이브|\bcd only\b|\binst\.?\b|instrumental/i.test(tn)) s -= 2;
    return s;
  }
  function pickLyric(items, song, trackHints, artistHint) {
    var hints = (trackHints || []).filter(Boolean);
    var pool = (items || []).filter(function (i) {
      var body = (i.syncedLyrics || '').trim() || (i.plainLyrics || '').trim();
      if (!body) return false;
      if (!lyricLangOk(body, song)) return false;
      if (hints.length && !hints.some(function (h) { return titleMatch(h, i.trackName); })) return false;
      if (!hints.length && artistHint && !artistMatch(artistHint, i.artistName) && !titleMatch(song.title, i.trackName)) return false;
      return true;
    });
    if (!pool.length) return null;
    var best = pool[0], bs = lyricScore(best, song, hints, artistHint);
    for (var i = 1; i < pool.length; i++) {
      var sc = lyricScore(pool[i], song, hints, artistHint);
      if (sc > bs) { best = pool[i]; bs = sc; }
    }
    return best;
  }

  /* ---------- 받은 가사 캐시 ----------
     예전에 잘못 받은 가사가 남아 있어도 읽을 때 언어를 다시 검사해 버립니다.
     스키마 버전이 다르면 통째로 새로 받습니다. */
  var LYR_CACHE_V = 2;
  function lyricCacheAll() {
    var c = read(K.lyrCache, null);
    if (!c || typeof c !== 'object' || c.v !== LYR_CACHE_V || !c.items || typeof c.items !== 'object' || Array.isArray(c.items)) {
      return { v: LYR_CACHE_V, items: {} };
    }
    return c;
  }
  function lyricCacheGet(song) {
    var sid = song.baseId || song.id, c = lyricCacheAll(), e = c.items[sid];
    if (!e) return null;
    if (typeof e.text !== 'string' || !lyricLangOk(e.text, song)) {
      delete c.items[sid]; write(K.lyrCache, c); return null;
    }
    return e;
  }
  function lyricCachePut(song, text, meta) {
    if (!lyricLangOk(text, song)) return;
    var c = lyricCacheAll(), sid = song.baseId || song.id;
    c.items[sid] = { text: text, synced: !!(meta && meta.synced), track: (meta && meta.track) || '', artist: (meta && meta.artist) || '', at: Date.now() };
    var keys = Object.keys(c.items);
    if (keys.length > 120) {
      keys.sort(function (a, b) { return (c.items[a].at || 0) - (c.items[b].at || 0); });
      keys.slice(0, keys.length - 120).forEach(function (k) { delete c.items[k]; });
    }
    write(K.lyrCache, c);
  }
  function lyricCacheDrop(song) {
    var c = lyricCacheAll(), sid = song.baseId || song.id;
    if (c.items[sid]) { delete c.items[sid]; write(K.lyrCache, c); }
  }
  /* 예전 버전의 가사 캐시는 이름부터 달라 읽히지 않습니다. 남은 키는 지웁니다. */
  (function purgeOldLyricCache() {
    try {
      ['ck.lyrics', 'ck.lyricsCache', 'ck.lyrCacheV1'].forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
    try {
      var c = read(K.lyrCache, null);
      if (c && (typeof c !== 'object' || c.v !== LYR_CACHE_V)) localStorage.removeItem(K.lyrCache);
    } catch (e2) {}
  })();

  function customLyric(id) {
    var c = st.custom && st.custom[id];
    return c && typeof c.text === 'string' ? c.text : '';
  }

  function applyLyricText(text) {
    var t = String(text == null ? '' : text).replace(/\r/g, '').replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
    lyr.reset();
    if (!t.trim()) { renderLyrics(); return; }
    var allTimed = t.split('\n').filter(function (l) { return l.trim(); }).every(function (l) { return /\[\d{1,2}:\d{2}/.test(l); });
    if (allTimed) {
      var ls = parseLRC(t);
      if (ls.length) { lyr.mode = 'synced'; lyr.lines = ls; lyr.raw = t; renderLyrics(); return; }
    }
    lyr.mode = 'plain'; lyr.raw = t; renderLyrics();
  }

  function loadLyrics(song, manualQuery) {
    if (!song) return;
    var seq = ++lyr.seq;
    lyr.reset();
    var sid = song.baseId || song.id;
    var custom = customLyric(song.id);
    if (custom.trim()) { applyLyricText(custom); setLyricStatus('직접 넣은 가사'); return; }

    /* 새로 내장한 가사는 이 곡의 기준입니다. lrclib 검색으로 덮어쓰지 않습니다.
       예전 내장 가사는 먼저 띄우고, 검증을 통과한 싱크 가사가 있으면 바꿔 씁니다. */
    var built = BUILTIN[sid] || BUILTIN[song.id];
    var shownBuiltin = false;
    if (built && built.text) {
      applyLyricText(built.text);
      setLyricStatus('내장 가사 · ' + built.title);
      if (built.lock) return;
      shownBuiltin = true;
    }

    if (manualQuery) {
      lyricCacheDrop(song);
    } else {
      var cached = lyricCacheGet(song);
      if (cached) {
        applyLyricText(cached.text);
        setLyricStatus('저장된 가사 · ' + (cached.track || song.title) + (cached.artist ? ' — ' + cached.artist : ''));
        return;
      }
    }

    if (!shownBuiltin) {
      $('#lyEmpty').hidden = false;
      $('#lyBig').textContent = '가사를 준비하고 있어요';
      $('#lyEmptyMsg').textContent = '싱크 가사를 찾는 중입니다…';
      setLyricStatus('가사 찾는 중');
    }

    var parsed = parseSongTitle(song.title || '');
    var artist = nfc(String(song.artist || '').split('·')[0].trim());
    if (isChannelName(artist)) artist = '';
    var track = nfc(parsed.track || song.title || '');
    var hints = track ? [track] : [];
    var tries = [];
    if (manualQuery) {
      tries.push({ q: manualQuery });
    } else {
      (LYRIC_KEYS[sid] || LYRIC_KEYS[song.id] || []).forEach(function (k) {
        tries.push(k);
        if (k.track_name) hints.push(nfc(k.track_name));
      });
      if (track && artist) tries.push({ track_name: track, artist_name: artist });
      if (track && parsed.artist && norm(parsed.artist) !== norm(artist)) tries.push({ track_name: track, artist_name: nfc(parsed.artist) });
      if (track) tries.push({ q: track });
      if (!track && artist) tries.push({ q: artist });
    }
    var seen = {};
    tries = tries.filter(function (x) { var k = JSON.stringify(x); if (seen[k]) return false; seen[k] = 1; return true; });

    var artistHint = manualQuery ? '' : (artist || nfc(parsed.artist));
    var trackHints = manualQuery ? [] : hints;

    function step(i) {
      if (i >= tries.length || seq !== lyr.seq) return Promise.resolve(null);
      return searchLRC(tries[i]).then(function (items) {
        var p = pickLyric(items, song, trackHints, artistHint);
        return p || step(i + 1);
      });
    }

    step(0).then(function (item) {
      if (seq !== lyr.seq) return;
      if (!item) {
        if (shownBuiltin) { setLyricStatus('내장 가사 · ' + built.title); return; }
        lyr.mode = 'none'; renderLyrics();
        setLyricStatus('가사를 찾지 못했어요');
        $('#lyBig').textContent = '가사가 없어도 부를 수 있어요';
        $('#lyEmptyMsg').textContent = '가사를 찾지 못했습니다. 직접 입력하거나 TJ 채널의 가사 영상을 참고하세요.';
        return;
      }
      var synced = (item.syncedLyrics || '').trim();
      var plain = (item.plainLyrics || '').trim();
      var pt = nfc(item.trackName || ''), pa = nfc(item.artistName || '');
      if (synced) {
        var ls = parseLRC(synced);
        if (ls.length) {
          lyr.mode = 'synced'; lyr.lines = ls; lyr.raw = synced; renderLyrics();
          setLyricStatus('싱크 가사 · ' + (pt || track) + (pa ? ' — ' + pa : ''));
          lyricCachePut(song, synced, { synced: true, track: pt, artist: pa });
          return;
        }
      }
      if (plain) {
        applyLyricText(plain);
        setLyricStatus('가사 · ' + (pt || track) + (pa ? ' — ' + pa : ''));
        lyricCachePut(song, plain, { track: pt, artist: pa });
        return;
      }
      if (shownBuiltin) { setLyricStatus('내장 가사 · ' + built.title); return; }
      lyr.mode = 'none'; renderLyrics();
      setLyricStatus('가사를 찾지 못했어요');
    }).catch(function () {
      if (seq !== lyr.seq) return;
      if (shownBuiltin) return;
      setLyricStatus('가사를 불러오지 못했어요');
    });
  }

  /* =========================================================
     9. 무대 렌더 · 진행
     ========================================================= */
  function openStage() {
    $('#stage').classList.remove('hidden');
    $('#stage').removeAttribute('inert');
    $('#stage').setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    syncWake();
    setTimeout(function () { if (lyr.els[lyr.lastIdx]) scrollToLine(lyr.els[lyr.lastIdx]); }, 120);
  }
  function closeStage() {
    [$('#sheetInfo'), $('#sheetQueue'), $('#sheetLyrics'), $('#sheetVocal')].forEach(function (el) {
      if (el && el.classList.contains('on')) closeModal(el);
    });
    $('#stage').classList.add('hidden');
    $('#stage').setAttribute('aria-hidden', 'true');
    $('#stage').setAttribute('inert', '');
    document.body.classList.remove('locked');
    $('#volPop').hidden = true;
    adLeave('close');
    /* 무대를 나가면 브라우저 상단바 색을 탐색 화면 색으로 되돌립니다. */
    document.querySelector('meta[name=theme-color]').setAttribute('content', '#F4F2EC');
    renderMini();
    syncWake();
  }

  function renderStage() {
    var s = st.current;
    if (!s) {
      $('#stTitle').textContent = '—';
      $('#stArtist').textContent = '곡을 골라 주세요';
      return;
    }
    $('#stTitle').textContent = s.title || '—';
    $('#stArtist').textContent = [s.artist, s.ch].filter(Boolean).join(' · ');
    $('#bgImg').style.backgroundImage = 'url("' + thumb(s.id, true) + '")';
    $('#bgImg').style.backgroundSize = 'cover';
    $('#ytHost').style.display = st.bg === 'art' ? 'none' : '';
    $('#stage').dataset.theme = st.theme;
    $('#tTheme').innerHTML = '<svg class="i"><use href="#i-' + (st.theme === 'dark' ? 'sun' : 'moon') + '"/></svg>' + (st.theme === 'dark' ? '라이트' : '다크');
  }

  function tick() {
    var cur = playerTime();
    var dur = playerDuration() || (st.current && st.current.sec) || 0;
    /* A-B 구간 반복 — 따라부르기에서 잡은 구간을 계속 돌립니다. */
    if (playMode === 'vocal' && ab.on && ab.a !== null && ab.b !== null && cur >= ab.b - 0.05) {
      try { player.seekTo(ab.a, true); } catch (e) {}
    }
    if (dur > 0) {
      var pct = clamp(cur / dur * 100, 0, 100);
      $('#stBar').style.width = pct + '%';
      $('#stDot').style.left = pct + '%';
      $('#stTime').textContent = fmtPad(cur) + ' / ' + fmtPad(dur);
    } else {
      $('#stBar').style.width = '0%';
      $('#stTime').textContent = '00:00 / 00:00';
    }
    abMark();
    paintLyrics(cur);
    adCheck();
    adTick();
    if (sleepOn) updateSleepText();
    if (!document.body.classList.contains('locked') || $('#miniPlayer').classList.contains('on')) {
      if (st.current && Math.floor(cur * 2) !== tick._last) {
        tick._last = Math.floor(cur * 2);
        $('#miniMeta').textContent = [st.current.artist, fmt(cur) + ' / ' + fmt(dur)].filter(Boolean).join(' · ');
        updateNowMarkers();
      }
    }
  }

  /* =========================================================
     10. 채점
     ========================================================= */
  var TIERS = [    { min: 97, msg: ['전국 노래자랑 감! 앵콜 각입니다', '노래방 기계가 반해서 점수를 더 줬습니다'] },
    { min: 93, msg: ['가수 데뷔 해도 되겠는데요?', '고음까지 완벽, 오늘의 주인공입니다'] },
    { min: 88, msg: ['아주 잘 불렀어요. 100점이 코앞!', '박자와 음정이 모두 좋았습니다'] },
    { min: 82, msg: ['안정적이에요. 다음엔 감정을 조금 더', '노래방 분위기 살리는 목소리네요'] },
    { min: 74, msg: ['무난하게 잘 부르셨어요. 한 곡 더', '후렴만 조금 더 힘내면 90점대'] },
    { min: 66, msg: ['분위기 담당이시네요. 한 잔 더 하고 다시', '열창은 좋았습니다. 다음 곡 기대할게요'] },
    { min: 0, msg: ['오늘은 몸풀기였습니다. 한 곡 더 부르면 달라져요', '기계가 잠깐 졸았나 봅니다. 다시 도전'] }
  ];

  var audioCtx = null;
  var lastScore = 0;
  function ac() {
    if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return audioCtx; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { audioCtx = new C(); } catch (e) { return null; }
    return audioCtx;
  }
  function tone(freq, at, dur, type, vol) {
    var a = ac(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, a.currentTime + at);
    g.gain.setValueAtTime(0.0001, a.currentTime + at);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, a.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
    o.connect(g).connect(a.destination);
    o.start(a.currentTime + at); o.stop(a.currentTime + at + dur + 0.05);
  }
  function fanfare() {
    if (!ac()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.1, 0.32, 'triangle', 0.09); });
    tone(1046.5, 0.46, 0.7, 'triangle', 0.1);
    tone(1318.5, 0.46, 0.7, 'sine', 0.05);
    var a = audioCtx, len = Math.floor(a.sampleRate * 1.3), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) { var t = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * 0.5; }
    var src = a.createBufferSource(); src.buffer = buf;
    var bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.8;
    var g = a.createGain(); g.gain.value = 0.2;
    src.connect(bp).connect(g).connect(a.destination); src.start();
  }
  function sadTone() { if (!ac()) return; [392, 349.2, 293.7].forEach(function (f, i) { tone(f, i * 0.15, 0.26, 'sawtooth', 0.045); }); }

  function finishSong() {
    var s = st.current;
    if (!s) { toast('먼저 곡을 골라 주세요'); return; }
    if ($('#score').classList.contains('on')) return;
    if (st.credit <= 0) { toast('크레딧이 없습니다. 위쪽 충전을 눌러 주세요', 3000); return; }
    st.credit -= 1;
    var score = clamp(60 + Math.round((Math.random() + Math.random()) * 20) + (Math.random() < 0.05 ? 3 : 0), 60, 100);
    var tier = TIERS.filter(function (t) { return score >= t.min; })[0];
    var now = new Date();
    st.history.push({
      id: s.id, title: s.title, score: score,
      at: now.toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    });
    if (st.history.length > 100) st.history = st.history.slice(-100);
    save();
    renderCredit(); renderHistory();
    lastScore = score;
    /* 채점 카드가 뜰 때는 반주를 멈춥니다(점수 화면과 노래가 겹치지 않게). */
    if (mode === 'api' && player && player.pauseVideo) { try { player.pauseVideo(); } catch (e) {} }
    var grade = score >= 98 ? 'SSS' : score >= 94 ? 'SS' : score >= 88 ? 'S' : score >= 80 ? 'A' : score >= 72 ? 'B' : 'C';
    $('#scoreGrade').textContent = grade;
    $('#scoreGrade').classList.toggle('hot', score >= 88);
    var sorted = st.history.slice().sort(function (a, b) { return b.score - a.score; });
    var rank = sorted.findIndex(function (r) { return r.score === score && r.title === s.title; }) + 1;
    $('#scoreNum').innerHTML = '0<small>점</small>';
    $('#scoreSong').textContent = s.title + (s.artist ? ' — ' + s.artist : '');
    $('#scoreMsg').textContent = tier.msg[Math.floor(Math.random() * tier.msg.length)];
    $('#scoreRank').textContent = st.history.length > 1 ? ('명예의 전당 ' + rank + '위 · 총 ' + st.history.length + '곡') : '첫 기록을 남겼습니다';
    openModal($('#score'));
    confetti(score);
    var n = 0, step = Math.max(1, Math.round(score / 26));
    var iv = setInterval(function () {
      n += step;
      if (n >= score) { n = score; clearInterval(iv); }
      $('#scoreNum').innerHTML = n + '<small>점</small>';
    }, 26);
    if (score >= 85) fanfare(); else sadTone();
    vibrate(score >= 85 ? [20, 40, 30] : 12);
  }

  function confetti(score) {
    var box = $('#confetti');
    if (!box) return;
    box.innerHTML = '';
    if (score < 84 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var colors = ['#B8412E', '#0E7C66', '#A9812F', '#161619', '#E0A33B', '#7DEDC6'];
    var n = score >= 94 ? 34 : 22;
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + colors[i % colors.length] +
        ';animation-duration:' + (1.6 + Math.random() * 1.4).toFixed(2) + 's;animation-delay:' + (Math.random() * .5).toFixed(2) + 's"></i>';
    }
    box.innerHTML = html;
  }

  function shareScore() {
    var s = st.current;
    var score = lastScore || ($('#scoreNum').textContent || '').replace(/[^0-9]/g, '');
    var g = $('#scoreGrade') ? $('#scoreGrade').textContent : '';
    var text = "희철's 노래방에서 '" + (s ? s.title : '') + "' " + score + '점' + (g ? ' (' + g + ')' : '') + ' 불렀습니다 🎤';
    if (navigator.share) {
      navigator.share({ title: "희철's 노래방", text: text, url: location.href }).catch(function () {});
      return;
    }
    var done = function () { toast('점수 문구를 복사했습니다. 붙여넣어 공유하세요'); };
    if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + location.href).then(done).catch(function () { toast(text); });
    else { toast(text, 3200); }
  }

  /* =========================================================
     11. 결제 · 크레딧
     ========================================================= */
  function renderCredit() { $('#creditVal').textContent = st.credit; }

  /* =========================================================
     12. 테마 · 볼륨
     ========================================================= */
  function setTheme(t) {
    st.theme = t; write(K.theme, t);
    $('#stage').dataset.theme = t;
    $('#tTheme').innerHTML = '<svg class="i"><use href="#i-' + (t === 'dark' ? 'sun' : 'moon') + '"/></svg>' + (t === 'dark' ? '라이트' : '다크');
    document.querySelector('meta[name=theme-color]').setAttribute('content', t === 'dark' ? '#08080A' : '#F4F2EC');
  }
  function setBg(b) {
    st.bg = b; write(K.bg, b);
    $('#ytHost').style.display = b === 'art' ? 'none' : '';
    $('#bgImg').style.opacity = b === 'art' ? '1' : '';
  }
  function setVolume(v) {
    st.vol = clamp(v, 0, 100); write(K.vol, st.vol);
    $('#volRange').value = st.vol;
    $('#volVal').textContent = st.vol;
    try { if (player && player.setVolume) player.setVolume(st.vol); } catch (e) {}
  }

  /* =========================================================
     13. 이벤트
     ========================================================= */
  function bind() {
    $$('.nav button').forEach(function (b) {
      b.addEventListener('click', function () { showView(b.getAttribute('data-v')); });
    });

    /* 공통 동작 — 빈 목록·붙여넣기 결과·TJ 바로가기 */
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-do],[data-open]') : null;
      if (!t) return;
      var act = t.getAttribute('data-do');
      var id = t.getAttribute('data-id');
      if (act === 'paste') { showView('find'); scrollToPaste(); return; }
      if (act === 'now' && id) { var s = songById(id); if (s) { playSong(s); linkRes(''); } return; }
      if (act === 'add' && id) {
        var s2 = songById(id);
        if (s2) { st.queue.push(queueItem(s2)); save(); renderQueue(); toast('예약에 담았습니다 · ' + s2.t); }
        return;
      }
      var open = t.getAttribute('data-open');
      if (open && CHANNELS[open]) {
        window.open(CHANNELS[open].search + encodeURIComponent(query() || '노래방'), '_blank', 'noopener');
        toast(CHANNELS[open].name + ' 채널을 새 탭에서 엽니다', 2600);
      }
    });

    /* 검색 */
    var t = 0;
    $('#q').addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(renderList, 80);
    });
    $('#q').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('#q').blur(); renderList(); }
    });
    $('#qClear').addEventListener('click', function () { $('#q').value = ''; renderList(); });

    /* 무드 · 연령 */
    $('#moods').addEventListener('click', function (e) {
      var b = e.target.closest('.mood'); if (!b) return;
      st.mood = b.getAttribute('data-mood');
      renderMoods(); renderList();
      vibrate(4);
    });
    $('#ages').addEventListener('click', function (e) {
      var b = e.target.closest('.age'); if (!b) return;
      st.group = b.getAttribute('data-age');
      write(K.group, st.group);
      renderAges(); renderList();
      vibrate(4);
    });

    /* 채널 검색 */
    $$('.chan').forEach(function (b) {
      b.addEventListener('click', function () {
        var which = b.getAttribute('data-ch');
        var q = query();
        var c = CHANNELS[which];
        var url = c.search + encodeURIComponent(q || (which === 'yt' ? '노래방 MR' : q || '노래방'));
        window.open(url, '_blank', 'noopener');
        toast(which === 'tj'
          ? 'TJ노래방 채널 안에서 검색합니다. 영상 주소를 복사해 붙여넣으면 담깁니다.'
          : c.name + ' 채널 검색을 새 탭에서 엽니다.', 3200);
      });
    });

    /* 곡 목록 */
    $('#liveSongs').addEventListener('click', function (e) {
      var row = e.target.closest('.song'); if (!row) return;
      playLive(row.getAttribute('data-id'));
    });
    $('#songs').addEventListener('click', function (e) {
      var row = e.target.closest('.song'); if (!row) return;
      var id = row.getAttribute('data-id');
      var song = songById(id);
      if (!song) return;
      var btn = e.target.closest('button');
      var act = btn ? btn.getAttribute('data-act') : 'now';
      if (act === 'add') {
        st.queue.push(queueItem(song)); save(); renderQueue();
        toast('예약에 담았습니다 · ' + song.t);
        vibrate(5);
      } else {
        playSong(song);
      }
    });

    /* 링크 담기 */
    function linkRes(html, cls) {
      var el = $('#linkRes'); if (!el) return;
      if (!html) { el.hidden = true; el.innerHTML = ''; el.className = 'linkres'; return; }
      el.className = 'linkres' + (cls ? ' ' + cls : '');
      el.innerHTML = html;
      el.hidden = false;
    }
    function scrollToPaste() {
      var c = $('#pasteCard');
      if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { try { $('#ytInput').focus({ preventScroll: true }); } catch (e) { try { $('#ytInput').focus(); } catch (e2) {} } }, 360);
    }
    function matchRow(song) {
      return '<div class="lrow"><button class="mini primary" data-do="now" data-id="' + song.id + '">바로 부르기</button>' +
        '<button class="mini" data-do="add" data-id="' + song.id + '">예약에 담기</button></div>';
    }
    function addLink(now) {
      var id = parseYtId($('#ytInput').value);
      if (!id) { toast('유튜브 주소나 11자리 영상 ID를 넣어 주세요'); return; }
      var base = { id: id, title: '유튜브 영상 ' + id, artist: '', sec: 0, ch: 'YouTube', m: [] };
      $('#ytInput').value = '';
      linkRes('<b>영상을 확인하는 중…</b><span class="lsub">제목을 읽어 TJ 공식 영상인지 확인합니다.</span>', 'neutral');
      fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id) + '&format=json')
        .then(function (r) { if (!r.ok) throw new Error('oembed'); return r.json(); })
        .then(function (j) {
          var rawTitle = j.title || '';
          var author = nfc(j.author_name || 'YouTube');
          var clean = parseSongTitle(rawTitle);
          var info = { title: nfc(clean.track || rawTitle), artist: nfc(clean.artist || ''), ch: author };
          var isOfficial = /TJ\s*노래방|TJ Karaoke|금영|KY Karaoke|태진/i.test(author + ' ' + rawTitle);
          var match = findSongByName(clean.track || rawTitle, clean.artist || '') || findSongByName(rawTitle, '');

          if (isOfficial) {
            if (match) {
              linkRes('<b>TJ 공식 영상은 화면 재생이 막혀요 (오류 150)</b>' +
                '<span class="lsub">대신 <b>' + esc(match.t) + ' — ' + esc(match.a) + '</b>의 재생 확인된 반주가 있습니다.</span>' + matchRow(match));
            } else {
              linkRes('<b>이 곡은 아직 재생 확인된 반주가 없어요</b>' +
                '<span class="lsub">TJ 공식 영상은 앱 안에서 열리지 않습니다. 유튜브에서 부르거나, 다른 반주 주소를 붙여넣어 주세요.</span>' +
                '<div class="lrow"><a class="mini" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">유튜브에서 열기</a></div>', 'neutral');
            }
            return;
          }

          if (now) playSong(base);
          else { st.queue.push(queueItem(base)); save(); renderQueue(); }

          if (now && st.current && st.current.id === id) {
            Object.assign(st.current, info); save(); renderStage(); loadLyrics(st.current);
          } else {
            st.queue.forEach(function (s) { if (s.id === id) { s.title = info.title; s.artist = info.artist; s.ch = info.ch; } });
            save(); renderQueue();
          }
          linkRes('<b>' + (now ? '무대에 올렸습니다' : '예약에 담았습니다') + ' — ' + esc(info.title) + '</b>' +
            '<span class="lsub">' + esc(author) + ' · 화면에서 재생되지 않으면 유튜브로 열어 주세요.</span>' +
            (match && match.id !== id ? '<div class="lrow"><button class="mini" data-do="now" data-id="' + match.id + '">‘' + esc(match.t) + '’ 확인된 반주로 부르기</button></div>' : ''), 'neutral');
          toast(now ? '무대를 엽니다 · ' + info.title : '예약에 담았습니다 · ' + info.title);
        })
        .catch(function () {
          if (now) playSong(base);
          else { st.queue.push(queueItem(base)); save(); renderQueue(); toast('예약에 담았습니다. 제목은 나중에 읽어 옵니다'); }
          linkRes('<b>제목을 읽지 못했지만 담았습니다</b><span class="lsub">영상이 화면에서 열리지 않으면 유튜브로 열어 주세요.</span>' +
            '<div class="lrow"><a class="mini" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">유튜브에서 열기</a></div>', 'neutral');
        });
    }
    $('#btnAdd').addEventListener('click', function () { addLink(false); });
    $('#btnNow').addEventListener('click', function () { addLink(true); });
    $('#ytInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addLink(false); } });

    /* 예약 */
    $('#queueList').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-q]'); if (!btn) return;
      var uidv = btn.closest('.qrow').getAttribute('data-uid');
      var i = st.queue.findIndex(function (s) { return s.uid === uidv; });
      if (i < 0) return;
      var a = btn.getAttribute('data-q');
      if (a === 'del') { st.queue.splice(i, 1); save(); renderQueue(); toast('예약에서 뺐습니다'); }
      else if (a === 'up' && i > 0) { var x = st.queue.splice(i, 1)[0]; st.queue.splice(i - 1, 0, x); save(); renderQueue(); }
      else if (a === 'down' && i < st.queue.length - 1) { var y = st.queue.splice(i, 1)[0]; st.queue.splice(i + 1, 0, y); save(); renderQueue(); }
      else if (a === 'now') { var z = st.queue.splice(i, 1)[0]; save(); renderQueue(); playSong(z); }
      vibrate(4);
    });
    $('#btnClearQueue').addEventListener('click', function () {
      if (!st.queue.length) { toast('이미 비어 있어요'); return; }
      st.queue = []; save(); renderQueue(); toast('예약을 비웠습니다');
    });
    $('#btnGoFind').addEventListener('click', function () { showView('find'); });
    $('#btnClearHist').addEventListener('click', function () {
      if (!st.history.length) { toast('기록이 없어요'); return; }
      st.history = []; save(); renderHistory(); toast('기록을 지웠습니다');
    });

    /* 무대 열기/닫기 */
    $('#stBack').addEventListener('click', closeStage);
    $('#miniOpen').addEventListener('click', function () { if (st.current) openStage(); });
    $('#railGo').addEventListener('click', function () { if (st.current) openStage(); else showView('find'); });
    $('#railQueueMore').addEventListener('click', function () { showView('queue'); });
    $('#miniToggle').addEventListener('click', togglePause);

    /* 무대 조작 */
    $('#segMr').addEventListener('click', function () { setPlayMode('mr'); });
    $('#segVocal').addEventListener('click', function () {
      if (!st.current) { toast('먼저 곡을 골라 주세요'); return; }
      if (playMode === 'vocal') { openVocalSheet(); return; }
      setPlayMode('vocal');
    });
    $('#tRate').addEventListener('click', function () {
      var i = RATES.indexOf(rate);
      setRate(RATES[(i + 1) % RATES.length]);
    });
    $('#tAb').addEventListener('click', tapAb);
    $('#tBack').addEventListener('click', backFive);
    $('#vSave').addEventListener('click', connectVocal);
    $('#vUrl').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); connectVocal(); } });
    $('#vClose').addEventListener('click', function () { closeModal($('#sheetVocal')); });
    $('#setVocal').addEventListener('click', function () { closeModal($('#sheetInfo')); openVocalSheet(); });
    $('#cDone').addEventListener('click', finishSong);
    $('#cRestart').addEventListener('click', restartSong);
    $('#cVol').addEventListener('click', function () {
      var p = $('#volPop');
      p.hidden = !p.hidden;
      if (!p.hidden) { setVolume(st.vol); vibrate(4); }
    });
    $('#volRange').addEventListener('input', function () { setVolume(parseInt(this.value, 10)); });
    $('#volMute').addEventListener('click', function () {
      var muted = st.vol === 0;
      setVolume(muted ? 70 : 0);
      toast(muted ? '소리를 켰습니다' : '음소거');
    });
    /* 볼륨 팝오버 — 바깥을 누르면 닫힘 */
    document.addEventListener('pointerdown', function (e) {
      var pop = $('#volPop');
      if (pop.hidden) return;
      if (e.target.closest && (e.target.closest('#volPop') || e.target.closest('#cVol'))) return;
      pop.hidden = true;
    }, { passive: true });
    /* 광고 안내 — 넘길 자리(영상 오른쪽 아래)를 보여 주고, 원탭 탈출구를 준다 */
    $('#adSkip').addEventListener('click', function () {
      if (!st.current) return;
      refreshPlayer(true);
    });
    $('#adAlt').addEventListener('click', function () { switchAlt('ad'); vibrate(6); });
    $('#adClose').addEventListener('click', function () {
      /* 안내만 접고 광고는 그대로 둡니다 — 작은 알약으로 언제든 다시 엽니다. */
      AD.open = false;
      adRender();
      if (AD.on && !AD.preview) toast('광고 안내를 접었습니다 · 왼쪽 위 알약으로 다시 열립니다', 2400);
    });
    $('#adPill').addEventListener('click', adOpenPanel);
    $('#tTheme').addEventListener('click', function () { setTheme(st.theme === 'dark' ? 'light' : 'dark'); vibrate(4); });
    $('#tWake').addEventListener('click', function () {
      if (!wake.supported) { toast('이 브라우저는 화면 켜둠을 지원하지 않습니다. 홈 화면 앱으로 설치하면 대개 됩니다.', 3400); return; }
      wake.want = !wake.want; syncWake();
      toast(wake.want ? '부르는 동안 화면을 켜 둡니다' : '화면 자동 꺼짐을 다시 허용합니다');
    });
    $('#tSleep').addEventListener('click', openSleep);

    /* 무대 예약 시트 */
    $('#tQueue').addEventListener('click', function () { renderQueueSheet(); openModal($('#sheetQueue')); });
    $('#qSheetClose').addEventListener('click', function () { closeModal($('#sheetQueue')); });
    $('#qSheetAdd').addEventListener('click', function () { closeModal($('#sheetQueue')); closeStage(); showView('find'); });
    $('#qSheetList').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-q]'); if (!btn) return;
      var uidv = btn.closest('.qrow').getAttribute('data-uid');
      var i = st.queue.findIndex(function (s) { return s.uid === uidv; });
      if (i < 0) return;
      var a = btn.getAttribute('data-q');
      if (a === 'now') { var z = st.queue.splice(i, 1)[0]; save(); renderQueue(); playSong(z); closeModal($('#sheetQueue')); }
      else if (a === 'del') { st.queue.splice(i, 1); save(); renderQueue(); }
      else if (a === 'up' && i > 0) { var x = st.queue.splice(i, 1)[0]; st.queue.splice(i - 1, 0, x); save(); renderQueue(); }
      else if (a === 'down' && i < st.queue.length - 1) { var y = st.queue.splice(i, 1)[0]; st.queue.splice(i + 1, 0, y); save(); renderQueue(); }
    });

    /* 설정 시트 */
    function openInfo() { syncInfo(); openModal($('#sheetInfo')); }
    $('#stInfo').addEventListener('click', openInfo);
    $('#infoClose').addEventListener('click', function () { closeModal($('#sheetInfo')); });
    $('#setDark').addEventListener('click', function () { setTheme('dark'); });
    $('#setLight').addEventListener('click', function () { setTheme('light'); });
    $('#setBgVideo').addEventListener('click', function () { setBg('video'); });
    $('#setBgArt').addEventListener('click', function () { setBg('art'); });
    $('#swAd').addEventListener('click', function () {
      st.adAuto = !st.adAuto; write(K.adAuto, st.adAuto); syncInfo();
      toast(st.adAuto ? '광고가 6초 넘게 이어지면 다른 반주로 자동 전환합니다' : '광고 자동 전환을 껐습니다');
    });
    $('#swAdMute').addEventListener('click', function () {
      st.adMute = !st.adMute; write(K.adMute, st.adMute); syncInfo();
      if (!st.adMute && AD.muted) adUnmute();
      toast(st.adMute ? '광고 동안만 소리를 줄입니다' : '광고 소리도 그대로 냅니다');
    });
    $('#adPreview').addEventListener('click', function () {
      closeModal($('#sheetInfo'));
      if (!st.current) { toast('먼저 곡을 골라 주세요'); return; }
      if (AD.on && !AD.preview) { adOpenPanel(); return; }
      adEnter('preview');
    });
    $('#actYT').addEventListener('click', function () {
      if (!st.current) return;
      window.open('https://www.youtube.com/watch?v=' + activeId(), '_blank', 'noopener');
      toast(playMode === 'vocal' ? '유튜브에서 원곡을 엽니다' : '유튜브에서 반주를 엽니다', 2400);
    });
    $('#actCopy').addEventListener('click', function () {
      if (!st.current) return;
      var url = 'https://youtu.be/' + activeId();
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('주소를 복사했습니다'); }).catch(function () { toast(url); });
      else toast(url, 3000);
    });
    $('#actQueue').addEventListener('click', function () {
      if (!st.current) return;
      st.queue.push(queueItem(st.current)); save(); renderQueue();
      toast('예약에 담았습니다');
    });
    $('#actAlt').addEventListener('click', function () { switchAlt('alt'); });

    /* 가사 시트 */
    function openLyricsSheet() {
      var s = st.current;
      if (!s) { toast('먼저 곡을 골라 주세요'); return; }
      $('#lyrEditor').value = customLyric(s.id) || (lyr.mode === 'synced' ? lyr.lines.map(function (l) { return '[' + fmt(l.t) + '] ' + l.text; }).join('\n') : (lyr.raw || ''));
      openModal($('#sheetLyrics'));
    }
    $('#lyFind').addEventListener('click', openLyricsSheet);
    $('#lyEdit').addEventListener('click', openLyricsSheet);
    $('#lySwap').addEventListener('click', function () {
      var id = this.getAttribute('data-id');
      var s = id ? songById(id) : null;
      if (s) { playSong(s); toast('‘' + s.t + '’ 재생 확인된 반주로 바꿨습니다', 2600); }
    });
    $('#lyNote').addEventListener('click', function () { if (st.current) openLyricsSheet(); });
    $('#lyInner').addEventListener('click', function (e) {
      if (lyr.mode !== 'synced') return;
      var p = e.target.closest ? e.target.closest('.ly[data-i]') : null;
      if (!p || !player || !player.seekTo) return;
      var i = parseInt(p.getAttribute('data-i'), 10);
      if (!(i >= 0) || !lyr.lines[i]) return;
      try { player.seekTo(lyr.lines[i].t, true); player.playVideo(); } catch (x) { return; }
      lyr.lastIdx = -2;
      toast('가사 위치로 이동했습니다', 1400);
    });
    $('#lyrSheetClose').addEventListener('click', function () { closeModal($('#sheetLyrics')); });
    $('#lyrGo').addEventListener('click', function () {
      var q = $('#lyrQuery').value.trim();
      if (!q) { toast('검색어를 넣어 주세요'); return; }
      loadLyrics(st.current, q);
    });
    $('#lyrQuery').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#lyrGo').click(); } });
    $('#lyrSave').addEventListener('click', function () {
      var s = st.current;
      if (!s) return;
      var text = $('#lyrEditor').value.trim();
      if (!text) { toast('붙여넣은 가사가 없습니다'); return; }
      st.custom[s.id] = { text: text, title: s.title, at: new Date().toISOString() };
      write(K.custom, st.custom);
      lyr.seq++;
      applyLyricText(text);
      setLyricStatus('직접 넣은 가사');
      toast('이 곡 가사로 저장했습니다');
    });
    $('#lyrUndo').addEventListener('click', function () {
      var s = st.current; if (!s) return;
      if (st.custom[s.id]) { delete st.custom[s.id]; write(K.custom, st.custom); toast('저장한 가사를 지웠습니다'); }
      loadLyrics(s);
    });

    /* 가사 크기·싱크 */
    function bumpSize(d) {
      st.size = clamp(st.size + d, 16, 38);
      write(K.size, st.size);
      document.documentElement.style.setProperty('--ly-size', st.size + 'px');
    }
    $('#lyrPlus').addEventListener('click', function () { bumpSize(1); });
    $('#lyrMinus').addEventListener('click', function () { bumpSize(-1); });
    function bumpOffset(d) {
      st.offset = clamp(Math.round((st.offset + d) * 10) / 10, -8, 8);
      st.baseOffset = st.offset;
      write(K.off, st.offset);
      var id = offsetKey(st.current);
      if (id) { st.offsets[id] = st.offset; write(K.offBy, st.offsets); }
      renderOffset();
      lyr.lastIdx = -2;
      if (lyr.mode === 'synced') paintLyrics(playerTime());
      toast(st.offset === 0 ? '가사 조정 0초' : ('가사를 ' + Math.abs(st.offset).toFixed(1) + '초 ' + (st.offset > 0 ? '앞당김' : '늦춤') + ' · 이 곡에 저장'));
    }
    $('#lyrSlow').addEventListener('click', function () { bumpOffset(-0.5); });
    $('#lyrFast').addEventListener('click', function () { bumpOffset(0.5); });
    $('#lyrReset').addEventListener('click', function () {
      var id = offsetKey(st.current);
      st.offset = 0;
      if (id) { st.offsets[id] = 0; write(K.offBy, st.offsets); }
      renderOffset();
      lyr.lastIdx = -2;
      if (lyr.mode === 'synced') paintLyrics(playerTime());
      toast('이 곡 싱크를 0초로 기억합니다');
    });

    /* 가사 스크롤 — 손으로 밀면 4초 쉼 */
    var box = $('#lyScroll');
    box.addEventListener('scroll', function () {
      var now = performance.now();
      if (now < follow.until) { follow.until = now + 260; return; }
      holdFollow(4000);
    }, { passive: true });
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) {
      box.addEventListener(ev, function () { holdFollow(4000); }, { passive: true });
    });
    $('#followBtn').addEventListener('click', function () {
      follow.on = true;
      $('#followBtn').classList.remove('on');
      if (lyr.els[lyr.lastIdx]) scrollToLine(lyr.els[lyr.lastIdx]);
    });

    /* 채점 카드 */
    $('#scoreClose').addEventListener('click', function () { closeModal($('#score')); $('#confetti').innerHTML = ''; });
    $('#scoreShare').addEventListener('click', shareScore);
    $('#scoreAgain').addEventListener('click', function () {
      closeModal($('#score'));
      $('#confetti').innerHTML = '';
      restartSong();
    });
    $('#scoreNext').addEventListener('click', function () {
      closeModal($('#score'));
      $('#confetti').innerHTML = '';
      if (st.queue.length) playNext(false); else { closeStage(); showView('find'); }
    });

    /* 절전 */
    $('#sleepUnlock').addEventListener('click', function (e) { e.stopPropagation(); closeSleep(); });
    var sleepEl = $('#sleepOverlay');
    sleepEl.addEventListener('pointerdown', function (e) {
      if (e.target.closest('#sleepUnlock')) return;
      sleepSwallow = false;
      clearTimeout(sleepHold);
      sleepHold = setTimeout(function () { sleepSwallow = true; closeSleep(); }, 650);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      sleepEl.addEventListener(ev, function () { clearTimeout(sleepHold); });
    });
    sleepEl.addEventListener('click', function (e) {
      if (e.target.closest('#sleepUnlock')) return;
      if (sleepSwallow) { sleepSwallow = false; return; }
      var now = Date.now();
      if (now - sleepLast < 380) { sleepLast = 0; closeSleep(); return; }
      sleepLast = now;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (closeTopModal()) return;
        if (sleepOn) closeSleep();
        else if (!$('#stage').classList.contains('hidden')) closeStage();
        return;
      }
      if (e.key === 'Tab' && modals.length) {
        var top = modals[modals.length - 1].el;
        var f = focusables(top);
        if (!f.length) { e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1], act = document.activeElement;
        if (!top.contains(act)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
        if (e.shiftKey && act === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (e.key === ' ' && !modals.length && !sleepOn && !$('#stage').classList.contains('hidden') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || '')) {
        e.preventDefault(); togglePause();
      }
    });

    /* 도움말 · 크레딧 · 설치 */
    $('#btnHelp').addEventListener('click', function () { openModal($('#sheetHelp')); });
    $('#helpClose').addEventListener('click', function () { closeModal($('#sheetHelp')); });
    $$('.sheet').forEach(function (sh) {
      sh.addEventListener('click', function (e) { if (e.target === sh) closeModal(sh); });
    });
    $('#btnCharge').addEventListener('click', function () {
      st.credit += 10; save(); renderCredit();
      ac(); tone(1046, 0, 0.07, 'square', 0.05); tone(1568, 0.07, 0.1, 'square', 0.045);
      toast('크레딧 10개를 채웠습니다');
      vibrate(8);
    });

    window.addEventListener('resize', function () {
      if (lyr.els[lyr.lastIdx]) scrollToLine(lyr.els[lyr.lastIdx]);
    });
  }

  function syncInfo() {
    $('#swAd').classList.toggle('on', !!st.adAuto);
    $('#swAd').setAttribute('aria-pressed', String(!!st.adAuto));
    var sm = $('#swAdMute');
    if (sm) {
      sm.classList.toggle('on', !!st.adMute);
      sm.setAttribute('aria-pressed', String(!!st.adMute));
    }
    var mn = $('#vModeNow');
    if (mn) {
      var has = st.current && vocalId(st.current);
      mn.textContent = playMode === 'vocal'
        ? '원곡(가이드 보컬)로 부르고 있어요'
        : (has ? '반주(MR)로 부르고 있어요 · 원곡이 준비되어 있습니다' : '반주(MR)로 부르고 있어요 · 이 곡은 원곡을 연결할 수 있어요');
    }
    renderOffset();
  }

  function holdFollow(ms) {
    if (lyr.mode !== 'synced' || !lyr.lines.length) return;
    follow.on = false;
    $('#followBtn').classList.add('on');
    clearTimeout(follow.timer);
    follow.timer = setTimeout(function () {
      follow.on = true;
      $('#followBtn').classList.remove('on');
      if (lyr.els[lyr.lastIdx]) scrollToLine(lyr.els[lyr.lastIdx]);
    }, ms || 4000);
  }

  function renderQueueSheet() {
    var q = st.queue;
    $('#qSheetCount').textContent = q.length + '곡';
    $('#qSheetList').innerHTML = q.length ? q.map(function (s, i) {
      return '<li class="qrow' + (i === 0 ? ' next' : '') + '" data-uid="' + esc(s.uid) + '">' +
        '<span class="no">' + (i === 0 ? 'NEXT' : ('0' + (i + 1)).slice(-2)) + '</span>' +
        '<img src="' + thumb(s.id) + '" alt="">' +
        '<div class="m"><b>' + esc(s.title) + '</b><span>' + esc(s.artist || '') + (s.dur ? ' · ' + esc(s.dur) : '') + '</span></div>' +
        '<div class="acts">' +
          (i > 0 ? '<button class="sbtn" data-q="up" aria-label="위로"><svg class="i"><use href="#i-up"/></svg></button>' : '') +
          '<button class="sbtn go" data-q="now" aria-label="지금 부르기"><svg class="i"><use href="#i-play"/></svg></button>' +
          '<button class="sbtn" data-q="del" aria-label="예약에서 빼기"><svg class="i"><use href="#i-trash"/></svg></button>' +
        '</div></li>';
    }).join('') : '<li class="empty">예약이 비어 있어요.</li>';
  }

  /* =========================================================
     14. PWA
     ========================================================= */
  var deferred = null;
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

  function setupPWA() {
    if ('serviceWorker' in navigator && HTTP_OK) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
    }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e; showInstall();
    });
    window.addEventListener('appinstalled', function () {
      deferred = null; $('#installBar').classList.remove('on');
      toast('홈 화면에 설치했습니다. 이제 앱으로 열립니다.', 3200);
    });
    if (!standalone && !read(K.install, false) && (isIOS() || deferred)) showInstall();
    $('#installGo').addEventListener('click', function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (r) { if (r && r.outcome === 'accepted') $('#installBar').classList.remove('on'); deferred = null; }).catch(function () {});
        return;
      }
      openModal($('#sheetHelp'));
      if (isIOS()) toast('사파리 공유 → 홈 화면에 추가를 누르세요', 4000);
    });
    $('#installClose').addEventListener('click', function () {
      write(K.install, true); $('#installBar').classList.remove('on');
    });
  }
  function showInstall() {
    if (standalone || read(K.install, false)) return;
    $('#installHint').textContent = isIOS() ? '사파리 공유 → 홈 화면에 추가' : '한 번에 열고 오프라인에서도 셸이 뜹니다';
    $('#installGo').textContent = isIOS() ? '방법' : '설치';
    $('#installBar').classList.add('on');
  }

  /* =========================================================
     15. 시작
     ========================================================= */
  function init() {
    document.documentElement.style.setProperty('--ly-size', st.size + 'px');
    rate = nearestRate(st.rate);
    setTheme(st.theme);
    setBg(st.bg);
    setVolume(st.vol);
    renderMoods(); renderAges(); renderList();
    renderCredit(); renderQueue(); renderHistory(); renderStage(); renderMini();
    applySongOffset(st.current);
    syncModeUI();
    bind();
    setupPWA();
    showView('find');
    tickTimer = setInterval(tick, 250);
    tick._last = -1;
    if (st.current) {
      renderStage();
      setTimeout(function () { mountPlayer(st.current, false); loadLyrics(st.current); }, 260);
    } else {
      $('#lyEmpty').hidden = false;
      $('#lyEmptyMsg').textContent = '곡을 고르면 여기에 가사가 나옵니다.';
    }
    updateWakeUI();

    /* 진단용(읽기 전용) — 광고 판정 로직을 그대로 검사할 수 있게 둡니다. */
    window.__HK = {
      version: 'v3',
      get state() { return { current: st.current, queue: st.queue.length, lyrics: lyr.mode, playing: isPlaying(), raw: (function(){ try { return player && player.getPlayerState ? player.getPlayerState() : null; } catch (e) { return 'err'; } })(), theme: st.theme, adAuto: st.adAuto, adMute: st.adMute, vol: st.vol, time: playerTime(), duration: playerDuration(), view: view, alt: altList(st.current).length, mode: playMode, videoId: activeId(), vocalId: vocalId(st.current), rate: rate, ab: { a: ab.a, b: ab.b, on: ab.on } }; },
      get ad() { return { on: AD.on, open: AD.open, sig: AD.sig, sec: AD.sec, preview: AD.preview, muted: AD.muted, tries: AD.tries, force: AD.force }; },
      set force(v) { AD.force = v || ''; },
      probe: function () {
        if (!player) return null;
        var o = {};
        try { o.state = player.getPlayerState(); } catch (e) { o.state = 'err'; }
        try { o.cur = Math.round(player.getCurrentTime() * 10) / 10; } catch (e) {}
        try { o.dur = Math.round(player.getDuration() * 10) / 10; } catch (e) {}
        try { var vd = player.getVideoData(); o.vid = vd && vd.video_id; o.title = vd && vd.title; } catch (e) {}
        try { o.loaded = player.getVideoLoadedFraction(); } catch (e) {}
        o.since = Math.round((performance.now() - playerStartAt) / 100) / 10;
        o.songId = st.current && st.current.id;
        o.sig = adEvaluate({ state: o.state, cur: o.cur, dur: o.dur, exp: (st.current && st.current.sec) || 0, vid: o.vid, songId: o.songId, cued: AD.cued, since: o.since });
        return o;
      },
      get adMem() { return st.adMem; },
      get adLog() { return adLog.slice(); },
      adEvaluate: adEvaluate,
      adSignal: adSignal,
      simulateAd: function (sig) { if (st.current) { adEnter(sig || 'preview'); } },
      closeAd: function () { adLeave('qa'); },
      setMode: function (m) { setPlayMode(m); },
      songs: CATALOG.length
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
