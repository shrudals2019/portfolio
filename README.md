# 노경민 포트폴리오

순수 HTML / CSS / JavaScript로 만든 반응형 자기소개 웹사이트 (외부 라이브러리 없음)

- 배포 URL: https://shrudals2019.github.io/portfolio/
- 사용 기술: HTML5(시맨틱 태그), CSS3(Flexbox, Grid, CSS 변수, 미디어 쿼리), JavaScript(ES6+, fetch, async/await, Intersection Observer, localStorage), GitHub API

## 폴더 구조
```
index.html      메인 페이지 (구조)
css/style.css   스타일 (모양)
js/main.js      동작 (이벤트, 상태, 렌더링)
images/         이미지 (프로필 사진, 스크린샷)
```
구조·모양·동작을 파일로 나눠서, 한 가지를 고칠 때 다른 파일을 건드리지 않아도 되게 했다.

## 기능
- 햄버거 메뉴, 부드러운 스크롤, 맨 위로 버튼, 스크롤 시 네비 배경 변경, 스크롤 애니메이션
- 다크 모드 (localStorage 저장)
- GitHub 저장소 목록 표시 (로딩 / 성공 / 에러+재시도 / 빈 상태)
- 문의 폼 유효성 검사 (필수값, 이메일 형식, 필드 아래 에러 메시지)

## 보너스
- 언어별 프로젝트 필터 버튼 (`filter`)
- Hero 타이핑 효과 (`setInterval`)
- 시스템 다크 모드 감지 (`prefers-color-scheme`)
- 폼 실제 전송: Formspree 전송 코드 작성 (`js/main.js`의 `FORM_URL`에 폼 주소를 넣으면 실제 전송)

## 기준값
| 항목 | 값 |
|---|---|
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 스크롤 애니메이션 threshold | 0.2 |
| 브레이크포인트 | 768px(태블릿), 1024px(데스크톱) |

## 설계 이유

### 1. 시맨틱 태그
화면을 `div`로만 감싸면 어디가 메뉴고 어디가 본문인지 코드만 보고 알 수 없다. 그래서 역할이 이름에 드러나는 태그를 골랐다.

| 태그 | 쓴 곳 | 고른 이유 |
|---|---|---|
| `<header>` | 로고 + 메뉴 + 버튼 줄 | 페이지 맨 위 머리 영역이라는 뜻 |
| `<nav>` | 섹션 이동 링크 목록 | 사이트 안에서 이동하는 메뉴라는 뜻 |
| `<main>` | Hero ~ Contact | 페이지의 핵심 내용은 한 곳에 모음 |
| `<section>` | Hero, About, Skills, Projects, Contact | 제목(`h2`)을 가진 내용 덩어리 단위 |
| `<article>` | 프로젝트 카드 | 카드 하나만 떼어도 의미가 통하는 독립 콘텐츠 |
| `<footer>` | 저작권, GitHub 링크 | 페이지 맨 아래 부가 정보 |

이렇게 하면 스크린 리더와 검색 엔진이 구조를 이해할 수 있고, 나중에 코드를 볼 때도 찾기 쉽다. 이미지에는 `alt`, 폼 입력에는 `label for`를 연결해 같은 이유로 접근성을 챙겼다.

### 2. Flexbox와 Grid
- **Flexbox (헤더, 버튼 줄, 스킬 목록):** 한 줄로 늘어놓고 정렬하는 1차원 배치. 로고를 왼쪽에 두고 `margin-right: auto`로 나머지를 오른쪽으로 밀었다.
- **Grid (프로젝트 카드):** 행과 열이 있는 2차원 배치. `repeat(auto-fit, minmax(250px, 1fr))`이면 화면 폭에 맞춰 카드 수가 1~3열로 자동으로 바뀌어서 미디어 쿼리가 필요 없다.

