/* ============================
   CONNECTHUB — APP LOGIC
   ============================ */

// ======== STATE ========
let state = {
  currentUser: null,
  users: [],
  posts: [],
  friendRequests: [],
  sentRequests: [],
  friends: [],
  groups: [],
  stories: [],
  conversations: {},
  groupMessages: {},
  currentChat: null,
  currentGroup: null,
  currentStoryIndex: 0,
  storyBg: '#6C5CE7',
  storyType: 'text',
  selectedGroupMembers: [],
  storyTimer: null,
  sidebarOpen: false,
};

const EMOJIS = ['😀','😂','😍','🥰','😎','🤩','😭','😤','🔥','❤️','👍','🎉','😊','🙌','💯','🤔','😅','🥳','😘','🤗'];

// ======== PERSISTENCE ========
function save() { try { localStorage.setItem('ch_state', JSON.stringify(state)); } catch(e){} }
function load() {
  try {
    const d = localStorage.getItem('ch_state');
    if (d) {
      const parsed = JSON.parse(d);
      state = { ...state, ...parsed };
      ['users','posts','friendRequests','sentRequests','friends','groups','stories'].forEach(k => {
        if (!Array.isArray(state[k])) state[k] = [];
      });
      if (!state.conversations || typeof state.conversations !== 'object') state.conversations = {};
      if (!state.groupMessages || typeof state.groupMessages !== 'object') state.groupMessages = {};
    }
  } catch(e) { console.warn('Load error', e); }
}

// ======== INIT ========
window.addEventListener('DOMContentLoaded', () => {
  load();
  if (!state.users) state.users = [];
  if (!state.posts) state.posts = [];
  if (!state.friendRequests) state.friendRequests = [];
  if (!state.sentRequests) state.sentRequests = [];
  if (!state.friends) state.friends = [];
  if (!state.groups) state.groups = [];
  if (!state.stories) state.stories = [];
  if (!state.conversations) state.conversations = {};
  if (!state.groupMessages) state.groupMessages = {};

  seedDemoData();

  if (state.currentUser) {
    showApp();
  }

  // Emoji panel click
  const ep = document.getElementById('emoji-panel');
  if (ep) {
    ep.innerHTML = EMOJIS.map(e => `<span onclick="insertEmoji('${e}')">${e}</span>`).join('');
  }
});

function seedDemoData() {
  if (state.users.length > 0) return;
  const demos = [
    { id: 'u2', fname: 'Priya', lname: 'Sharma', username: 'priyasharma', email: 'priya@demo.com', phone: '+91 98765 00001', password: 'demo123', bio: 'Photographer & traveler 📷', location: 'Mumbai', avatar: null },
    { id: 'u3', fname: 'Arjun', lname: 'Mehta', username: 'arjunmehta', email: 'arjun@demo.com', phone: '+91 98765 00002', password: 'demo123', bio: 'Coder by day, gamer by night 🎮', location: 'Bangalore', avatar: null },
    { id: 'u4', fname: 'Sneha', lname: 'Patel', username: 'snehapatel', email: 'sneha@demo.com', phone: '+91 98765 00003', password: 'demo123', bio: 'Foodie & baker 🍰', location: 'Hyderabad', avatar: null },
    { id: 'u5', fname: 'Rahul', lname: 'Verma', username: 'rahulverma', email: 'rahul@demo.com', phone: '+91 98765 00004', password: 'demo123', bio: 'Startup founder | Tech enthusiast', location: 'Delhi', avatar: null },
    { id: 'u6', fname: 'Ananya', lname: 'Singh', username: 'ananyasingh', email: 'ananya@demo.com', phone: '+91 98765 00005', password: 'demo123', bio: 'Artist & designer 🎨', location: 'Pune', avatar: null },
  ];
  demos.forEach(u => { if (!state.users.find(x=>x.id===u.id)) state.users.push(u); });

  const demoPost = [
    { id:'p1', authorId:'u2', text:'Just captured the most beautiful sunrise in Lonavala! 🌅 Every morning is a new masterpiece.', image:null, likes:[], comments:[], time: Date.now()-3600000, privacy:'Everyone' },
    { id:'p2', authorId:'u3', text:'Just deployed my side project — a real-time markdown editor. 4 months of weekends finally paid off! 🚀 Link in bio.', image:null, likes:[], comments:[], time: Date.now()-7200000, privacy:'Everyone' },
    { id:'p3', authorId:'u4', text:'Baked my first sourdough bread today and it actually turned out perfect!! 🍞✨ Recipe coming soon.', image:null, likes:[], comments:[], time: Date.now()-10800000, privacy:'Everyone' },
    { id:'p4', authorId:'u5', text:'Big announcement: our startup just closed its seed round! 🎉 Grateful for an incredible team and amazing investors.', image:null, likes:[], comments:[{id:'c1',authorId:'u2',text:'So happy for you! 🔥',time:Date.now()-5000}], time: Date.now()-86400000, privacy:'Everyone' },
  ];
  demoPost.forEach(p => { if (!state.posts.find(x=>x.id===p.id)) state.posts.push(p); });

  const demoGroups = [
    { id:'g1', name:'Hyderabad Foodies', desc:'Share your food finds, recipes & restaurant recommendations in Hyd!', privacy:'Public', cover:'🍜', members:['u2','u4','u5'], adminId:'u4', messages:[] },
    { id:'g2', name:'Indie Devs India', desc:'A community for indie developers, side projects and tech talk.', privacy:'Public', cover:'💻', members:['u3','u5'], adminId:'u3', messages:[] },
    { id:'g3', name:'Photography Club', desc:'Share your shots, tips & locations. All skill levels welcome!', privacy:'Public', cover:'📷', members:['u2','u6'], adminId:'u2', messages:[] },
  ];
  demoGroups.forEach(g => { if (!state.groups.find(x=>x.id===g.id)) state.groups.push(g); });

  const demoStories = [
    { id:'s1', authorId:'u2', type:'text', text:'Golden hour in Lonavala ✨', bg:'#E17055', time: Date.now()-1800000 },
    { id:'s2', authorId:'u3', type:'text', text:'shipped it! 🚀', bg:'#0984E3', time: Date.now()-3600000 },
    { id:'s4', authorId:'u6', type:'text', text:'Art in progress 🎨', bg:'#6C5CE7', time: Date.now()-7200000 },
  ];
  demoStories.forEach(s => { if (!state.stories.find(x=>x.id===s.id)) state.stories.push(s); });

  save();
}

// ======== AUTH ========
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tabs .tab-btn').forEach((b,i) => {
    b.classList.toggle('active', (i===0&&tab==='login')||(i===1&&tab==='register'));
  });
  document.getElementById('login-tab').classList.toggle('hidden', tab!=='login');
  document.getElementById('register-tab').classList.toggle('hidden', tab!=='register');
}

