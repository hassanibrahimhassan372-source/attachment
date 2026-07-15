// ================= PAGE LOADER =================
(function(){
    const bar = document.getElementById('loaderBar');
    if(!bar) return;
    let w = 0;
    const iv = setInterval(function(){
        w += Math.random() * 18;
        if(w > 85){ w = 85; clearInterval(iv); }
        bar.style.width = w + '%';
    }, 120);
})();
window.addEventListener('load', function(){
    const bar = document.getElementById('loaderBar');
    if(!bar) return;
    bar.style.width = '100%';
    setTimeout(function(){ document.getElementById('pageLoader').style.display = 'none'; }, 500);
});

// ================= NAVBAR SCROLL =================
window.addEventListener('scroll', function(){
    const navbar = document.getElementById('navbar');
    if(navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
    const topBtn = document.getElementById('topBtn');
    if(topBtn) topBtn.classList.toggle('show', window.scrollY > 400);
});

// ================= MOBILE MENU =================
function toggleMenu(){
    document.getElementById('navLinks').classList.toggle('active');
}

// ================= SCROLL TO TOP =================
function scrollToTop(){
    window.scrollTo({top:0, behavior:'smooth'});
}

// ================= SCROLL REVEAL =================
const revealObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
        if(entry.isIntersecting) entry.target.classList.add('visible');
    });
}, {threshold: 0.1});
document.querySelectorAll('.reveal, .reveal-right').forEach(function(el){
    revealObserver.observe(el);
});

// ================= STAT COUNTER =================
const counterObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
        if(entry.isIntersecting){
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, {threshold: 0.5});
document.querySelectorAll('.stat-num').forEach(function(el){ counterObserver.observe(el); });

