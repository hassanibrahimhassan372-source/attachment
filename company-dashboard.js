// ================= COMPANY AUTH GUARD =================
if(localStorage.getItem('loggedIn') !== 'company'){
    window.location.href = 'index.html';
}

const companyAuth = window.AttachLinkSupabase;

const companySections = ['overview','postJob','jobPosts','applications','shortlisted','messages','profile','settings'];
const defaultJobs = [
    {id:'software-intern', title:'Software Intern', type:'Internship', location:'Nairobi', department:'Engineering', deadline:'2026-07-30', slots:4, applicants:18, status:'Open', description:'Support web app development and QA tasks.'},
    {id:'data-analyst', title:'Data Analyst', type:'Attachment', location:'Nairobi HQ', department:'Analytics', deadline:'2026-07-24', slots:3, applicants:12, status:'Open', description:'Assist with reporting dashboards and data cleanup.'},
    {id:'finance-intern', title:'Finance Intern', type:'Internship', location:'Westlands', department:'Finance', deadline:'2026-08-05', slots:2, applicants:8, status:'Open', description:'Support reconciliation, invoicing, and budget tracking.'},
    {id:'marketing-assistant', title:'Marketing Assistant', type:'Attachment', location:'Remote', department:'Marketing', deadline:'2026-07-18', slots:2, applicants:7, status:'Closing Soon', description:'Help prepare campaigns, social reports, and creative briefs.'}
];
const defaultApplications = [
    {id:'john', name:'John Mwangi', avatar:'https://i.pravatar.cc/100?img=11', position:'Software Intern', school:'University of Nairobi', date:'Jan 10, 2026', status:'Reviewed', email:'john@email.com', interview:'Tue, 10:00 AM'},
    {id:'aisha', name:'Aisha Omar', avatar:'https://i.pravatar.cc/100?img=32', position:'Data Analyst', school:'JKUAT', date:'Jan 12, 2026', status:'Pending', email:'aisha@email.com', interview:'Not scheduled'},
    {id:'brian', name:'Brian Otieno', avatar:'https://i.pravatar.cc/100?img=15', position:'Finance Intern', school:'KCA University', date:'Jan 14, 2026', status:'Shortlisted', email:'brian@email.com', interview:'Thu, 2:00 PM'},
    {id:'mary', name:'Mary Wanjiku', avatar:'https://i.pravatar.cc/100?img=47', position:'Marketing Assistant', school:'Kenyatta University', date:'Jan 15, 2026', status:'Shortlisted', email:'mary@email.com', interview:'Fri, 11:30 AM'},
    {id:'kevin', name:'Kevin Maina', avatar:'https://i.pravatar.cc/100?img=53', position:'Software Intern', school:'Strathmore University', date:'Jan 16, 2026', status:'Pending', email:'kevin@email.com', interview:'Not scheduled'}
];
const defaultCompanyMessages = [
    {id:'john', candidate:'John Mwangi', role:'Software Intern', status:'Reviewed', avatar:'https://i.pravatar.cc/100?img=11', unread:true, messages:[{from:'candidate', text:'Hello, I have attached my CV and university letter for review.', time:'2 hours ago'}, {from:'company', text:'Thanks John. We are reviewing your documents and will update you soon.', time:'1 hour ago'}]},
    {id:'mary', candidate:'Mary Wanjiku', role:'Marketing Assistant', status:'Interview', avatar:'https://i.pravatar.cc/100?img=47', unread:false, messages:[{from:'candidate', text:'Friday at 11:30 AM works well for my interview.', time:'1 day ago'}]},
    {id:'aisha', candidate:'Aisha Omar', role:'Data Analyst Attachment', status:'Pending', avatar:'https://i.pravatar.cc/100?img=32', unread:true, messages:[{from:'candidate', text:'Could you confirm whether the attachment is hybrid or fully on-site?', time:'3 days ago'}]}
];
let activeCompanyConversation = null;