function login() {
  const id = document.getElementById('login-id').value.trim();
  const pass = document.getElementById('login-pass').value;
  if (!id || !pass) return toast('Please fill in all fields', 'error');
  const user = state.users.find(u => (u.email===id||u.phone===id||u.username===id) && u.password===pass);
  if (!user) return toast('Invalid credentials', 'error');
  state.currentUser = user;
  save();
  showApp();
}

function register() {
  const fname = document.getElementById('reg-fname').value.trim();
  const lname = document.getElementById('reg-lname').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const username = document.getElementById('reg-user').value.trim().replace('@','');
  const pass = document.getElementById('reg-pass').value;

  if (!fname || !email || !username || !pass) return toast('Please fill required fields', 'error');
  if (pass.length < 6) return toast('Password must be at least 6 characters', 'error');
  if (state.users.find(u=>u.email===email)) return toast('Email already registered', 'error');
  if (state.users.find(u=>u.username===username)) return toast('Username taken', 'error');

  const user = { id: 'u'+Date.now(), fname, lname, email, phone, username, password: pass, bio: '', location: '', website: '', avatar: null };
  state.users.push(user);
  state.currentUser = user;
  if (!state.friends) state.friends = [];
  save();
  showApp();
  toast('Welcome to ConnectHub! 🎉', 'success');
}

function logout() {
  state.currentUser = null;
  state.currentChat = null;
  save();
  document.getElementById('app-screen').classList.remove('active');
  document.getElementById('auth-screen').classList.add('active');
}

// ======== APP INIT ========
function showApp() {
  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');
  updateNavUser();
  navigate('feed');
  updateBadges();
}

function updateNavUser() {
  const u = state.currentUser;
  if (!u) return;
  const initials = (u.fname[0]||'') + (u.lname?.[0]||'');
  document.getElementById('nav-avatar').textContent = initials;
  document.getElementById('topbar-avatar').textContent = initials;
  document.getElementById('nav-name').textContent = `${u.fname} ${u.lname||''}`.trim();
  ['post-avatar','composer-avatar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = initials;
  });
  document.getElementById('post-name').textContent = u.fname;
  document.getElementById('post-placeholder').innerHTML = `What's on your mind, <span id="post-name">${u.fname}</span>?`;
}

function updateBadges() {
  const u = state.currentUser;
  if (!u) return;
  const incomingReqs = (state.friendRequests||[]).filter(r => r.toId===u.id && r.status==='pending').length;
  const unreadMsgs = Object.values(state.conversations||{}).filter(c=>{
    const msgs = c.messages||[];
    return msgs.some(m=>m.senderId!==u.id && !m.read);
  }).length;

  const frBadge = document.getElementById('fr-badge');
  const msgBadge = document.getElementById('msg-badge');
  const frDot = document.getElementById('fr-dot');
  const msgDot = document.getElementById('msg-dot');

  if (frBadge) { frBadge.textContent = incomingReqs; frBadge.style.display = incomingReqs ? '' : 'none'; }
  if (msgBadge) { msgBadge.textContent = unreadMsgs; msgBadge.style.display = unreadMsgs ? '' : 'none'; }
  if (frDot) frDot.style.display = incomingReqs ? '' : 'none';
  if (msgDot) msgDot.style.display = unreadMsgs ? '' : 'none';

  const reqCount = document.getElementById('req-count');
  if (reqCount) reqCount.textContent = incomingReqs ? `(${incomingReqs})` : '';
}

// ======== NAVIGATION ========
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const pageEl = document.getElementById('page-' + page);
  if (pageEl) pageEl.classList.add('active');
  const navEl = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');

  if (window.innerWidth < 768 && state.sidebarOpen) toggleSidebar();

  switch(page) {
    case 'feed': renderFeed(); break;
    case 'messages': renderConversations(); break;
    case 'friends': renderFriends(); break;
    case 'groups': renderGroups(); break;
    case 'stories': renderStories(); break;
    case 'profile': renderProfile(); break;
  }
}

function toggleSidebar() {
  state.sidebarOpen = !state.sidebarOpen;
  document.getElementById('sidebar').classList.toggle('open', state.sidebarOpen);
}

// ======== FEED ========
function renderFeed() {
  renderStoriesStrip();
  renderPosts();
  renderSuggestedFriends();
  renderActiveUsers();
}

function renderStoriesStrip() {
  const u = state.currentUser;
  const list = document.getElementById('stories-strip-list');
  if (!list) return;
  const stories = state.stories.filter(s => s.authorId !== u.id && isStoryFresh(s));
  const byUser = {};
  stories.forEach(s => { if (!byUser[s.authorId]) byUser[s.authorId] = s; });
  list.innerHTML = Object.values(byUser).map(s => {
    const author = getUserById(s.authorId);
    const initials = getInitials(author);
    return `<div class="story-item" onclick="viewStory('${s.id}')">
      <div class="story-avatar">${initials}</div>
      <span>${author?.fname||'?'}</span>
    </div>`;
  }).join('');
}

function isStoryFresh(s) { return (Date.now() - s.time) < 86400000; }

function renderPosts() {
  const u = state.currentUser;
  const feedList = document.getElementById('feed-list');
  if (!feedList) return;

  const friendIds = getFriendIds();
  const relevantPosts = state.posts
    .filter(p => p.privacy==='Everyone' || friendIds.includes(p.authorId) || p.authorId===u.id)
    .sort((a,b) => b.time - a.time);

  if (!relevantPosts.length) {
    feedList.innerHTML = `<div class="panel" style="text-align:center;padding:2rem;color:var(--text3)">
      <div style="font-size:2.5rem;margin-bottom:.75rem">✨</div>
      <p>No posts yet. Add friends to see their posts or create your first post!</p>
    </div>`;
    return;
  }

  feedList.innerHTML = relevantPosts.map(p => renderPostCard(p)).join('');
}

