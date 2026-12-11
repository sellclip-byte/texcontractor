(function () {
  // Owner 12-04: pros' phone numbers never appear in public text; strip them from the description on save.
  const noPhones = (v) => String(v == null ? '' : v).replace(/(\+?1[\s.\-]*)?\(?\d{3}\)?[\s.\-]*\d{3}[\s.\-]*\d{4}\b/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  const SUPABASE_URL = 'https://rryehtaskbjnfbodymjj.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
  const BUCKET = 'texcontractor-media';
  const SIDE_AD_BUCKET = 'texcontractor-side-ads';
  const TABLE = 'texcontractor_submissions';
  const PUBLIC_TABLE = 'texcontractor_public_services';

  const apiHeaders = (token, json = true) => ({
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token || SUPABASE_KEY}`,
    ...(json ? { 'Content-Type': 'application/json' } : {})
  });

  const readBody = async (response) => {
    const text = await response.text();
    if (!text) return null;
    try { return JSON.parse(text); } catch (error) { return { message: text }; }
  };

  const request = async (path, options = {}, token) => {
    const response = await fetch(`${SUPABASE_URL}${path}`, {
      ...options,
      headers: { ...apiHeaders(token, !(options.body instanceof Blob)), ...(options.headers || {}) }
    });
    const body = await readBody(response);
    if (!response.ok) {
      const message = body?.message || body?.msg || body?.error_description || body?.error || 'Supabase request failed.';
      throw new Error(message);
    }
    return body;
  };

  const encodeObjectPath = (path) => path.split('/').map((part) => encodeURIComponent(part)).join('/');
  const publicUrl = (path) => path
    ? `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeObjectPath(path)}`
    : '';
  const sideAdPublicUrl = (path) => path
    ? `${SUPABASE_URL}/storage/v1/object/public/${SIDE_AD_BUCKET}/${encodeObjectPath(path)}`
    : '';

  const uploadDataUrl = async (token, path, dataUrl) => {
    if (!dataUrl) return null;
    const source = await fetch(dataUrl);
    const blob = await source.blob();
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodeObjectPath(path)}`, {
      method: 'POST',
      headers: {
        ...apiHeaders(token, false),
        'Content-Type': blob.type || 'image/jpeg',
        'x-upsert': 'false'
      },
      body: blob
    });
    const body = await readBody(response);
    if (!response.ok) {
      const message = body?.message || body?.error || body?.statusCode || 'Media upload failed.';
      throw new Error(message);
    }
    return path;
  };

  const removeObjects = async (token, paths) => {
    if (!paths.length) return;
    await fetch(`${SUPABASE_URL}/storage/v1/object/remove/${BUCKET}`, {
      method: 'POST',
      headers: apiHeaders(token),
      body: JSON.stringify({ prefixes: paths })
    }).catch(() => {});
  };

  const requireUsPosting = async (token) => {
    let response;
    try {
      response = await fetch(`${SUPABASE_URL}/functions/v1/texcontractor-us-posting-check`, {
        method: 'POST',
        headers: apiHeaders(token),
        body: '{}',
        cache: 'no-store'
      });
    } catch (error) {
      throw new Error('Unable to verify your location. Please try again.');
    }
    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('Service posting is available only within the United States.');
      }
      throw new Error('Unable to verify your location. Please try again.');
    }
  };

  const createSubmission = async ({ user, data, media }) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Your sign-in session expired. Please sign in again.');
    const id = crypto.randomUUID();
    const uploaded = [];
    try {
      const profilePath = media.profilePhoto ? `${user.id}/${id}/profile.jpg` : null;
      if (profilePath) {
        await uploadDataUrl(token, profilePath, media.profilePhoto);
        uploaded.push(profilePath);
      }
      const workPaths = [];
      for (let index = 0; index < media.workPhotos.length; index += 1) {
        const path = `${user.id}/${id}/work-${index + 1}.jpg`;
        await uploadDataUrl(token, path, media.workPhotos[index]);
        uploaded.push(path);
        workPaths.push(path);
      }
      const record = {
        id,
        owner_id: user.id,
        owner_email: user.email || '',
        real_name: data.realName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        display_name: data.displayName.trim(),
        years: data.years,
        city: data.city.trim(),
        state: data.state.trim().toUpperCase(),
        service: data.service,
        about: noPhones(data.about),
        speaks_spanish: data.speaksSpanish === 'yes',
        accepts_cam: data.acceptsCam === 'yes',
        work_type: data.workRes === 'yes' && data.workCom === 'yes' ? 'both' : data.workRes === 'yes' ? 'residential' : data.workCom === 'yes' ? 'commercial' : null,
        contact_methods: ['text'].concat(data.contactCall === 'yes' ? ['call'] : []).concat(data.contactChat === 'yes' ? ['chat'] : []),
        avail_from: data.availFrom === '' || data.availFrom == null ? null : Number(data.availFrom),
        avail_to: data.availTo === '' || data.availTo == null ? null : Number(data.availTo),
        insured: data.insured === 'yes',
        licensed: data.licensed === 'yes',
        background_check: data.background === 'yes',
        terms_accepted_at: new Date().toISOString(),
        license_number: data.licensed === 'yes' && data.licenseNumber ? String(data.licenseNumber).trim().slice(0, 40) : null,
        price_type: ['hourly','starting','estimate','deal'].includes(data.priceType) ? data.priceType : null,
        price_amount: (() => { const v = Math.round(Number(data.priceType === 'hourly' ? data.priceHourly : data.priceType === 'starting' ? data.priceStarting : 0)); return v >= 1 && v <= 100000 ? v : null; })(),
        profile_photo_path: profilePath,
        work_photo_paths: workPaths,
        status: 'approved'
      };
      const rows = await request(`/rest/v1/${TABLE}?select=*`, {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(record)
      }, token);
      // The public listing is created by the database trigger texcontractor_submission_public_sync.
      return rows?.[0] || record;
    } catch (error) {
      await removeObjects(token, uploaded);
      throw error;
    }
  };

  const getAdminRecord = async (user) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) return null;
    const query = `?select=user_id,role&user_id=eq.${encodeURIComponent(user.id)}&limit=1`;
    const rows = await request(`/rest/v1/texcontractor_admins${query}`, { method: 'GET' }, token);
    return rows?.[0] || null;
  };

  const getHomepageBanner = async () => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    const params = new URLSearchParams({
      select: 'key,message_text,style,font_style,text_color,background_color,accent_color,animation,is_enabled,banner_image_url,banner_image_enabled',
      key: 'eq.homepage_banner',
      limit: '1'
    });
    const rows = await request(`/rest/v1/texcontractor_site_settings?${params.toString()}`, { method: 'GET' }, token);
    const updated = rows?.[0] || null;
    return updated;
  };

  const updateHomepageBanner = async (patch, user) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Your sign-in session expired. Please sign in again.');
    const body = { ...patch, updated_by: user.id, updated_at: new Date().toISOString() };
    const query = '?key=eq.homepage_banner&select=key,message_text,style,font_style,text_color,background_color,accent_color,animation,is_enabled,banner_image_url,banner_image_enabled';
    const rows = await request(`/rest/v1/texcontractor_site_settings${query}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body)
    }, token);
    if (!rows?.[0]) throw new Error('Banner was not saved. Refresh and check your admin access.');
    return rows[0];
  };

  const uploadHomepageBannerImage = async (file, user) => {
    if (!user?.id) throw new Error('Admin sign-in required');
    if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose JPG, PNG or WebP');
    if (file.size > 10 * 1024 * 1024) throw new Error('Maximum image size is 10 MB');
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Admin sign-in expired');
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = 'admin/homepage-banner-' + crypto.randomUUID() + '.' + ext;
    const response = await fetch(SUPABASE_URL+'/storage/v1/object/'+SIDE_AD_BUCKET+'/'+encodeObjectPath(path),{
      method:'POST',headers:{...apiHeaders(token,false),'Content-Type':file.type,'x-upsert':'false'},body:file
    });
    if (!response.ok) { const body = await readBody(response); throw new Error(body?.message || body?.error || 'Banner image upload failed'); }
    return sideAdPublicUrl(path);
  };

  const listSideAds = async () => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    const params = new URLSearchParams({
      select: 'id,side,placement,message_text,style,font_style,text_color,background_color,accent_color,animation,image_path,image_alt,is_enabled',
      order: 'side.asc'
    });
    return request(`/rest/v1/texcontractor_side_ads?${params.toString()}`, { method: 'GET' }, token) || [];
  };

  const uploadSideAdImage = async (file, side, user) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Your sign-in session expired. Please sign in again.');
    if (!file || !String(file.type || '').startsWith('image/')) throw new Error('Please choose an image file.');
    if (file.size > 10 * 1024 * 1024) throw new Error('The image must be 10 MB or smaller.');
    const extension = (file.name.split('.').pop() || 'img').toLowerCase().replace(/[^a-z0-9]/g, '') || 'img';
    const path = `admin/${side}-${crypto.randomUUID()}.${extension}`;
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${SIDE_AD_BUCKET}/${encodeObjectPath(path)}`, {
      method: 'POST',
      headers: { ...apiHeaders(token, false), 'Content-Type': file.type, 'x-upsert': 'false' },
      body: file
    });
    const body = await readBody(response);
    if (!response.ok) throw new Error(body?.message || body?.error || 'Ad image upload failed.');
    return path;
  };

  const removeSideAdImage = async (path, user) => {
    if (!path || !user?.id) return;
    const token = await TexAuth.getAccessToken();
    if (!token) return;
    await fetch(`${SUPABASE_URL}/storage/v1/object/remove/${SIDE_AD_BUCKET}`, {
      method: 'POST',
      headers: apiHeaders(token),
      body: JSON.stringify({ prefixes: [path] })
    }).catch(() => {});
  };

  const upsertSideAd = async (row, patch, user) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Your sign-in session expired. Please sign in again.');
    const body = { ...patch, updated_by: user.id, updated_at: new Date().toISOString() };
    const select = 'id,side,placement,message_text,style,font_style,text_color,background_color,accent_color,animation,image_path,image_alt,is_enabled';
    const endpoint = row?.id
      ? `/rest/v1/texcontractor_side_ads?id=eq.${encodeURIComponent(row.id)}&select=${select}`
      : '/rest/v1/texcontractor_side_ads';
    const rows = await request(endpoint, {
      method: row?.id ? 'PATCH' : 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(row?.id ? body : { ...body, side: patch.side, placement: patch.placement })
    }, token);
    return rows?.[0] || null;
  };

  // PostgREST caps each response; load every page before calculating dashboard totals.
  // 12-06: the list grew past 20,000 rows (company imports), and 45 one-by-one pages took ~1 minute.
  // Now: first page tells the total, the rest load 6 at a time in parallel, order kept.
  const requestAllRows = async (path, params, token) => {
    const pageSize = 1000;
    const pageQuery = (offset) => { const q = new URLSearchParams(params); q.set('limit', String(pageSize)); q.set('offset', String(offset)); return `${path}?${q.toString()}`; };
    const first = await fetch(`${SUPABASE_URL}${pageQuery(0)}`, { method: 'GET', cache: 'no-store', headers: { ...apiHeaders(token, true), Prefer: 'count=exact' } });
    const firstBody = await readBody(first);
    if (!first.ok || !Array.isArray(firstBody)) throw new Error(firstBody?.message || 'The complete admin list could not be loaded.');
    const total = Number((first.headers.get('content-range') || '').split('/')[1]);
    if (!Number.isFinite(total) || firstBody.length < pageSize) {
      // no total from the server: fall back to the old page-by-page way
      const rows = firstBody.slice();
      for (let offset = pageSize; firstBody.length === pageSize; offset += pageSize) {
        const page = await request(pageQuery(offset), { method: 'GET', cache: 'no-store' }, token);
        if (!Array.isArray(page)) throw new Error('The complete admin list could not be loaded.');
        rows.push(...page);
        if (page.length < pageSize) break;
      }
      return rows;
    }
    const offsets = []; for (let o = pageSize; o < total; o += pageSize) offsets.push(o);
    const pages = new Array(offsets.length);
    let next = 0;
    const worker = async () => {
      while (next < offsets.length) {
        const i = next++;
        const page = await request(pageQuery(offsets[i]), { method: 'GET', cache: 'no-store' }, token);
        if (!Array.isArray(page)) throw new Error('The complete admin list could not be loaded.');
        pages[i] = page;
      }
    };
    await Promise.all(Array.from({ length: Math.min(6, offsets.length) }, worker));
    return firstBody.concat(...pages);
  };

  const listMembers = async () => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    const params = new URLSearchParams({
      select: 'user_id,email,display_name,avatar_url,provider,status,status_note,status_changed_at,created_at,last_sign_in_at,updated_at,account_intent,admin_emailed_at,admin_email_count',
      order: 'created_at.desc,user_id.desc'
    });
    return requestAllRows('/rest/v1/texcontractor_members', params, token);
  };

  const updateMember = async (userId, patch, user) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Your sign-in session expired. Please sign in again.');
    const body = {
      ...patch,
      status_changed_at: new Date().toISOString(),
      status_changed_by: user.id,
      updated_at: new Date().toISOString()
    };
    const query = `?user_id=eq.${encodeURIComponent(userId)}&select=*`;
    const rows = await request(`/rest/v1/texcontractor_members${query}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body)
    }, token);
    return rows?.[0] || null;
  };

  const markMemberEmailed = async (userId, count) => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    const rows = await request(`/rest/v1/texcontractor_members?user_id=eq.${encodeURIComponent(userId)}&select=admin_emailed_at,admin_email_count`, {
      method: 'PATCH', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ admin_emailed_at: new Date().toISOString(), admin_email_count: count })
    }, token);
    return rows?.[0] || null;
  };

  const listSubmissions = async (status = 'all') => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    const params = new URLSearchParams({ select: '*', order: 'created_at.desc,id.desc' });
    if (status && status !== 'all') params.set('status', `eq.${status}`);
    // Owner 12-10: admin was slow — ~41K company rows (Maps catalog) were loaded every time. Load independent pros only.
    params.set('or', '(account_type.is.null,account_type.neq.company)');
    return requestAllRows(`/rest/v1/${TABLE}`, params, token);
  };

  const listReports = async () => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    return request(`/rest/v1/texcontractor_reports?select=id,technician_id,reason,details,created_at&hidden_at=is.null&order=created_at.desc`, { method: 'GET' }, token) || [];
  };

  const updateSubmission = async (id, patch, user) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Your sign-in session expired. Please sign in again.');
    const body = {
      ...patch,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
      updated_at: new Date().toISOString()
    };
    const query = `?id=eq.${encodeURIComponent(id)}&select=*`;
    const rows = await request(`/rest/v1/${TABLE}${query}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body)
    }, token);
    const updated = rows?.[0] || null;
    if (updated && Object.prototype.hasOwnProperty.call(patch, 'status')) {
      await request(`/rest/v1/${PUBLIC_TABLE}?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ is_published: patch.status === 'approved', updated_at: new Date().toISOString() })
      }, token).catch(() => {});
    }
    return updated;
  };

  const uploadSubmissionPhoto = async (submission, file, placement, user, replaceIndex = -1) => {
    const token = await TexAuth.getAccessToken();
    if (!token || !user?.id) throw new Error('Sign in as admin again.');
    if (!file || !file.type.startsWith('image/')) throw new Error('Choose an image file.');
    if (file.size > 8 * 1024 * 1024) throw new Error('Maximum image size is 8 MB.');
    if (!['profile', 'work', 'both'].includes(placement)) throw new Error('Invalid photo placement.');
    const existing = Array.isArray(submission.work_photo_paths) ? submission.work_photo_paths : [];
    if (placement !== 'profile' && replaceIndex < 0 && existing.length >= 10) throw new Error('Maximum 10 work photos.');
    const extension = ['image/png','image/webp','image/gif'].includes(file.type) ? file.type.split('/')[1] : 'jpg';
    const path = `${submission.owner_id}/${submission.id}/admin-${crypto.randomUUID()}.${extension}`;
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodeObjectPath(path)}`, {
      method: 'POST', headers: { ...apiHeaders(token, false), 'Content-Type': file.type, 'x-upsert': 'false' }, body: file
    });
    if (!response.ok) {
      const error = await readBody(response);
      throw new Error(error?.message || error?.error || 'Photo upload failed.');
    }
    const patch = {};
    if (placement === 'profile' || placement === 'both') patch.profile_photo_path = path;
    if (placement === 'work' || placement === 'both') patch.work_photo_paths = replaceIndex >= 0 ? existing.map((old, i) => i === replaceIndex ? path : old) : [...existing, path];
    try {
      const updated = await updateSubmission(submission.id, patch, user);
      if (!updated) throw new Error('Could not update contractor photo.');
      return updated;
    } catch (error) {
      await removeObjects(token, [path]);
      throw error;
    }
  };

  const uploadSubmissionPhotos = async (submission, files, placement, user, replaceIndex = -1) => {
    const selected = Array.from(files || []);
    if (!selected.length) throw new Error('Choose photos first.');
    if (placement === 'profile' && selected.length !== 1) throw new Error('Choose one profile photo.');
    if (replaceIndex >= 0 && selected.length !== 1) throw new Error('Choose one photo when replacing.');
    const existing = Array.isArray(submission.work_photo_paths) ? submission.work_photo_paths : [];
    if (placement !== 'profile' && replaceIndex < 0 && existing.length + selected.length > 10) throw new Error(`You can add only ${10 - existing.length} more work photos.`);
    let latest = submission;
    for (let i = 0; i < selected.length; i++) {
      latest = await uploadSubmissionPhoto(latest, selected[i], placement, user, i === 0 ? replaceIndex : -1);
    }
    return latest;
  };

  const rpc = async (name, args) => {
    const token = await TexAuth.getAccessToken();
    if (!token) throw new Error('Your sign-in session expired. Please sign in again.');
    return request(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args) }, token);
  };

  // Permanent deletes (admin only, checked again in the database). Photo files are removed best-effort.
  const deleteListing = async (id) => {
    const result = await rpc('texcontractor_admin_delete_listing', { p_id: id });
    const token = await TexAuth.getAccessToken();
    await removeObjects(token, result?.paths || []);
    return result;
  };

  const deleteMember = async (userId) => {
    const result = await rpc('texcontractor_admin_delete_member', { p_user: userId });
    const token = await TexAuth.getAccessToken();
    await removeObjects(token, result?.paths || []);
    return result;
  };

  // A technician's own services (max 2): list, change the service, delete.
  const myServices = () => rpc('texcontractor_my_services', {});
  // Is this phone already listed for this service? (prevents duplicate listings from the quick sign-up)
  const listingForPhone = async (phone, service) => { const r = await rpc('texcontractor_listing_for_phone', { p_phone: phone, p_service: service }); return Array.isArray(r) ? (r[0] || null) : (r || null); };
  const setMyHours = (from, to) => rpc('texcontractor_my_hours', { p_from: from, p_to: to });
  const setMyCam = (value) => rpc('texcontractor_my_cam', { p_value: !!value });
  const myCam = () => rpc('texcontractor_my_cam_get', {});
  const setMySpanish = (value) => rpc('texcontractor_my_spanish', { p_value: !!value });
  const setMyWorkType = (value) => rpc('texcontractor_my_work_type', { p_value: value || null });
  const myWorkType = () => rpc('texcontractor_my_work_type_get', {});
  const setMyContact = (call, chat) => rpc('texcontractor_my_contact', { p_call: !!call, p_chat: !!chat });
  const myContact = () => rpc('texcontractor_my_contact_get', {});
  const changeMyService = (id, service) => rpc('texcontractor_my_service_change', { p_id: id, p_service: service });
  const myMedia = (id) => rpc('texcontractor_my_media', { p_id: id || null });
  const myCreds = (id) => rpc('texcontractor_my_creds', { p_id: id || null });
  const myPrice = (id, type, amount) => rpc('texcontractor_my_price', { p_id: id, p_type: type || null, p_amount: amount == null || amount === '' ? null : Math.round(Number(amount)) });
  const myCredsUpdate = (id, { insured = null, licensed = null, license = null, addProof = null, background = null } = {}) => rpc('texcontractor_my_credentials_update', { p_id: id, p_insured: insured, p_licensed: licensed, p_background: background, p_license: license, p_add_proof: addProof });
  // Private proof (insurance / license photo): goes to a non-public bucket, only the owner and admins can read it.
  const uploadMyProof = async (listingId, dataUrl) => {
    const user = await TexAuth.getUser();
    const token = await TexAuth.getAccessToken();
    if (!user?.id || !token) throw new Error('Your sign-in session expired. Please sign in again.');
    const path = `${user.id}/${listingId}/proof-${Date.now()}.jpg`;
    const blob = await (await fetch(dataUrl)).blob();
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/texcontractor-proofs/${encodeObjectPath(path)}`, { method: 'POST', headers: { ...apiHeaders(token, false), 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: blob });
    if (!response.ok) { const b = await readBody(response); throw new Error(b?.message || 'Upload failed.'); }
    return path;
  };
  const myMediaUpdate = (id, { profile = null, work = null, about = null } = {}) => rpc('texcontractor_my_media_update', { p_id: id, p_profile: profile, p_work: work, p_about: about == null ? null : noPhones(about) });
  // Upload one compressed image (data URL) into the signed-in owner's own folder; returns its storage path.
  const uploadMyPhoto = async (listingId, dataUrl, kind) => {
    const user = await TexAuth.getUser();
    const token = await TexAuth.getAccessToken();
    if (!user?.id || !token) throw new Error('Your sign-in session expired. Please sign in again.');
    const path = `${user.id}/${listingId}/${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
    await uploadDataUrl(token, path, dataUrl);
    return path;
  };
  const deleteMyService = async (id) => {
    const result = await rpc('texcontractor_my_service_delete', { p_id: id });
    const token = await TexAuth.getAccessToken();
    await removeObjects(token, result?.paths || []);
    return result;
  };

  window.TexAdminApi = { markMemberEmailed, myServices, setMyContact, myContact, myMedia, myCreds, myCredsUpdate, myPrice, uploadMyProof, myMediaUpdate, uploadMyPhoto, listingForPhone, setMyCam, myCam, setMySpanish, setMyWorkType, myWorkType, setMyHours, changeMyService, deleteMyService, deleteListing, deleteMember, uploadHomepageBannerImage, uploadSubmissionPhotos, uploadSubmissionPhoto, createSubmission, getAdminRecord, getHomepageBanner, listMembers, listReports, listSideAds, listSubmissions, publicUrl, removeSideAdImage, sideAdPublicUrl, uploadSideAdImage, updateHomepageBanner, updateMember, upsertSideAd, updateSubmission };
})();
