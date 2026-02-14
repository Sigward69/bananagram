
import alasql from 'alasql';
import { User, Message, Sticker } from '../types.ts';

// Configure AlaSQL
alasql.options.autocommit = true;

/**
 * Initialize the database with persistence
 */
const initDB = () => {
  try {
    alasql('CREATE localStorage DATABASE IF NOT EXISTS bananadb');
    alasql('ATTACH localStorage DATABASE bananadb');
    alasql('USE bananadb');

    // Create tables in the persistent database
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
        stickerPack STRING,
        sources STRING,
        isAi BOOLEAN,
        isRead BOOLEAN,
        status STRING,
        reactions STRING,
        translatedText STRING
      );
      
      CREATE TABLE IF NOT EXISTS stickers (
        id STRING PRIMARY KEY, 
        url STRING,
        category STRING
      );
      
      CREATE TABLE IF NOT EXISTS app_session (
        userId STRING, 
        persistent BOOLEAN,
        lastLogin INT
      );
    `);
    
    console.log('✅ Bananagram Persistent Database Ready');
  } catch (e) {
    console.error('❌ Database Initialization Error:', e);
    alasql('CREATE DATABASE bananadb');
    alasql('USE bananadb');
  }
};

// Execute initialization immediately
initDB();

export const LocalDB = {
  // --- USERS ---
  getUsers(): Record<string, any> {
    try {
      const res = alasql('SELECT * FROM users') as any[];
      const map: Record<string, any> = {};
      res.forEach(u => {
        if (u.username) {
          map[u.username.toLowerCase()] = {
            password: u.password,
            user: { id: u.id, name: u.username, avatar: u.avatar, status: u.status }
          };
        }
      });
      return map;
    } catch (e) { return {}; }
  },

  userExists(username: string): boolean {
    try {
      const res = alasql('SELECT id FROM users WHERE LOWER(username) = ?', [username.toLowerCase()]) as any[];
      return res.length > 0;
    } catch (e) { return false; }
  },

  saveUser(username: string, entry: { password: string, user: User }) {
    try {
      const { user, password } = entry;
      alasql('INSERT INTO users VALUES (?, ?, ?, ?, ?)', [
        user.id, user.name, password, user.avatar, user.status
      ]);
      return true;
    } catch (e) { 
      console.error('Failed to save user:', e);
      return false; 
    }
  },

  verifyUser(username: string, password: string): User | null {
    try {
      const res = alasql('SELECT * FROM users WHERE LOWER(username) = ? AND password = ?', [
        username.toLowerCase(), password
      ]) as any[];
      
      if (res.length > 0) {
        const found = res[0];
        return { 
          id: found.id, 
          name: found.username, 
          avatar: found.avatar, 
          status: found.status 
        };
      }
    } catch (e) { console.error('Verify user error:', e); }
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
      
      const res = alasql('SELECT * FROM users WHERE LOWER(username) = ?', [
        (updates.name || username).toLowerCase()
      ]) as any[];
      return res[0] ? { id: res[0].id, name: res[0].username, avatar: res[0].avatar, status: res[0].status } : null;
    } catch (e) { return null; }
  },

  updatePassword(username: string, newPassword: string) {
    try {
      alasql('UPDATE users SET password = ? WHERE LOWER(username) = ?', [newPassword, username.toLowerCase()]);
      return true;
    } catch (e) { return false; }
  },

  // --- MESSAGES ---
  saveMessage(chatId: string, msg: Message) {
    try {
      const reactionsJson = msg.reactions ? JSON.stringify(msg.reactions) : null;
      const sourcesJson = msg.sources ? JSON.stringify(msg.sources) : null;
      const stickerPackJson = msg.stickerPack ? JSON.stringify(msg.stickerPack) : null;

      alasql('INSERT INTO messages VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        msg.id, 
        chatId, 
        msg.text, 
        msg.senderId, 
        msg.timestamp, 
        msg.image || null, 
        msg.audio || null, 
        msg.video || null, 
        stickerPackJson,
        sourcesJson,
        msg.isAi || false,
        msg.isRead || false,
        msg.status || 'sent',
        reactionsJson,
        msg.translatedText || null
      ]);
    } catch (e) {
      console.error('SQL Save Message Error:', e);
    }
  },

  updateMessage(msgId: string, updates: Partial<Message>) {
    try {
      if (updates.translatedText !== undefined) {
        alasql('UPDATE messages SET translatedText = ? WHERE id = ?', [updates.translatedText, msgId]);
      }
      if (updates.isRead !== undefined) {
        alasql('UPDATE messages SET isRead = ? WHERE id = ?', [updates.isRead, msgId]);
      }
      if (updates.status !== undefined) {
        alasql('UPDATE messages SET status = ? WHERE id = ?', [updates.status, msgId]);
      }
    } catch (e) {
      console.error('SQL Update Message Error:', e);
    }
  },

  getMessages(chatId: string): Message[] {
    try {
      const res = alasql('SELECT * FROM messages WHERE chatId = ? ORDER BY timestamp ASC', [chatId]) as any[];
      return res.map(m => ({
        id: m.id,
        text: m.text,
        senderId: m.senderId,
        timestamp: m.timestamp,
        image: m.image,
        audio: m.audio,
        video: m.video,
        stickerPack: m.stickerPack ? JSON.parse(m.stickerPack) : undefined,
        sources: m.sources ? JSON.parse(m.sources) : undefined,
        isAi: !!m.isAi,
        isRead: !!m.isRead,
        status: m.status as any || 'sent',
        reactions: m.reactions ? JSON.parse(m.reactions) : [],
        translatedText: m.translatedText
      }));
    } catch (e) { return []; }
  },

  // --- STICKERS ---
  saveSticker(url: string, category: string = 'Default') {
    try {
      const id = Date.now().toString();
      alasql('INSERT INTO stickers VALUES (?, ?, ?)', [id, url, category]);
      return id;
    } catch (e) { return null; }
  },

  updateStickerCategory(id: string, category: string) {
    try {
      alasql('UPDATE stickers SET category = ? WHERE id = ?', [category, id]);
      return true;
    } catch (e) { return false; }
  },

  deleteSticker(id: string) {
    try {
      alasql('DELETE FROM stickers WHERE id = ?', [id]);
      return true;
    } catch (e) { return false; }
  },

  getStickers(): Sticker[] {
    try {
      return alasql('SELECT * FROM stickers') as any[];
    } catch (e) { return []; }
  },

  // --- SESSION ---
  setSession(user: User | null, persistent: boolean = false) {
    try {
      alasql('DELETE FROM app_session');
      if (user) {
        alasql('INSERT INTO app_session VALUES (?, ?, ?)', [user.id, persistent, Date.now()]);
        localStorage.setItem('bananagram_session_meta', JSON.stringify({ userId: user.id, persistent }));
      } else {
        localStorage.removeItem('bananagram_session_meta');
      }
    } catch (e) { console.error('Set session error:', e); }
  },

  getSession(): User | null {
    try {
      const saved = localStorage.getItem('bananagram_session_meta');
      if (saved) {
        const { userId } = JSON.parse(saved);
        const res = alasql('SELECT * FROM users WHERE id = ?', [userId]) as any[];
        if (res.length > 0) {
          const found = res[0];
          return { 
            id: found.id, 
            name: found.username, 
            avatar: found.avatar, 
            status: found.status 
          };
        }
      }
    } catch (e) { console.error('Get session error:', e); }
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
