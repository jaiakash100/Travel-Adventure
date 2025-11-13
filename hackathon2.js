
/* =========================
   Demo Data & App State
   ========================= */
const destinations = [
  {
    id: 'beach-paradise',
    title: 'Beach Paradise',
    tags: ['beach','sun','relax'],
    desc: 'White sands, turquoise water, perfect sunsets and chill vibes.',
    images: ['download.jpg','beach2.jpg','beach3.jpg'],
    mood: {beach:2, mountain:0, city:0}
  },
  {
    id: 'mountain-escape',
    title: 'Mountain Escape',
    tags: ['mountain','hike','adventure'],
    desc: 'Snow-capped peaks, clear air and thrilling trails for hikers.',
    images: ['download (1).jpg','mountain2.jpg','mountain3.jpg'],
    mood: {beach:0, mountain:2, city:0}
  },
  {
    id: 'city-explorer',
    title: 'City Explorer',
    tags: ['city','culture','food'],
    desc: 'Vibrant nightlife, museums, and culinary adventures.',
    images: ['london.jpg','paris.jpg','new york.jpg'],
    mood: {beach:0, mountain:0, city:2}
  },
  {
    id: 'tropical-adventure',
    title: 'Tropical Adventure',
    tags: ['tropical','jungle','waterfall'],
    desc: 'Adventures in jungles, waterfalls and exotic wildlife.',
    images: ['tro1.jpg','tro2.jpg','tro3.jpg'],
    mood: {beach:1, mountain:1, city:0}
  },
  {
    id: 'desert-dunes',
    title: 'Desert Dunes',
    tags: ['desert','stars','camp'],
    desc: 'Golden dunes, night skies, and serene camp experiences.',
    images: ['desert1.jpg','desert2.jpg','desert3.jpg'],
    mood: {beach:0, mountain:1, city:0}
  },
  {
    id: 'historic-getaway',
    title: 'Historic Getaway',
    tags: ['history','heritage','culture'],
    desc: 'Old towns, heritage sites and slow cultural exploration.',
    images: ['his1.jpg','his2.jpg','his3.jpg'],
    mood: {beach:0, mountain:0, city:1}
  }
];

let filteredDestinations = [...destinations];
let currentUser = null;

/* =========================
   Utils & Init
   ========================= */
document.getElementById('year').textContent = new Date().getFullYear();

// load user if exists
if(localStorage.getItem('ta_user')){
  currentUser = JSON.parse(localStorage.getItem('ta_user'));
  document.getElementById('loginBtn').textContent = (currentUser.name || 'Account');
  document.getElementById('loginBtn').classList.remove('btn');
  document.getElementById('loginBtn').classList.add('ghost');
}

/* =========================
   NAV / THEME / SEARCH
   ========================= */
function scrollToSection(id){
  const el = document.getElementById(id);
  if(!el) return;
  el.scrollIntoView({behavior:'smooth',block:'start'});
}
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', ()=>{
  const light = document.documentElement.getAttribute('data-theme') === 'light';
  document.documentElement.setAttribute('data-theme', light ? '' : 'light');
});

const searchInput = document.getElementById('search');
searchInput.addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  filterDestinations(q);
});
document.getElementById('clearSearch').addEventListener('click', ()=>{
  searchInput.value = '';
  filterDestinations('');
});

/* =========================
   Destination Rendering
   ========================= */
const cardsWrap = document.getElementById('cardsWrap');
const tagList = document.getElementById('tagList');

function renderTags(){
  const tags = new Set();
  destinations.forEach(d=>d.tags.forEach(t=>tags.add(t)));
  tagList.innerHTML = '';
  Array.from(tags).sort().forEach(tag=>{
    const el = document.createElement('div');
    el.className = 'tag';
    el.textContent = tag;
    el.onclick = ()=> {
      const active = el.classList.contains('active');
      document.querySelectorAll('.tag').forEach(t=>t.classList.remove('active'));
      if(!active){
        el.classList.add('active');
        filterDestinations(tag);
        searchInput.value = '';
      } else {
        filterDestinations('');
      }
    };
    tagList.appendChild(el);
  });
}

