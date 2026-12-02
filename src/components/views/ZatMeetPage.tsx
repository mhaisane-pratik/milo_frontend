'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMilo } from '@/context/MiloContext';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  MonitorUp,
  Users,
  MessageSquare,
  Copy,
  Check,
  Calendar,
  Plus,
  Hand,
  Smile,
  Clock,
  Sparkles,
  ArrowRight,
  Send,
  X,
} from 'lucide-react';

interface ScheduledMeet {
  id: string;
  title: string;
  host: string;
  time: string;
  participantsCount: number;
  tag: string;
}

interface InCallMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isSelf?: boolean;
}

const TEMP_MEET_KEY = 'milo_zatmeet_temp_db_v1';

const DEFAULT_MEETINGS: ScheduledMeet[] = [
  {
    id: 'milo-panchgani-sync',
    title: 'Panchgani Roadtrip Reunion Call ⛰️',
    host: 'Ananya Deshmukh',
    time: 'Today, 7:30 PM',
    participantsCount: 12,
    tag: 'Trip Planning',
  },
  {
    id: 'milo-cafe-hosts',
    title: 'Cafe Urban Adda Hosts & Icebreakers ☕',
    host: 'Aarav Mehta',
    time: 'Tomorrow, 6:00 PM',
    participantsCount: 8,
    tag: 'Cafe Meetup',
  },
  {
    id: 'milo-cricket-draft',
    title: 'Sunday Turf Cricket Captain Draft 🏏',
    host: 'Rohan Kulkarni',
    time: 'Saturday, 8:00 PM',
    participantsCount: 14,
    tag: 'Sports',
  },
];

const MOCK_PEERS = [
  {
    id: 'peer-1',
    name: 'Aarav Mehta',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=300',
    area: 'Wakad, Pune',
    muted: false,
  },
  {
    id: 'peer-2',
    name: 'Ananya Deshmukh',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
    area: 'Baner, Pune',
    muted: true,
  },
  {
    id: 'peer-3',
    name: 'Rohan Kulkarni',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    area: 'Hinjewadi, Pune',
    muted: false,
  },
];

