/*=============== SHOW/HIDE MENU ===============*/
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav__link');

function updateMenuState(open) {
  if (navToggle) navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (navMenu) navMenu.classList.toggle('show-menu', open);
}

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('show-menu');
    updateMenuState(!isOpen);
  });
}

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    updateMenuState(false);

    navLinks.forEach(l => l.classList.remove('active-link'));
    link.classList.add('active-link');
  });
});

function setActiveLinkByHash() {
  const currentHash = window.location.hash;
  if (!currentHash) return;

  const active = document.querySelector(`.nav__menu a[href="${currentHash}"]`);
  if (active) {
    navLinks.forEach(l => l.classList.remove('active-link'));
    active.classList.add('active-link');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveLinkByHash();
  scrollActive();
});

window.addEventListener('hashchange', setActiveLinkByHash);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navMenu && navMenu.classList.contains('show-menu')) {
    updateMenuState(false);
  }
});

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]');

function scrollActive() {
  const scrollY = window.pageYOffset;

  sections.forEach(section => {
    const sectionHeight = section.offsetHeight;
    const sectionTop = section.offsetTop - 50;
    const sectionId = section.getAttribute('id');
    const navItem = document.querySelector(`.nav__menu a[href*="${sectionId}"]`);

    if (navItem) {
      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navItem.classList.add('active-link');
      } else {
        navItem.classList.remove('active-link');
      }
    }
  });
}
window.addEventListener('scroll', scrollActive);

/*=============== CHANGE HEADER BACKGROUND ON SCROLL ===============*/
function scrollHeader() {
  const header = document.getElementById('header');
  if (header) {
    header.classList.toggle('scroll-header', window.scrollY >= 80);
  }
}
window.addEventListener('scroll', scrollHeader);

/*=============== BACK TO TOP ===============*/
function toggleBackToTop() {
  const button = document.getElementById('back-to-top');
  if (button) button.classList.toggle('show', window.scrollY >= 600);
}
window.addEventListener('scroll', toggleBackToTop);
toggleBackToTop();
