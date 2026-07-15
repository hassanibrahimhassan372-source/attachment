// ================= STUDENT AUTH GUARD =================
if(localStorage.getItem('loggedIn') !== 'student'){
    window.location.href = 'index.html';
}

const studentAuth = window.AttachLinkSupabase;

// ================= GREETING & DATE =================
async function hydrateStudentState(){
    if(!studentAuth) return;
    try{
        const account = await studentAuth.loadAccount('student');
        if(account){
            localStorage.setItem('studentAccount', JSON.stringify(account));
            localStorage.setItem('loggedInName', account.name || 'Student');
        }
    } catch(err){
        console.warn('Student cache sync failed', err);
    }
}

(async function(){
    await hydrateStudentState();
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const name  = localStorage.getItem('loggedInName') || 'Student';
    const el = document.getElementById('dashGreeting');
    if(el) el.textContent = greet + ', ' + name + ' 👋';

    const dateEl = document.getElementById('dashDate');
    if(dateEl){
        const d = new Date();
        dateEl.textContent = d.toLocaleDateString('en-KE',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
    }
})();

// ================= LOAD PROFILE =================
(function(){
    const acc = JSON.parse(localStorage.getItem('studentAccount') || '{}');

    ['profileNameDisplay'].forEach(function(id){
        const el = document.getElementById(id);
        if(el) el.textContent = acc.name || localStorage.getItem('loggedInName') || 'Student';
    });
    ['profileCourseDisplay'].forEach(function(id){
        const el = document.getElementById(id);
        if(el) el.textContent = (acc.course || 'Course') + ' · ' + (acc.university || 'University');
    });

    const ddName = document.getElementById('profileDdName');
    const ddEmail = document.getElementById('profileDdEmail');
    if(ddName) ddName.textContent = acc.name || localStorage.getItem('loggedInName') || 'Student';
    if(ddEmail) ddEmail.textContent = acc.email || 'student@email.com';

    const fields = {pName:'name',pEmail:'email',pPhone:'phone',pUniversity:'university',pCourse:'course',pSkills:'skills',pLinkedIn:'linkedin',pGitHub:'github',pPortfolio:'portfolio',pTwitter:'twitter',pBio:'bio',pEduDegree:'eduDegree',pEduSchool:'eduSchool',pEduYears:'eduYears',pWorkTitle:'workTitle',pWorkCompany:'workCompany',pWorkYears:'workYears',pCertifications:'certifications',pLanguages:'languages'};
    Object.keys(fields).forEach(function(id){
        const el = document.getElementById(id);
        if(el && acc[fields[id]]) el.value = acc[fields[id]];
    });

    if(acc.skills){
        const tags = acc.skills.split(',').map(function(s){ return '<span>'+s.trim()+'</span>'; }).join('');
        ['profileSkillsDisplay'].forEach(function(id){
            const el = document.getElementById(id);
            if(el) el.innerHTML = tags;
        });
    }
})();

// ================= SAVE PROFILE =================
function saveProfile(){
    const acc = JSON.parse(localStorage.getItem('studentAccount') || '{}');
    acc.name       = document.getElementById('pName').value.trim()       || acc.name;
    acc.email      = document.getElementById('pEmail').value.trim()      || acc.email;
    acc.phone      = document.getElementById('pPhone').value.trim()      || acc.phone;
    acc.university = document.getElementById('pUniversity').value.trim() || acc.university;
    acc.course     = document.getElementById('pCourse').value.trim()     || acc.course;
    acc.skills     = document.getElementById('pSkills').value.trim()     || acc.skills;
    acc.linkedin   = document.getElementById('pLinkedIn').value.trim()   || acc.linkedin;
    acc.github     = document.getElementById('pGitHub').value.trim()     || acc.github;
    acc.portfolio  = document.getElementById('pPortfolio').value.trim()  || acc.portfolio;
    acc.twitter    = document.getElementById('pTwitter').value.trim()    || acc.twitter;
    acc.bio        = document.getElementById('pBio').value.trim()        || acc.bio;
    acc.eduDegree  = document.getElementById('pEduDegree').value.trim()  || acc.eduDegree;
    acc.eduSchool  = document.getElementById('pEduSchool').value.trim()  || acc.eduSchool;
    acc.eduYears   = document.getElementById('pEduYears').value.trim()   || acc.eduYears;
    acc.workTitle  = document.getElementById('pWorkTitle').value.trim()  || acc.workTitle;
    acc.workCompany= document.getElementById('pWorkCompany').value.trim()|| acc.workCompany;
    acc.workYears  = document.getElementById('pWorkYears').value.trim()  || acc.workYears;
    acc.certifications = document.getElementById('pCertifications').value.trim() || acc.certifications;
    acc.languages  = document.getElementById('pLanguages').value.trim()  || acc.languages;
    localStorage.setItem('studentAccount', JSON.stringify(acc));
    localStorage.setItem('loggedInName', acc.name);
    if(studentAuth && studentAuth.saveAccount){
        studentAuth.saveAccount('student', acc).catch(function(err){ console.warn('Failed to sync student profile', err); });
    }
    showDashToast('✅ Profile saved successfully!');

    ['profileNameDisplay'].forEach(function(id){
        const el = document.getElementById(id);
        if(el) el.textContent = acc.name;
    });
    ['profileCourseDisplay'].forEach(function(id){
        const el = document.getElementById(id);
        if(el) el.textContent = (acc.course||'') + ' · ' + (acc.university||'');
    });
    if(acc.skills){
        const tags = acc.skills.split(',').map(function(s){ return '<span>'+s.trim()+'</span>'; }).join('');
        ['profileSkillsDisplay'].forEach(function(id){
            const el = document.getElementById(id);
            if(el) el.innerHTML = tags;
        });
    }

    const ddName = document.getElementById('profileDdName');
    const ddEmail = document.getElementById('profileDdEmail');
    if(ddName) ddName.textContent = acc.name;
    if(ddEmail) ddEmail.textContent = acc.email;

    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const greetEl = document.getElementById('dashGreeting');
    if(greetEl) greetEl.textContent = greet + ', ' + acc.name + ' 👋';
}

// ================= AVATAR UPLOAD =================
function previewAvatarAll(e){
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(ev){
        ['dashAvatar','profileAvatar','profileDdAvatar'].forEach(function(id){
            const el = document.getElementById(id);
            if(el) el.src = ev.target.result;
        });
    };
    reader.readAsDataURL(file);
}

// ================= SECTION SWITCHING =================
const sections = ['overview','applications','findAttachments','jobs','saved','messages','cvResume','profile','settings'];
function showSection(name, linkEl){
    sections.forEach(function(s){
        const el = document.getElementById('section-'+s);
        if(el) el.style.display = s === name ? 'block' : 'none';
    });
    document.querySelectorAll('.sidebar ul li a').forEach(function(a){ a.classList.remove('active'); });
    if(linkEl) linkEl.classList.add('active');
}

// ================= SIDEBAR TOGGLE (MOBILE) =================
function toggleSidebar(){
    document.getElementById('sidebar').classList.toggle('sidebar-open');
}

// ================= COUNTER ANIMATION =================
document.querySelectorAll('.counter').forEach(function(el){
    const target = parseInt(el.getAttribute('data-target'));
    const step = Math.ceil(target / 60);
    let current = 0;
    const timer = setInterval(function(){
        current += step;
        if(current >= target){ el.textContent = target; clearInterval(timer); }
        else { el.textContent = current; }
    }, 20);
});

// ================= NOTIFICATIONS =================
function toggleNotif(){
    const d = document.getElementById('notifDropdown');
    if(!d) return;
    d.classList.toggle('open');
    const p = document.getElementById('profileDropdown');
    if(p) p.classList.remove('open');
}
function toggleProfileMenu(){
    const d = document.getElementById('profileDropdown');
    if(!d) return;
    d.classList.toggle('open');
    const n = document.getElementById('notifDropdown');
    if(n) n.classList.remove('open');
}
document.addEventListener('click', function(e){
    if(!e.target.closest('.notif-bell')){
        const d = document.getElementById('notifDropdown');
        if(d) d.classList.remove('open');
    }
    if(!e.target.closest('.dash-avatar-wrap')){
        const p = document.getElementById('profileDropdown');
        if(p) p.classList.remove('open');
    }
});

// ================= APPLY JOB (DASHBOARD) =================
function applyJob(job, company){
    window.__attachlinkApplicationContext = { job: job, company: company, source: 'student-dashboard' };
    document.getElementById('dashJobTitle').textContent = job;
    document.getElementById('dashCompanyName').textContent = company;
    document.getElementById('dashAppPopup').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeDashApp(){
    document.getElementById('dashAppPopup').classList.remove('open');
    document.body.style.overflow = '';
}
function submitDashApp(e){
    e.preventDefault();
    const context = window.__attachlinkApplicationContext || {};
    const account = JSON.parse(localStorage.getItem('studentAccount') || '{}');
    if(studentAuth && studentAuth.createApplication){
        studentAuth.createApplication({
            jobTitle: context.job,
            companyName: context.company,
            position: context.job,
            studentName: account.name || localStorage.getItem('loggedInName') || 'Student',
            studentEmail: account.email || '',
            school: account.university || '',
            avatar: document.getElementById('dashAvatar') ? document.getElementById('dashAvatar').src : ''
        }).catch(function(err){ console.warn('Failed to save application', err); });
    }
    closeDashApp();
    showDashToast('✅ Application submitted successfully!');
}
const dashAppPopup = document.getElementById('dashAppPopup');
if(dashAppPopup){
    dashAppPopup.addEventListener('click', function(e){
        if(e.target === this) closeDashApp();
    });
}

// ================= STUDENT MESSAGES =================
const defaultStudentMessages = [
    {
        id: 'google',
        company: 'Google Kenya',
        role: 'Software Intern',
        status: 'Interview',
        logo: 'https://logo.clearbit.com/google.com',
        fallback: 'https://ui-avatars.com/api/?name=GK&background=4285f4&color=fff&size=48&bold=true&rounded=true',
        unread: true,
        messages: [
            {from:'company', text:"Thank you for applying. We reviewed your profile and would like to schedule an interview next week.", time:'2 hours ago'},
            {from:'company', text:'Please share your availability for Tuesday or Wednesday between 10:00 AM and 2:00 PM.', time:'2 hours ago'}
        ]
    },
    {
        id: 'safaricom',
        company: 'Safaricom',
        role: 'Data Analyst Attachment',
        status: 'Under review',
        logo: 'https://logo.clearbit.com/safaricom.co.ke',
        fallback: 'https://ui-avatars.com/api/?name=SF&background=00a651&color=fff&size=48&bold=true&rounded=true',
        unread: false,
        messages: [
            {from:'company', text:"Your application is currently under review. We'll get back to you within 5-7 business days.", time:'1 day ago'}
        ]
    },
    {
        id: 'kcb',
        company: 'KCB Bank',
        role: 'Finance Intern',
        status: 'Shortlisted',
        logo: 'https://logo.clearbit.com/kcbgroup.com',
        fallback: 'https://ui-avatars.com/api/?name=KCB&background=006940&color=fff&size=48&bold=true&rounded=true',
        unread: true,
        messages: [
            {from:'company', text:"Congratulations! You've been shortlisted for the Finance Intern position.", time:'3 days ago'},
            {from:'company', text:'Please confirm that your CV and university attachment letter are ready for review.', time:'3 days ago'}
        ]
    }
];
let activeStudentConversation = null;

function getStudentMessages(){
    const saved = localStorage.getItem('studentMessages');
    if(saved){
        try { return JSON.parse(saved); }
        catch(e) { localStorage.removeItem('studentMessages'); }
    }
    localStorage.setItem('studentMessages', JSON.stringify(defaultStudentMessages));
    return JSON.parse(JSON.stringify(defaultStudentMessages));
}

function saveStudentMessages(conversations){
    localStorage.setItem('studentMessages', JSON.stringify(conversations));
}

function escapeHtml(value){
    return String(value).replace(/[&<>"']/g, function(ch){
        return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch];
    });
}

function renderStudentMessageList(){
    const list = document.getElementById('messageThreadList');
    if(!list) return;

    const conversations = getStudentMessages();
    const searchInput = document.getElementById('messageSearch');
    const search = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const filtered = conversations.filter(function(item){
        return item.company.toLowerCase().includes(search) || item.role.toLowerCase().includes(search);
    });

    if(!activeStudentConversation && conversations.length){
        activeStudentConversation = conversations[0].id;
    }

    if(!filtered.length){
        list.innerHTML = '<div class="message-empty">No messages found.</div>';
        return;
    }

    list.innerHTML = filtered.map(function(item){
        const last = item.messages[item.messages.length - 1] || {text:'No messages yet.', time:''};
        const activeClass = item.id === activeStudentConversation ? ' active' : '';
        const unreadClass = item.unread ? ' unread' : '';
        return `
            <button class="message-item${activeClass}${unreadClass}" type="button" onclick="openStudentConversation('${item.id}')">
              <div class="msg-avatar"><img src="${item.logo}" onerror="this.src='${item.fallback}'" alt="${escapeHtml(item.company)}"></div>
              <div class="msg-content">
                <div class="msg-header"><strong>${escapeHtml(item.company)}</strong><span>${escapeHtml(last.time)}</span></div>
                <p>${escapeHtml(last.text)}</p>
              </div>
            </button>`;
    }).join('');
}

function renderStudentConversation(){
    const conversations = getStudentMessages();
    const conversation = conversations.find(function(item){ return item.id === activeStudentConversation; });
    const body = document.getElementById('messageBody');
    if(!body) return;

    if(!conversation){
        body.innerHTML = '<div class="message-empty">Select a company conversation to view messages.</div>';
        return;
    }

    const logo = document.getElementById('activeMessageLogo');
    const company = document.getElementById('activeMessageCompany');
    const role = document.getElementById('activeMessageRole');
    const status = document.getElementById('activeMessageStatus');
    if(logo){
        logo.src = conversation.logo;
        logo.onerror = function(){ this.src = conversation.fallback; };
    }
    if(company) company.textContent = conversation.company;
    if(role) role.textContent = conversation.role;
    if(status) status.textContent = conversation.status;

    body.innerHTML = conversation.messages.map(function(message){
        return `
            <div class="message-bubble ${message.from === 'student' ? 'student' : 'company'}">
              ${escapeHtml(message.text)}
              <span class="message-bubble-time">${escapeHtml(message.time)}</span>
            </div>`;
    }).join('');
    body.scrollTop = body.scrollHeight;
}

function openStudentConversation(id){
    const conversations = getStudentMessages();
    const conversation = conversations.find(function(item){ return item.id === id; });
    if(!conversation) return;
    activeStudentConversation = id;
    conversation.unread = false;
    saveStudentMessages(conversations);
    renderStudentMessageList();
    renderStudentConversation();
}

function filterStudentMessages(){
    renderStudentMessageList();
}

function sendStudentMessage(e){
    e.preventDefault();
    const input = document.getElementById('messageInput');
    if(!input || !activeStudentConversation) return;

    const text = input.value.trim();
    if(!text){
        showDashToast('Please type a message first.');
        return;
    }

    const conversations = getStudentMessages();
    const conversation = conversations.find(function(item){ return item.id === activeStudentConversation; });
    if(!conversation) return;

    conversation.messages.push({
        from: 'student',
        text: text,
        time: 'Just now'
    });
    conversation.unread = false;
    saveStudentMessages(conversations);
    input.value = '';
    renderStudentMessageList();
    renderStudentConversation();
    showDashToast('Message sent.');
}

renderStudentMessageList();
renderStudentConversation();

// ================= LOGOUT =================
function logout(){
    Promise.resolve(studentAuth && studentAuth.logout ? studentAuth.logout() : null)
        .finally(function(){
            localStorage.removeItem('loggedIn');
            localStorage.removeItem('loggedInName');
            window.location.href = 'index.html';
        });
}

// ================= CV UPLOAD =================
function uploadCV(e){
    const file = e.target.files[0];
    if(!file) return;
    if(file.size > 5242880){
        showDashToast('⚠️ File too large. Max 5MB.');
        return;
    }
    showDashToast('✅ CV uploaded: ' + file.name);
}

// ================= TOAST =================
function showDashToast(msg){
    const t = document.getElementById('dashToast');
    if(!t) return;
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:#111;color:white;padding:13px 28px;border-radius:50px;font-size:14px;font-weight:600;z-index:99999;box-shadow:0 10px 30px rgba(0,0,0,0.3);opacity:1;transition:opacity 0.4s;';
    setTimeout(function(){ t.style.opacity='0'; }, 3000);
}
