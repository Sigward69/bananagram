
import alasql from 'alasql';
import { User, Message } from '../types.ts';

// Настройка AlaSQL для работы в браузере
alasql.options.autocommit = true;

/**
 * Инициализация SQL базы данных
 */
const initDB = () => {
  try {
    // 1. Создаем таблицы
    alasql(`
      CREATE TABLE IF NOT EXISTS users (
        id STRING PRIMARY KEY, 
        username STRING, 
        password STRING, 
        avatar STRING, 
        status STRING
      );
      
      CREATE TABLE IF NOT EXISTS messages (
        id STRING PRIMARY KEY, 
        chatId STRING, 
        text STRING, 
        senderId STRING, 
        timestamp INT, 
        image STRING, 
        audio STRING,
        video STRING,
        isAi BOOLEAN,
        reactions STRING
      );
      
      CREATE TABLE IF NOT EXISTS stickers (
        id STRING PRIMARY KEY, 
        url STRING
      );
      
      CREATE TABLE IF NOT EXISTS app_session (
        userId STRING, 
        persistent BOOLEAN,
        lastLogin INT
      );
    `);

    // 2. Загружаем данные из localStorage (если есть)
    loadTableFromStorage('users', 'bananadb_users');
    loadTableFromStorage('stickers', 'bananadb_stickers');
    loadTableFromStorage('messages', 'bananadb_messages');
    
    console.log('✅ BananaSQL Database Initialized');
  } catch (e) {
    console.error('❌ SQL Init Error:', e);
  }
};

/**
 * Вспомогательная функция для загрузки данных из хранилища в SQL
 */
const loadTableFromStorage = (tableName: string, storageKey: string) => {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (Array.isArray(data) && data.length > 0) {
        alasql(`INSERT INTO ${tableName} SELECT * FROM ?`, [data]);
      }
    } catch (e) {
      console.error(`Failed to load ${tableName}:`, e);
    }
  }
};

/**
 * Синхронизация SQL таблицы с localStorage
 */
const syncToStorage = (tableName: string, storageKey: string) => {
  try {
    const data = alasql(`SELECT * FROM ${tableName}`);
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (e) {
    console.error(`Sync error for ${tableName}:`, e);
  }
};

// Инициализируем при загрузке модуля
initDB();

export const LocalDB = {
  // --- USERS ---
  getUsers(): Record<string, any> {
    const res = alasql('SELECT * FROM users') as any[];
    const map: Record<string, any> = {};
    res.forEach(u => {
      map[u.username.toLowerCase()] = {
        password: u.password,
        user: { id: u.id, name: u.username, avatar: u.avatar, status: u.status }
      };
    });
    return map;
  },

  userExists(username: string): boolean {
    const res = alasql('SELECT COLUMN id FROM users WHERE LOWER(username) = ?', [username.toLowerCase()]) as any[];
    return res.length > 0;
  },

  saveUser(username: string, entry: { password: string, user: User }) {
    try {
      const { user, password } = entry;
      alasql('INSERT INTO users VALUES (?, ?, ?, ?, ?)', [
        user.id, user.name, password, user.avatar, user.status
      ]);
      syncToStorage('users', 'bananadb_users');
      return true;
    } catch (e) { return false; }
  },

  verifyUser(username: string, password: string): User | null {
    const res = alasql('SELECT * FROM users WHERE LOWER(username) = ? AND password = ?', [
      username.toLowerCase(), password
    ]) as any[];
    
    if (res.length > 0) {
      const found = res[0];
      return { id: found.id, name: found.username, avatar: found.avatar, status: found.status };
    }
    return null;
  },

  updateUser(username: string, updates: Partial<User>) {
    try {
      if (updates.name) {
        alasql('UPDATE users SET username = ? WHERE LOWER(username) = ?', [updates.name, username.toLowerCase()]);
      }
      if (updates.avatar) {
        alasql('UPDATE users SET avatar = ? WHERE LOWER(username) = ?', [updates.avatar, username.toLowerCase()]);
      }
      if (updates.status) {
        alasql('UPDATE users SET status = ? WHERE LOWER(username) = ?', [updates.status, username.toLowerCase()]);
      }
      syncToStorage('users', 'bananadb_users');
      
      const res = alasql('SELECT * FROM users WHERE LOWER(username) = ?', [
        (updates.name || username).toLowerCase()
      ]) as any[];
      return res[0] ? { id: res[0].id, name: res[0].username, avatar: res[0].avatar, status: res[0].status } : null;
    } catch (e) { return null; }
  },

  updatePassword(username: string, newPassword: string) {
    try {
      alasql('UPDATE users SET password = ? WHERE LOWER(username) = ?', [newPassword, username.toLowerCase()]);
      syncToStorage('users', 'bananadb_users');
      return true;
    } catch (e) { return false; }
  },

  // --- MESSAGES ---
  saveMessage(chatId: string, msg: Message) {
    try {
      const reactionsJson = msg.reactions ? JSON.stringify(msg.reactions) : null;
      alasql('INSERT INTO messages VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        msg.id, chatId, msg.text, msg.senderId, msg.timestamp, msg.image || null, msg.audio || null, msg.video || null, msg.isAi || false, reactionsJson
      ]);
      syncToStorage('messages', 'bananadb_messages');
    } catch (e) {
      console.error('SQL Save Message Error:', e);
    }
  },

  getMessages(chatId: string): Message[] {
    const res = alasql('SELECT * FROM messages WHERE chatId = ? ORDER BY timestamp ASC', [chatId]) as any[];
    return res.map(m => ({
      id: m.id,
      text: m.text,
      senderId: m.senderId,
      timestamp: m.timestamp,
      image: m.image,
      audio: m.audio,
      video: m.video,
      isAi: m.isAi,
      reactions: m.reactions ? JSON.parse(m.reactions) : []
    }));
  },

  // --- STICKERS ---
  saveSticker(url: string) {
    const id = Date.now().toString();
    alasql('INSERT INTO stickers VALUES (?, ?)', [id, url]);
    syncToStorage('stickers', 'bananadb_stickers');
    return id;
  },

  deleteSticker(id: string) {
    alasql('DELETE FROM stickers WHERE id = ?', [id]);
    syncToStorage('stickers', 'bananadb_stickers');
    return true;
  },

  getStickers(): {id: string, url: string}[] {
    return alasql('SELECT * FROM stickers') as any[];
  },

  // --- SESSION ---
  setSession(user: User | null, persistent: boolean = false) {
    alasql('DELETE FROM app_session');
    if (user) {
      alasql('INSERT INTO app_session VALUES (?, ?, ?)', [user.id, persistent, Date.now()]);
      localStorage.setItem('bananagram_session_meta', JSON.stringify({ userId: user.id, persistent }));
    } else {
      localStorage.removeItem('bananagram_session_meta');
    }
  },

  getSession(): User | null {
    const saved = localStorage.getItem('bananagram_session_meta');
    if (saved) {
      const { userId } = JSON.parse(saved);
      const res = alasql('SELECT * FROM users WHERE id = ?', [userId]) as any[];
      if (res.length > 0) {
        const found = res[0];
        return { id: found.id, name: found.username, avatar: found.avatar, status: found.status };
      }
    }
    return null;
  },

  isPersistent(): boolean {
    const saved = localStorage.getItem('bananagram_session_meta');
    return saved ? JSON.parse(saved).persistent : false;
  },

  clearSession() {
    this.setSession(null);
  }
};
