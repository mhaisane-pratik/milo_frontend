export interface ZatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  isSelf?: boolean;
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
  imageUrl?: string;
  reactions?: { emoji: string; count: number; reactedByMe?: boolean }[];
}

export interface ZatRoom {
  id: string;
  name: string;
  avatar: string;
  isGroup: boolean;
  isOnline?: boolean;
  lastSeen?: string;
  memberCount?: number;
  members?: string[];
  isPinned?: boolean;
  isMuted?: boolean;
  unreadCount: number;
  lastMessage: string;
  lastMessageTime: string;
  messages: ZatMessage[];
}

export interface ZatTempDb {
  rooms: ZatRoom[];
  wallpaper: string;
  darkMode: boolean;
}

export const TEMP_DB_KEY = 'milo_zatchat_temp_db_v1';

export const ZAT_CONTACTS = [
  {
    id: 'u-aarav',
    name: 'Aarav Mehta',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
    area: 'Wakad, Pune',
  },
  {
    id: 'u-ananya',
    name: 'Ananya Deshmukh',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    area: 'Baner, Pune',
  },
  {
    id: 'u-rohan',
    name: 'Rohan Kulkarni',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    area: 'Hinjewadi, Pune',
  },
  {
    id: 'u-sneha',
    name: 'Sneha Joshi',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
    area: 'Kothrud, Pune',
  },
];

export const getInitialTempDb = (): ZatTempDb => ({
  wallpaper: 'solid-ivory',
  darkMode: false,
  rooms: [
    {
      id: 'room-urban-adda',
      name: 'Cafe Urban Adda Squad ☕',
      avatar: '/images/events/cafe-meetup-1-group.jpg',
      isGroup: true,
      memberCount: 18,
      members: ['You', 'Aarav Mehta', 'Ananya Deshmukh', 'Rohan Kulkarni', 'Sneha Joshi'],
      isPinned: true,
      isMuted: false,
      unreadCount: 2,
      lastMessage: 'Aarav: Same spot this Saturday at 5 PM? 🔥',
      lastMessageTime: '11:12 AM',
      messages: [
        {
          id: 'm1',
          roomId: 'room-urban-adda',
          senderId: 'u-ananya',
          senderName: 'Ananya Deshmukh',
          senderAvatar: ZAT_CONTACTS[1].avatar,
          text: 'Hey everyone! Last meetup at Cafe Urban Adda was so much fun 🙌',
          timestamp: '10:45 AM',
          status: 'read',
          reactions: [{ emoji: '❤️', count: 5, reactedByMe: true }],
        },
        {
          id: 'm2',
          roomId: 'room-urban-adda',
          senderId: 'u-rohan',
          senderName: 'Rohan Kulkarni',
          senderAvatar: ZAT_CONTACTS[2].avatar,
          text: 'True! Best weekend vibe in Pune. Sharing the group photo!',
          timestamp: '10:52 AM',
          status: 'read',
          imageUrl: '/images/events/cafe-meetup-4.jpg',
        },
        {
          id: 'm3',
          roomId: 'room-urban-adda',
          senderId: 'u-aarav',
          senderName: 'Aarav Mehta',
          senderAvatar: ZAT_CONTACTS[0].avatar,
          text: 'Same spot this Saturday at 5 PM? 🔥',
          timestamp: '11:12 AM',
          status: 'delivered',
          replyTo: {
            id: 'm1',
            senderName: 'Ananya Deshmukh',
            text: 'Hey everyone! Last meetup at Cafe Urban Adda was so much fun 🙌',
          },
        },
      ],
    },
    {
      id: 'room-panchgani',
      name: 'Panchgani Roadtrip Crew ⛰️',
      avatar: '/images/events/panchgani-sydney-point.png',
      isGroup: true,
      memberCount: 16,
      members: ['You', 'Ananya Deshmukh', 'Sneha Joshi', 'Rohan Kulkarni'],
      isPinned: true,
      isMuted: false,
      unreadCount: 1,
      lastMessage: 'Sneha: Sydney Point photos are uploaded!',
      lastMessageTime: '10:20 AM',
      messages: [
        {
          id: 'pm1',
          roomId: 'room-panchgani',
          senderId: 'u-sneha',
          senderName: 'Sneha Joshi',
          senderAvatar: ZAT_CONTACTS[3].avatar,
          text: 'Sydney Point photos are uploaded! What a trip 🌄',
          timestamp: '10:20 AM',
          status: 'read',
          imageUrl: '/images/events/panchgani-sydney-point.png',
          reactions: [{ emoji: '🔥', count: 7 }],
        },
      ],
    },
    {
      id: 'room-cricket',
      name: 'Turf Cricket Squad 🏏',
      avatar: '/images/events/cricket-meetup-3.jpg',
      isGroup: true,
      memberCount: 17,
      members: ['You', 'Aarav Mehta', 'Rohan Kulkarni'],
      isPinned: false,
      isMuted: false,
      unreadCount: 0,
      lastMessage: 'Rohan: Turf booked for Sunday 7 AM!',
      lastMessageTime: 'Yesterday',
      messages: [
        {
          id: 'cm1',
          roomId: 'room-cricket',
          senderId: 'u-rohan',
          senderName: 'Rohan Kulkarni',
          senderAvatar: ZAT_CONTACTS[2].avatar,
          text: 'Turf booked for Sunday 7 AM! Bring your water bottles 🏏',
          timestamp: 'Yesterday',
          status: 'read',
        },
      ],
    },
    {
      id: 'room-aarav',
      name: 'Aarav Mehta',
      avatar: ZAT_CONTACTS[0].avatar,
      isGroup: false,
      isOnline: true,
      lastSeen: 'Online',
      isPinned: false,
      isMuted: false,
      unreadCount: 0,
      lastMessage: 'Bro, coming for coffee in Wakad?',
      lastMessageTime: '09:30 AM',
      messages: [
        {
          id: 'dm1',
          roomId: 'room-aarav',
          senderId: 'u-aarav',
          senderName: 'Aarav Mehta',
          senderAvatar: ZAT_CONTACTS[0].avatar,
          text: 'Bro, coming for coffee in Wakad?',
          timestamp: '09:30 AM',
          status: 'read',
        },
      ],
    },
    {
      id: 'room-ananya',
      name: 'Ananya Deshmukh',
      avatar: ZAT_CONTACTS[1].avatar,
      isGroup: false,
      isOnline: true,
      lastSeen: 'Online',
      isPinned: false,
      isMuted: false,
      unreadCount: 0,
      lastMessage: 'Let me know when the next tekdi hike is!',
      lastMessageTime: 'Yesterday',
      messages: [
        {
          id: 'dm2',
          roomId: 'room-ananya',
          senderId: 'u-ananya',
          senderName: 'Ananya Deshmukh',
          senderAvatar: ZAT_CONTACTS[1].avatar,
          text: 'Let me know when the next tekdi hike is!',
          timestamp: 'Yesterday',
          status: 'read',
        },
      ],
    },
  ],
});

export function loadTempDb(): ZatTempDb {
  if (typeof window === 'undefined') return getInitialTempDb();
  try {
    const raw = window.localStorage.getItem(TEMP_DB_KEY);
    if (!raw) {
      const initial = getInitialTempDb();
      window.localStorage.setItem(TEMP_DB_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as ZatTempDb;
  } catch {
    return getInitialTempDb();
  }
}

export function saveTempDb(db: ZatTempDb): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEMP_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors for temporary DB
  }
}

export function resetTempDb(): ZatTempDb {
  const fresh = getInitialTempDb();
  saveTempDb(fresh);
  return fresh;
}
