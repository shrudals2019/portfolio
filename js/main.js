// ===== 설정: 여기만 본인 GitHub 아이디로 바꾸면 됨 =====
const GITHUB_ID = 'shrudals2019';

// ===== DOM 선택 =====
const header = document.querySelector('.header');
const navMenu = document.querySelector('.nav-menu');
const hamburger = document.querySelector('.hamburger');
const themeBtn = document.querySelector('.theme-btn');
const topBtn = document.querySelector('.top-btn');
const projectList = document.querySelector('.project-list');
const form = document.querySelector('.contact-form');
const successMsg = document.querySelector('.success');

document.querySelector('.github-link').href = `https://github.com/${GITHUB_ID}`;

// =========================================================
// [흐름 1] 다크 모드: 클릭 → theme 상태 변경 → 화면 스타일 변경
// =========================================================
// [보너스] 저장값이 없으면 시스템 다크 모드(prefers-color-scheme)를 따라감
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
let theme = localStorage.getItem('theme') || (systemDark ? 'dark' : 'light');

const renderTheme = () => {
  document.documentElement.setAttribute('data-theme', theme);
  themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
};

themeBtn.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark'; // 상태 변경
  localStorage.setItem('theme', theme);        // 새로고침해도 유지
  renderTheme();                               // 화면 업데이트
});
renderTheme();

// ===== [보너스] 타이핑 효과: 한 글자씩 추가 =====
const title = document.querySelector('.hero h1');
const originalHTML = title.innerHTML;   // 색깔(span) 포함 원본
const fullText = title.innerText;       // "안녕하세요!\n저는 노경민입니다."
let index = 0;
title.textContent = '';

const typing = setInterval(() => {
  title.textContent += fullText[index];
  index++;
  if (index === fullText.length) {
    clearInterval(typing);
    title.innerHTML = originalHTML; // 끝나면 이름 색깔 복원
  }
}, 120);

// ===== 햄버거 메뉴 =====
hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

// ===== 부드러운 스크롤 (메뉴 클릭) =====
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault(); // 기본 점프 이동 막기
    const target = document.querySelector(link.getAttribute('href'));
    target.scrollIntoView({ behavior: 'smooth' });
    navMenu.classList.remove('active'); // 모바일 메뉴 닫기
  });
});

// ===== 스크롤 이벤트: 네비 배경(60px), 맨 위로 버튼(300px) =====
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 60);
  topBtn.classList.toggle('show', y > 300);
});

topBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== 스크롤 애니메이션 (Intersection Observer, threshold 0.2) =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(({ isIntersecting, target }) => { // 구조분해 할당
    if (isIntersecting) target.classList.add('visible');
  });
}, { threshold: 0.2 });

document.querySelectorAll('.fade').forEach((el) => observer.observe(el));

// =========================================================
// [흐름 2] GitHub API: 요청 → status 상태 변경 → Projects 다시 그리기
// status: 'loading' | 'success' | 'error' | 'empty'
// [보너스 흐름 4] 필터 버튼 클릭 → filter 상태 변경 → 목록 다시 그리기
// =========================================================
const filterBox = document.querySelector('.filters');
let projectState = { status: 'loading', repos: [], filter: 'All' };

const renderFilters = () => {
  const { status, repos, filter } = projectState;
  if (status !== 'success') {
    filterBox.innerHTML = '';
    return;
  }
  // 저장소 언어 목록 (중복 제거)
  const languages = ['All', ...new Set(repos.map((repo) => repo.language).filter(Boolean))];
  filterBox.innerHTML = languages.map((lang) => `
    <button class="filter-btn ${lang === filter ? 'active' : ''}" type="button" data-lang="${lang}">${lang}</button>`).join('');
};

filterBox.addEventListener('click', (event) => {
  const { lang } = event.target.dataset;
  if (lang) setProjectState({ filter: lang });
});

const renderProjects = () => {
  const { status, filter } = projectState;
  // filter: 선택한 언어의 저장소만
  const repos = filter === 'All'
    ? projectState.repos
    : projectState.repos.filter((repo) => repo.language === filter);
  renderFilters();

  if (status === 'loading') {
    projectList.innerHTML = `<div class="message"><div class="spinner"></div>로딩 중...</div>`;
  } else if (status === 'error') {
    projectList.innerHTML = `
      <div class="message">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button class="btn retry-btn" type="button">다시 시도</button>
      </div>`;
    document.querySelector('.retry-btn').addEventListener('click', loadProjects);
  } else if (status === 'empty') {
    projectList.innerHTML = `<p class="message">표시할 프로젝트가 없습니다.</p>`;
  } else {
    // map: 저장소 데이터 → 카드 HTML
    projectList.innerHTML = repos.map(({ name, description, language, html_url }) => `
      <article class="card">
        <h3><a href="${html_url}" target="_blank">${name}</a></h3>
        <p>${description || '설명이 없습니다.'}</p>
        <p>${language || '-'}</p>
      </article>`).join('');
  }
};

const setProjectState = (newState) => {
  projectState = { ...projectState, ...newState };
  renderProjects();
};

const loadProjects = async () => {
  setProjectState({ status: 'loading' });
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_ID}/repos?sort=updated`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`); // 403(레이트 리밋), 404 등
    const data = await res.json();
    const repos = data.filter((repo) => !repo.fork); // filter: 포크한 저장소 제외
    setProjectState({ status: repos.length ? 'success' : 'empty', repos });
  } catch (error) {
    console.error(error);
    setProjectState({ status: 'error' });
  }
};

loadProjects();

// =========================================================
// [흐름 3] 폼: 입력/제출 → 에러 상태 변경 → 에러 메시지 표시/숨김
// =========================================================
const validate = (name, value) => {
  if (!value.trim()) return '필수 입력 항목입니다.';
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return '이메일 형식이 올바르지 않습니다.';
  }
  return ''; // 에러 없음
};

const showError = (input) => {
  const message = validate(input.name, input.value);
  document.querySelector(`.error[data-for="${input.name}"]`).textContent = message;
  if (message) input.classList.add('invalid');
  else input.classList.remove('invalid');
  return message === '';
};

const fields = form.querySelectorAll('input, textarea');

// input 이벤트: 입력할 때마다 바로 검사
fields.forEach((input) => {
  input.addEventListener('input', () => {
    showError(input);
    successMsg.textContent = '';
  });
});

// [보너스] Formspree로 실제 이메일 전송
// Formspree 폼 주소 (비어 있으면 전송 없이 성공 메시지만 표시)
const FORM_URL = '';

// submit 이벤트: 새로고침 막고 전체 검사 → 통과하면 전송
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const results = [...fields].map(showError);
  if (!results.every((ok) => ok)) return;

  successMsg.textContent = '전송 중...';
  try {
    if (FORM_URL) {
      const res = await fetch(FORM_URL, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }
    successMsg.textContent = '메시지가 전송되었습니다. 감사합니다!';
    form.reset();
  } catch (error) {
    successMsg.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.';
  }
});
