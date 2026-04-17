// script.js
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('main section[id]');
const revealItems = document.querySelectorAll('.reveal');
const counterItems = document.querySelectorAll('[data-counter]');
const currentYear = document.getElementById('current-year');
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

const handleHeader = () => {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 14);
};

handleHeader();
window.addEventListener('scroll', handleHeader);

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (event) => {
    const insideNav = siteNav.contains(event.target);
    const insideToggle = menuToggle.contains(event.target);

    if (!insideNav && !insideToggle) {
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

const activateNav = () => {
  let currentId = 'hero';

  sections.forEach((section) => {
    const top = window.scrollY;
    const offset = section.offsetTop - 140;
    const height = section.offsetHeight;

    if (top >= offset && top < offset + height) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
  });
};

activateNav();
window.addEventListener('scroll', activateNav);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 45, 220)}ms`;
  revealObserver.observe(item);
});

const animateCounter = (element) => {
  const target = Number(element.dataset.counter || 0);
  const duration = 1400;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(target * eased);

    element.textContent = value.toLocaleString('pt-BR');

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      element.textContent = target.toLocaleString('pt-BR');
    }
  };

  requestAnimationFrame(step);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.55 }
);

counterItems.forEach((item) => counterObserver.observe(item));

const validators = {
  nome: (value) => value.trim().length >= 3,
  telefone: (value) => /^[\d\s()+-]{10,}$/.test(value.trim()),
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  interesse: (value) => value.trim() !== '',
  mensagem: (value) => value.trim().length === 0 || value.trim().length >= 8
};

const messages = {
  nome: 'Informe um nome válido.',
  telefone: 'Informe um telefone válido.',
  email: 'Informe um e-mail válido.',
  interesse: 'Selecione uma opção.',
  mensagem: 'Use pelo menos 8 caracteres ou deixe em branco.'
};

const setFieldState = (field, valid) => {
  const wrapper = field.closest('.field');
  const error = wrapper?.querySelector('.error-message');

  if (!wrapper || !error) return;

  if (valid) {
    wrapper.classList.remove('error');
    error.textContent = '';
  } else {
    wrapper.classList.add('error');
    error.textContent = messages[field.name];
  }
};

if (contactForm) {
  const fields = contactForm.querySelectorAll('input, select, textarea');

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (!validators[field.name]) return;
      setFieldState(field, validators[field.name](field.value));
    });
  });

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    let validForm = true;

    fields.forEach((field) => {
      if (!validators[field.name]) return;
      const valid = validators[field.name](field.value);
      setFieldState(field, valid);
      if (!valid) validForm = false;
    });

    if (!validForm) {
      formStatus.textContent = 'Revise os campos destacados e tente novamente.';
      formStatus.style.color = '#d98a72';
      return;
    }

    formStatus.textContent = 'Solicitação enviada com sucesso. Nosso time entrará em contato em breve.';
    formStatus.style.color = '#b0d27a';
    contactForm.reset();

    fields.forEach((field) => {
      const wrapper = field.closest('.field');
      const error = wrapper?.querySelector('.error-message');
      wrapper?.classList.remove('error');
      if (error) error.textContent = '';
    });
  });
}