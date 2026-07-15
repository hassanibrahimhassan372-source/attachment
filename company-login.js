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

// ================= COMPANY LOGIN =================
document.getElementById('companyLoginForm').addEventListener('submit', function(e){
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const saved = JSON.parse(localStorage.getItem('companyAccount') || '{}');
    const auth = window.AttachLinkSupabase;

    if(!email || !password){
        showMsg('Please fill in all fields', 'error');
        return;
    }

    const loginPromise = auth ? auth.login('company', email, password) : Promise.resolve(saved.email === email && saved.password === password ? { account: saved } : null);

    Promise.resolve(loginPromise)
        .then(function(result){
            if(!result || !result.account){
                showMsg('Wrong email or password', 'error');
                return;
            }
            localStorage.setItem('loggedIn', 'company');
            localStorage.setItem('loggedInName', result.account.name || 'Company');
            showMsg('Login successful! Redirecting...', 'success');
            setTimeout(function(){ window.location.href = 'company-dashboard.html'; }, 1200);
        })
        .catch(function(err){
            showMsg(err.message || 'Login failed', 'error');
        });
});

// ================= MESSAGE HELPER =================
function showMsg(text, type){
    let msg = document.getElementById('loginMsg');
    if(!msg){
        msg = document.createElement('p');
        msg.id = 'loginMsg';
        msg.style.cssText = 'text-align:center;margin-top:15px;font-size:14px;font-weight:600;padding:10px;border-radius:10px;';
        document.getElementById('companyLoginForm').appendChild(msg);
    }
    msg.textContent = text;
    msg.style.background = type === 'success' ? '#dcfce7' : '#fee2e2';
    msg.style.color = type === 'success' ? '#16a34a' : '#dc2626';
}