function renderPostCard(p) {
  const author = getUserById(p.authorId);
  const u = state.currentUser;
  const liked = (p.likes||[]).includes(u.id);
  const likeCount = (p.likes||[]).length;
  const commCount = (p.comments||[]).length;
  const initials = getInitials(author);
  const timeAgo = getTimeAgo(p.time);

  const commentsHtml = (p.showComments && p.comments?.length) ? `
    <div class="comments-section">
      ${p.comments.map(c => {
        const ca = getUserById(c.authorId);
        return `<div class="comment-item">
          <div class="avatar sm">${getInitials(ca)}</div>
          <div class="comment-bubble">
            <div class="comment-author">${ca?.fname||'?'}</div>
            <div>${escHtml(c.text)}</div>
          </div>
        </div>`;
      }).join('')}
      <div class="comment-input-wrap">
        <div class="avatar sm">${getInitials(u)}</div>
        <input type="text" placeholder="Write a comment..." onkeydown="if(event.key==='Enter')addComment('${p.id}',this)" />
      </div>
    </div>` : p.showComments ? `
    <div class="comments-section">
      <div class="comment-input-wrap">
        <div class="avatar sm">${getInitials(u)}</div>
        <input type="text" placeholder="Write a comment..." onkeydown="if(event.key==='Enter')addComment('${p.id}',this)" />
      </div>
    </div>` : '';

  return `<div class="post-card" id="post-${p.id}">
    <div class="post-header">
      <div class="avatar">${initials}</div>
      <div class="post-meta">
        <div class="post-author">${author?.fname||'?'} ${author?.lname||''}</div>
        <div class="post-time">${timeAgo} · ${p.privacy||'Everyone'}</div>
      </div>
      ${p.authorId===u.id?`<button class="post-menu" onclick="deletePost('${p.id}')">🗑️</button>`:''}
    </div>
    ${p.text?`<div class="post-body">${escHtml(p.text)}</div>`:''}
    ${p.image?`<img class="post-image" src="${p.image}" alt="Post image" />`:''}
    ${likeCount||commCount ? `<div class="post-stats">${likeCount?`<span>❤️ ${likeCount}</span> `:''}${commCount?`<span>💬 ${commCount} comments</span>`:''}</div>` : ''}
    <div class="post-actions">
      <button class="post-action-btn ${liked?'liked':''}" onclick="toggleLike('${p.id}')">
        ${liked?'❤️':'🤍'} Like
      </button>
      <button class="post-action-btn" onclick="toggleComments('${p.id}')">
        💬 Comment
      </button>
      <button class="post-action-btn" onclick="sharePost('${p.id}')">
        🔗 Share
      </button>
    </div>
    ${commentsHtml}
  </div>`;
}

function toggleLike(postId) {
  const u = state.currentUser;
  const post = state.posts.find(p=>p.id===postId);
  if (!post) return;
  if (!post.likes) post.likes = [];
  const idx = post.likes.indexOf(u.id);
  if (idx > -1) post.likes.splice(idx,1);
  else post.likes.push(u.id);
  save();
  renderPosts();
  renderProfile();
}

function toggleComments(postId) {
  const post = state.posts.find(p=>p.id===postId);
  if (!post) return;
  post.showComments = !post.showComments;
  renderPosts();
}

function addComment(postId, input) {
  const text = input.value.trim();
  if (!text) return;
  const post = state.posts.find(p=>p.id===postId);
  if (!post) return;
  if (!post.comments) post.comments = [];
  post.comments.push({ id:'c'+Date.now(), authorId: state.currentUser.id, text, time: Date.now() });
  input.value = '';
  save();
  renderPosts();
}

function sharePost(postId) {
  const url = window.location.href;
  navigator.clipboard?.writeText(url).then(() => toast('Link copied!', 'success')).catch(() => toast('Post shared!', 'success'));
}

function deletePost(postId) {
  state.posts = state.posts.filter(p=>p.id!==postId);
  save();
  renderPosts();
  renderProfile();
}

function renderSuggestedFriends() {
  const el = document.getElementById('suggested-friends');
  if (!el) return;
  const u = state.currentUser;
  const friendIds = getFriendIds();
  const sentIds = (state.sentRequests||[]).filter(r=>r.fromId===u.id).map(r=>r.toId);
  const suggestions = state.users.filter(x=>x.id!==u.id && !friendIds.includes(x.id) && !sentIds.includes(x.id)).slice(0,3);
  if (!suggestions.length) { el.innerHTML = '<p style="color:var(--text3);font-size:.85rem">No suggestions</p>'; return; }
  el.innerHTML = suggestions.map(s=>`
    <div class="suggest-item">
      <div class="avatar sm">${getInitials(s)}</div>
      <div class="suggest-info">
        <div class="suggest-name">${s.fname} ${s.lname||''}</div>
        <div class="suggest-mutual">@${s.username}</div>
      </div>
      <button class="btn-primary" onclick="quickAddFriend('${s.id}')">Add</button>
    </div>`).join('');
}

function renderActiveUsers() {
  const el = document.getElementById('active-users');
  if (!el) return;
  const u = state.currentUser;
  const friendIds = getFriendIds();
  const activeFriends = state.users.filter(x=>friendIds.includes(x.id)).slice(0,5);
  if (!activeFriends.length) { el.innerHTML = '<p style="color:var(--text3);font-size:.85rem">No friends yet</p>'; return; }
  el.innerHTML = activeFriends.map(f=>`
    <div class="active-item" onclick="openChat('${f.id}')">
      <div class="avatar sm">${getInitials(f)}</div>
      <div class="active-name">${f.fname} ${f.lname||''}</div>
      <div class="online-dot"></div>
    </div>`).join('');
}

// ======== POST MODAL ========
function openPostModal(type) {
  document.getElementById('post-text').value = '';
  document.getElementById('post-media-preview').innerHTML = '';
  if (type==='feeling') {
    const feelings = ['😊 Happy','🥰 Loved','😎 Cool','🥳 Celebrating','😤 Motivated','😴 Tired','🤩 Excited'];
    const f = feelings[Math.floor(Math.random()*feelings.length)];
    document.getElementById('post-text').value = `Feeling ${f} `;
  }
  openModal('post-modal');
}

function previewPostImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('post-media-preview').innerHTML = `<img src="${e.target.result}" style="max-width:100%;border-radius:10px;margin-top:.5rem" />`;
    document.getElementById('post-media-preview').dataset.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function submitPost() {
  const text = document.getElementById('post-text').value.trim();
  const imgEl = document.getElementById('post-media-preview');
  const imgSrc = imgEl?.dataset.src || null;
  const privacy = document.getElementById('post-privacy').value.split(' ').slice(1).join(' ') || 'Everyone';
  if (!text && !imgSrc) return toast('Write something or add a photo!', 'error');

  const post = { id:'p'+Date.now(), authorId: state.currentUser.id, text, image: imgSrc, likes:[], comments:[], time: Date.now(), privacy };
  state.posts.unshift(post);
  save();
  closeAllModals();
  renderFeed();
  toast('Posted! ✨', 'success');
}

function addFeeling() {
  const feelings = ['😊 Happy','🥰 Loved','😎 Cool','🥳 Celebrating','😤 Motivated','😴 Tired','🤩 Excited'];
  const f = feelings[Math.floor(Math.random()*feelings.length)];
  const ta = document.getElementById('post-text');
  ta.value += `\n\nFeeling ${f}`;
}

function addLocation() {
  const loc = prompt('Enter your location:');
  if (loc) {
    const ta = document.getElementById('post-text');
    ta.value += `\n\n📍 ${loc}`;
  }
}

