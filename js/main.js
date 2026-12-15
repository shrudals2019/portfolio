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
let theme = localStorage.getItem('theme') || 'light';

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
// =========================================================
let projectState = { status: 'loading', repos: [] };

const renderProjects = () => {
  const { status, repos } = projectState;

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
    projectList.innerHTML = repos.map(({ name, description, language, stargazers_count, html_url }) => `
      <article class="card">
        <h3><a href="${html_url}" target="_blank">${name}</a></h3>
        <p>${description || '설명이 없습니다.'}</p>
        <p>⭐ ${stargazers_count} · ${language || '-'}</p>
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

// submit 이벤트: 새로고침 막고 전체 검사
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const results = [...fields].map(showError);
  if (results.every((ok) => ok)) {
    successMsg.textContent = '메시지가 전송되었습니다. 감사합니다!';
    form.reset();
  }
});