function getStore(key, fallback){
    const saved = localStorage.getItem(key);
    if(saved){
        try { return JSON.parse(saved); }
        catch(e){ localStorage.removeItem(key); }
    }
    localStorage.setItem(key, JSON.stringify(fallback));
    return JSON.parse(JSON.stringify(fallback));
}
function saveStore(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
function escapeHtml(value){
    return String(value).replace(/[&<>"']/g, function(ch){
        return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch];
    });
}
function statusClass(status){
    if(status === 'Shortlisted') return 'shortlisted';
    if(status === 'Reviewed') return 'reviewed';
    if(status === 'Rejected') return 'rejected';
    return 'pending';
}

async function hydrateCompanyState(){
    if(!companyAuth) return;
    try{
        const account = await companyAuth.loadAccount('company');
        if(account){
            localStorage.setItem('companyAccount', JSON.stringify(account));
            localStorage.setItem('loggedInName', account.name || 'Company');
        }
        const companyName = (account && account.name) || localStorage.getItem('loggedInName') || 'Company';
        await companyAuth.syncCompanyCache(companyName, defaultJobs, defaultApplications, defaultCompanyMessages);
    } catch(err){
        console.warn('Company cache sync failed', err);
    }
}

(async function initCompany(){
    await hydrateCompanyState();
    loadCompanyDetails();
    renderCompanyJobs();
    renderCompanyApplications();
    renderShortlistedCandidates();
    renderCompanyMessageList();
    renderCompanyConversation();
    animateCounters();
})();