// ======== MESSAGES ========
function renderConversations() {
  const u = state.currentUser;
  const friendIds = getFriendIds();
  const list = document.getElementById('conversations-list');
  if (!list) return;

  const convItems = [];
  friendIds.forEach(fid => {
    const convId = getConvId(u.id, fid);
    const conv = state.conversations[convId];
    const msgs = conv?.messages || [];
    const lastMsg = msgs[msgs.length-1];
    const unread = msgs.filter(m=>m.senderId!==u.id&&!m.read).length;
    const friend = getUserById(fid);
    if (friend) convItems.push({ friend, lastMsg, unread, time: lastMsg?.time||0 });
  });
  convItems.sort((a,b)=>b.time-a.time);

  if (!convItems.length) {
    list.innerHTML = `<div style="padding:1.5rem;text-align:center;color:var(--text3);font-size:.88rem">
      Add friends to start chatting!
    </div>`;
    return;
  }

  list.innerHTML = convItems.map(({friend, lastMsg, unread}) => `
    <div class="conv-item ${state.currentChat===friend.id?'active':''} ${unread?'unread':''}" onclick="openChat('${friend.id}')">
      <div class="avatar sm">${getInitials(friend)}</div>
      <div class="conv-info">
        <div class="conv-name">${friend.fname} ${friend.lname||''}</div>
        <div class="conv-preview">${lastMsg ? escHtml(lastMsg.text||'📷 Photo') : 'Start a conversation'}</div>
      </div>
      <div class="conv-meta">
        ${lastMsg?`<div class="conv-time">${getTimeAgo(lastMsg.time)}</div>`:''}
        ${unread?`<div class="conv-badge">${unread}</div>`:''}
      </div>
    </div>`).join('');
}

function filterConversations(q) {
  const items = document.querySelectorAll('.conv-item');
  items.forEach(item => {
    const name = item.querySelector('.conv-name')?.textContent.toLowerCase()||'';
    item.style.display = name.includes(q.toLowerCase()) ? '' : 'none';
  });
}

function openChat(friendId) {
  const friend = getUserById(friendId);
  if (!friend) return;
  state.currentChat = friendId;

  document.getElementById('chat-empty').classList.add('hidden');
  document.getElementById('chat-active').classList.remove('hidden');
  document.getElementById('chat-name').textContent = `${friend.fname} ${friend.lname||''}`;
  document.getElementById('chat-avatar').textContent = getInitials(friend);
  document.getElementById('chat-status').textContent = '🟢 Active now';

  // Mark as read
  const convId = getConvId(state.currentUser.id, friendId);
  const conv = state.conversations[convId];
  if (conv?.messages) conv.messages.forEach(m=>{ if(m.senderId!==state.currentUser.id) m.read=true; });
  save();
  updateBadges();

  renderMessages();
  renderConversations();

  if (window.innerWidth < 768) {
    document.getElementById('conversations-panel').classList.add('hidden-mobile');
  }
}

function closeChat() {
  state.currentChat = null;
  document.getElementById('chat-empty').classList.remove('hidden');
  document.getElementById('chat-active').classList.add('hidden');
  if (window.innerWidth < 768) {
    document.getElementById('conversations-panel').classList.remove('hidden-mobile');
  }
}

function renderMessages() {
  const u = state.currentUser;
  const friendId = state.currentChat;
  if (!friendId) return;
  const convId = getConvId(u.id, friendId);
  const msgs = state.conversations[convId]?.messages || [];
  const area = document.getElementById('messages-area');
  if (!area) return;

  area.innerHTML = msgs.length ? msgs.map(m => {
    const isMine = m.senderId === u.id;
    return `<div class="msg-bubble-wrap ${isMine?'mine':'theirs'}">
      <div class="msg-bubble">${m.image?`<img class="msg-img" src="${m.image}" alt="Image" />`:''}${m.text?escHtml(m.text):''}</div>
      <div class="msg-time">${getTimeAgo(m.time)}</div>
    </div>`;
  }).join('') : `<div style="text-align:center;color:var(--text3);margin-top:2rem;font-size:.9rem">Say hello! 👋</div>`;

  setTimeout(() => area.scrollTop = area.scrollHeight, 50);
}

function sendMessage() {
  const input = document.getElementById('msg-input');
  const text = input.value.trim();
  if (!text || !state.currentChat) return;

  const u = state.currentUser;
  const convId = getConvId(u.id, state.currentChat);
  if (!state.conversations[convId]) state.conversations[convId] = { messages: [] };

  const msg = { id:'m'+Date.now(), senderId: u.id, text, time: Date.now(), read: false };
  state.conversations[convId].messages.push(msg);

  // Simulate reply after random delay
  const friend = getUserById(state.currentChat);
  setTimeout(() => {
    const replies = [
      'That\'s awesome! 😊', 'Totally agree!', 'Haha yeah 😂', 'Nice one!',
      'Let me know more about it', 'For sure! 🙌', 'Sounds great!', 'Really? Tell me more'
    ];
    const reply = { id:'m'+Date.now(), senderId: state.currentChat, text: replies[Math.floor(Math.random()*replies.length)], time: Date.now(), read: false };
    if (!state.conversations[convId]) state.conversations[convId] = { messages: [] };
    state.conversations[convId].messages.push(reply);
    save();
    renderMessages();
    renderConversations();
    updateBadges();
  }, 1200 + Math.random()*2000);

  input.value = '';
  save();
  renderMessages();
  renderConversations();
}

function attachFile() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const u = state.currentUser;
      const convId = getConvId(u.id, state.currentChat);
      if (!state.conversations[convId]) state.conversations[convId] = { messages: [] };
      state.conversations[convId].messages.push({ id:'m'+Date.now(), senderId: u.id, image: ev.target.result, text:'', time: Date.now(), read: false });
      save(); renderMessages(); renderConversations();
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

function toggleEmoji() {
  document.getElementById('emoji-panel').classList.toggle('hidden');
}

function insertEmoji(emoji) {
  const input = document.getElementById('msg-input');
  input.value += emoji;
  input.focus();
}

function openNewChatModal() {
  const u = state.currentUser;
  const friendIds = getFriendIds();
  const friends = state.users.filter(x=>friendIds.includes(x.id));
  document.getElementById('chat-friend-list').innerHTML = friends.map(f=>`
    <div class="member-option" onclick="startNewChat('${f.id}')">
      <div class="avatar sm">${getInitials(f)}</div>
      <div>${f.fname} ${f.lname||''} <span style="color:var(--text3);font-size:.8rem">@${f.username}</span></div>
    </div>`).join('') || '<p style="color:var(--text3);text-align:center;padding:1rem">No friends yet. Add friends first!</p>';
  openModal('new-chat-modal');
}

function filterChatSearch(q) {
  document.querySelectorAll('#chat-friend-list .member-option').forEach(el => {
    el.style.display = el.textContent.toLowerCase().includes(q.toLowerCase()) ? '' : 'none';
  });
}

function startNewChat(friendId) {
  closeAllModals();
  navigate('messages');
  openChat(friendId);
}

function getConvId(a, b) { return [a,b].sort().join('_'); }

