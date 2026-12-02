'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMilo } from '@/context/MiloContext';
import {
  Search,
  Send,
  Smile,
  Image as ImageIcon,
  Plus,
  Users,
  Pin,
  BellOff,
  Bell,
  Settings,
  CheckCheck,
  Reply,
  Forward,
  Trash2,
  X,
  ArrowLeft,
  RotateCcw,
  Moon,
  Sun,
  Palette,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {
  ZatRoom,
  ZatMessage,
  ZatTempDb,
  ZAT_CONTACTS,
  loadTempDb,
  saveTempDb,
  resetTempDb,
} from '@/components/zatchat/tempChatStore';
import { ZATCHAT_WALLPAPERS } from '@/components/zatchat/wallpapers';

const QUICK_EMOJIS = ['👍', '❤️', '😂', '🔥', '😮', '🙏', '🎉', '☕', '🏏', '⛰️'];

const AUTO_REPLIES = [
  'Count me in! 🙌',
  'Sounds like an awesome plan 🔥',
  'Haha yes! See you there 😊',
  'Perfect, dropping by at 5 PM!',
  'Let’s do this! Who else is joining?',
];

export const ZatChatPage: React.FC = () => {
  const { user, addToast } = useMilo();
  const [db, setDb] = useState<ZatTempDb>(() => loadTempDb());
  const [selectedRoomId, setSelectedRoomId] = useState<string>('room-urban-adda');
  const [searchQuery, setSearchQuery] = useState('');
  const [tabFilter, setTabFilter] = useState<'all' | 'unread' | 'groups' | 'pinned'>('all');
  const [inputText, setInputText] = useState('');
  const [replyTo, setReplyTo] = useState<ZatMessage | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [forwardMsg, setForwardMsg] = useState<ZatMessage | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [typingRoomId, setTypingRoomId] = useState<string | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Create Group Modal State
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist every change to temporary localStorage DB
  useEffect(() => {
    saveTempDb(db);
  }, [db]);

  const activeRoom = db.rooms.find((r) => r.id === selectedRoomId) || db.rooms[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages.length, typingRoomId]);

  const currentWallpaper =
    ZATCHAT_WALLPAPERS.find((w) => w.id === db.wallpaper) || ZATCHAT_WALLPAPERS[0];

  const isDarkWallpaper =
    db.darkMode || db.wallpaper === 'solid-charcoal' || db.wallpaper === 'grad-aurora';

  const filteredRooms = db.rooms
    .filter((room) => {
      const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (tabFilter === 'unread') return room.unreadCount > 0;
      if (tabFilter === 'groups') return room.isGroup;
      if (tabFilter === 'pinned') return Boolean(room.isPinned);
      return true;
    })
    .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

  const selectRoom = (roomId: string) => {
    setSelectedRoomId(roomId);
    setMobileShowChat(true);
    setReplyTo(null);
    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, unreadCount: 0 } : r)),
    }));
  };

  const sendChatMessage = (text: string, imageUrl?: string) => {
    if ((!text.trim() && !imageUrl) || !activeRoom) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: ZatMessage = {
      id: `zm-${Date.now()}`,
      roomId: activeRoom.id,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.avatar,
      text: text.trim(),
      timestamp: now,
      status: 'read',
      isSelf: true,
      imageUrl,
      replyTo: replyTo
        ? {
            id: replyTo.id,
            senderName: replyTo.isSelf ? 'You' : replyTo.senderName,
            text: replyTo.text || '📷 Photo',
          }
        : undefined,
    };

    const targetRoomId = activeRoom.id;
    const isGroupRoom = activeRoom.isGroup;
    const roomName = activeRoom.name;

    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === targetRoomId
          ? {
              ...r,
              lastMessage: imageUrl ? 'You: 📷 Photo' : `You: ${text.trim()}`,
              lastMessageTime: now,
              messages: [...r.messages, newMsg],
            }
          : r
      ),
    }));

    setInputText('');
    setReplyTo(null);
    setShowEmojiPicker(false);

    // Simulated typing & reply in temporary DB
    setTypingRoomId(targetRoomId);
    setTimeout(() => {
      const replyContact = ZAT_CONTACTS[Math.floor(Math.random() * ZAT_CONTACTS.length)];
      const replyText = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const autoMsg: ZatMessage = {
        id: `zm-auto-${Date.now()}`,
        roomId: targetRoomId,
        senderId: replyContact.id,
        senderName: isGroupRoom ? replyContact.name : roomName,
        senderAvatar: replyContact.avatar,
        text: replyText,
        timestamp: replyTime,
        status: 'read',
        isSelf: false,
      };

      setTypingRoomId(null);
      setDb((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === targetRoomId
            ? {
                ...r,
                lastMessage: isGroupRoom ? `${replyContact.name.split(' ')[0]}: ${replyText}` : replyText,
                lastMessageTime: replyTime,
                messages: [...r.messages, autoMsg],
              }
            : r
        ),
      }));
    }, 1100);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        sendChatMessage('', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    if (!activeRoom) return;
    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => {
        if (r.id !== activeRoom.id) return r;
        return {
          ...r,
          messages: r.messages.map((m) => {
            if (m.id !== msgId) return m;
            const existing = m.reactions || [];
            const found = existing.find((rx) => rx.emoji === emoji);
            let updated;
            if (found) {
              if (found.reactedByMe) {
                updated = existing
                  .map((rx) =>
                    rx.emoji === emoji ? { ...rx, count: rx.count - 1, reactedByMe: false } : rx
                  )
                  .filter((rx) => rx.count > 0);
              } else {
                updated = existing.map((rx) =>
                  rx.emoji === emoji ? { ...rx, count: rx.count + 1, reactedByMe: true } : rx
                );
              }
            } else {
              updated = [...existing, { emoji, count: 1, reactedByMe: true }];
            }
            return { ...m, reactions: updated };
          }),
        };
      }),
    }));
  };

  const deleteMessage = (msgId: string) => {
    if (!activeRoom) return;
    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === activeRoom.id
          ? { ...r, messages: r.messages.filter((m) => m.id !== msgId) }
          : r
      ),
    }));
    addToast('Message deleted from temporary chat', 'info');
  };

  const togglePinRoom = (roomId: string) => {
    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, isPinned: !r.isPinned } : r)),
    }));
  };

  const toggleMuteRoom = (roomId: string) => {
    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, isMuted: !r.isMuted } : r)),
    }));
  };

  const startDirectChat = (contact: (typeof ZAT_CONTACTS)[number]) => {
    const existing = db.rooms.find((r) => !r.isGroup && r.name === contact.name);
    if (existing) {
      selectRoom(existing.id);
      setShowNewChat(false);
      return;
    }
    const newRoom: ZatRoom = {
      id: `room-dm-${Date.now()}`,
      name: contact.name,
      avatar: contact.avatar,
      isGroup: false,
      isOnline: true,
      lastSeen: 'Online',
      unreadCount: 0,
      lastMessage: 'Start chatting on ZatChat!',
      lastMessageTime: 'Now',
      messages: [],
    };
    setDb((prev) => ({ ...prev, rooms: [newRoom, ...prev.rooms] }));
    setSelectedRoomId(newRoom.id);
    setMobileShowChat(true);
    setShowNewChat(false);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const newRoom: ZatRoom = {
      id: `room-grp-${Date.now()}`,
      name: newGroupName.trim(),
      avatar: '/images/events/cafe-meetup-1-inside.jpg',
      isGroup: true,
      memberCount: selectedMembers.length + 1,
      members: ['You', ...selectedMembers],
      isPinned: true,
      unreadCount: 0,
      lastMessage: 'Group created in ZatChat',
      lastMessageTime: 'Now',
      messages: [
        {
          id: `sys-${Date.now()}`,
          roomId: '',
          senderId: user.id,
          senderName: user.name,
          senderAvatar: user.avatar,
          text: `Welcome to ${newGroupName.trim()}! 🎉`,
          timestamp: 'Now',
          status: 'read',
          isSelf: true,
        },
      ],
    };
    setDb((prev) => ({ ...prev, rooms: [newRoom, ...prev.rooms] }));
    setSelectedRoomId(newRoom.id);
    setMobileShowChat(true);
    setNewGroupName('');
    setSelectedMembers([]);
    setShowCreateGroup(false);
    addToast('ZatChat group created!', 'success');
  };

  const handleForwardToRoom = (targetRoomId: string) => {
    if (!forwardMsg) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const forwarded: ZatMessage = {
      ...forwardMsg,
      id: `zm-fwd-${Date.now()}`,
      roomId: targetRoomId,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.avatar,
      timestamp: now,
      isSelf: true,
      status: 'read',
      replyTo: undefined,
    };
    setDb((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === targetRoomId
          ? {
              ...r,
              lastMessage: forwarded.imageUrl ? 'Forwarded: 📷 Photo' : `Forwarded: ${forwarded.text}`,
              lastMessageTime: now,
              messages: [...r.messages, forwarded],
            }
          : r
      ),
    }));
    setForwardMsg(null);
    selectRoom(targetRoomId);
    addToast('Message forwarded!', 'success');
  };

  const handleResetTempDb = () => {
    const fresh = resetTempDb();
    setDb(fresh);
    setSelectedRoomId(fresh.rooms[0].id);
    setShowSettings(false);
    addToast('Temporary ZatChat database reset!', 'info');
  };

  return (
    <div
      className={`h-[calc(100vh-130px)] min-h-[580px] rounded-3xl border shadow-xl overflow-hidden flex select-none transition-colors ${
        db.darkMode
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200/80 text-slate-900'
      }`}
    >
      {/* LEFT ZATCHAT SIDEBAR */}
      <div
        className={`${
          mobileShowChat ? 'hidden md:flex' : 'flex'
        } w-full md:w-80 lg:w-96 flex-col border-r ${
          db.darkMode ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200/80 bg-slate-50/70'
        }`}
      >
        {/* Top ZatChat Header */}
        <div
          className={`p-4 border-b flex items-center justify-between ${
            db.darkMode ? 'border-slate-800' : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-lg font-black tracking-tight">ZatChat</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Temp DB
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-semibold">MILO Real-time Messenger</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowNewChat(true)}
              title="New Chat"
              className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCreateGroup(true)}
              title="Create Group"
              className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <Users className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              title="ZatChat Settings"
              className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filter Pills */}
        <div className="p-3 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats or groups..."
              className={`w-full pl-9 pr-4 py-2 rounded-2xl text-xs font-semibold outline-none border ${
                db.darkMode
                  ? 'bg-slate-900 border-slate-800 text-white placeholder:text-slate-500'
                  : 'bg-white border-slate-200 text-slate-800 placeholder:text-slate-400'
              }`}
            />
          </div>

          <div className="flex gap-1.5">
            {(['all', 'unread', 'groups', 'pinned'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setTabFilter(tab)}
                className={`flex-1 py-1.5 rounded-xl text-[11px] font-bold capitalize transition-all ${
                  tabFilter === tab
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : db.darkMode
                    ? 'bg-slate-900 text-slate-400 hover:text-white'
                    : 'bg-white text-slate-600 border border-slate-200/70 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Rooms List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filteredRooms.map((room) => {
            const isActive = room.id === activeRoom?.id;
            return (
              <div
                key={room.id}
                onClick={() => selectRoom(room.id)}
                className={`p-3.5 flex items-center gap-3 cursor-pointer transition-colors ${
                  isActive
                    ? db.darkMode
                      ? 'bg-emerald-500/15 border-l-4 border-emerald-500'
                      : 'bg-emerald-50/80 border-l-4 border-emerald-500'
                    : db.darkMode
                    ? 'hover:bg-slate-900'
                    : 'hover:bg-white'
                }`}
              >
                <div className="relative shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={room.avatar}
                    alt={room.name}
                    className="w-12 h-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                  />
                  {room.isOnline && !room.isGroup && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                  )}
                  {room.isGroup && (
                    <span className="absolute -bottom-1 -right-1 px-1 rounded-md bg-slate-900 text-white text-[9px] font-bold">
                      GRP
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-bold text-sm truncate flex items-center gap-1">
                      {room.name}
                      {room.isPinned && <Pin className="w-3 h-3 text-emerald-500 shrink-0" />}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                      {room.lastMessageTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-medium">
                      {typingRoomId === room.id ? (
                        <span className="text-emerald-500 font-bold">typing...</span>
                      ) : (
                        room.lastMessage
                      )}
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      {room.isMuted && <BellOff className="w-3 h-3 text-slate-400" />}
                      {room.unreadCount > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">
                          {room.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT CHAT WINDOW */}
      <div
        className={`${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        } flex-1 flex-col min-w-0 relative`}
      >
        {activeRoom ? (
          <>
            {/* Chat Header */}
            <div
              className={`px-4 py-3 border-b flex items-center justify-between z-10 ${
                db.darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => setMobileShowChat(false)}
                  className="md:hidden p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeRoom.avatar}
                  alt={activeRoom.name}
                  className="w-10 h-10 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                />
                <div className="min-w-0">
                  <h3 className="font-black text-sm sm:text-base truncate">{activeRoom.name}</h3>
                  <p className="text-xs font-semibold text-emerald-500">
                    {typingRoomId === activeRoom.id
                      ? 'typing...'
                      : activeRoom.isGroup
                      ? `${activeRoom.memberCount || 5} members • Active now`
                      : activeRoom.lastSeen || 'Online'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => togglePinRoom(activeRoom.id)}
                  title={activeRoom.isPinned ? 'Unpin Chat' : 'Pin Chat'}
                  className={`p-2 rounded-xl transition-colors ${
                    activeRoom.isPinned
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleMuteRoom(activeRoom.id)}
                  title={activeRoom.isMuted ? 'Unmute' : 'Mute'}
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  {activeRoom.isMuted ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setShowSettings(true)}
                  title="Wallpaper & Theme"
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  <Palette className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Area with ZatChat Wallpaper */}
            <div
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4"
              style={{
                background: db.darkMode ? '#0f172a' : currentWallpaper.css,
              }}
            >
              <div className="flex justify-center">
                <span className="px-3.5 py-1 rounded-full text-[11px] font-bold bg-black/10 dark:bg-white/10 backdrop-blur-sm text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-emerald-500" />
                  ZatChat Temporary Storage • Messages stay in your browser
                </span>
              </div>

              {activeRoom.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 group ${msg.isSelf ? 'justify-end' : 'justify-start'}`}
                >
                  {!msg.isSelf && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      className="w-8 h-8 rounded-full object-cover self-end border border-white shadow-sm"
                    />
                  )}

                  <div className={`max-w-[78%] sm:max-w-[65%] space-y-1`}>
                    <div
                      className={`rounded-2xl px-4 py-2.5 shadow-sm relative ${
                        msg.isSelf
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-br-sm'
                          : isDarkWallpaper
                          ? 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-sm'
                          : 'bg-white text-slate-900 border border-slate-200/80 rounded-bl-sm'
                      }`}
                    >
                      {!msg.isSelf && activeRoom.isGroup && (
                        <p className="text-[11px] font-extrabold text-emerald-500 mb-0.5">
                          {msg.senderName}
                        </p>
                      )}

                      {msg.replyTo && (
                        <div
                          className={`mb-2 px-2.5 py-1.5 rounded-xl border-l-4 text-xs ${
                            msg.isSelf
                              ? 'bg-black/15 border-white/70 text-white/90'
                              : 'bg-slate-100 dark:bg-slate-700/60 border-emerald-500 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <p className="font-bold text-[10px]">{msg.replyTo.senderName}</p>
                          <p className="truncate">{msg.replyTo.text}</p>
                        </div>
                      )}

                      {msg.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={msg.imageUrl}
                          alt="Chat attachment"
                          onClick={() => setPreviewImage(msg.imageUrl || null)}
                          className="rounded-xl max-h-60 w-auto object-cover mb-1.5 cursor-pointer hover:opacity-95"
                        />
                      )}

                      {msg.text && <p className="text-sm leading-relaxed font-medium">{msg.text}</p>}

                      <div
                        className={`flex items-center justify-end gap-1 mt-1 text-[10px] font-semibold ${
                          msg.isSelf ? 'text-white/80' : 'text-slate-400'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {msg.isSelf && <CheckCheck className="w-3.5 h-3.5" />}
                      </div>

                      {/* Quick Action Bar on Hover */}
                      <div
                        className={`hidden group-hover:flex items-center gap-1 absolute -top-4 ${
                          msg.isSelf ? 'right-2' : 'left-2'
                        } bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-2 py-0.5 shadow-md text-slate-600 dark:text-slate-200 z-10`}
                      >
                        {['👍', '❤️', '😂', '🔥'].map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => toggleReaction(msg.id, emoji)}
                            className="hover:scale-125 transition-transform text-xs px-0.5"
                          >
                            {emoji}
                          </button>
                        ))}
                        <button
                          onClick={() => setReplyTo(msg)}
                          title="Reply"
                          className="p-1 hover:text-emerald-500"
                        >
                          <Reply className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setForwardMsg(msg)}
                          title="Forward"
                          className="p-1 hover:text-emerald-500"
                        >
                          <Forward className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteMessage(msg.id)}
                          title="Delete"
                          className="p-1 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Reactions Strip */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className={`flex flex-wrap gap-1 ${msg.isSelf ? 'justify-end' : 'justify-start'}`}>
                        {msg.reactions.map((rx) => (
                          <button
                            key={rx.emoji}
                            onClick={() => toggleReaction(msg.id, rx.emoji)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shadow-sm ${
                              rx.reactedByMe
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {rx.emoji} {rx.count}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Preview Bar */}
            {replyTo && (
              <div
                className={`px-4 py-2 border-t flex items-center justify-between text-xs ${
                  db.darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="border-l-4 border-emerald-500 pl-2.5 truncate">
                  <p className="font-bold text-emerald-600">
                    Replying to {replyTo.isSelf ? 'You' : replyTo.senderName}
                  </p>
                  <p className="text-slate-500 truncate">{replyTo.text || '📷 Photo'}</p>
                </div>
                <button onClick={() => setReplyTo(null)} className="p-1 hover:text-rose-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Emoji Picker Popover */}
            {showEmojiPicker && (
              <div
                className={`px-4 py-2 border-t flex items-center gap-2 flex-wrap ${
                  db.darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setInputText((prev) => prev + emoji)}
                    className="text-xl hover:scale-125 transition-transform p-1"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendChatMessage(inputText);
              }}
              className={`p-3 sm:p-4 border-t flex items-center gap-2 ${
                db.darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowEmojiPicker((v) => !v)}
                className="p-2.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <Smile className="w-5 h-5" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                title="Send Photo"
              >
                <ImageIcon className="w-5 h-5" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Message ${activeRoom.name}...`}
                className={`flex-1 px-4 py-2.5 rounded-2xl text-sm font-medium outline-none border ${
                  db.darkMode
                    ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-400'
                    : 'bg-slate-100 border-transparent text-slate-900 focus:bg-white focus:border-emerald-500'
                }`}
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : null}
      </div>

      {/* NEW CHAT MODAL */}
      {showNewChat && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg">Start ZatChat</h3>
              <button onClick={() => setShowNewChat(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {ZAT_CONTACTS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => startDirectChat(c)}
                  className="w-full p-2.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3 text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-bold text-sm">{c.name}</p>
                    <p className="text-xs text-slate-400">{c.area}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateGroup}
            className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg">Create ZatChat Group</h3>
              <button type="button" onClick={() => setShowCreateGroup(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name (e.g. Baner Coffee Gang)"
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-400">Select Members</p>
              {ZAT_CONTACTS.map((c) => {
                const checked = selectedMembers.includes(c.name);
                return (
                  <label
                    key={c.id}
                    className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer text-sm font-semibold"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedMembers((prev) =>
                          checked ? prev.filter((n) => n !== c.name) : [...prev, c.name]
                        )
                      }
                    />
                    <span>{c.name}</span>
                  </label>
                );
              })}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm"
            >
              Create Group
            </button>
          </form>
        </div>
      )}

      {/* FORWARD MODAL */}
      {forwardMsg && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-5 space-y-3 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Forward Message To</h3>
              <button onClick={() => setForwardMsg(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {db.rooms.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleForwardToRoom(r.id)}
                  className="w-full p-2.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3 text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.avatar} alt={r.name} className="w-9 h-9 rounded-xl object-cover" />
                  <span className="font-bold text-sm truncate">{r.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ZATCHAT SETTINGS & WALLPAPER PANEL */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg">ZatChat Settings</h3>
              <button onClick={() => setShowSettings(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">
              <div className="flex items-center gap-2.5">
                {db.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span className="text-sm font-bold">Dark Theme</span>
              </div>
              <button
                onClick={() => setDb((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  db.darkMode ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-800'
                }`}
              >
                {db.darkMode ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Chat Wallpaper
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {ZATCHAT_WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    onClick={() => setDb((prev) => ({ ...prev, wallpaper: wp.id }))}
                    className={`h-14 rounded-2xl border-2 flex items-end p-1.5 text-[10px] font-bold transition-all ${
                      db.wallpaper === wp.id
                        ? 'border-emerald-500 scale-105 shadow-md'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                    style={{ background: wp.preview }}
                  >
                    <span className="px-1.5 py-0.5 rounded bg-black/40 text-white truncate">
                      {wp.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleResetTempDb}
              className="w-full py-2.5 rounded-2xl border border-rose-200 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold text-xs flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Temporary Chat Database</span>
            </button>
          </div>
        </div>
      )}

      {/* MEDIA VIEWER LIGHTBOX */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewImage} alt="Preview" className="max-h-[85vh] max-w-full rounded-2xl" />
        </div>
      )}
    </div>
  );
};