function createCardHTML(d){
  // Card with flip front/back and small internal carousel
  const container = document.createElement('div');
  container.className = 'card flip';
  container.innerHTML = `
    <div class="flip-inner" tabindex="0" aria-labelledby="${d.id}-title">
      <div class="flip-front">
        <div class="inner">
          <div class="img-wrap carousel" style="height:180px">
            <div class="carousel-track">${d.images.map(src=>`<div class="carousel-slide"><img src="${src}" alt="${d.title}"></div>`).join('')}</div>
          </div>
          <div>
            <div class="meta"><div class="title" id="${d.id}-title">${d.title}</div><div class="pill">${d.tags[0]}</div></div>
            <div class="desc">${d.desc}</div>
          </div>
        </div>
      </div>
      <div class="flip-back" style="background:linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.1))">
        <div style="font-weight:700;font-size:1.05rem">${d.title}</div>
        <div style="color:var(--muted);margin-top:8px">${d.desc}</div>
        <div style="margin-top:auto;display:flex;gap:8px;align-items:center">
          <button class="btn" onclick="openDetail('${d.id}')">View</button>
          <button class="ghost" onclick="saveCompare('${d.id}')">Save</button>
        </div>
      </div>
    </div>
  `;
  return container;
}

function renderCards(list){
  cardsWrap.innerHTML = '';
  list.forEach(d=>{
    cardsWrap.appendChild(createCardHTML(d));
  });
  // initialize small carousels inside each card
  document.querySelectorAll('.card .carousel-track').forEach(track=>{
    // simple auto-slide every 2.5s
    let idx = 0;
    const slides = track.children.length;
    setInterval(()=> {
      idx = (idx + 1) % slides;
      track.style.transform = `translateX(-${idx * 100}%)`;
    }, 2800 + Math.floor(Math.random()*800));
  });
}

function filterDestinations(query){
  if(!query) { filteredDestinations = [...destinations]; renderCards(filteredDestinations); return; }
  const q = query.toLowerCase();
  filteredDestinations = destinations.filter(d=>{
    const inTitle = d.title.toLowerCase().includes(q);
    const inTags = d.tags.some(t=>t.includes(q));
    const inDesc = d.desc.toLowerCase().includes(q);
    return inTitle || inTags || inDesc;
  });
  renderCards(filteredDestinations);
}

// initial
renderTags();
renderCards(destinations);

/* =========================
   Small Hero Carousel
   ========================= */
const heroTrack = document.getElementById('heroTrack');
const heroDots = document.querySelectorAll('.dot');
let heroIdx = 0;
function updateHero(){
  heroTrack.style.transform = `translateX(-${heroIdx*100}%)`;
  heroDots.forEach(d=>d.classList.remove('active'));
  heroDots[heroIdx].classList.add('active');
}
heroDots.forEach(dot=>{
  dot.addEventListener('click', ()=> {
    heroIdx = Number(dot.dataset.dot);
    updateHero();
  });
});
setInterval(()=> { heroIdx = (heroIdx+1) % 3; updateHero(); }, 3500);

/* =========================
   DETAIL & SAVE (simple)
   ========================= */
function openDetail(id){
  const d = destinations.find(x=>x.id===id);
  if(!d) return alert('Not found');
  const html = `
    <div style="padding:12px">
      <h3>${d.title}</h3>
      <div style="color:var(--muted);margin-top:8px">${d.desc}</div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        ${d.tags.map(t=>`<div class="pill">${t}</div>`).join('')}
      </div>
    </div>`;
  // simple modal-like alert
  alert(`${d.title}\n\n${d.desc}\n\nTags: ${d.tags.join(', ')}`);
}
function saveCompare(id){
  const list = JSON.parse(localStorage.getItem('ta_saved') || '[]');
  if(!list.includes(id)) list.push(id);
  localStorage.setItem('ta_saved', JSON.stringify(list));
  alert('Saved to local demo list.');
}

/* =========================
   QUIZ: questions & algorithm
   ========================= */
const quizQuestions = [
  {q:'Which scenery excites you most?', opts:[{t:'Beach',v:{beach:2}},{t:'Mountains',v:{mountain:2}},{t:'City life',v:{city:2}}]},
  {q:'Pick a must-have on vacation', opts:[{t:'Sun & sea',v:{beach:2}},{t:'Hiking trails',v:{mountain:2}},{t:'Food & nightlife',v:{city:2}}]},
  {q:'Travel pace', opts:[{t:'Relaxing',v:{beach:1}},{t:'Active',v:{mountain:1}},{t:'Fast-paced',v:{city:1}}]},
  {q:'Would you prefer wildlife or architecture?', opts:[{t:'Wildlife',v:{mountain:1}},{t:'Architecture',v:{city:1}},{t:'Marine life',v:{beach:1}}]}
];
let quizAnswers = new Array(quizQuestions.length).fill(null);

const qContainer = document.getElementById('qContainer');