// ======== FRIENDS ========
function renderFriends() {
  renderFriendRequests();
  renderAllFriends();
  renderDiscover();
  updateBadges();
}

function switchFriendTab(tab) {
  document.querySelectorAll('.friends-tabs .tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.ftab').forEach(t => { t.classList.remove('active'); t.classList.add('hidden'); });
  const tabs = ['requests','all','add'];
  const idx = tabs.indexOf(tab);
  document.querySelectorAll('.friends-tabs .tab-btn')[idx]?.classList.add('active');
  const ftab = document.getElementById('ftab-'+tab);
  if (ftab) { ftab.classList.remove('hidden'); ftab.classList.add('active'); }
}

function renderFriendRequests() {
  const u = state.currentUser;
  const incoming = (state.friendRequests||[]).filter(r=>r.toId===u.id&&r.status==='pending');
  const sent = (state.sentRequests||[]).filter(r=>r.fromId===u.id&&r.status==='pending');

  const reqList = document.getElementById('friend-requests-list');
  const sentList = document.getElementById('sent-requests-list');

  if (reqList) {
    reqList.innerHTML = incoming.length ? incoming.map(r=>{
      const from = getUserById(r.fromId);
      return `<div class="friend-req-item">
        <div class="avatar">${getInitials(from)}</div>
        <div class="friend-req-info">
          <div class="name">${from?.fname||'?'} ${from?.lname||''}</div>
          <div class="sub">@${from?.username||''} · ${getTimeAgo(r.time)}</div>
        </div>
        <div class="friend-req-actions">
          <button class="btn-accept" onclick="acceptRequest('${r.id}')">Accept</button>
          <button class="btn-decline" onclick="declineRequest('${r.id}')">Decline</button>
        </div>
      </div>`;
    }).join('') : '<p style="color:var(--text3)">No incoming requests</p>';
  }

  if (sentList) {
    sentList.innerHTML = sent.length ? sent.map(r=>{
      const to = getUserById(r.toId);
      return `<div class="friend-req-item">
        <div class="avatar">${getInitials(to)}</div>
        <div class="friend-req-info">
          <div class="name">${to?.fname||'?'} ${to?.lname||''}</div>
          <div class="sub">Request pending · ${getTimeAgo(r.time)}</div>
        </div>
        <button class="btn-decline" onclick="cancelRequest('${r.id}')">Cancel</button>
      </div>`;
    }).join('') : '<p style="color:var(--text3)">No sent requests</p>';
  }
}

function renderAllFriends() {
  const friendIds = getFriendIds();
  const grid = document.getElementById('all-friends-grid');
  if (!grid) return;
  const friends = state.users.filter(u=>friendIds.includes(u.id));
  grid.innerHTML = friends.length ? friends.map(f=>`
    <div class="friend-card">
      <div class="avatar lg">${getInitials(f)}</div>
      <div class="name">${f.fname} ${f.lname||''}</div>
      <div class="username">@${f.username}</div>
      <div class="friend-card-actions">
        <button class="btn-primary" onclick="navigate('messages');openChat('${f.id}')">Message</button>
        <button class="btn-decline" onclick="removeFriend('${f.id}')">Unfriend</button>
      </div>
    </div>`) .join('') : '<p style="color:var(--text3)">No friends yet. Add some!</p>';
}

function renderDiscover() {
  const u = state.currentUser;
  const friendIds = getFriendIds();
  const sentIds = (state.sentRequests||[]).filter(r=>r.fromId===u.id&&r.status==='pending').map(r=>r.toId);
  const others = state.users.filter(x=>x.id!==u.id && !friendIds.includes(x.id) && !sentIds.includes(x.id));
  const list = document.getElementById('discover-list');
  if (!list) return;
  list.innerHTML = `<div class="friends-grid">${others.map(s=>`
    <div class="friend-card">
      <div class="avatar lg">${getInitials(s)}</div>
      <div class="name">${s.fname} ${s.lname||''}</div>
      <div class="username">@${s.username}</div>
      ${s.bio?`<div style="font-size:.8rem;color:var(--text3);margin-top:.3rem">${escHtml(s.bio)}</div>`:''}
      <button class="btn-primary" style="width:100%;margin-top:.75rem" onclick="quickAddFriend('${s.id}')">Add Friend</button>
    </div>`).join('')}</div>`;
}

function sendFriendRequest() {
  const val = document.getElementById('add-friend-input').value.trim();
  const result = document.getElementById('add-friend-result');
  if (!val) return toast('Enter an email or phone number', 'error');

  const u = state.currentUser;
  const target = state.users.find(x=>x.email===val||x.phone===val||x.username===val.replace('@',''));
  if (!target) {
    result.innerHTML = `<p style="color:var(--accent2);font-size:.88rem;margin-top:.5rem">No user found with that email/phone.</p>`;
    return;
  }
  if (target.id === u.id) { result.innerHTML = `<p style="color:var(--accent2);font-size:.88rem;margin-top:.5rem">That's you! 😄</p>`; return; }
  if (getFriendIds().includes(target.id)) { result.innerHTML = `<p style="color:var(--accent);font-size:.88rem;margin-top:.5rem">Already friends!</p>`; return; }

  doSendFriendRequest(target.id);
  result.innerHTML = `<p style="color:var(--accent);font-size:.88rem;margin-top:.5rem">Friend request sent to ${target.fname}! ✓</p>`;
  document.getElementById('add-friend-input').value = '';
}

function quickAddFriend(targetId) {
  doSendFriendRequest(targetId);
  renderFeed();
  renderFriends();
  toast('Friend request sent!', 'success');
}

function doSendFriendRequest(targetId) {
  const u = state.currentUser;
  if (!state.friendRequests) state.friendRequests = [];
  if (!state.sentRequests) state.sentRequests = [];

  // Prevent duplicate requests
  const alreadySent = state.sentRequests.some(r => r.fromId === u.id && r.toId === targetId && r.status === 'pending');
  const alreadyIncoming = state.friendRequests.some(r => r.fromId === u.id && r.toId === targetId && r.status === 'pending');
  if (alreadySent || alreadyIncoming) return;

  const req = { id: 'r' + Date.now(), fromId: u.id, toId: targetId, status: 'pending', time: Date.now() };
  // friendRequests is the global incoming pool (keyed by toId)
  state.friendRequests.push(req);
  // sentRequests tracks what the current user sent (same object reference by id)
  state.sentRequests.push({ ...req });
  save();
  updateBadges();
}

