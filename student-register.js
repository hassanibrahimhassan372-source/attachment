// ================= SHOW / HIDE PASSWORD =================
function togglePass(id, btn){
    const input = document.getElementById(id);
    if(input.type === 'password'){
        input.type = 'text';
        btn.textContent = 'Hide';
    } else {
        input.type = 'password';
        btn.textContent = 'Show';
    }
}

// ================= STUDENT REGISTRATION =================
document.getElementById('studentRegisterForm').addEventListener('submit', function(e){
    e.preventDefault();

    const name     = document.getElementById('regName').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const phone    = document.getElementById('regPhone').value.trim();
    const uni      = document.getElementById('regUniversity').value.trim();
    const course   = document.getElementById('regCourse').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm  = document.getElementById('regConfirm').value;

    if(!name || !email || !phone || !uni || !course || !password || !confirm){
        showMsg('Please fill in all fields', 'error');
        return;
    }

    if(password !== confirm){
        showMsg('Passwords do not match', 'error');
        return;
    }

    if(password.length < 6){
        showMsg('Password must be at least 6 characters', 'error');
        return;
    }

    const account = { name, email, phone, university: uni, course, password };
    const auth = window.AttachLinkSupabase;

    Promise.resolve(auth ? auth.register('student', account) : Promise.resolve({ account: account, offline: true }))
        .then(function(){
            localStorage.setItem('studentAccount', JSON.stringify(auth && auth.configured ? {
                name: account.name,
                email: account.email,
                phone: account.phone,
                university: account.university,
                course: account.course
            } : account));
            showMsg('Account created! Redirecting to login...', 'success');
            setTimeout(function(){ window.location.href = 'student-login.html'; }, 1500);
        })
        .catch(function(err){
            showMsg(err.message || 'Unable to create account', 'error');
        });
});

// ================= MESSAGE HELPER =================
function showMsg(text, type){
    let msg = document.getElementById('regMsg');
    if(!msg){
        msg = document.createElement('p');
        msg.id = 'regMsg';
        msg.style.cssText = 'text-align:center;margin-top:15px;font-size:14px;font-weight:600;padding:10px;border-radius:10px;';
        document.getElementById('studentRegisterForm').insertBefore(msg, document.querySelector('.register-btn'));
    }
    msg.textContent = text;
    msg.style.background = type === 'success' ? '#dcfce7' : '#fee2e2';
    msg.style.color = type === 'success' ? '#16a34a' : '#dc2626';
}