### 3. 모바일 퍼스트
기본 CSS를 모바일 기준으로 쓰고, `@media (min-width: ...)`로 큰 화면에 기능을 더하는 방식이다.
- 작은 화면은 제약이 많아서 먼저 맞추고, 큰 화면에서는 늘리기만 하면 되므로 덮어쓰는 코드가 적다.
- 휴대폰은 덜 필요한 스타일을 읽지 않아도 된다.

| 화면 | 바뀌는 점 |
|---|---|
| 기본 (~767px) | 메뉴 숨김 + 햄버거 버튼, About 사진과 글 세로 배치, 카드 1열 |
| 768px 이상 | 햄버거 숨김 + 메뉴 가로 표시, About 가로 배치, 카드 2~3열 |
| 1024px 이상 | 제목 글자 크기와 섹션 여백 확대 |

### 4. addEventListener를 쓴 이유
- **HTML과 JS 분리:** `onclick="..."`은 HTML에 동작이 섞인다. `addEventListener`는 동작을 모두 `main.js`에 모아서 HTML은 구조만 담당한다.
- **여러 개 등록 가능:** 같은 요소에 리스너를 여러 개 붙일 수 있고 서로 덮어쓰지 않는다.
- **이벤트 위임:** 필터 버튼은 데이터가 올 때마다 다시 만들어진다. 버튼마다 붙이지 않고 부모(`.filters`)에 리스너를 하나만 붙이고 `event.target.dataset.lang`으로 어떤 버튼인지 구분했다. 버튼이 새로 생겨도 다시 등록할 필요가 없다.
- **기본 동작 막기:** 앵커 클릭과 폼 제출에서 `event.preventDefault()`로 화면 점프와 새로고침을 막았다.

### 5. 상태(STATE)를 둔 이유
화면에 보이는 값은 변수 하나(상태)에만 저장하고, 화면은 항상 그 상태를 보고 다시 그린다.
```
let theme = 'light';                                    // 테마 상태
let projectState = { status, repos, filter };           // 프로젝트 상태

setProjectState({ filter: 'Python' })  →  상태 변경  →  renderProjects() 다시 그리기
```
- **데이터가 한 곳:** 로딩·성공·에러·빈 상태와 필터 값이 `projectState` 하나에 모여 있어서 "지금 화면이 왜 이런지"를 상태만 보면 안다.
- **변경은 한 함수로:** 상태는 `setProjectState()`로만 바꾸고, 이 함수가 바꾼 뒤 자동으로 `renderProjects()`를 부른다. 그래서 화면 갱신을 빠뜨릴 일이 없다.
- **React 준비:** React의 `useState` → 다시 렌더링 흐름과 같은 구조다.

### 6. 테마 초기값 결정 순서
1. localStorage에 저장된 값이 있으면 그 값
2. 없으면 시스템 설정 (`prefers-color-scheme: dark`면 다크)
3. 둘 다 아니면 라이트

## 이벤트 → 상태 → 렌더링 흐름
| # | 이벤트 | 상태 변경 | 화면(DOM) 변화 |
|---|---|---|---|
| 1 | 테마 버튼 `click` | `theme` 전환 + localStorage 저장 | `<html data-theme>` 변경 → CSS 변수 색 전체 교체, 버튼 아이콘 변경 |
| 2 | 페이지 로드 / 재시도 `click` | `projectState.status`: loading → success / empty / error | Projects 영역 `innerHTML`을 스피너 / 카드 목록 / 빈 메시지 / 에러+재시도 버튼으로 교체 |
| 3 | 폼 `input`, `submit` | 필드별 검사 결과 (에러 문구) | 필드 아래 에러 문구 표시·숨김, 입력칸 빨간 테두리(`.invalid`), 성공 메시지 |
| 4 | 필터 버튼 `click` | `projectState.filter` 변경 | 선택한 버튼 강조(`.active`), 해당 언어 카드만 다시 렌더링 |

## 스크린샷
| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱](images/screenshot-desktop.png) | ![모바일](images/screenshot-mobile.png) | ![다크 모드](images/screenshot-dark.png) |