function animateCounter(el){
    const target = parseInt(el.getAttribute('data-target'));
    const step = target / 80;
    let current = 0;
    const timer = setInterval(function(){
        current += step;
        if(current >= target){
            el.textContent = target.toLocaleString() + '+';
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// ================= 3D TILT EFFECT =================
document.querySelectorAll('.tilt-card').forEach(function(card){
    card.addEventListener('mousemove', function(e){
        const rect = card.getBoundingClientRect();
        const rotateX = ((e.clientY - rect.top  - rect.height/2) / (rect.height/2)) * -7;
        const rotateY = ((e.clientX - rect.left - rect.width/2)  / (rect.width/2))  *  7;
        card.style.transform = 'perspective(800px) rotateX('+rotateX+'deg) rotateY('+rotateY+'deg) translateY(-8px)';
    });
    card.addEventListener('mouseleave', function(){ card.style.transform = ''; });
});

// ================= LOGIN CHECK HELPER =================
function isLoggedIn(){
    return !!localStorage.getItem('loggedIn');
}

const attachLinkAuth = window.AttachLinkSupabase;

// ================= LOGIN GATE =================
function openLoginGate(){
    document.getElementById('loginGate').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeLoginGate(){
    document.getElementById('loginGate').classList.remove('open');
    document.body.style.overflow = '';
}

// ================= APPLICATION POPUP =================
function openApplication(job, company){
    if(!isLoggedIn()){
        openLoginGate();
        return;
    }
    window.__attachlinkApplicationContext = { job: job, company: company, source: 'home-page' };
    document.getElementById('jobTitle').textContent = job;
    document.getElementById('companyName').textContent = company;
    document.getElementById('applicationPopup').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeApplication(){
    document.getElementById('applicationPopup').classList.remove('open');
    document.body.style.overflow = '';
}
function submitApplication(e){
    e.preventDefault();
    const context = window.__attachlinkApplicationContext || {};
    const account = JSON.parse(localStorage.getItem('studentAccount') || '{}');
    if(attachLinkAuth && attachLinkAuth.createApplication){
        attachLinkAuth.createApplication({
            jobTitle: context.job,
            companyName: context.company,
            position: context.job,
            studentName: account.name || localStorage.getItem('loggedInName') || 'Student',
            studentEmail: account.email || '',
            school: account.university || '',
            avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent((account.name || 'ST').slice(0, 2)) + '&background=4f46e5&color=fff&size=100&bold=true&rounded=true'
        }).catch(function(err){ console.warn('Failed to save application', err); });
    }
    closeApplication();
    showToast('✅ Application submitted successfully!');
}

// close popups on backdrop click
document.addEventListener('DOMContentLoaded', function(){
    const appPopup = document.getElementById('applicationPopup');
    if(appPopup){
        appPopup.addEventListener('click', function(e){
            if(e.target === this) closeApplication();
        });
    }
    const loginGate = document.getElementById('loginGate');
    if(loginGate){
        loginGate.addEventListener('click', function(e){
            if(e.target === this) closeLoginGate();
        });
    }
    const cm = document.getElementById('categoryModal');
    if(cm) cm.addEventListener('click', function(e){ if(e.target === cm) closeCategory(); });
});

// ================= CATEGORY DATA =================
const companyLogos = {
    'Google Kenya':        'google.com',
    'Safaricom PLC':       'safaricom.co.ke',
    'Safaricom':           'safaricom.co.ke',
    'Andela Kenya':        'andela.com',
    'KCB Bank Tech Dept':  'kcbgroup.com',
    'KCB Bank Group':      'kcbgroup.com',
    'Microsoft Kenya':     'microsoft.com',
    'IBM Kenya':           'ibm.com',
    'Equity Bank':         'equitybankgroup.com',
    'Airtel Kenya':        'airtel.in',
    'Nation Media Group':  'nationmedia.com',
    'Kenya Power (KPLC)':  'kplc.co.ke',
    'Kenya National Highways (KENHA)':'kenha.co.ke',
    'Kenya Breweries Ltd': 'eabl.com',
    'East African Breweries':'eabl.com',
    'Nairobi Water Company':'nairobiwater.co.ke',
    'HassConsult':         'hassconsult.co.ke',
    'Kenya Roads Board':   'krb.go.ke',
    'Bidco Africa':        'bidcoafrica.com',
    'Deloitte Kenya':      'deloitte.com',
    'PwC Kenya':           'pwc.com',
    'Stanbic Bank Kenya':  'stanbicbank.co.ke',
    'Jubilee Insurance':   'jubileeinsurance.com',
    'Co-operative Bank':   'co-opbank.co.ke',
    'KPMG Kenya':          'kpmg.com',
    'Alliance High School':'alliancehighschool.ac.ke',
    'Nairobi School':      'nairobischool.ac.ke',
    'Kinder Garden Center':'ui-avatars.com',
    'Eneza Education':     'enezaeducation.com',
    'Kenya Institute of Curr.':'kicd.ac.ke',
    'UNICEF Kenya':        'unicef.org',
    'Aga Khan Hospital':   'agakhanhospitals.org',
    'Kenyatta National Hosp':'knh.or.ke',
    'Lancet Laboratories': 'lancet.co.ke',
    'Mombasa Hospital':    'mombasahospital.com',
    'Karen Hospital':      'karenhospital.org',
    'Nairobi Hospital':    'nairobihospital.org',
    'Scanad Kenya':        'scanad.com',
    'Kantar Kenya':        'kantar.com',
    'Unilever Kenya':      'unilever.com',
};

function getLogoUrl(company){
    const domain = companyLogos[company];
    if(!domain || domain === 'ui-avatars.com') return null;
    return 'https://logo.clearbit.com/' + domain;
}

function logoImg(company, color){
    const url = getLogoUrl(company);
    const fallback = 'https://ui-avatars.com/api/?name='+encodeURIComponent(company.substring(0,2))+'&background='+color+'&color=fff&size=48&bold=true&rounded=true';
    if(url){
        return `<img src="${url}" alt="${company}" onerror="this.src='${fallback}'" style="width:40px;height:40px;object-fit:contain;border-radius:8px;border:1px solid #f0f0f0;padding:3px;background:white;">`;
    }
    return `<img src="${fallback}" alt="${company}" style="width:40px;height:40px;object-fit:contain;border-radius:8px;">`;
}

const categoryData = {
    it: {
        title: '💻 IT & Software Attachments',
        color: '4285f4',
        jobs: [
            {title:'Software Engineering Intern',    company:'Google Kenya',        county:'Nairobi',  type:'Internship'},
            {title:'Mobile Developer Intern',        company:'Safaricom PLC',       county:'Nairobi',  type:'Attachment'},
            {title:'Web Developer Intern',           company:'Andela Kenya',        county:'Nairobi',  type:'Internship'},
            {title:'Cybersecurity Intern',           company:'KCB Bank Tech Dept',  county:'Nairobi',  type:'Attachment'},
            {title:'Cloud Computing Intern',         company:'Microsoft Kenya',     county:'Nairobi',  type:'Internship'},
            {title:'Data Science Intern',            company:'Safaricom',           county:'Nairobi',  type:'Attachment'},
            {title:'AI & ML Intern',                 company:'IBM Kenya',           county:'Nairobi',  type:'Internship'},
            {title:'IT Support Intern',              company:'Equity Bank',         county:'Nairobi',  type:'Attachment'},
            {title:'Network Engineering Intern',     company:'Airtel Kenya',        county:'Nairobi',  type:'Internship'},
            {title:'Database Administrator Intern',  company:'Nation Media Group',  county:'Nairobi',  type:'Attachment'},
        ]
    },
    engineering: {
        title: '⚙️ Engineering Attachments',
        color: 'f97316',
        jobs: [
            {title:'Civil Engineering Intern',       company:'Kenya National Highways (KENHA)', county:'Nakuru',  type:'Attachment'},
            {title:'Electrical Engineering Intern',  company:'Kenya Power (KPLC)',              county:'Nairobi', type:'Internship'},
            {title:'Mechanical Engineering Intern',  company:'Kenya Breweries Ltd',             county:'Nairobi', type:'Attachment'},
            {title:'Industrial Engineering Intern',  company:'East African Breweries',          county:'Kisumu',  type:'Internship'},
            {title:'Water Engineering Intern',       company:'Nairobi Water Company',           county:'Nairobi', type:'Attachment'},
            {title:'Structural Engineering Intern',  company:'HassConsult',                     county:'Nairobi', type:'Internship'},
            {title:'Transport Engineering Intern',   company:'Kenya Roads Board',               county:'Nairobi', type:'Attachment'},
            {title:'Chemical Engineering Intern',    company:'Bidco Africa',                    county:'Kiambu',  type:'Internship'},
        ]
    },
    finance: {
        title: '📈 Finance Attachments',
        color: '16a34a',
        jobs: [
            {title:'Finance Intern',            company:'KCB Bank Group',       county:'Nairobi', type:'Internship'},
            {title:'Banking Operations Intern', company:'Equity Bank',          county:'Nairobi', type:'Attachment'},
            {title:'Accountant Intern',         company:'Deloitte Kenya',       county:'Nairobi', type:'Internship'},
            {title:'Financial Analyst Intern',  company:'PwC Kenya',            county:'Nairobi', type:'Attachment'},
            {title:'Investment Banking Intern', company:'Stanbic Bank Kenya',   county:'Nairobi', type:'Internship'},
            {title:'Risk & Compliance Intern',  company:'Jubilee Insurance',    county:'Nairobi', type:'Attachment'},
            {title:'Treasury Intern',           company:'Co-operative Bank',    county:'Nairobi', type:'Internship'},
            {title:'Audit Intern',              company:'KPMG Kenya',           county:'Nairobi', type:'Attachment'},
        ]
    },
    education: {
        title: '🎓 Education Attachments',
        color: '7c3aed',
        jobs: [
            {title:'Teaching Intern',            company:'Alliance High School',    county:'Kiambu',  type:'Attachment'},
            {title:'Science Lab Intern',         company:'Nairobi School',          county:'Nairobi', type:'Internship'},
            {title:'Early Childhood Intern',     company:'Kinder Garden Center',    county:'Nairobi', type:'Attachment'},
            {title:'EdTech Intern',              company:'Eneza Education',         county:'Nairobi', type:'Internship'},
            {title:'Curriculum Design Intern',   company:'Kenya Institute of Curr.', county:'Nairobi', type:'Attachment'},
            {title:'Education Admin Intern',     company:'UNICEF Kenya',            county:'Nairobi', type:'Internship'},
        ]
    },
    healthcare: {
        title: '🏥 Healthcare Attachments',
        color: 'dc2626',
        jobs: [
            {title:'Pharmacy Intern',          company:'Aga Khan Hospital',      county:'Nairobi',  type:'Internship'},
            {title:'Clinical Officer Intern',  company:'Kenyatta National Hosp', county:'Nairobi',  type:'Attachment'},
            {title:'Medical Lab Intern',       company:'Lancet Laboratories',    county:'Nairobi',  type:'Internship'},
            {title:'Nursing Intern',           company:'Mombasa Hospital',       county:'Mombasa',  type:'Attachment'},
            {title:'Physiotherapy Intern',     company:'Karen Hospital',         county:'Nairobi',  type:'Internship'},
            {title:'Radiology Intern',         company:'Nairobi Hospital',       county:'Nairobi',  type:'Attachment'},
        ]
    },
    marketing: {
        title: '📣 Marketing Attachments',
        color: 'ea580c',
        jobs: [
            {title:'Digital Marketing Intern',   company:'Safaricom',          county:'Nairobi', type:'Internship'},
            {title:'Content Creator Intern',     company:'Nation Media Group', county:'Nairobi', type:'Attachment'},
            {title:'Market Research Intern',     company:'Kantar Kenya',       county:'Nairobi', type:'Internship'},
            {title:'Brand Design Intern',        company:'Scanad Kenya',       county:'Nairobi', type:'Attachment'},
            {title:'Social Media Intern',        company:'Equity Bank',        county:'Nairobi', type:'Internship'},
            {title:'Sales & Marketing Intern',   company:'Unilever Kenya',     county:'Nairobi', type:'Attachment'},
        ]
    }
};

function escAttr(value){
    return String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;');
}

// ================= OPEN / CLOSE CATEGORY MODAL =================
function openCategory(key){
    const data = categoryData[key];
    if(!data) return;
    document.getElementById('catModalTitle').textContent = data.title;
    const body = document.getElementById('catModalBody');
    body.innerHTML = '';
    data.jobs.forEach(function(job){
        const fallback = 'https://ui-avatars.com/api/?name='+encodeURIComponent(job.company.substring(0,2))+'&background='+(data.color||'4f46e5')+'&color=fff&size=48&bold=true&rounded=true';
        const logoUrl  = getLogoUrl(job.company);
        const imgSrc   = logoUrl || fallback;
        body.innerHTML += `
        <div class="cat-job-row">
          <div class="cat-job-info">
            <img src="${imgSrc}" alt="${escAttr(job.company)}" onerror="this.src='${fallback}'" style="width:44px;height:44px;object-fit:contain;border-radius:10px;border:1px solid #f0f0f0;padding:4px;background:white;flex-shrink:0;">
            <div>
              <div class="cat-job-title">${job.title}</div>
              <div class="cat-job-company">${job.company} &bull; ${job.county}</div>
              <div class="cat-job-tags"><span>${job.type}</span><span>${job.county}</span></div>
            </div>
          </div>
          <button type="button" class="cat-apply-btn" data-job="${escAttr(job.title)}" data-company="${escAttr(job.company)}">Apply →</button>
        </div>`;
    });
    body.querySelectorAll('.cat-apply-btn').forEach(function(btn){
        btn.addEventListener('click', function(){
            openApplication(btn.dataset.job, btn.dataset.company);
        });
    });
    document.getElementById('categoryModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeCategory(){
    document.getElementById('categoryModal').classList.remove('open');
    document.body.style.overflow = '';
}

// ================= SEARCH JOBS =================
const allJobs = [
    {title:'Software Intern',      company:'Google Kenya',        county:'Nairobi',  type:'Internship', icon:'💻'},
    {title:'Data Analyst',         company:'Safaricom',           county:'Nairobi',  type:'Attachment', icon:'📊'},
    {title:'Finance Intern',       company:'KCB Bank',            county:'Nairobi',  type:'Internship', icon:'🏦'},
    {title:'Network Engineer',     company:'Airtel Kenya',        county:'Nairobi',  type:'Full-time',  icon:'📡'},
    {title:'Marketing Intern',     company:'Equity Bank',         county:'Kisumu',   type:'Internship', icon:'📣'},
    {title:'Civil Engineer',       company:'KENHA',               county:'Nakuru',   type:'Attachment', icon:'🏗️'},
    {title:'Nurse Intern',         company:'Aga Khan Hospital',   county:'Mombasa',  type:'Internship', icon:'🏥'},
    {title:'Teacher Intern',       company:'Alliance High',       county:'Kiambu',   type:'Attachment', icon:'🎓'},
    {title:'Accountant Intern',    company:'Deloitte Kenya',      county:'Nairobi',  type:'Internship', icon:'📋'},
    {title:'HR Assistant',         company:'Jubilee Insurance',   county:'Nairobi',  type:'Attachment', icon:'👥'},
    {title:'Web Developer Intern', company:'Andela Kenya',        county:'Nairobi',  type:'Internship', icon:'🌐'},
    {title:'Lab Technician Intern',company:'Lancet Laboratories', county:'Nairobi',  type:'Attachment', icon:'🧬'},
    {title:'Electrical Intern',    company:'Kenya Power',         county:'Nairobi',  type:'Internship', icon:'⚡'},
    {title:'Pharmacy Intern',      company:'Kenyatta Hosp',       county:'Nairobi',  type:'Attachment', icon:'💊'},
    {title:'Brand Design Intern',  company:'Scanad Kenya',        county:'Nairobi',  type:'Internship', icon:'🎨'},
];

function searchJobs(){
    const county   = document.getElementById('countySelect').value;
    const keyword  = (document.getElementById('keywordInput').value || '').toLowerCase().trim();
    const loading  = document.getElementById('loading');
    const results  = document.getElementById('results');

    if(!county && !keyword){ showToast('Please enter a keyword or select a county'); return; }

    results.innerHTML = '';
    loading.style.display = 'block';

    setTimeout(function(){
        loading.style.display = 'none';
        const filtered = allJobs.filter(function(job){
            return (!county || job.county === county) &&
                   (!keyword || job.title.toLowerCase().includes(keyword) || job.company.toLowerCase().includes(keyword));
        });

        if(!filtered.length){
            results.innerHTML = '<div class="result-card"><h3>No Jobs Found</h3><p>Try a different keyword or county.</p></div>';
            return;
        }
        filtered.forEach(function(job){
            results.innerHTML += `
            <div class="result-card">
              <div style="font-size:32px;margin-bottom:10px;">${job.icon}</div>
              <h3>${job.title}</h3>
              <p>${job.company} &bull; ${job.county}</p>
              <div style="margin:10px 0;"><span style="background:#f0f0ff;color:#4f46e5;font-size:12px;font-weight:700;padding:4px 10px;border-radius:50px;">${job.type}</span></div>
              <button type="button" class="apply-btn search-apply-btn" data-job="${escAttr(job.title)}" data-company="${escAttr(job.company)}" style="margin-top:10px;">Apply Now</button>
            </div>`;
        });
        results.querySelectorAll('.search-apply-btn').forEach(function(btn){
            btn.addEventListener('click', function(){
                openApplication(btn.dataset.job, btn.dataset.company);
            });
        });
    }, 1200);
}

// ================= TYPING ANIMATION =================
(function(){
    const el = document.querySelector('.gradient-text');
    if(!el) return;
    const words = ['Shape Your Future','Launch Your Career','Find Your Attachment','Get Hired Today'];
    let wi=0, ci=0, deleting=false;
    el.classList.add('typing-cursor');
    function type(){
        const word = words[wi];
        el.textContent = deleting ? word.slice(0, ci-1) : word.slice(0, ci+1);
        deleting ? ci-- : ci++;
        if(!deleting && ci===word.length){ deleting=true; setTimeout(type,1800); return; }
        if(deleting && ci===0){ deleting=false; wi=(wi+1)%words.length; }
        setTimeout(type, deleting ? 60 : 100);
    }
    setTimeout(type, 800);
})();

// ================= ACTIVE NAV ON SCROLL =================
(function(){
    const links = document.querySelectorAll('.nav-links a[data-section]');
    if(!links.length) return;
    window.addEventListener('scroll', function(){
        let current = '';
        document.querySelectorAll('section[id]').forEach(function(s){
            if(window.scrollY >= s.offsetTop - 150) current = s.id;
        });
        links.forEach(function(a){ a.classList.toggle('nav-active', a.dataset.section===current); });
    });
})();

// ================= NEWSLETTER =================
function subscribeNewsletter(e){
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value.trim();
    if(!email) return;
    document.getElementById('newsletterEmail').value = '';
    showToast('✅ Subscribed! Job alerts will be sent to ' + email);
}

// ================= LIVE CHAT =================
function toggleChat(){
    document.getElementById('chatBox').classList.toggle('open');
}
const chatResponses = {
    'hello':'Hi there! 👋 How can I help you?',
    'hi':'Hello! 😊 What do you need help with?',
    'register':'Click the Student or Company button in the navbar to register for free!',
    'attachment':'Click any category card to browse attachment opportunities, or use the search box!',
    'job':'Scroll to Recommended Jobs or use the search bar to find jobs near you.',
    'post':'Companies can register and post jobs from the Company Dashboard.',
    'login':'Click "Student" or "Company" in the top navigation to login.',
    'county':'Use the county dropdown in the search box to filter jobs by location.',
    'apply':'Click Apply Now on any job. You must be logged in first.',
    'default':'Thanks for your message! For more help email info@attachlink.co.ke 📧'
};
function sendChat(e){
    if(e && e.type==='keydown' && e.key!=='Enter') return;
    const input = document.getElementById('chatInput');
    const body  = document.querySelector('.chat-body');
    const msg   = input.value.trim();
    if(!msg) return;
    body.innerHTML += '<div class="chat-msg user">'+msg+'</div>';
    input.value = '';
    const key = Object.keys(chatResponses).find(function(k){ return msg.toLowerCase().includes(k); }) || 'default';
    setTimeout(function(){
        body.innerHTML += '<div class="chat-msg bot">'+chatResponses[key]+'</div>';
        body.scrollTop = body.scrollHeight;
    }, 500);
    body.scrollTop = body.scrollHeight;
}

// ================= TOAST =================
function showToast(message){
    let toast = document.getElementById('toast');
    if(!toast){
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:#111;color:white;padding:14px 28px;border-radius:50px;font-size:14px;font-weight:600;z-index:999999;box-shadow:0 10px 30px rgba(0,0,0,0.3);transition:opacity 0.4s;pointer-events:none;';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    setTimeout(function(){ toast.style.opacity='0'; }, 3000);
}
