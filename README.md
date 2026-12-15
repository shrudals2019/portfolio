# 노경민 포트폴리오

순수 HTML / CSS / JavaScript로 만든 반응형 자기소개 웹사이트 (외부 라이브러리 없음)

- 배포 URL: https://shrudals2019.github.io/portfolio/
- 사용 기술: HTML5(시맨틱 태그), CSS3(Flexbox, Grid, CSS 변수, 미디어 쿼리), JavaScript(ES6+, fetch, async/await, Intersection Observer, localStorage), GitHub API

## 폴더 구조
```
index.html      메인 페이지
css/style.css   스타일
js/main.js      동작
images/         이미지 (프로필 사진, 스크린샷)
```

## 기능
- 햄버거 메뉴, 부드러운 스크롤, 다크 모드(localStorage 저장)
- GitHub 저장소 목록 표시 (로딩 / 성공 / 에러+재시도 / 빈 상태)
- 문의 폼 유효성 검사 (필수값, 이메일 형식, 필드 아래 에러 메시지)

## 보너스
- 언어별 프로젝트 필터 버튼 (`filter`)
- Hero 타이핑 효과 (`setInterval`)
- 폼 실제 전송 (Formspree)
- 시스템 다크 모드 감지 (`prefers-color-scheme`)

## 기준값
| 항목 | 값 |
|---|---|
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 스크롤 애니메이션 threshold | 0.2 |
| 브레이크포인트 | 768px(태블릿), 1024px(데스크톱) |

## 상태 → 렌더링 흐름
1. 다크 모드 버튼 클릭 → `theme` 변경 → `renderTheme()`
2. API 호출 → `projectState.status` 변경 → `renderProjects()`
3. 폼 입력/제출 → `validate()` 결과 → 에러 메시지 표시/숨김
4. 필터 버튼 클릭 → `projectState.filter` 변경 → `renderProjects()`

## 스크린샷
| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱](images/screenshot-desktop.png) | ![모바일](images/screenshot-mobile.png) | ![다크 모드](images/screenshot-dark.png) |
