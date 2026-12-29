const btn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');
btn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', e => {
  if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
});

// Contact form: this site has no server, so the form opens the visitor's email app with the message filled in.
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const subject = 'Website enquiry from ' + v('first-name') + ' ' + v('last-name');
    const body = v('message') + '\n\n' + v('first-name') + ' ' + v('last-name') + '\n' + v('email');
    location.href = 'mailto:info@micmakin.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}
