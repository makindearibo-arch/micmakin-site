const btn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');
btn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', e => {
  if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
});

// Contact form. Paste the Web3Forms access key (from web3forms.com) between the quotes to send messages
// directly from the page. While it is empty, the form opens the visitor's email app instead.
const WEB3FORMS_KEY = 'bf5404da-70ac-4f6c-acdf-3adad98355b8';
const FORM_ENDPOINT = WEB3FORMS_KEY ? 'https://api.web3forms.com/submit' : '';
const form = document.getElementById('contact-form');
if (form) {
  const status = document.getElementById('form-status');
  const sendBtn = document.getElementById('send-btn');
  const v = id => document.getElementById(id).value.trim();
  const mailLink = name => 'mailto:info@micmakin.com?subject=' + encodeURIComponent('Website enquiry from ' + name) + '&body=' + encodeURIComponent(v('message') + '\n\n' + name + '\n' + v('email'));
  if (!FORM_ENDPOINT) {
    sendBtn.textContent = 'Open in email app';
    status.textContent = 'This opens your email app with the message filled in. Press send there, or write to info@micmakin.com directly.';
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (v('company-website')) return; // spam trap
    const name = v('first-name') + ' ' + v('last-name');
    if (!FORM_ENDPOINT) { location.href = mailLink(name); return; }
    sendBtn.disabled = true;
    status.textContent = 'Sending your message…';
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, name, email: v('email'), message: v('message'), subject: 'Website enquiry from ' + name, from_name: 'Micmakin website' })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error('send failed');
      form.reset();
      status.textContent = 'Thank you. Your message has been sent and we will reply by email.';
    } catch (err) {
      status.innerHTML = 'We could not send your message from this page. <a href="' + mailLink(name) + '">Send it from your email app</a> or write to info@micmakin.com.';
    } finally {
      sendBtn.disabled = false;
    }
  });
}
