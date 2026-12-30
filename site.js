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

// Gallery: filter albums by business, and open photos in a full-screen viewer.
const filters = document.querySelectorAll('.filter');
if (filters.length) {
  const albums = document.querySelectorAll('.album');
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    albums.forEach(a => { a.hidden = b.dataset.filter !== 'all' && a.dataset.biz !== b.dataset.filter; });
  }));
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-cap');
  let shots = [], at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length;
    const s = shots[at];
    img.src = s.dataset.full; img.alt = s.querySelector('img').alt; cap.textContent = s.dataset.caption;
  };
  document.querySelectorAll('.shot button').forEach(btn => btn.addEventListener('click', () => {
    shots = [...document.querySelectorAll('.album:not([hidden]) .shot button')];
    show(shots.indexOf(btn));
    box.showModal();
  }));
  document.getElementById('lb-prev').addEventListener('click', () => show(at - 1));
  document.getElementById('lb-next').addEventListener('click', () => show(at + 1));
  document.getElementById('lb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
}

// Careers: open positions and applications. Vacancies are managed in the Micmakin HR app; this page
// reads the published ones and sends applications through the HR app's public gateway. No key or
// password lives here. If the list is empty or cannot be loaded, the page is left exactly as it is:
// the general "email hr@micmakin.com" message.
const CAREERS_API = 'https://hr.micmakin.com/api/careers';
const applyForm = document.getElementById('apply-form');
if (applyForm) {
  const MAX_CV = 4 * 1024 * 1024;
  const $ = id => document.getElementById(id);
  const status = $('ap-status'), sendBtn = $('ap-send'), pick = $('ap-vacancy');
  let token = '';
  const say = (text, kind) => { status.textContent = text; status.className = 'hint' + (kind ? ' ' + kind : ''); };
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const niceDate = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const load = async () => {
    const res = await fetch(CAREERS_API, { headers: { Accept: 'application/json' } });
    const data = await res.json();
    token = data.token || '';
    return Array.isArray(data.vacancies) ? data.vacancies : [];
  };
  const show = list => {
    const box = $('vacancy-list');
    box.textContent = ''; pick.textContent = '';
    list.forEach(v => {
      const card = el('article', '', 'vacancy');
      card.id = 'job-' + v.id;
      card.append(el('h3', v.title));
      const meta = [v.location, v.department, v.job_type, v.closing_date ? 'Apply by ' + niceDate(v.closing_date) : ''].filter(Boolean).join(' · ');
      if (meta) card.append(el('p', meta, 'meta'));
      if (v.description) card.append(el('p', v.description));
      const reqs = String(v.requirements || '').split('\n').map(x => x.replace(/^[\s•*-]+/, '').trim()).filter(Boolean);
      if (reqs.length) { const ul = el('ul'); reqs.forEach(r => ul.append(el('li', r))); card.append(el('strong', 'What we are looking for'), ul); }
      const go = el('button', 'Apply for this position', 'btn btn-ghost');
      go.type = 'button';
      go.addEventListener('click', () => { pick.value = String(v.id); $('apply').scrollIntoView({ behavior: 'smooth' }); $('ap-name').focus({ preventScroll: true }); });
      card.append(go);
      box.append(card);
      const opt = el('option', [v.title, v.location].filter(Boolean).join(', '));
      opt.value = String(v.id);
      pick.append(opt);
    });
    $('openings').hidden = $('apply').hidden = false;
    $('apply-by-email').hidden = true;
    $('careers-cta').href = '#openings';
    $('careers-cta-text').textContent = list.length === 1 ? 'See the open position' : 'See ' + list.length + ' open positions';
  };
  // A link shared from the HR app or scanned from a poster ends in ?job=<number> and opens on that position.
  const wanted = new URLSearchParams(location.search).get('job');
  load().then(list => {
    if (!list.length) return;
    show(list);
    if (!wanted) return;
    const card = $('job-' + wanted);
    if (card) { pick.value = wanted; card.scrollIntoView(); }
    else { $('vacancy-list').prepend(el('p', 'The position you were looking for is no longer open. These are the positions open now.', 'hint')); $('openings').scrollIntoView(); }
  }).catch(() => {});

  const readFile = file => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(new Error('read'));
    r.readAsDataURL(file);
  });
  const post = body => fetch(CAREERS_API, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
    .then(async res => ({ res, data: await res.json().catch(() => ({})) }));
  const wait = ms => new Promise(r => setTimeout(r, ms));

  applyForm.addEventListener('submit', async e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    const file = $('ap-cv').files[0];
    const bad = (id, text) => { say(text, 'error'); $(id).focus(); };
    if (v('ap-name').length < 3) return bad('ap-name', 'Please enter your full name.');
    if (v('ap-phone').replace(/\D/g, '').length < 7) return bad('ap-phone', 'Please enter a phone number we can reach you on.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('ap-email'))) return bad('ap-email', 'Please enter a valid email address.');
    if (!v('ap-town')) return bad('ap-town', 'Please tell us the town you live in.');
    if (!file) return bad('ap-cv', 'Please attach your CV.');
    if (!/\.(pdf|docx?)$/i.test(file.name)) return bad('ap-cv', 'Please attach your CV as a PDF or Word file.');
    if (file.size > MAX_CV) return bad('ap-cv', 'Your CV is larger than 4 MB. Please attach a smaller file.');
    sendBtn.disabled = true;
    say('Sending your application. This can take a minute on a slow connection…');
    try {
      const body = { vacancyId: pick.value, name: v('ap-name'), phone: v('ap-phone'), email: v('ap-email'), town: v('ap-town'),
        message: v('ap-message'), website: v('ap-website'), cv: { name: file.name, data: await readFile(file) } };
      let out = await post({ ...body, token });
      // The page was open too long, or the form was sent within seconds of loading: get a fresh pass and try once more.
      if (!out.data.ok && (out.data.code === 'stale' || out.data.code === 'early')) {
        if (out.data.code === 'stale') await load();
        await wait(4500);
        out = await post({ ...body, token });
      }
      if (out.data.ok) {
        const title = pick.options[pick.selectedIndex] ? pick.options[pick.selectedIndex].textContent : 'this position';
        applyForm.reset();
        say('Thank you. We have received your application for ' + title + '. If you are shortlisted, our HR team will contact you by phone or email.', 'done');
      } else if (out.data.message) {
        say(out.data.message, 'error');
        if (out.data.code === 'closed') load().then(list => { if (list.length) show(list); }).catch(() => {});
      } else throw new Error('send failed');
    } catch (err) {
      status.className = 'hint error';
      status.innerHTML = 'We could not send your application from this page. Please email your CV to <a href="mailto:hr@micmakin.com?subject=Job%20application">hr@micmakin.com</a>.';
    } finally {
      sendBtn.disabled = false;
    }
  });
}