export const ZatMeetPage: React.FC = () => {
  const { user, addToast } = useMilo();
  const [stage, setStage] = useState<'lobby' | 'prejoin' | 'room'>('lobby');
  const [meetings, setMeetings] = useState<ScheduledMeet[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_MEETINGS;
    try {
      const saved = window.localStorage.getItem(TEMP_MEET_KEY);
      return saved ? (JSON.parse(saved) as ScheduledMeet[]) : DEFAULT_MEETINGS;
    } catch {
      return DEFAULT_MEETINGS;
    }
  });

  const [roomId, setRoomId] = useState('');
  const [roomTitle, setRoomTitle] = useState('MILO Instant Video Call');
  const [joinInput, setJoinInput] = useState('');
  const [displayName, setDisplayName] = useState(user.name || 'Pratik Sharma');

  // Schedule Modal
  const [showSchedule, setShowSchedule] = useState(false);
  const [newMeetTitle, setNewMeetTitle] = useState('');
  const [newMeetTime, setNewMeetTime] = useState('Today, 8:30 PM');

  // Media State
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [floatingReaction, setFloatingReaction] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Room Sidebars
  const [sidePanel, setSidePanel] = useState<'none' | 'chat' | 'people'>('none');
  const [callChatInput, setCallChatInput] = useState('');
  const [callMessages, setCallMessages] = useState<InCallMessage[]>([
    {
      id: 'cm-1',
      sender: 'Aarav Mehta',
      text: 'Hey everyone! Audio & video look super crisp 🙌',
      time: 'Just now',
    },
  ]);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(TEMP_MEET_KEY, JSON.stringify(meetings));
    } catch {
      // Ignore storage quota errors
    }
  }, [meetings]);

  // Call duration timer
  useEffect(() => {
    if (stage !== 'room') {
      setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  // Attach/clean up local camera stream on prejoin & room
  useEffect(() => {
    let active = true;
    const startCamera = async () => {
      if (stage === 'lobby') {
        stopAllMedia();
        return;
      }
      if (!camOn && !micOn) {
        stopCameraStream();
        return;
      }
      try {
        if (!mediaStreamRef.current && navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: camOn,
            audio: micOn,
          });
          if (!active) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          mediaStreamRef.current = stream;
        }
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getVideoTracks().forEach((t) => (t.enabled = camOn));
          mediaStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = micOn));
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = camOn ? mediaStreamRef.current : null;
          }
        }
      } catch {
        // Camera/Mic permission denied or unavailable; gracefully show avatar fallback
        setCamOn(false);
      }
    };

    startCamera();
    return () => {
      active = false;
    };
  }, [stage, camOn, micOn]);

  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, []);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  };

  const stopAllMedia = () => {
    stopCameraStream();
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    setScreenSharing(false);
  };

  const openPreJoin = (id: string, title: string) => {
    setRoomId(id);
    setRoomTitle(title);
    setStage('prejoin');
  };

  const handleInstantMeet = () => {
    const code = `milo-${Math.random().toString(36).substring(2, 6)}-${Math.random()
      .toString(36)
      .substring(2, 5)}`;
    openPreJoin(code, 'MILO Instant Video Meet');
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinInput.trim();
    if (!cleaned) return;
    openPreJoin(cleaned, `Meeting (${cleaned})`);
    setJoinInput('');
  };

  const handleScheduleMeet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeetTitle.trim()) return;
    const id = `milo-${Math.random().toString(36).substring(2, 7)}`;
    const created: ScheduledMeet = {
      id,
      title: newMeetTitle.trim(),
      host: user.name,
      time: newMeetTime.trim() || 'Today',
      participantsCount: 1,
      tag: 'Scheduled',
    };
    setMeetings((prev) => [created, ...prev]);
    setNewMeetTitle('');
    setShowSchedule(false);
    addToast('ZatMeet call scheduled in temporary DB!', 'success');
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }
      setScreenSharing(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = stream;
      setScreenSharing(true);
      setTimeout(() => {
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = stream;
        }
      }, 50);
      stream.getVideoTracks()[0].onended = () => {
        setScreenSharing(false);
      };
    } catch {
      addToast('Screen share cancelled', 'info');
    }
  };

  const triggerReaction = (emoji: string) => {
    setFloatingReaction(emoji);
    setTimeout(() => setFloatingReaction(null), 1600);
  };

  const copyMeetingLink = () => {
    const link = `${typeof window !== 'undefined' ? window.location.origin : ''}/?meet=${roomId}`;
    navigator.clipboard?.writeText(link);
    setCopiedLink(true);
    addToast('Meeting link copied!', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const sendInCallMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callChatInput.trim()) return;
    const msg: InCallMessage = {
      id: `cm-${Date.now()}`,
      sender: displayName || 'You',
      text: callChatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true,
    };
    setCallMessages((prev) => [...prev, msg]);
    setCallChatInput('');
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const secs = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // ==================== STAGE 1: ZATMEET LOBBY ====================
  if (stage === 'lobby') {
    return (
      <div className="space-y-8 pb-20">
        {/* Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-6 sm:p-10 shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              ZatMeet Video Rooms • Temp DB
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              HD Video Calls &amp; Meetup Syncs
            </h1>
            <p className="text-white/85 text-sm sm:text-base font-medium max-w-xl">
              Plan weekend Pune treks, host virtual icebreakers, or hop onto an instant video call with your MILO squad.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleInstantMeet}
                className="px-6 py-3.5 rounded-2xl bg-white text-indigo-700 font-bold text-sm shadow-lg hover:scale-[1.02] transition-all inline-flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4" />
                <span>Start Instant Meeting</span>
              </button>

              <button
                onClick={() => setShowSchedule(true)}
                className="px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-sm backdrop-blur-md transition-all inline-flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule a Meet</span>
              </button>
            </div>
          </div>
        </div>

        {/* Join by Code Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900">Join with a Meeting ID</h2>
            <p className="text-xs font-semibold text-slate-500">
              Paste a ZatMeet code or room ID shared by your group host.
            </p>
          </div>
          <form onSubmit={handleJoinByCode} className="flex gap-2 w-full md:w-auto">
            <input
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              placeholder="e.g. milo-panchgani-sync"
              className="flex-1 md:w-64 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm inline-flex items-center gap-1.5"
            >
              <span>Join</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Scheduled / Upcoming Rooms */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Upcoming MILO Video Rooms</h2>
            <span className="text-xs font-bold text-slate-400">{meetings.length} rooms</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {meetings.map((meet) => (
              <div
                key={meet.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-600">
                      {meet.tag}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {meet.participantsCount}
                    </span>
                  </div>
                  <h3 className="font-black text-slate-900 text-base">{meet.title}</h3>
                  <p className="text-xs font-semibold text-slate-500">Host: {meet.host}</p>
                  <p className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {meet.time}
                  </p>
                </div>

                <button
                  onClick={() => openPreJoin(meet.id, meet.title)}
                  className="w-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Video className="w-4 h-4" />
                  <span>Join Room</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule Meet Modal */}
        {showSchedule && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleScheduleMeet}
              className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg text-slate-900">Schedule ZatMeet Call</h3>
                <button type="button" onClick={() => setShowSchedule(false)}>
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={newMeetTitle}
                  onChange={(e) => setNewMeetTitle(e.target.value)}
                  placeholder="Meeting title (e.g. Baner Meetup Planning)"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={newMeetTime}
                  onChange={(e) => setNewMeetTime(e.target.value)}
                  placeholder="Time (e.g. Tomorrow, 7:00 PM)"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create Scheduled Meet</span>
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ==================== STAGE 2: PRE-JOIN CHECK ====================
  if (stage === 'prejoin') {
    return (
      <div className="max-w-4xl mx-auto py-6 pb-20">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Camera Preview */}
          <div className="lg:col-span-7 bg-slate-950 relative min-h-[340px] flex items-center justify-center">
            {camOn ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatar}
                  alt={displayName}
                  className="w-24 h-24 rounded-full object-cover border-4 border-indigo-500"
                />
                <p className="text-sm font-bold text-slate-300">Camera is off</p>
              </div>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
              <button
                onClick={() => setMicOn((v) => !v)}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${
                  micOn ? 'bg-slate-800/90 hover:bg-slate-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setCamOn((v) => !v)}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${
                  camOn ? 'bg-slate-800/90 hover:bg-slate-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Right Controls */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                ZatMeet Pre-Join Check
              </span>
              <h2 className="text-2xl font-black text-slate-900">{roomTitle}</h2>
              <p className="text-xs font-semibold text-slate-400">Room ID: {roomId}</p>

              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-bold text-slate-600">Your Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => setStage('room')}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 transition-all"
              >
                Join Meeting Now
              </button>
              <button
                onClick={() => {
                  stopAllMedia();
                  setStage('lobby');
                }}
                className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== STAGE 3: LIVE MEETING ROOM ====================
  return (
    <div className="h-[calc(100vh-130px)] min-h-[580px] bg-slate-950 text-white rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-800 relative">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div className="min-w-0">
            <h3 className="font-black text-sm sm:text-base truncate">{roomTitle}</h3>
            <p className="text-[11px] text-slate-400 font-semibold">
              {roomId} • {formatTimer(elapsedSeconds)}
            </p>
          </div>
        </div>

        <button
          onClick={copyMeetingLink}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
        </button>
      </div>

      {/* Main Grid + Optional Side Panel */}
      <div className="flex-1 flex min-h-0 relative">
        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
          {screenSharing && (
            <div className="rounded-2xl overflow-hidden bg-black border border-indigo-500/60 max-h-72 flex items-center justify-center relative">
              <video ref={screenVideoRef} autoPlay playsInline className="w-full h-full object-contain" />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-indigo-600 text-[11px] font-bold">
                You are sharing your screen
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Local User Tile */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 min-h-[200px] flex items-center justify-center">
              {camOn ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={displayName}
                  className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500"
                />
              )}

              {floatingReaction && (
                <div className="absolute top-4 right-4 text-4xl animate-bounce">
                  {floatingReaction}
                </div>
              )}

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span className="px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-xs font-bold flex items-center gap-1.5">
                  {displayName} (You)
                  {handRaised && <Hand className="w-3.5 h-3.5 text-amber-400" />}
                </span>
                <span className="p-1.5 rounded-full bg-black/60">
                  {micOn ? (
                    <Mic className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <MicOff className="w-3.5 h-3.5 text-rose-400" />
                  )}
                </span>
              </div>
            </div>

            {/* Peer Tiles */}
            {MOCK_PEERS.map((peer) => (
              <div
                key={peer.id}
                className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 min-h-[200px] flex flex-col items-center justify-center gap-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={peer.avatar}
                  alt={peer.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-slate-700"
                />
                <p className="text-xs text-slate-400 font-semibold">{peer.area}</p>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-xs font-bold">
                    {peer.name}
                  </span>
                  <span className="p-1.5 rounded-full bg-black/60">
                    {peer.muted ? (
                      <MicOff className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <Mic className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* In-Call Chat / Participants Drawer */}
        {sidePanel !== 'none' && (
          <div className="w-72 sm:w-80 bg-slate-900 border-l border-slate-800 flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h4 className="font-black text-sm">
                {sidePanel === 'chat' ? 'In-Call Chat' : `Participants (${MOCK_PEERS.length + 1})`}
              </h4>
              <button onClick={() => setSidePanel('none')}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {sidePanel === 'chat' ? (
              <>
                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {callMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-2.5 rounded-2xl text-xs ${
                        m.isSelf ? 'bg-indigo-600 ml-6' : 'bg-slate-800 mr-6'
                      }`}
                    >
                      <p className="font-bold text-[10px] text-white/75 mb-0.5">
                        {m.sender} • {m.time}
                      </p>
                      <p className="font-medium">{m.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendInCallMessage} className="p-3 border-t border-slate-800 flex gap-2">
                  <input
                    type="text"
                    value={callChatInput}
                    onChange={(e) => setCallChatInput(e.target.value)}
                    placeholder="Send message..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-800 text-xs outline-none"
                  />
                  <button type="submit" className="p-2 rounded-xl bg-indigo-600">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="p-3 space-y-2">
                <div className="p-2.5 rounded-xl bg-slate-800 flex items-center gap-2.5 text-xs font-bold">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={user.avatar} alt={displayName} className="w-8 h-8 rounded-full object-cover" />
                  <span>{displayName} (You)</span>
                </div>
                {MOCK_PEERS.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl bg-slate-800/60 flex items-center gap-2.5 text-xs font-bold"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-full object-cover" />
                    <span>{p.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="px-4 py-3.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button
          onClick={() => setMicOn((v) => !v)}
          className={`p-3 rounded-2xl transition-colors ${
            micOn ? 'bg-slate-800 hover:bg-slate-700' : 'bg-rose-600 hover:bg-rose-700'
          }`}
          title="Toggle Mic"
        >
          {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        <button
          onClick={() => setCamOn((v) => !v)}
          className={`p-3 rounded-2xl transition-colors ${
            camOn ? 'bg-slate-800 hover:bg-slate-700' : 'bg-rose-600 hover:bg-rose-700'
          }`}
          title="Toggle Camera"
        >
          {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        <button
          onClick={toggleScreenShare}
          className={`p-3 rounded-2xl transition-colors ${
            screenSharing ? 'bg-indigo-600' : 'bg-slate-800 hover:bg-slate-700'
          }`}
          title="Share Screen"
        >
          <MonitorUp className="w-5 h-5" />
        </button>

        <button
          onClick={() => setHandRaised((v) => !v)}
          className={`p-3 rounded-2xl transition-colors ${
            handRaised ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700'
          }`}
          title="Raise Hand"
        >
          <Hand className="w-5 h-5" />
        </button>

        <button
          onClick={() => triggerReaction('🔥')}
          className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 transition-colors"
          title="Send Reaction"
        >
          <Smile className="w-5 h-5" />
        </button>

        <button
          onClick={() => setSidePanel((p) => (p === 'chat' ? 'none' : 'chat'))}
          className={`p-3 rounded-2xl transition-colors ${
            sidePanel === 'chat' ? 'bg-indigo-600' : 'bg-slate-800 hover:bg-slate-700'
          }`}
          title="In-Call Chat"
        >
          <MessageSquare className="w-5 h-5" />
        </button>

        <button
          onClick={() => setSidePanel((p) => (p === 'people' ? 'none' : 'people'))}
          className={`p-3 rounded-2xl transition-colors ${
            sidePanel === 'people' ? 'bg-indigo-600' : 'bg-slate-800 hover:bg-slate-700'
          }`}
          title="Participants"
        >
          <Users className="w-5 h-5" />
        </button>

        <button
          onClick={() => {
            stopAllMedia();
            setStage('lobby');
            addToast('Left ZatMeet video call', 'info');
          }}
          className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 font-bold text-sm inline-flex items-center gap-2 ml-2"
        >
          <PhoneOff className="w-4 h-4" />
          <span>Leave</span>
        </button>
      </div>
    </div>
  );
};
