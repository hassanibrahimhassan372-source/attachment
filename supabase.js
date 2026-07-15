(function () {
  const STORAGE_KEYS = {
    loggedIn: 'loggedIn',
    loggedInName: 'loggedInName',
    studentAccount: 'studentAccount',
    companyAccount: 'companyAccount',
    studentMessages: 'studentMessages'
  };

  const PLACEHOLDER_RE = /PASTE_SUPABASE|YOUR_SUPABASE/i;
  const config = window.__ATTACHLINK_SUPABASE__ || {
    url: window.SUPABASE_URL || 'PASTE_SUPABASE_URL_HERE',
    anonKey: window.SUPABASE_ANON_KEY || 'PASTE_SUPABASE_ANON_KEY_HERE'
  };
  const url = config.url || '';
  const anonKey = config.anonKey || '';
  const configured = !!(window.supabase && url && anonKey && !PLACEHOLDER_RE.test(url) && !PLACEHOLDER_RE.test(anonKey));
  const client = configured ? window.supabase.createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true
    }
  }) : null;

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function roleLabel(role) {
    return role === 'company' ? 'company' : 'student';
  }

  function emptyStudentAccount() {
    return {
      name: '',
      email: '',
      phone: '',
      university: '',
      course: '',
      skills: '',
      linkedin: '',
      github: '',
      portfolio: '',
      twitter: '',
      bio: '',
      eduDegree: '',
      eduSchool: '',
      eduYears: '',
      workTitle: '',
      workCompany: '',
      workYears: '',
      certifications: '',
      languages: '',
      avatarUrl: ''
    };
  }

  function emptyCompanyAccount() {
    return {
      name: '',
      email: '',
      phone: '',
      industry: '',
      location: '',
      website: '',
      linkedin: '',
      size: '',
      contactPerson: '',
      about: '',
      logoUrl: ''
    };
  }

  function normalizeStudentAccount(data) {
    return {
      ...emptyStudentAccount(),
      ...data,
      name: data.name || data.full_name || '',
      email: data.email || '',
      avatarUrl: data.avatarUrl || data.avatar_url || ''
    };
  }

  function normalizeCompanyAccount(data) {
    return {
      ...emptyCompanyAccount(),
      ...data,
      name: data.name || data.full_name || '',
      email: data.email || '',
      logoUrl: data.logoUrl || data.logo_url || ''
    };
  }

  function cacheAccount(role, account) {
    const key = role === 'company' ? STORAGE_KEYS.companyAccount : STORAGE_KEYS.studentAccount;
    writeJson(key, account);
    localStorage.setItem(STORAGE_KEYS.loggedIn, roleLabel(role));
    localStorage.setItem(STORAGE_KEYS.loggedInName, account.name || account.full_name || (role === 'company' ? 'Company' : 'Student'));
  }

  function clearAuthCache() {
    localStorage.removeItem(STORAGE_KEYS.loggedIn);
    localStorage.removeItem(STORAGE_KEYS.loggedInName);
  }

  function currentStoredAccount(role) {
    const key = role === 'company' ? STORAGE_KEYS.companyAccount : STORAGE_KEYS.studentAccount;
    return readJson(key, role === 'company' ? emptyCompanyAccount() : emptyStudentAccount());
  }

  function mapProfileRow(row, role, extra) {
    const base = {
      id: row?.id || '',
      role: row?.role || roleLabel(role),
      name: row?.full_name || row?.name || '',
      email: row?.email || '',
      phone: row?.phone || ''
    };
    if (role === 'company') {
      return normalizeCompanyAccount({
        ...base,
        ...(extra || {}),
        industry: extra?.industry || '',
        location: extra?.location || '',
        website: extra?.website || '',
        linkedin: extra?.linkedin || '',
        size: extra?.size || '',
        contactPerson: extra?.contact_person || extra?.contactPerson || '',
        about: extra?.about || '',
        logoUrl: extra?.logo_url || ''
      });
    }
    return normalizeStudentAccount({
      ...base,
      ...(extra || {}),
      university: extra?.university || '',
      course: extra?.course || '',
      skills: extra?.skills || '',
      linkedin: extra?.linkedin || '',
      github: extra?.github || '',
      portfolio: extra?.portfolio || '',
      twitter: extra?.twitter || '',
      bio: extra?.bio || '',
      eduDegree: extra?.edu_degree || extra?.eduDegree || '',
      eduSchool: extra?.edu_school || extra?.eduSchool || '',
      eduYears: extra?.edu_years || extra?.eduYears || '',
      workTitle: extra?.work_title || extra?.workTitle || '',
      workCompany: extra?.work_company || extra?.workCompany || '',
      workYears: extra?.work_years || extra?.workYears || '',
      certifications: extra?.certifications || '',
      languages: extra?.languages || '',
      avatarUrl: extra?.avatar_url || extra?.avatarUrl || ''
    });
  }

  async function getSessionUser() {
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error || !data || !data.session) return null;
    return data.session.user || null;
  }

  async function loadRemoteAccount(role) {
    if (!client) return null;
    const user = await getSessionUser();
    if (!user) return null;

    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('id, role, full_name, email, phone')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) return null;

    if (!profile) {
      const fromMeta = user.user_metadata || {};
      const fallback = role === 'company' ? normalizeCompanyAccount(fromMeta) : normalizeStudentAccount(fromMeta);
      cacheAccount(role, fallback);
      return fallback;
    }

    const table = role === 'company' ? 'company_profiles' : 'student_profiles';
    const { data: details, error: detailsError } = await client
      .from(table)
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (detailsError) {
      return mapProfileRow(profile, role, {});
    }

    const account = mapProfileRow(profile, role, details || {});
    cacheAccount(role, account);
    return account;
  }

  async function loadAccount(role) {
    const remote = await loadRemoteAccount(role);
    if (remote) return remote;
    return currentStoredAccount(role);
  }

  async function upsertRemoteProfile(userId, role, account) {
    if (!client) return account;

    const profilePayload = {
      id: userId,
      role: roleLabel(role),
      full_name: account.name || '',
      email: account.email || '',
      phone: account.phone || ''
    };

    const profileResult = await client.from('profiles').upsert(profilePayload, { onConflict: 'id' });
    if (profileResult.error) throw profileResult.error;

    const table = role === 'company' ? 'company_profiles' : 'student_profiles';
    const details = role === 'company' ? {
      user_id: userId,
      industry: account.industry || '',
      location: account.location || '',
      website: account.website || '',
      linkedin: account.linkedin || '',
      size: account.size || '',
      contact_person: account.contactPerson || '',
      about: account.about || '',
      logo_url: account.logoUrl || ''
    } : {
      user_id: userId,
      university: account.university || '',
      course: account.course || '',
      skills: account.skills || '',
      linkedin: account.linkedin || '',
      github: account.github || '',
      portfolio: account.portfolio || '',
      twitter: account.twitter || '',
      bio: account.bio || '',
      edu_degree: account.eduDegree || '',
      edu_school: account.eduSchool || '',
      edu_years: account.eduYears || '',
      work_title: account.workTitle || '',
      work_company: account.workCompany || '',
      work_years: account.workYears || '',
      certifications: account.certifications || '',
      languages: account.languages || '',
      avatar_url: account.avatarUrl || ''
    };

    const detailsResult = await client.from(table).upsert(details, { onConflict: 'user_id' });
    if (detailsResult.error) throw detailsResult.error;
    return account;
  }

  async function register(role, payload) {
    const cleanRole = roleLabel(role);
    const account = cleanRole === 'company' ? normalizeCompanyAccount(payload) : normalizeStudentAccount(payload);

    if (!client) {
      cacheAccount(cleanRole, account);
      clearAuthCache();
      return { account, user: null, needsConfirmation: false, offline: true };
    }

    const { data, error } = await client.auth.signUp({
      email: account.email,
      password: payload.password,
      options: {
        data: {
          role: cleanRole,
          name: account.name,
          phone: account.phone
        }
      }
    });

    if (error) throw error;
    const user = data.user || null;
    if (user) {
      // The auth.users trigger creates the initial profile. When email
      // confirmation is enabled, signUp returns no session, so an immediate
      // browser upsert would be blocked by RLS.
      cacheAccount(cleanRole, account);
      if (data.session) {
        await upsertRemoteProfile(user.id, cleanRole, account);
        const sessionAccount = await loadRemoteAccount(cleanRole);
        if (sessionAccount) cacheAccount(cleanRole, sessionAccount);
      }
    } else {
      cacheAccount(cleanRole, account);
    }

    return { account, user, needsConfirmation: !data.session };
  }

  async function login(role, email, password) {
    const cleanRole = roleLabel(role);

    if (!client) {
      const account = currentStoredAccount(cleanRole);
      if (!account.email || account.email !== email || account.password !== password) {
        throw new Error('Wrong email or password');
      }
      cacheAccount(cleanRole, account);
      return { account, user: null, offline: true };
    }

    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const user = data.user || null;
    const account = user ? await loadRemoteAccount(cleanRole) : null;
    if (!account) {
      const meta = user?.user_metadata || {};
      const fallback = cleanRole === 'company' ? normalizeCompanyAccount(meta) : normalizeStudentAccount(meta);
      cacheAccount(cleanRole, fallback);
      return { account: fallback, user };
    }

    cacheAccount(cleanRole, account);
    return { account, user };
  }

  async function logout() {
    clearAuthCache();
    if (client) {
      await client.auth.signOut();
    }
  }

  async function saveAccount(role, payload) {
    const cleanRole = roleLabel(role);
    const current = currentStoredAccount(cleanRole);
    const merged = cleanRole === 'company'
      ? normalizeCompanyAccount({ ...current, ...payload })
      : normalizeStudentAccount({ ...current, ...payload });

    cacheAccount(cleanRole, merged);

    if (!client) return merged;

    const user = await getSessionUser();
    if (!user) return merged;
    await upsertRemoteProfile(user.id, cleanRole, merged);
    return merged;
  }

  async function createApplication(payload) {
    const account = currentStoredAccount('student');
    const user = client ? await getSessionUser() : null;
    const record = {
      job_id: payload.jobId || null,
      company_id: payload.companyId || null,
      company_name: payload.companyName || '',
      student_id: user?.id || null,
      student_name: payload.studentName || account.name || 'Student',
      student_email: payload.studentEmail || account.email || '',
      position: payload.position || payload.jobTitle || '',
      school: payload.school || account.university || '',
      date: payload.date || new Date().toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: payload.status || 'Pending',
      interview: payload.interview || 'Not scheduled',
      avatar: payload.avatar || account.avatarUrl || 'https://ui-avatars.com/api/?name=ST&background=4f46e5&color=fff&size=100&bold=true&rounded=true'
    };

    if (!client || !user) throw new Error('Please sign in before submitting an application.');
    const { data, error } = await client.from('applications').insert(record).select().single();
    if (error) throw error;
    return data;
  }

  async function listCompanyJobs(companyName) {
    if (!client || !companyName) return [];
    const user = await getSessionUser();
    const query = client
      .from('jobs')
      .select('id, title, type, location, department, deadline, slots, applicants_count, status, description, company_name')
      .order('created_at', { ascending: false });
    const { data, error } = user
      ? await query.eq('company_id', user.id)
      : await query.eq('company_name', companyName);
    if (error) throw error;
    if (!data || !data.length) return [];
    return data.map(function (job) {
      return {
        id: job.id,
        title: job.title,
        type: job.type,
        location: job.location,
        department: job.department,
        deadline: job.deadline,
        slots: job.slots,
        applicants: job.applicants_count || 0,
        status: job.status || 'Open',
        description: job.description || '',
        companyName: job.company_name || companyName
      };
    });
  }

  async function createJob(companyName, job) {
    const companyAccount = currentStoredAccount('company');
    const user = await getSessionUser();
    const record = {
      company_id: user?.id || null,
      company_name: companyName || companyAccount.name || 'Company',
      title: job.title,
      type: job.type,
      location: job.location,
      department: job.department,
      deadline: job.deadline || null,
      slots: Number(job.slots) || 1,
      applicants_count: Number(job.applicants) || 0,
      status: job.status || 'Open',
      description: job.description || ''
    };

    if (!client || !user) throw new Error('Please sign in as a company before posting a job.');
    const { data, error } = await client.from('jobs').insert(record).select().single();
    if (error) throw error;
    return data;
  }

  async function listCompanyApplications(companyName) {
    if (!client || !companyName) return [];
    const user = await getSessionUser();
    const query = client
      .from('applications')
      .select('id, student_name, student_email, position, school, date, status, interview, avatar, company_name')
      .order('created_at', { ascending: false });
    const { data, error } = user
      ? await query.eq('company_id', user.id)
      : await query.eq('company_name', companyName);
    if (error) throw error;
    if (!data || !data.length) return [];
    return data.map(function (app) {
      return {
        id: app.id,
        name: app.student_name,
        avatar: app.avatar || 'https://ui-avatars.com/api/?name=ST&background=4f46e5&color=fff&size=100&bold=true&rounded=true',
        position: app.position,
        school: app.school,
        date: app.date,
        status: app.status || 'Pending',
        email: app.student_email,
        interview: app.interview || 'Not scheduled'
      };
    });
  }

  async function updateApplicationStatus(id, status) {
    if (!client) return null;
    const { error } = await client.from('applications').update({ status: status }).eq('id', id);
    if (error) throw error;
    return true;
  }

  async function listConversations(role) {
    const user = await getSessionUser();
    if (!client || !user) return [];
    const ownerColumn = roleLabel(role) === 'company' ? 'company_id' : 'student_id';
    const { data, error } = await client.from('conversations').select('*').eq(ownerColumn, user.id).order('updated_at', { ascending: false });
    if (error) throw error;
    return Promise.all((data || []).map(async function (conversation) {
      const result = await client.from('messages').select('sender_role, body, created_at').eq('conversation_id', conversation.id).order('created_at');
      if (result.error) throw result.error;
      const messages = (result.data || []).map(function (message) {
        return { from: message.sender_role, text: message.body, time: new Date(message.created_at).toLocaleString('en-KE') };
      });
      const isCompany = roleLabel(role) === 'company';
      const person = isCompany ? conversation.student_name : conversation.company_name;
      return {
        id: conversation.id,
        candidate: conversation.student_name,
        company: conversation.company_name,
        role: conversation.role || '',
        status: conversation.status || 'Inbox',
        avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(person || 'User') + '&background=4f46e5&color=fff&size=100&bold=true&rounded=true',
        logo: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(person || 'User') + '&background=4f46e5&color=fff&size=100&bold=true&rounded=true',
        fallback: '', unread: Boolean(conversation.unread), messages: messages
      };
    }));
  }

  async function sendMessage(conversationId, role, body) {
    const user = await getSessionUser();
    if (!client || !user) throw new Error('Please sign in before sending a message.');
    const { error } = await client.from('messages').insert({ conversation_id: conversationId, sender_id: user.id, sender_role: roleLabel(role), body: body });
    if (error) throw error;
    await client.from('conversations').update({ unread: true }).eq('id', conversationId);
  }

  async function syncCompanyCache(companyName) {
    if (!client) return null;
    const jobs = await listCompanyJobs(companyName);
    const applications = await listCompanyApplications(companyName);
    return { jobs, applications };
  }

  window.AttachLinkSupabase = {
    configured,
    client,
    loadAccount,
    saveAccount,
    register,
    login,
    logout,
    createApplication,
    createJob,
    listCompanyJobs,
    listCompanyApplications,
    updateApplicationStatus,
    listConversations,
    sendMessage,
    syncCompanyCache
  };
})();