function acceptRequest(reqId) {
  const u = state.currentUser;
  const req = (state.friendRequests||[]).find(r=>r.id===reqId);
  if (!req) return;
  req.status = 'accepted';

  // Also mark the sender's corresponding sentRequest as accepted
  const sentReq = (state.sentRequests||[]).find(r=>r.id===reqId);
  if (sentReq) sentReq.status = 'accepted';

  if (!state.friends) state.friends = [];
  // Avoid duplicate friendship pairs
  const alreadyFriends = state.friends.some(f =>
    (f.user1===u.id && f.user2===req.fromId) || (f.user1===req.fromId && f.user2===u.id)
  );
  if (!alreadyFriends) {
    state.friends.push({ user1: u.id, user2: req.fromId });
  }
  save();
  renderFriends();
  updateBadges();
  toast('Friend added! 🎉', 'success');
}

function declineRequest(reqId) {
  state.friendRequests = (state.friendRequests||[]).filter(r=>r.id!==reqId);
  save();
  renderFriends();
  updateBadges();
}

function cancelRequest(reqId) {
  state.sentRequests = (state.sentRequests||[]).filter(r=>r.id!==reqId);
  state.friendRequests = (state.friendRequests||[]).filter(r=>r.id!==reqId);
  save();
  renderFriends();
}

function removeFriend(friendId) {
  const u = state.currentUser;
  state.friends = (state.friends||[]).filter(f=>!(f.user1===u.id&&f.user2===friendId)&&!(f.user1===friendId&&f.user2===u.id));
  save();
  renderFriends();
  toast('Friend removed', 'success');
}

function getFriendIds() {
  const u = state.currentUser;
  if (!u) return [];
  return (state.friends||[]).filter(f=>f.user1===u.id||f.user2===u.id).map(f=>f.user1===u.id?f.user2:f.user1);
}

// ======== GROUPS ========
function renderGroups() {
  switchGroupTab('my');
  const u = state.currentUser;
  const myGroupsList = document.getElementById('my-groups-list');
  const discoverList = document.getElementById('discover-groups-list');
  const myGroups = (state.groups||[]).filter(g=>g.members?.includes(u.id)||g.adminId===u.id);
  const otherGroups = (state.groups||[]).filter(g=>!g.members?.includes(u.id)&&g.adminId!==u.id);

  if (myGroupsList) {
    myGroupsList.innerHTML = myGroups.length ? myGroups.map(g=>renderGroupCard(g, true)).join('') :
      `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text3)">
        <div style="font-size:2.5rem;margin-bottom:.75rem">⬡</div>
        <p>You haven't joined any groups yet.</p>
      </div>`;
  }
  if (discoverList) {
    discoverList.innerHTML = otherGroups.length ? otherGroups.map(g=>renderGroupCard(g, false)).join('') :
      `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text3)">No groups to discover.</div>`;
  }
}

function switchGroupTab(tab) {
  document.querySelectorAll('.groups-tabs .tab-btn').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.gtab').forEach(t=>{ t.classList.remove('active'); t.classList.add('hidden'); });
  const tabs = ['my','discover'];
  document.querySelectorAll('.groups-tabs .tab-btn')[tabs.indexOf(tab)]?.classList.add('active');
  const el = document.getElementById('gtab-'+tab);
  if (el) { el.classList.remove('hidden'); el.classList.add('active'); }
}

function renderGroupCard(g, joined) {
  const memberCount = (g.members||[]).length;
  const colors = ['#6C5CE7','#00B894','#E17055','#0984E3','#FDCB6E','#A29BFE'];
  const color = colors[g.id.charCodeAt(1)%colors.length];
  return `<div class="group-card" onclick="openGroupChat('${g.id}')">
    <div class="group-cover" style="background:${color}20">${g.cover}</div>
    <div class="group-body">
      <div class="group-name">${escHtml(g.name)}</div>
      <div class="group-desc">${escHtml(g.desc||'')}</div>
      <div class="group-meta">👥 ${memberCount} member${memberCount!==1?'s':''} · ${g.privacy}</div>
      <div class="group-actions">
        ${joined?`<button class="btn-primary" onclick="event.stopPropagation();openGroupChat('${g.id}')">Open Chat</button>`
                :`<button class="btn-primary" onclick="event.stopPropagation();joinGroup('${g.id}')">Join</button>`}
      </div>
    </div>
  </div>`;
}

function joinGroup(groupId) {
  const u = state.currentUser;
  const group = state.groups.find(g=>g.id===groupId);
  if (!group) return;
  if (!group.members) group.members = [];
  if (!group.members.includes(u.id)) group.members.push(u.id);
  save();
  renderGroups();
  toast(`Joined ${group.name}! 🎉`, 'success');
}

function openCreateGroupModal() {
  state.selectedGroupMembers = [];
  document.getElementById('group-name-input').value = '';
  document.getElementById('group-desc-input').value = '';
  document.getElementById('group-members-input').value = '';
  document.getElementById('selected-members').innerHTML = '';
  filterGroupMembers('');
  openModal('create-group-modal');
}

function filterGroupMembers(q) {
  const friendIds = getFriendIds();
  const friends = state.users.filter(u=>friendIds.includes(u.id)&&(u.fname+' '+u.lname).toLowerCase().includes(q.toLowerCase()));
  document.getElementById('group-member-list').innerHTML = friends.map(f=>`
    <div class="member-option ${state.selectedGroupMembers.includes(f.id)?'selected':''}" onclick="toggleGroupMember('${f.id}','${f.fname} ${f.lname||''}')">
      <div class="avatar sm">${getInitials(f)}</div>
      <span>${f.fname} ${f.lname||''}</span>
      ${state.selectedGroupMembers.includes(f.id)?'<span style="margin-left:auto;color:var(--primary)">✓</span>':''}
    </div>`).join('');
}

function toggleGroupMember(id, name) {
  const idx = state.selectedGroupMembers.indexOf(id);
  if (idx>-1) state.selectedGroupMembers.splice(idx,1);
  else state.selectedGroupMembers.push(id);
  filterGroupMembers(document.getElementById('group-members-input').value);
  document.getElementById('selected-members').innerHTML = state.selectedGroupMembers.map(mid=>{
    const u = getUserById(mid);
    return `<span class="selected-tag">${u?.fname||'?'} <button onclick="toggleGroupMember('${mid}','')">✕</button></span>`;
  }).join('');
}

function createGroup() {
  const name = document.getElementById('group-name-input').value.trim();
  const desc = document.getElementById('group-desc-input').value.trim();
  const privacy = document.getElementById('group-privacy-input').value.includes('Private') ? 'Private' : 'Public';
  if (!name) return toast('Enter a group name', 'error');
  const emojis = ['🏠','🎮','📚','🍕','🎵','💡','🌍','🚀','🎨','⬡'];
  const group = {
    id:'g'+Date.now(), name, desc, privacy,
    cover: emojis[Math.floor(Math.random()*emojis.length)],
    members: [state.currentUser.id, ...state.selectedGroupMembers],
    adminId: state.currentUser.id, messages: []
  };
  state.groups.push(group);
  state.selectedGroupMembers = [];
  save();
  closeAllModals();
  renderGroups();
  toast(`Group "${name}" created! 🎉`, 'success');
}

