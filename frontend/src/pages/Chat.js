import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import api, { assetUrl } from '../api/client';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5001/api').replace(/\/api$/, '');

export default function Chat() {
  const { userId } = useParams();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(userId || null);
  const [messages, setMessages] = useState([]);
  const [other, setOther] = useState(null);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const bottomRef = useRef(null);
  const socketRef = useRef(null);

  const loadConversations = () =>
    api.get('/messages/conversations').then((res) => setConversations(res.data.conversations || []));

  const loadThread = (id) => {
    if (!id) return;
    api.get(`/messages/${id}`).then((res) => {
      setMessages(res.data.messages || []);
      setOther(res.data.other);
    });
  };

  useEffect(() => {
    loadConversations();
    const token = localStorage.getItem('token');
    socketRef.current = io(SOCKET_URL, { auth: { token } });
    socketRef.current.on('message', (msg) => {
      const uid = String(user.id || user._id);
      const otherId = String(msg.sender._id || msg.sender) === uid
        ? String(msg.receiver._id || msg.receiver)
        : String(msg.sender._id || msg.sender);
      if (String(active) === otherId) {
        setMessages((prev) => [...prev, msg]);
      }
      loadConversations();
    });
    return () => socketRef.current?.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (userId) setActive(userId);
  }, [userId]);

  useEffect(() => {
    loadThread(active);
  }, [active]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!active) return toast.error('Select a conversation');
    const fd = new FormData();
    fd.append('receiverId', active);
    fd.append('text', text);
    if (image) fd.append('image', image);
    try {
      const { data } = await api.post('/messages', fd);
      setMessages((prev) => [...prev, data.message]);
      setText('');
      setImage(null);
      loadConversations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Send failed');
    }
  };

  const me = String(user?.id || user?._id);

  return (
    <Layout>
      <h1>Messages</h1>
      <div className="chat-layout">
        <aside className="panel">
          {conversations.length === 0 && <p className="muted">No conversations yet</p>}
          {conversations.map((c) => (
            <div
              key={c.user._id}
              className={`chat-list-item ${String(active) === String(c.user._id) ? 'active' : ''}`}
              onClick={() => setActive(c.user._id)}
              role="button"
              tabIndex={0}
            >
              <strong>{c.user.name}</strong>{' '}
              <span className={`online-dot ${c.user.isOnline ? '' : 'off'}`} />
              <p className="muted" style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
                {c.lastMessage?.text || 'Image'} {c.unread ? `(${c.unread})` : ''}
              </p>
            </div>
          ))}
        </aside>

        <section className="panel">
          {active ? (
            <>
              <div style={{ marginBottom: '0.75rem' }}>
                <strong>{other?.name || 'Chat'}</strong>{' '}
                <span className={`online-dot ${other?.isOnline ? '' : 'off'}`} />
              </div>
              <div className="chat-messages">
                {messages.map((m) => (
                  <div key={m._id} className={`bubble ${String(m.sender?._id || m.sender) === me ? 'mine' : ''}`}>
                    {m.text}
                    {m.image && (
                      <img src={assetUrl(m.image)} alt="" style={{ marginTop: 8, borderRadius: 8, maxHeight: 160 }} />
                    )}
                    <div style={{ fontSize: '0.7rem', opacity: 0.75, marginTop: 4 }}>
                      {m.isRead ? 'Read' : 'Sent'}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={send} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                <input
                  style={{ flex: 1, minWidth: 160 }}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a message…"
                />
                <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
                <button className="btn btn-primary" type="submit">
                  Send
                </button>
              </form>
            </>
          ) : (
            <p className="empty">Select a conversation or message a book owner</p>
          )}
        </section>
      </div>
    </Layout>
  );
}
