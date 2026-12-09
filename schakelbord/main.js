(() => {
  const schakelaars = [...document.querySelectorAll('#bord .sw')];
  const telling = document.getElementById('telling');
  const balk = document.getElementById('balk');
  const rest = document.getElementById('slot-rest');
  const opnieuw = document.getElementById('opnieuw');
  const thema = document.querySelector('meta[name="theme-color"]');

  const engels = document.documentElement.lang === 'en';
  const tekst = engels
    ? { van: 'of', en: 'and', nog: 'Still to do' }
    : { van: 'van', en: 'en', nog: 'Eerst nog' };

  const opsomming = (namen) =>
    namen.length < 2 ? namen.join('') : `${namen.slice(0, -1).join(', ')} ${tekst.en} ${namen.at(-1)}`;

  function werkBij() {
    const open = schakelaars.filter((s) => !s.checked);
    const klaar = schakelaars.length - open.length;
    telling.textContent = `${klaar} ${tekst.van} ${schakelaars.length}`;
    balk.style.width = `${(klaar / schakelaars.length) * 100}%`;
    if (open.length) {
      const namen = open.map((s) => s.closest('label').querySelector('span').textContent.toLowerCase());
      rest.textContent = `${tekst.nog}: ${opsomming(namen)}.`;
    }
    if (thema) thema.content = open.length ? '#241E3A' : '#6C4FD8';
  }

  schakelaars.forEach((s) => s.addEventListener('change', werkBij));
  opnieuw?.addEventListener('click', () => {
    schakelaars.forEach((s, i) => { s.checked = i < 3; });
    werkBij();
    schakelaars[3].focus();
  });
  werkBij();

  document.querySelectorAll('.strook ul, .kaart-binnen ul').forEach((lijst) => {
    [...lijst.children].forEach((li, i) => li.style.setProperty('--i', i));
  });

  const kijker = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add('in');
      kijker.unobserve(item.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal, .vel').forEach((el) => kijker.observe(el));
})();