function renderQuiz(){
  qContainer.innerHTML = '';
  quizQuestions.forEach((qq, idx)=>{
    const box = document.createElement('div');
    box.className = 'question';
    box.innerHTML = `<div style="font-weight:700">Q${idx+1}. ${qq.q}</div>`;
    const optsWrap = document.createElement('div');
    optsWrap.className = 'options';
    qq.opts.forEach((opt, oi)=>{
      const b = document.createElement('button');
      b.className = 'option';
      b.textContent = opt.t;
      b.onclick = ()=> {
        quizAnswers[idx] = opt.v;
        // mark active
        optsWrap.querySelectorAll('.option').forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
      };
      optsWrap.appendChild(b);
    });
    box.appendChild(optsWrap);
    qContainer.appendChild(box);
  });
}
renderQuiz();

function finishQuiz(){
  // simple scoring: aggregate mood vectors and choose best match by sum of dot product
  const score = {beach:0, mountain:0, city:0};
  quizAnswers.forEach(a=>{
    if(!a) return;
    if(a.beach) score.beach += a.beach;
    if(a.mountain) score.mountain += a.mountain;
    if(a.city) score.city += a.city;
  });
  // choose destination by highest commonality with destination.mood
  function sim(dest){
    let s = 0;
    s += score.beach * (dest.mood.beach || 0);
    s += score.mountain * (dest.mood.mountain || 0);
    s += score.city * (dest.mood.city || 0);
    return s;
  }
  const ranked = destinations.map(d=>({d, s:sim(d)})).sort((a,b)=>b.s - a.s);
  const best = ranked[0].s > 0 ? ranked[0].d : destinations[Math.floor(Math.random()*destinations.length)];
  document.getElementById('quizResultText').textContent = `${best.title} — ${best.desc}`;
  // animate confetti
  startConfetti();
  setTimeout(()=>stopConfetti(), 2500);
}

/* reset quiz */
function resetQuiz(){
  quizAnswers = new Array(quizQuestions.length).fill(null);
  document.querySelectorAll('.option').forEach(o=>o.classList.remove('active'));
  document.getElementById('quizResultText').textContent = 'Take the quiz to see a recommendation.';
}

/* quick finish for single-button demo */
function finishQuizBtn(){
  finishQuiz();
}

/* =========================
   Login modal actions
   ========================= */
const modal = document.getElementById('modalBackdrop');
function openLogin(){
  modal.style.display = 'grid';
  modal.setAttribute('aria-hidden','false');
}
function closeLogin(){
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden','true');
}
function submitLogin(){
  const e = document.getElementById('emailInput').value.trim();
  const n = document.getElementById('nameInput').value.trim();
  if(!e || !n) return alert('Please enter name and email');
  currentUser = {email:e,name:n,ts:Date.now()};
  localStorage.setItem('ta_user', JSON.stringify(currentUser));
  document.getElementById('loginBtn').textContent = n.split(' ')[0];
  document.getElementById('loginBtn').classList.remove('btn');
  document.getElementById('loginBtn').classList.add('ghost');
  closeLogin();
  alert('Saved (demo). You can present as logged-in state.');
}

/* =========================
   Download demo (single file)
   ========================= */
function downloadDemo(){
  const html = document.documentElement.outerHTML;
  const blob = new Blob([html], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'travel-adventure-explorer.html';
  a.click();
  URL.revokeObjectURL(url);
}

/* =========================
   Confetti (simple)
   ========================= */
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');
let confettiActive = false;
const confettiParticles = [];
function resizeCanvas(){ confettiCanvas.width = window.innerWidth; confettiCanvas.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function rand(min,max){ return Math.random()*(max-min)+min; }
function startConfetti(){
  confettiActive = true;
  for(let i=0;i<120;i++){
    confettiParticles.push({
      x: rand(0,confettiCanvas.width),
      y: rand(-confettiCanvas.height,0),
      r: rand(6,10),
      d: rand(2,6),
      tilt: rand(-10,10),
      color: `hsl(${Math.floor(rand(0,360))} 80% 60%)`,
      tiltAngleIncrement: rand(0.05,0.12),
      tiltAngle: 0
    });
  }
  requestAnimationFrame(confettiLoop);
}
function stopConfetti(){ confettiActive = false; confettiParticles.length = 0; ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height); }
function confettiLoop(){
  ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  for(let p of confettiParticles){
    p.tiltAngle += p.tiltAngleIncrement;
    p.y += Math.cos(p.d)+1+p.r/4;
    p.x += Math.sin(0.01);
    p.tilt = Math.sin(p.tiltAngle) * 15;
    ctx.beginPath();
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x + p.tilt, p.y, p.r, p.r*0.6);
    ctx.closePath();
  }
  // remove particles that fall beyond
  for(let i=confettiParticles.length-1;i>=0;i--){
    if(confettiParticles[i].y > confettiCanvas.height+50) confettiParticles.splice(i,1);
  }
  if(confettiActive || confettiParticles.length) requestAnimationFrame(confettiLoop);
}

