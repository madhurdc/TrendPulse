const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DB_PATH, 'users.json');
const BOOKMARKS_FILE = path.join(DB_PATH, 'bookmarks.json');
const SOURCES_FILE = path.join(DB_PATH, 'sources.json');
const PREFERENCES_FILE = path.join(DB_PATH, 'preferences.json');

// Ensure data directory exists
if (!fs.existsSync(DB_PATH)) {
  fs.mkdirSync(DB_PATH, { recursive: true });
}

// Helper: read/write JSON files
function readJSON(filepath, defaultVal = []) {
  try {
    if (fs.existsSync(filepath)) {
      return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
    }
  } catch {
    // corrupt file, reset
  }
  writeJSON(filepath, defaultVal);
  return defaultVal;
}

function writeJSON(filepath, data) {
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
}

// Auto-increment ID helper
function nextId(collection) {
  if (collection.length === 0) return 1;
  return Math.max(...collection.map((item) => item.id)) + 1;
}

// ===================== DATABASE ABSTRACTION =====================

const db = {
  // ---- Users ----
  getUsers() {
    return readJSON(USERS_FILE, []);
  },
  saveUsers(users) {
    writeJSON(USERS_FILE, users);
  },
  findUserByEmail(email) {
    return this.getUsers().find((u) => u.email === email);
  },
  findUserByEmailOrUsername(email, username) {
    return this.getUsers().find((u) => u.email === email || u.username === username);
  },
  findUserById(id) {
    return this.getUsers().find((u) => u.id === id);
  },
  createUser(username, email, password, role = 'user') {
    const users = this.getUsers();
    const user = {
      id: nextId(users),
      username,
      email,
      password,
      role,
      created_at: new Date().toISOString(),
    };
    users.push(user);
    this.saveUsers(users);
    return user;
  },
  countUsers() {
    return this.getUsers().length;
  },

  // ---- Bookmarks ----
  getBookmarks() {
    return readJSON(BOOKMARKS_FILE, []);
  },
  saveBookmarks(bookmarks) {
    writeJSON(BOOKMARKS_FILE, bookmarks);
  },
  getUserBookmarks(userId) {
    return this.getBookmarks()
      .filter((b) => b.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },
  findBookmark(userId, url) {
    return this.getBookmarks().find((b) => b.user_id === userId && b.url === url);
  },
  findBookmarkById(id, userId) {
    return this.getBookmarks().find((b) => b.id === id && b.user_id === userId);
  },
  createBookmark(userId, data) {
    const bookmarks = this.getBookmarks();
    const bookmark = {
      id: nextId(bookmarks),
      user_id: userId,
      title: data.title,
      summary: data.summary || '',
      url: data.url,
      source: data.source || '',
      image: data.image || '',
      sector: data.sector || '',
      published_at: data.publishedAt || '',
      created_at: new Date().toISOString(),
    };
    bookmarks.push(bookmark);
    this.saveBookmarks(bookmarks);
    return bookmark;
  },
  deleteBookmark(id, userId) {
    const bookmarks = this.getBookmarks();
    const idx = bookmarks.findIndex((b) => b.id === id && b.user_id === userId);
    if (idx === -1) return false;
    bookmarks.splice(idx, 1);
    this.saveBookmarks(bookmarks);
    return true;
  },
  countBookmarks() {
    return this.getBookmarks().length;
  },

  // ---- Sources ----
  getSources() {
    return readJSON(SOURCES_FILE, []);
  },
  saveSources(sources) {
    writeJSON(SOURCES_FILE, sources);
  },
  getActiveSources() {
    return this.getSources().filter((s) => s.active);
  },
  findSourceByUrl(url) {
    return this.getSources().find((s) => s.url === url);
  },
  findSourceById(id) {
    return this.getSources().find((s) => s.id === id);
  },
  createSource(name, url, sector) {
    const sources = this.getSources();
    const source = {
      id: nextId(sources),
      name,
      url,
      sector,
      active: 1,
      created_at: new Date().toISOString(),
    };
    sources.push(source);
    this.saveSources(sources);
    return source;
  },
  toggleSource(id) {
    const sources = this.getSources();
    const source = sources.find((s) => s.id === id);
    if (!source) return null;
    source.active = source.active ? 0 : 1;
    this.saveSources(sources);
    return source;
  },
  deleteSource(id) {
    const sources = this.getSources();
    const idx = sources.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    sources.splice(idx, 1);
    this.saveSources(sources);
    return true;
  },
  countSources() {
    return this.getSources().length;
  },
  countActiveSources() {
    return this.getActiveSources().length;
  },

  // ---- Preferences ----
  getPreferences() {
    return readJSON(PREFERENCES_FILE, []);
  },
  savePreferences(prefs) {
    writeJSON(PREFERENCES_FILE, prefs);
  },
  getUserPreferences(userId) {
    return this.getPreferences().find((p) => p.user_id === userId);
  },
  setUserPreferences(userId, sectors) {
    const prefs = this.getPreferences();
    const existing = prefs.find((p) => p.user_id === userId);
    if (existing) {
      existing.sectors = sectors;
      existing.updated_at = new Date().toISOString();
    } else {
      prefs.push({
        id: nextId(prefs),
        user_id: userId,
        sectors,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    this.savePreferences(prefs);
  },
};

// ===================== SEED DATA =====================

// Seed sources if empty
if (db.getSources().length === 0) {
  const seedSources = [
    { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', sector: 'Technology' },
    { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', sector: 'Technology' },
    { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/', sector: 'AI' },
    { name: 'CNBC Finance', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664', sector: 'Finance' },
    { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', sector: 'Crypto' },
    { name: 'BBC Business', url: 'http://feeds.bbci.co.uk/news/business/rss.xml', sector: 'Business' },
    { name: 'Hacker News', url: 'https://hnrss.org/frontpage', sector: 'Startups' },
    { name: 'BBC World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml', sector: 'Global' },
    { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', sector: 'Technology' },
    { name: 'Wired', url: 'https://www.wired.com/feed/rss', sector: 'Technology' },
  ];
  for (const s of seedSources) {
    db.createSource(s.name, s.url, s.sector);
  }
  console.log('📋 Seeded default RSS sources');
}

// Seed admin user if no users exist
if (db.getUsers().length === 0) {
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.createUser('admin', 'admin@trendpulse.com', adminPassword, 'admin');
  console.log('👤 Seeded admin user (admin@trendpulse.com / admin123)');
}

module.exports = db;