function openGroupChat(groupId) {
  const group = state.groups.find(g=>g.id===groupId);
  if (!group) return;
  state.currentGroup = groupId;
  document.getElementById('gc-name').textContent = group.name;
  document.getElementById('gc-members').textContent = `${group.members?.length||0} members`;
  document.getElementById('gc-avatar').textContent = group.cover;
  renderGroupMessages();
  openModal('group-chat-modal');
}

function renderGroupMessages() {
  const groupId = state.currentGroup;
  if (!groupId) return;
  const msgs = state.groupMessages[groupId] || [];
  const u = state.currentUser;
  const area = document.getElementById('gc-messages-area');
  if (!area) return;
  area.innerHTML = msgs.length ? msgs.map(m=>{
    const isMine = m.senderId===u.id;
    const sender = getUserById(m.senderId);
    return `<div class="msg-bubble-wrap ${isMine?'mine':'theirs'}">
      ${!isMine?`<div class="msg-sender-name">${sender?.fname||'?'}</div>`:''}
      <div class="msg-bubble">${escHtml(m.text)}</div>
      <div class="msg-time">${getTimeAgo(m.time)}</div>
    </div>`;
  }).join('') : `<div style="text-align:center;color:var(--text3);margin-top:2rem">Be the first to say hi! 👋</div>`;
  setTimeout(()=>area.scrollTop=area.scrollHeight,50);
}

function sendGroupMessage() {
  const input = document.getElementById('gc-msg-input');
  const text = input.value.trim();
  if (!text || !state.currentGroup) return;
  if (!state.groupMessages[state.currentGroup]) state.groupMessages[state.currentGroup] = [];
  state.groupMessages[state.currentGroup].push({ id:'m'+Date.now(), senderId: state.currentUser.id, text, time: Date.now() });
  input.value = '';
  save();
  renderGroupMessages();
}

// ======== STORIES ========
function renderStories() {
  const grid = document.getElementById('stories-grid');
  if (!grid) return;
  const fresh = state.stories.filter(s=>isStoryFresh(s)).sort((a,b)=>b.time-a.time);
  grid.innerHTML = fresh.length ? fresh.map(s=>{
    const author = getUserById(s.authorId);
    const isMine = s.authorId === state.currentUser.id;
    const bgStyle = s.type==='photo'&&s.image ? `background:url('${s.image}') center/cover` : `background:${s.bg||'#6C5CE7'}`;
    return `<div class="story-card" onclick="viewStory('${s.id}')">
      <div class="story-card-bg" style="${bgStyle}">
        ${s.type==='text'?`<span style="color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.4)">${escHtml(s.text||'')}</span>`:''}
        ${s.type==='photo'&&s.image?`<img src="${s.image}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0" />`:''}
      </div>
      <div class="story-card-info" style="background:linear-gradient(transparent,rgba(0,0,0,0.7))">
        <div class="story-card-author">${isMine?'You':author?.fname||'?'} ${!isMine?author?.lname||'':''}</div>
        <div class="story-card-time">${getTimeAgo(s.time)}</div>
      </div>
    </div>`;
  }).join('') : `<div style="text-align:center;padding:3rem;color:var(--text3)">
    <div style="font-size:3rem;margin-bottom:1rem">◎</div>
    <p>No stories yet. Be the first!</p>
  </div>`;
}

function openAddStoryModal() {
  state.storyType = 'text';
  state.storyBg = '#6C5CE7';
  document.getElementById('story-text').value = '';
  document.getElementById('story-img-preview').innerHTML = '';
  setStoryType('text', document.querySelector('.story-type'));
  openModal('add-story-modal');
}