/* =========================
   Small helpers
   ========================= */
function showFeature(k){
  alert('Feature info: ' + k + '\\n\nExplain during demo: what each team member built.');
}

/* =========================
   Accessibility / Keyboard
   ========================= */
document.addEventListener('keydown', e=>{
  if(e.key === 'Escape') closeLogin();
});

/* =========================
   Initial small animations
   ========================= */
setTimeout(()=>{ document.querySelectorAll('header.hero h1, header.hero p.lead').forEach(el=>el.style.opacity=1); }, 400);
// Booking functionality
let currentBooking = { price: 0, destination: '' };

function openBooking(destination, price) {
    currentBooking = { price, destination };
    document.getElementById('ratePerNight').textContent = `$${price}`;
    
    // Set min dates to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkIn').min = today;
    document.getElementById('checkOut').min = today;
    
    // Reset form
    document.getElementById('bookingForm').reset();
    document.getElementById('numberOfNights').textContent = '0';
    document.getElementById('roomTotal').textContent = '$0';
    document.getElementById('taxesFees').textContent = '$0';
    document.getElementById('totalPrice').textContent = '$0';
    
    openModal('modalBooking');
}

// Calculate booking total when dates change
function calculateTotal() {
    const checkIn = new Date(document.getElementById('checkIn').value);
    const checkOut = new Date(document.getElementById('checkOut').value);
    const rooms = parseInt(document.getElementById('rooms').value) || 1;
    
    if (checkIn && checkOut && checkOut > checkIn) {
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const roomTotal = currentBooking.price * nights * rooms;
        const taxes = roomTotal * 0.12; // 12% tax
        const total = roomTotal + taxes;
        
        document.getElementById('numberOfNights').textContent = nights;
        document.getElementById('roomTotal').textContent = `$${roomTotal}`;
        document.getElementById('taxesFees').textContent = `$${taxes.toFixed(2)}`;
        document.getElementById('totalPrice').textContent = `$${total.toFixed(2)}`;
    }
}

// Wire up form inputs to recalculate total
document.getElementById('checkIn').addEventListener('change', calculateTotal);
document.getElementById('checkOut').addEventListener('change', calculateTotal);
document.getElementById('rooms').addEventListener('change', calculateTotal);

function submitBooking(e) {
    e.preventDefault();
    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    const guests = document.getElementById('guests').value;
    const rooms = document.getElementById('rooms').value;
    const total = document.getElementById('totalPrice').textContent;
    
    alert(`Booking confirmed!\n\nDestination: ${currentBooking.destination}\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nGuests: ${guests}\nRooms: ${rooms}\nTotal: ${total}`);
    closeModal('modalBooking');
}
// Social Media Links Configuration
const socialMedia = [
    { name: 'Facebook', icon: '📱', url: 'https://facebook.com/traveladventure' },
    { name: 'Instagram', icon: '📸', url: 'https://instagram.com/traveladventure' },
    { name: 'Twitter', icon: '🐦', url: 'https://twitter.com/traveladventure' },
    { name: 'LinkedIn', icon: '💼', url: 'https://linkedin.com/company/traveladventure' }
];

// Initialize Social Media Links
function initializeSocialLinks() {
    const container = document.getElementById('socialLinks');
    socialMedia.forEach(social => {
        const link = document.createElement('a');
        link.href = social.url;
        link.className = 'social-icon';
        link.setAttribute('aria-label', social.name);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        link.innerHTML = `<span style="font-size: 1.2rem;">${social.icon}</span>`;
        
        // Add hover effect
        link.addEventListener('mouseover', () => {
            link.style.transform = 'translateY(-3px)';
        });
        link.addEventListener('mouseout', () => {
            link.style.transform = 'translateY(0)';
        });
        
        container.appendChild(link);
    });
}

// Newsletter Form Handler
function initializeNewsletterForm() {
    document.getElementById('newsletterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = e.target.querySelector('input').value;
        alert(`Thank you for subscribing! We'll send updates to ${email}`);
        e.target.reset();
    });
}

// Update Copyright Year
function updateCopyrightYear() {
    document.getElementById('year').textContent = new Date().getFullYear();
}

// Initialize All Footer Functions
function initializeFooter() {
    initializeSocialLinks();
    initializeNewsletterForm();
    updateCopyrightYear();
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeFooter);
