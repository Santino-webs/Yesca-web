/* Interacciones de Yesca: navegación, carta, galería, carrusel y reservas. */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 25);
  updateHeader(); window.addEventListener('scroll', updateHeader, { passive: true });
  menuToggle.addEventListener('click', () => { const open = navLinks.classList.toggle('open'); menuToggle.setAttribute('aria-expanded', open); menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { navLinks.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); }));

  document.querySelectorAll('[data-wa]').forEach(link => { link.href = `https://wa.me/5493517456750?text=${encodeURIComponent(link.dataset.wa)}`; });

  const pageBackground = document.querySelector('#page-background');
  const pageBackgroundOverlay = document.querySelector('#page-background-overlay');
  if (pageBackground && pageBackgroundOverlay) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompactScreen = window.matchMedia('(max-width: 700px)').matches;
    if (prefersReducedMotion || isCompactScreen) {
      pageBackground.classList.add('page-background-static');
    } else {
      const heroSection = document.querySelector('.hero');
      let bgTicking = false;
      const updatePageBackground = () => {
        const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight;
        const progress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
        pageBackground.style.filter = `blur(${(progress * 8).toFixed(2)}px)`;
        pageBackgroundOverlay.style.opacity = (progress * 0.92).toFixed(2);
        bgTicking = false;
      };
      updatePageBackground();
      window.addEventListener('scroll', () => {
        if (!bgTicking) { requestAnimationFrame(updatePageBackground); bgTicking = true; }
      }, { passive: true });
    }
  }

  const menu = {
    entradas: [
      ['Provoleta envuelta en panceta ahumada', 'Miel y batatitas asadas', '$26.500'],
      ['Pimiento asado relleno', 'Con huevo, panceta, parmesano y cebolla morada. Opción vegetariana.', '$17.000'],
      ['Empanadas de matambre a cuchillo', 'Con salsa criolla', '$4.700'],
      ['Tabla de Achuras', '', '$37.000']
    ],
    carnes: [
      ['Tomahawk Yesca 900g · para 2 personas', 'Incluye empanadas, papas Yesca a caballo y cazuela picante. 35 min.', '$74.000', true],
      ['Bife de chorizo 450g', '', '$46.500'], ['Ojo de bife 450g', '', '$46.000'], ['Entraña', '', '$49.000'],
      ['Bifes de cuadril', 'Nuestro corte insignia.', '$47.000', true], ['Parrilla libre', 'Empanada, achuras, cortes vacunos y de cerdo, guarniciones libres.', '$61.000']
    ],
    especiales: [['Bondiola de cerdo ahumada', 'Ahumada en quebracho blanco', '$41.000'], ['Spaghetti nero di seppia', 'Con frutti di mare', '$39.000'], ['Milanesa de ojo de bife con hueso 500g', '', '$48.000']],
    pastas: [['Agnolottis de osobuco braseado', 'Y hongos', '$30.000'], ['Panzotis de salmón rosado', '', '$31.000']],
    ensaladas: [['Ensalada de langostinos, palta y queso azul', '', '$33.000'], ['Ensalada de la huerta', '', '$27.000']],
    pescados: [['Salmón rosado a la parrilla', 'Con puré de zapallo cabutiá', '$49.000'], ['Trucha asada', 'Con crema de queso azul', '$44.000'], ['Pacú a las brasas', '', '$40.000']],
    infantiles: [['Parrilladita con papas fritas', '', '$32.000'], ['Hamburguesa con papas fritas', '', '$22.000']],
    postres: [['Volcán de chocolate', '', '$14.000'], ['Pavlova frutal', '', '$13.000'], ['Flan casero', '', '$12.000'], ['Catena Zapata Malbec', 'Vino destacado', '$142.000'], ['Rutini Single Vineyard', 'Vino destacado', '$90.000'], ['El Enemigo', 'Vino destacado', '$43.000']]
  };
  const menuPanel = document.querySelector('#menu-panel');
  const menuReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let menuAnimating = false;

  function buildMenuList(category) {
    const list = document.createElement('div');
    list.className = 'menu-list is-entering';
    list.id = category;
    list.setAttribute('role', 'tabpanel');
    list.setAttribute('aria-labelledby', `tab-${category}`);
    list.innerHTML = menu[category].map(([name, description, price, signature]) => `<article class="dish${signature ? ' is-signature' : ''}">${signature ? '<div class="dish-mark">Selección Yesca</div>' : ''}<div class="dish-header"><h3>${name}</h3><span class="price">${price}</span></div>${description ? `<p>${description}</p>` : ''}</article>`).join('');
    return list;
  }

  function renderMenu(category) {
    const list = buildMenuList(category);
    list.classList.remove('is-entering');
    menuPanel.appendChild(list);
  }

  function swapMenu(category) {
    const current = menuPanel.querySelector('.menu-list');
    if (!current) { renderMenu(category); return; }
    if (menuReducedMotion) { current.remove(); renderMenu(category); return; }

    menuAnimating = true;
    menuPanel.style.minHeight = `${menuPanel.offsetHeight}px`;

    let leaveSettled = false;
    const finishLeave = () => {
      if (leaveSettled) return;
      leaveSettled = true;
      current.removeEventListener('transitionend', onLeaveEnd);
      current.remove();

      const next = buildMenuList(category);
      menuPanel.appendChild(next);
      void next.offsetWidth;
      requestAnimationFrame(() => {
        menuPanel.style.minHeight = `${next.offsetHeight}px`;
        next.classList.remove('is-entering');
      });

      let enterSettled = false;
      const finishEnter = () => {
        if (enterSettled) return;
        enterSettled = true;
        next.removeEventListener('transitionend', onEnterEnd);
        menuPanel.style.minHeight = '';
        menuAnimating = false;
      };
      const onEnterEnd = event => { if (event.target === next) finishEnter(); };
      next.addEventListener('transitionend', onEnterEnd);
      setTimeout(finishEnter, 500);
    };
    const onLeaveEnd = event => { if (event.target === current) finishLeave(); };
    current.addEventListener('transitionend', onLeaveEnd);
    current.classList.add('is-leaving');
    setTimeout(finishLeave, 400);
  }

  renderMenu('entradas');
  document.querySelectorAll('.menu-tabs [role="tab"]').forEach(tab => tab.addEventListener('click', () => {
    if (menuAnimating || tab.getAttribute('aria-selected') === 'true') return;
    document.querySelectorAll('.menu-tabs [role="tab"]').forEach(t => t.setAttribute('aria-selected', 'false'));
    tab.setAttribute('aria-selected', 'true');
    swapMenu(tab.dataset.category);
  }));

  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(item => observer.observe(item));

  const lightbox = document.querySelector('#lightbox'); const lightboxImage = document.querySelector('#lightbox-image');
  document.querySelectorAll('.gallery-item').forEach(item => item.addEventListener('click', () => { const image = item.querySelector('img'); lightboxImage.src = item.dataset.full; lightboxImage.alt = image.alt; lightbox.showModal(); }));
  document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });

  const track = document.querySelector('#testimonial-track'); const reviewStatus = document.querySelector('#review-status'); let currentReview = 0; const reviewTotal = 3;
  const showReview = index => { currentReview = (index + reviewTotal) % reviewTotal; track.style.transform = `translateX(-${currentReview * 100}%)`; reviewStatus.textContent = `${currentReview + 1} / ${reviewTotal}`; };
  document.querySelector('#prev-review').addEventListener('click', () => showReview(currentReview - 1)); document.querySelector('#next-review').addEventListener('click', () => showReview(currentReview + 1));
  let carousel;
  const startCarousel = () => { clearInterval(carousel); carousel = setInterval(() => showReview(currentReview + 1), 6000); };
  startCarousel();
  track.closest('.testimonial-wrap').addEventListener('mouseenter', () => clearInterval(carousel));
  track.closest('.testimonial-wrap').addEventListener('mouseleave', startCarousel);

  const form = document.querySelector('#reservation-form'); const formError = document.querySelector('#form-error'); const dateInput = form.elements.date;
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); dateInput.min = today.toISOString().slice(0, 10);
  form.addEventListener('submit', event => { event.preventDefault(); formError.classList.remove('visible'); if (!form.checkValidity()) { formError.textContent = 'Por favor, completá nombre, teléfono, fecha, horario y cantidad de personas.'; formError.classList.add('visible'); form.querySelector(':invalid').focus(); return; } const values = Object.fromEntries(new FormData(form)); const message = `Hola Yesca, quisiera consultar una reserva:\n\nNombre: ${values.name}\nTeléfono: ${values.phone}\nFecha: ${values.date.split('-').reverse().join('/')}\nHora: ${values.time}\nPersonas: ${values.people}${values.comment ? `\nComentario: ${values.comment}` : ''}`; window.open(`https://wa.me/5493517456750?text=${encodeURIComponent(message)}`, '_blank', 'noopener'); });
  document.querySelector('#year').textContent = new Date().getFullYear();
});
