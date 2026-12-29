const btn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');
btn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', e => {
  if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
});

// Contact form: sends through FormSubmit (formsubmit.co), which forwards the message to info@micmakin.com.
// If sending fails, the visitor is offered their own email app instead.
const form = document.getElementById('contact-form');
if (form) {
  const status = document.getElementById('form-status');
  const sendBtn = document.getElementById('send-btn');
  const v = id => document.getElementById(id).value.trim();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (v('company-website')) return; // spam trap
    const name = v('first-name') + ' ' + v('last-name');
    sendBtn.disabled = true;
    status.textContent = 'Sending your message…';
    try {
      const res = await fetch('https://formsubmit.co/ajax/info@micmakin.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name, email: v('email'), message: v('message'), _subject: 'Website enquiry from ' + name, _template: 'table' })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== 'true') throw new Error('send failed');
      form.reset();
      status.textContent = 'Thank you. Your message has been sent and we will reply by email.';
    } catch (err) {
      const mail = 'mailto:info@micmakin.com?subject=' + encodeURIComponent('Website enquiry from ' + name) + '&body=' + encodeURIComponent(v('message') + '\n\n' + name + '\n' + v('email'));
      status.innerHTML = 'We could not send your message from this page. <a href="' + mail + '">Send it from your email app</a> or write to info@micmakin.com.';
    } finally {
      sendBtn.disabled = false;
    }
  });
}
