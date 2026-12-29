/* ==========================================================================
   FEIRA NO PARQUE - JAVASCRIPT PRINCIPAL
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
  initMobileMenu();
  initFaqAccordion();
  initScrollSpy();
  loadDynamicData();
});

/* 1. Hero Image Slider */
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slider .slide');
  if (!slides.length) return;

  let currentSlide = 0;
  setInterval(() => {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
  }, 5000);
}

/* 2. Mobile Menu Toggle */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = toggleBtn.querySelector('i');
      if (navMenu.classList.contains('active')) {
        icon.className = 'fa-solid fa-xmark';
      } else {
        icon.className = 'fa-solid fa-bars';
      }
    });

    // Close menu when clicking on a nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = toggleBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
      });
    });
  }
}

/* 3. FAQ Accordion */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all active items
      faqItems.forEach(i => i.classList.remove('active'));

      // If it wasn't active before, open it
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* 4. Manual do Expositor Modal */
function openManualModal() {
  // Com o PDF cadastrado, abre o documento; sem ele, mostra o resumo
  const manual = urlDocumento(dadosFeira.expositor?.manual);
  if (manual) {
    window.open(manual, '_blank', 'noopener');
    return;
  }

  const modal = document.getElementById('manual-modal');
  if (modal) modal.classList.add('active');
}

function closeManualModal() {
  const modal = document.getElementById('manual-modal');
  if (modal) modal.classList.remove('active');
}

/* 5. ScrollSpy for Header Menu */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* 6. Adicionar ao Google Agenda */
function addToCalendar() {
  const edicao = dadosFeira.proxima_edicao || {};
  const quando = [edicao.data, edicao.horario].filter(Boolean).join(', ');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Feira no Parque - Edição Cultural',
    details: `${quando ? quando + '. ' : ''}Gastronomia, Chopp Artesanal, Vinhos, Artesanato e Atividades para toda a família com entrada gratuita.`,
    location: edicao.local || ''
  });
  window.open(`https://calendar.google.com/calendar/render?${params}`, '_blank');
}

/* 7. Dados editáveis (assets/js/dados_feira.json, mantido pelo Pages CMS) */
let dadosFeira = {};

async function loadDynamicData() {
  try {
    // no-cache: confere sempre se há versão nova, para a edição aparecer logo
    const response = await fetch('assets/js/dados_feira.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Não foi possível carregar os dados.');

    dadosFeira = await response.json();
    aplicarEdicao(dadosFeira.proxima_edicao || {});
    aplicarContatos(dadosFeira.contato || {});
    aplicarInscricao(dadosFeira.expositor || {});
    aplicarPatrocinio(dadosFeira.patrocinio || {}, dadosFeira.contato || {});
  } catch (error) {
    console.error('Erro ao carregar dados_feira.json:', error);
  }
}

function aplicarEdicao(edicao) {
  const aviso = document.getElementById('dynamic-aviso');
  if (aviso && edicao.barra_aviso) {
    aviso.innerHTML = '<i class="fa-solid fa-tree"></i> ';
    aviso.append(edicao.barra_aviso);
  }

  ['data', 'horario', 'local'].forEach(campo => {
    const el = document.getElementById(`dynamic-${campo}`);
    if (el && edicao[campo]) el.textContent = edicao[campo];
  });
}

function aplicarContatos(contato) {
  const numero = numeroWhatsapp(contato.whatsapp_fale_conosco);
  document.querySelectorAll('[data-whatsapp]').forEach(link => {
    mostrarLink(link, linkWhatsapp(numero, link.dataset.whatsapp));
  });
  mostrarContato('contato-whatsapp', linkWhatsapp(numero), formatarTelefone(numero));

  const email = (contato.email || '').trim();
  mostrarContato('contato-email', email.includes('@') ? `mailto:${email}` : '', email);
}

function aplicarInscricao(expositor) {
  const url = (expositor.formulario_inscricao || '').trim();
  document.querySelectorAll('[data-inscricao]').forEach(link => {
    mostrarLink(link, url.startsWith('https://') ? url : '');
  });
}

function aplicarPatrocinio(patrocinio, contato) {
  const numero = numeroWhatsapp(contato.whatsapp_comercial);

  const btnComercial = document.getElementById('btn-comercial');
  if (btnComercial && numero) {
    btnComercial.href = linkWhatsapp(numero, 'Olá! Gostaria de falar sobre patrocínio da Feira no Parque');
    btnComercial.target = '_blank';
    btnComercial.rel = 'noopener';
  }

  // Com o PDF cadastrado, baixa o arquivo; sem ele, pede pelo WhatsApp Comercial
  const btnKit = document.getElementById('btn-midia-kit');
  if (btnKit) {
    const kit = urlDocumento(patrocinio.midia_kit);
    btnKit.querySelector('span').textContent = kit ? 'Baixar Mídia Kit' : 'Solicitar Mídia Kit';
    mostrarLink(btnKit, kit || linkWhatsapp(numero, 'Quero receber o Mídia Kit de Patrocínio'));
  }
}

/* Mostra o link com o endereço dado, ou o esconde se não houver endereço */
function mostrarLink(link, url) {
  if (url) link.href = url;
  link.hidden = !url;
}

function mostrarContato(id, url, texto) {
  const bloco = document.getElementById(id);
  if (!bloco) return;
  const link = bloco.querySelector('a');
  if (url) {
    link.href = url;
    link.textContent = texto;
  }
  bloco.hidden = !url;
}

/* Aceita o número com ou sem 55, espaços e pontuação; devolve '' se for inválido */
function numeroWhatsapp(valor) {
  const digitos = String(valor || '').replace(/\D/g, '');
  if (/^55\d{10,11}$/.test(digitos)) return digitos;
  return /^\d{10,11}$/.test(digitos) ? `55${digitos}` : '';
}

function linkWhatsapp(numero, mensagem) {
  if (!numero) return '';
  return `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
}

function formatarTelefone(numero) {
  return numero.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
}

/* O CMS grava "/assets/docs/arquivo.pdf"; sem a barra inicial, funciona também em usuario.github.io/repositorio/ */
function urlDocumento(caminho) {
  const limpo = String(caminho || '').trim().replace(/^\/+/, '');
  return limpo.startsWith('assets/docs/') ? encodeURI(limpo) : '';
}