function setStoryType(type, btn) {
  state.storyType = type;
  document.querySelectorAll('.story-type').forEach(b=>b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('story-text-input').style.display = type==='text'?'':'none';
  document.getElementById('story-photo-input').style.display = type==='photo'?'':'none';
}

function setStoryBg(color) {
  state.storyBg = color;
  document.querySelectorAll('.bg-opt').forEach(o=>o.style.border='2px solid transparent');
  event.target.style.border = '2px solid white';
}

function previewStoryImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('story-img-preview').innerHTML = `<img src="${e.target.result}" style="max-width:100%;border-radius:10px;margin-top:.5rem;max-height:200px;object-fit:cover" />`;
    document.getElementById('story-img-preview').dataset.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function submitStory() {
  const u = state.currentUser;
  if (state.storyType==='text') {
    const text = document.getElementById('story-text').value.trim();
    if (!text) return toast('Write something for your story!', 'error');
    state.stories.push({ id:'s'+Date.now(), authorId:u.id, type:'text', text, bg:state.storyBg, time:Date.now() });
  } else {
    const src = document.getElementById('story-img-preview').dataset?.src;
    if (!src) return toast('Select a photo first!', 'error');
    state.stories.push({ id:'s'+Date.now(), authorId:u.id, type:'photo', image:src, time:Date.now() });
  }
  save();
  closeAllModals();
  renderStories();
  renderStoriesStrip();
  toast('Story shared! ✨', 'success');
}

let storyList = [], storyIdx = 0;
function viewStory(storyId) {
  storyList = state.stories.filter(s=>isStoryFresh(s)).sort((a,b)=>b.time-a.time);
  storyIdx = storyList.findIndex(s=>s.id===storyId);
  if (storyIdx<0) storyIdx=0;
  renderStoryViewer();
  openModal('story-viewer-modal');
  startStoryTimer();
}

function renderStoryViewer() {
  const s = storyList[storyIdx];
  if (!s) return;
  const author = getUserById(s.authorId);
  const content = document.getElementById('story-view-content');
  const info = document.getElementById('story-view-info');
  const progress = document.getElementById('story-progress');

  if (s.type==='text') {
    content.style.background = s.bg||'#6C5CE7';
    content.innerHTML = `<div style="color:#fff;font-size:1.4rem;font-weight:600;text-align:center;padding:2rem;text-shadow:0 2px 8px rgba(0,0,0,.4);line-height:1.5">${escHtml(s.text)}</div>`;
  } else if (s.image) {
    content.style.background = '#000';
    content.innerHTML = `<img src="${s.image}" style="width:100%;height:100%;object-fit:contain" />`;
  }
  info.innerHTML = `<div class="avatar sm" style="display:inline-flex;margin-right:.5rem">${getInitials(author)}</div><strong>${author?.fname||'?'}</strong> <span style="opacity:.6;font-size:.8rem">${getTimeAgo(s.time)}</span>`;

  progress.innerHTML = `<div class="story-progress-bar" style="width:0%"></div>`;
  setTimeout(()=>{ const bar=progress.querySelector('.story-progress-bar'); if(bar)bar.style.width='100%'; },50);
}

function startStoryTimer() {
  clearTimeout(state.storyTimer);
  state.storyTimer = setTimeout(nextStory, 5000);
}

function nextStory() {
  clearTimeout(state.storyTimer);
  if (storyIdx < storyList.length-1) { storyIdx++; renderStoryViewer(); startStoryTimer(); }
  else closeAllModals();
}

function prevStory() {
  clearTimeout(state.storyTimer);
  if (storyIdx > 0) { storyIdx--; renderStoryViewer(); startStoryTimer(); }
}

// ======== PROFILE ========
function renderProfile() {
  const u = state.currentUser;
  if (!u) return;
  document.getElementById('profile-avatar').textContent = getInitials(u);
  document.getElementById('profile-fullname').textContent = `${u.fname} ${u.lname||''}`.trim();
  document.getElementById('profile-username').textContent = `@${u.username}`;
  document.getElementById('profile-bio').textContent = u.bio || 'No bio yet.';
  document.getElementById('edit-fname').value = u.fname||'';
  document.getElementById('edit-lname').value = u.lname||'';
  document.getElementById('edit-username').value = u.username||'';
  document.getElementById('edit-bio').value = u.bio||'';
  document.getElementById('edit-location').value = u.location||'';
  document.getElementById('edit-website').value = u.website||'';

  document.getElementById('stat-posts').textContent = state.posts.filter(p=>p.authorId===u.id).length;
  document.getElementById('stat-friends').textContent = getFriendIds().length;
  document.getElementById('stat-groups').textContent = (state.groups||[]).filter(g=>g.members?.includes(u.id)||g.adminId===u.id).length;

  const myPosts = state.posts.filter(p=>p.authorId===u.id);
  const grid = document.getElementById('my-posts-grid');
  if (grid) {
    grid.innerHTML = myPosts.length ? myPosts.map(p=>`
      <div class="posts-grid-placeholder" onclick="toggleLike('${p.id}')" title="${escHtml(p.text||'Post')}">
        ${p.image?`<img src="${p.image}" style="width:100%;height:100%;object-fit:cover;border-radius:8px" />`:`<span style="font-size:.75rem;color:var(--text3)">${(p.text||'').slice(0,40)}</span>`}
      </div>`).join('') : '<p style="color:var(--text3);grid-column:1/-1">No posts yet</p>';
  }
}

function saveProfile() {
  const u = state.currentUser;
  u.fname = document.getElementById('edit-fname').value.trim() || u.fname;
  u.lname = document.getElementById('edit-lname').value.trim();
  u.username = document.getElementById('edit-username').value.trim().replace('@','') || u.username;
  u.bio = document.getElementById('edit-bio').value.trim();
  u.location = document.getElementById('edit-location').value.trim();
  u.website = document.getElementById('edit-website').value.trim();
  const idx = state.users.findIndex(x=>x.id===u.id);
  if (idx>-1) state.users[idx] = { ...state.users[idx], ...u };
  state.currentUser = u;
  save();
  updateNavUser();
  renderProfile();
  toast('Profile updated! ✓', 'success');
}

function changeAvatar() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const src = ev.target.result;
      const u = state.currentUser;
      u.avatar = src;
      const idx = state.users.findIndex(x=>x.id===u.id);
      if (idx>-1) state.users[idx].avatar = src;
      save();
      // Update avatar elements
      ['profile-avatar','nav-avatar','topbar-avatar','post-avatar','composer-avatar'].forEach(id=>{
        const el = document.getElementById(id);
        if (el) el.innerHTML = `<img src="${src}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`;
      });
      toast('Avatar updated! ✓', 'success');
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

// ======== SEARCH ========
function handleSearch() {
  const q = document.getElementById('global-search').value.trim().toLowerCase();
  const results = document.getElementById('search-results');
  if (!q) { results.innerHTML = ''; return; }

  const users = state.users.filter(u=>(u.fname+' '+u.lname+u.username+u.email).toLowerCase().includes(q)).slice(0,5);
  const posts = state.posts.filter(p=>p.text?.toLowerCase().includes(q)).slice(0,3);
  const groups = (state.groups||[]).filter(g=>g.name.toLowerCase().includes(q)).slice(0,3);

  let html = '';
  users.forEach(u=>{html+=`<div class="search-result-item" onclick="searchAction('user','${u.id}')">
    <div class="avatar sm">${getInitials(u)}</div><div><div>${u.fname} ${u.lname||''}</div><div style="font-size:.78rem;color:var(--text3)">@${u.username}</div></div></div>`;});
  groups.forEach(g=>{html+=`<div class="search-result-item" onclick="searchAction('group','${g.id}')">
    <span style="font-size:1.2rem">${g.cover}</span><div><div>${g.name}</div><div style="font-size:.78rem;color:var(--text3)">Group</div></div></div>`;});
  results.innerHTML = html || '<div style="padding:.75rem 1rem;color:var(--text3);font-size:.85rem">No results</div>';
}

function searchAction(type, id) {
  document.getElementById('global-search').value = '';
  document.getElementById('search-results').innerHTML = '';
  if (type==='group') openGroupChat(id);
  else {
    const friend = getUserById(id);
    if (friend && getFriendIds().includes(id)) { navigate('messages'); openChat(id); }
    else navigate('friends');
  }
}

// ======== MODALS ========
function openModal(id) {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');
  document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden'));
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('hidden');
}

function closeModal(e) {
  if (e.target === document.getElementById('modal-overlay')) closeAllModals();
}

function closeAllModals() {
  clearTimeout(state.storyTimer);
  document.getElementById('modal-overlay').classList.add('hidden');
  document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden'));
}

function showGroupInfo() {
  const g = state.groups.find(x=>x.id===state.currentGroup);
  if (!g) return;
  const members = (g.members||[]).map(id=>getUserById(id)?.fname||id).join(', ');
  toast(`${g.name} — ${g.members?.length||0} members: ${members}`);
}

// ======== HELPERS ========
function getUserById(id) {
  if (state.currentUser?.id===id) return state.currentUser;
  return state.users.find(u=>u.id===id) || null;
}

function getInitials(user) {
  if (!user) return '?';
  if (user.avatar) return `<img src="${user.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`;
  return ((user.fname||'?')[0] + (user.lname?.[0]||'')).toUpperCase();
}

function getTimeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return Math.floor(diff/60000)+'m ago';
  if (diff < 86400000) return Math.floor(diff/3600000)+'h ago';
  return Math.floor(diff/86400000)+'d ago';
}

function escHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function toast(msg, type='') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type}`;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(()=>el.classList.add('hidden'), 3000);
}

// Close search on outside click
document.addEventListener('click', e => {
  if (!e.target.closest('.topbar-search')) {
    document.getElementById('search-results').innerHTML = '';
  }
  if (!e.target.closest('#emoji-panel') && !e.target.closest('.emoji-btn')) {
    document.getElementById('emoji-panel')?.classList.add('hidden');
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key==='Escape') closeAllModals();
});