function loadCompanyDetails(){
    const account = JSON.parse(localStorage.getItem('companyAccount') || '{}');
    const companyName = account.name || localStorage.getItem('loggedInName') || 'Company';
    const email = account.email || 'company@email.com';
    const industry = account.industry || 'Technology';
    const location = account.location || 'Nairobi';
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

    const greeting = document.getElementById('companyGreeting');
    const date = document.getElementById('companyDate');
    if(greeting) greeting.textContent = greet + ', ' + companyName;
    if(date) date.textContent = new Date().toLocaleDateString('en-KE',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

    const ddName = document.getElementById('companyDdName');
    const ddEmail = document.getElementById('companyDdEmail');
    const profileName = document.getElementById('profileCompanyName');
    const profileMeta = document.getElementById('profileCompanyMeta');
    if(ddName) ddName.textContent = companyName;
    if(ddEmail) ddEmail.textContent = email;
    if(profileName) profileName.textContent = companyName;
    if(profileMeta) profileMeta.textContent = industry + ' - ' + location;

    const fields = {cName:'name', cEmail:'email', cPhone:'phone', cIndustry:'industry', cLocation:'location', cWebsite:'website', cLinkedIn:'linkedin', cSize:'size', cContactPerson:'contactPerson', cAbout:'about'};
    Object.keys(fields).forEach(function(id){
        const el = document.getElementById(id);
        if(el) el.value = account[fields[id]] || '';
    });
}

function showCompanySection(name, linkEl){
    companySections.forEach(function(section){
        const el = document.getElementById('company-section-' + section);
        if(el) el.style.display = section === name ? 'block' : 'none';
    });
    document.querySelectorAll('.sidebar ul li a').forEach(function(a){ a.classList.remove('active'); });
    if(linkEl) linkEl.classList.add('active');
    else {
        const index = companySections.indexOf(name);
        const nav = document.querySelectorAll('.sidebar ul li a')[index];
        if(nav) nav.classList.add('active');
    }
    const sidebar = document.getElementById('sidebar');
    if(sidebar) sidebar.classList.remove('sidebar-open');
}

function toggleSidebar(){ document.getElementById('sidebar').classList.toggle('sidebar-open'); }
function toggleCompanyNotif(){
    const d = document.getElementById('companyNotifDropdown');
    if(d) d.classList.toggle('open');
    const p = document.getElementById('companyProfileDropdown');
    if(p) p.classList.remove('open');
}
function toggleCompanyProfileMenu(){
    const d = document.getElementById('companyProfileDropdown');
    if(d) d.classList.toggle('open');
    const n = document.getElementById('companyNotifDropdown');
    if(n) n.classList.remove('open');
}
document.addEventListener('click', function(e){
    if(!e.target.closest('.notif-bell')){
        const d = document.getElementById('companyNotifDropdown');
        if(d) d.classList.remove('open');
    }
    if(!e.target.closest('.dash-avatar-wrap')){
        const p = document.getElementById('companyProfileDropdown');
        if(p) p.classList.remove('open');
    }
});

function renderCompanyJobs(){
    const jobs = getStore('companyJobs', defaultJobs);
    const html = jobs.map(function(job){
        return `<div class="dash-job-card company-job-card">
            <div class="dash-job-top"><div class="company-job-icon">${escapeHtml(job.department.slice(0,2).toUpperCase())}</div><span class="job-open-badge">${escapeHtml(job.status)}</span></div>
            <h4>${escapeHtml(job.title)}</h4>
            <p>${escapeHtml(job.location)} - ${escapeHtml(job.department)}</p>
            <div class="dash-job-tags"><span>${escapeHtml(job.type)}</span><span>${escapeHtml(job.slots)} slots</span><span>${escapeHtml(job.applicants)} applicants</span></div>
            <button class="dash-apply-btn" onclick="showCompanySection('applications',null)">Review Applicants</button>
        </div>`;
    }).join('');
    ['companyJobPosts','overviewJobs'].forEach(function(id){
        const el = document.getElementById(id);
        if(el) el.innerHTML = html;
    });
}

function submitCompanyJob(e){
    e.preventDefault();
    const jobs = getStore('companyJobs', defaultJobs);
    const companyAccount = JSON.parse(localStorage.getItem('companyAccount') || '{}');
    const companyName = companyAccount.name || localStorage.getItem('loggedInName') || 'Company';
    const title = document.getElementById('jobTitle').value.trim();
    const type = document.getElementById('jobType').value;
    const location = document.getElementById('jobLocation').value.trim();
    const department = document.getElementById('jobDepartment').value.trim();
    const deadline = document.getElementById('jobDeadline').value;
    const slots = document.getElementById('jobSlots').value;
    const description = document.getElementById('jobDescription').value.trim();
    jobs.unshift({id:Date.now().toString(), title:title, type:type, location:location, department:department, deadline:deadline, slots:slots, applicants:0, status:'Open', description:description});
    saveStore('companyJobs', jobs);
    if(companyAuth && companyAuth.createJob){
        companyAuth.createJob(companyName, {title:title, type:type, location:location, department:department, deadline:deadline, slots:slots, applicants:0, status:'Open', description:description})
            .catch(function(err){ console.warn('Failed to save job to Supabase', err); });
    }
    e.target.reset();
    renderCompanyJobs();
    showCompanyToast('Job post published successfully.');
    showCompanySection('jobPosts', null);
}

function renderCompanyApplications(){
    const applications = getStore('companyApplications', defaultApplications);
    const searchEl = document.getElementById('applicationSearch');
    const filterEl = document.getElementById('applicationFilter');
    const search = (searchEl ? searchEl.value : '').toLowerCase().trim();
    const filter = filterEl ? filterEl.value : 'all';
    const filtered = applications.filter(function(app){
        const matchesSearch = app.name.toLowerCase().includes(search) || app.position.toLowerCase().includes(search) || app.school.toLowerCase().includes(search);
        const matchesFilter = filter === 'all' || app.status === filter;
        return matchesSearch && matchesFilter;
    });
    const rows = filtered.map(function(app){ return applicationRow(app, true); }).join('');
    const body = document.getElementById('companyApplications');
    if(body) body.innerHTML = rows || '<tr><td colspan="6" class="table-empty">No applications found.</td></tr>';

    const overview = document.getElementById('overviewApplications');
    if(overview) overview.innerHTML = applications.slice(0,4).map(function(app){ return applicationRow(app, false); }).join('');
}
function applicationRow(app, actions){
    return `<tr>
        <td><div class="table-company"><img src="${app.avatar}" alt="${escapeHtml(app.name)}">${escapeHtml(app.name)}</div></td>
        <td>${escapeHtml(app.position)}</td>
        ${actions ? `<td>${escapeHtml(app.school)}</td>` : ''}
        <td>${escapeHtml(app.date)}</td>
        <td><span class="status-badge ${statusClass(app.status)}">${escapeHtml(app.status)}</span></td>
        ${actions ? `<td><button class="table-action" onclick="updateApplicationStatus('${app.id}','Shortlisted')">Shortlist</button><button class="table-action ghost" onclick="updateApplicationStatus('${app.id}','Reviewed')">Review</button></td>` : ''}
    </tr>`;
}
function updateApplicationStatus(id, status){
    const applications = getStore('companyApplications', defaultApplications);
    const app = applications.find(function(item){ return item.id === id; });
    if(!app) return;
    app.status = status;
    if(status === 'Shortlisted' && app.interview === 'Not scheduled') app.interview = 'Schedule interview';
    saveStore('companyApplications', applications);
    if(companyAuth && companyAuth.updateApplicationStatus){
        companyAuth.updateApplicationStatus(id, status).catch(function(err){ console.warn('Failed to sync application status', err); });
    }
    renderCompanyApplications();
    renderShortlistedCandidates();
    showCompanyToast(app.name + ' marked as ' + status + '.');
}
function renderShortlistedCandidates(){
    const applications = getStore('companyApplications', defaultApplications).filter(function(app){ return app.status === 'Shortlisted'; });
    const body = document.getElementById('shortlistedCandidates');
    if(!body) return;
    body.innerHTML = applications.map(function(app){
        return `<tr><td><div class="table-company"><img src="${app.avatar}" alt="${escapeHtml(app.name)}">${escapeHtml(app.name)}</div></td><td>${escapeHtml(app.position)}</td><td>${escapeHtml(app.interview)}</td><td>${escapeHtml(app.email)}</td><td><span class="status-badge shortlisted">Shortlisted</span></td></tr>`;
    }).join('') || '<tr><td colspan="5" class="table-empty">No shortlisted candidates yet.</td></tr>';
}

function renderCompanyMessageList(){
    const list = document.getElementById('companyMessageThreadList');
    if(!list) return;
    const conversations = getStore('companyMessages', defaultCompanyMessages);
    const searchInput = document.getElementById('companyMessageSearch');
    const search = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const filtered = conversations.filter(function(item){ return item.candidate.toLowerCase().includes(search) || item.role.toLowerCase().includes(search); });
    if(!activeCompanyConversation && conversations.length) activeCompanyConversation = conversations[0].id;
    list.innerHTML = filtered.map(function(item){
        const last = item.messages[item.messages.length - 1] || {text:'No messages yet.', time:''};
        return `<button class="message-item${item.id === activeCompanyConversation ? ' active' : ''}${item.unread ? ' unread' : ''}" type="button" onclick="openCompanyConversation('${item.id}')"><div class="msg-avatar"><img src="${item.avatar}" alt="${escapeHtml(item.candidate)}"></div><div class="msg-content"><div class="msg-header"><strong>${escapeHtml(item.candidate)}</strong><span>${escapeHtml(last.time)}</span></div><p>${escapeHtml(last.text)}</p></div></button>`;
    }).join('') || '<div class="message-empty">No messages found.</div>';
}
function renderCompanyConversation(){
    const conversations = getStore('companyMessages', defaultCompanyMessages);
    const conversation = conversations.find(function(item){ return item.id === activeCompanyConversation; });
    const body = document.getElementById('companyMessageBody');
    if(!body) return;
    if(!conversation){ body.innerHTML = '<div class="message-empty">Select a candidate conversation to view messages.</div>'; return; }
    document.getElementById('activeCandidateAvatar').src = conversation.avatar;
    document.getElementById('activeCandidateName').textContent = conversation.candidate;
    document.getElementById('activeCandidateRole').textContent = conversation.role;
    document.getElementById('activeCandidateStatus').textContent = conversation.status;
    body.innerHTML = conversation.messages.map(function(message){
        return `<div class="message-bubble ${message.from === 'company' ? 'student' : 'company'}">${escapeHtml(message.text)}<span class="message-bubble-time">${escapeHtml(message.time)}</span></div>`;
    }).join('');
    body.scrollTop = body.scrollHeight;
}
function openCompanyConversation(id){
    const conversations = getStore('companyMessages', defaultCompanyMessages);
    const conversation = conversations.find(function(item){ return item.id === id; });
    if(!conversation) return;
    activeCompanyConversation = id;
    conversation.unread = false;
    saveStore('companyMessages', conversations);
    renderCompanyMessageList();
    renderCompanyConversation();
}
function filterCompanyMessages(){ renderCompanyMessageList(); }
function sendCompanyMessage(e){
    e.preventDefault();
    const input = document.getElementById('companyMessageInput');
    if(!input || !activeCompanyConversation) return;
    const text = input.value.trim();
    if(!text){ showCompanyToast('Please type a message first.'); return; }
    const conversations = getStore('companyMessages', defaultCompanyMessages);
    const conversation = conversations.find(function(item){ return item.id === activeCompanyConversation; });
    if(!conversation) return;
    conversation.messages.push({from:'company', text:text, time:'Just now'});
    saveStore('companyMessages', conversations);
    input.value = '';
    renderCompanyMessageList();
    renderCompanyConversation();
    showCompanyToast('Message sent.');
}

function saveCompanyProfile(){
    const account = JSON.parse(localStorage.getItem('companyAccount') || '{}');
    const fields = {cName:'name', cEmail:'email', cPhone:'phone', cIndustry:'industry', cLocation:'location', cWebsite:'website', cLinkedIn:'linkedin', cSize:'size', cContactPerson:'contactPerson', cAbout:'about'};
    Object.keys(fields).forEach(function(id){
        const el = document.getElementById(id);
        if(el && el.value.trim()) account[fields[id]] = el.value.trim();
    });
    localStorage.setItem('companyAccount', JSON.stringify(account));
    localStorage.setItem('loggedInName', account.name || 'Company');
    if(companyAuth && companyAuth.saveAccount){
        companyAuth.saveAccount('company', account).catch(function(err){ console.warn('Failed to sync company profile', err); });
    }
    loadCompanyDetails();
    showCompanyToast('Company profile saved successfully.');
}
function previewCompanyAvatar(e){
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(ev){
        ['companyAvatar','companyDdAvatar','profileCompanyAvatar'].forEach(function(id){
            const el = document.getElementById(id);
            if(el) el.src = ev.target.result;
        });
    };
    reader.readAsDataURL(file);
}

function animateCounters(){
    document.querySelectorAll('.counter').forEach(function(el){
        const target = parseInt(el.getAttribute('data-target'), 10) || 0;
        const step = Math.max(1, Math.ceil(target / 60));
        let current = 0;
        const timer = setInterval(function(){
            current += step;
            if(current >= target){ el.textContent = target; clearInterval(timer); }
            else { el.textContent = current; }
        }, 20);
    });
}
function showCompanyToast(msg){
    const t = document.getElementById('companyToast');
    if(!t) return;
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:#111;color:white;padding:13px 28px;border-radius:50px;font-size:14px;font-weight:600;z-index:99999;box-shadow:0 10px 30px rgba(0,0,0,0.3);opacity:1;transition:opacity 0.4s;';
    setTimeout(function(){ t.style.opacity='0'; }, 3000);
}
function logout(){
    Promise.resolve(companyAuth && companyAuth.logout ? companyAuth.logout() : null)
        .finally(function(){
            localStorage.removeItem('loggedIn');
            localStorage.removeItem('loggedInName');
            window.location.href = 'index.html';
        });
}
