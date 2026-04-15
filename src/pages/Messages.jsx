import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { collection, query, onSnapshot, addDoc, serverTimestamp, orderBy, where } from 'firebase/firestore';
import { Send, User, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

export default function Messages() {
  const { user, role, isAdmin } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const [coach, setCoach] = useState(null);

  // If coach, get all students. If student, get the coach.
  useEffect(() => {
    if (isAdmin) {
      const q = query(collection(db, 'users'), where('role', '==', 'student'));
      const unsub = onSnapshot(q, (snap) => {
        setConversations(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return () => unsub();
    } else {
      const q = query(collection(db, 'users'), where('role', '==', 'coach'));
      const unsub = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          setCoach({ id: snap.docs[0].id, ...snap.docs[0].data() });
        }
      });
      return () => unsub();
    }
  }, [isAdmin]);

  // Load messages for selected conversation
  useEffect(() => {
    const q = query(
      collection(db, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const allMsgs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      if (isAdmin) {
        if (selectedStudent) {
          setMessages(allMsgs.filter(m => 
            (m.senderId === selectedStudent.id && m.receiverId === user.uid) ||
            (m.senderId === user.uid && m.receiverId === selectedStudent.id)
          ));
        } else {
          setMessages([]);
        }
      } else {
        // Student sees messages where they are either sender or receiver
        setMessages(allMsgs.filter(m => 
          m.senderId === user.uid || m.receiverId === user.uid
        ));
      }
    });
    
    return () => unsub();
  }, [selectedStudent, user, isAdmin]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    let targetReceiverId = null;
    if (isAdmin) {
      if (!selectedStudent) return;
      targetReceiverId = selectedStudent.id;
    } else {
      if (!coach) {
        // Fallback if coach doc not found yet, but should be found
        targetReceiverId = 'coach'; 
      } else {
        targetReceiverId = coach.id;
      }
    }
    
    await addDoc(collection(db, 'messages'), {
      senderId: user.uid,
      receiverId: targetReceiverId,
      content: newMessage,
      timestamp: serverTimestamp(),
      read: false
    });
    setNewMessage('');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-120px)] flex flex-col">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Messages</h1>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {isAdmin && (
          <div className="w-80 card p-0 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h2 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Students</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.map(student => (
                <button
                  key={student.id}
                  onClick={() => setSelectedStudent(student)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors border-b border-slate-50 ${
                    selectedStudent?.id === student.id ? 'bg-teal-50 border-l-4 border-l-dut-teal' : ''
                  }`}
                >
                  <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold">
                    {student.name[0]}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-900 text-sm">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.studentNumber}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 card p-0 flex flex-col overflow-hidden">
          {!isAdmin || selectedStudent ? (
            <>
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                <div className="w-8 h-8 bg-dut-teal rounded-full flex items-center justify-center text-white">
                  <User className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-slate-900">
                  {isAdmin ? selectedStudent.name : 'Coach Discussion'}
                </h2>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                {messages.map(msg => (
                  <div 
                    key={msg.id}
                    className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${
                      msg.senderId === user.uid 
                        ? 'bg-dut-teal text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                    }`}>
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-[10px] mt-2 opacity-60 ${msg.senderId === user.uid ? 'text-right' : 'text-left'}`}>
                        {msg.timestamp?.toDate() ? format(msg.timestamp.toDate(), 'HH:mm • MMM d') : 'Sending...'}
                      </p>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <MessageSquare className="w-12 h-12 mb-2 opacity-20" />
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  placeholder={!isAdmin && !coach ? "Loading coach info..." : "Type your message..."}
                  disabled={!isAdmin && !coach}
                  className="flex-1 px-4 py-2 bg-slate-100 border-none rounded-full outline-none focus:ring-2 focus:ring-dut-teal disabled:opacity-50"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button 
                  type="submit" 
                  disabled={(!isAdmin && !coach) || (isAdmin && !selectedStudent)}
                  className="w-10 h-10 bg-dut-teal text-white rounded-full flex items-center justify-center hover:bg-teal-700 transition-all disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
              <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Select a student to view messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
