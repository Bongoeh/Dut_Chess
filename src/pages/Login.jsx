import React, { useState } from 'react';
import { auth, db } from '../firebase/config';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, LogIn, UserPlus, Chrome } from 'lucide-react';

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (!data.approved && data.role === 'student') {
          setError('Your account is pending approval from the coach.');
          await auth.signOut();
        } else {
          navigate(data.role === 'coach' ? '/coach' : '/student');
        }
      } else {
        setError('User profile not found.');
      }
    } catch (err) {
      setError('Invalid email or password.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // If it's the coach email, create coach profile
        const isCoachEmail = user.email === 'coach@dut.ac.za' || user.email === 'bongoehn@gmail.com' || user.email === 'thobanisgabuzam@gmail.com';
        const role = isCoachEmail ? 'coach' : 'student';
        const approved = isCoachEmail;

        await setDoc(userDocRef, {
          name: user.displayName || 'Coach',
          email: user.email,
          role: role,
          approved: approved,
          createdAt: serverTimestamp()
        });

        if (!approved) {
          setError('Your student account is pending approval.');
          await auth.signOut();
          return;
        }
        navigate(role === 'coach' ? '/coach' : '/student');
      } else {
        const data = userDoc.data();
        if (!data.approved && data.role === 'student') {
          setError('Your account is pending approval from the coach.');
          await auth.signOut();
        } else {
          navigate(data.role === 'coach' ? '/coach' : '/student');
        }
      }
    } catch (err) {
      setError('Google Sign-in failed.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name,
        email,
        studentNumber,
        role: 'student',
        approved: false,
        createdAt: serverTimestamp()
      });
      setError('Request sent! Please wait for the coach to approve your account.');
      setIsSignup(false);
      await auth.signOut();
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-dut-teal p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">DUT Chess Academy</h1>
          <p className="text-teal-100 mt-2">
            {isSignup ? 'Request to Join' : 'Sign in to your account'}
          </p>
        </div>
        
        <div className="p-8 space-y-6">
          {error && (
            <div className={`p-3 rounded-lg text-sm border ${
              error.includes('Request sent') || error.includes('pending approval') 
                ? 'bg-blue-50 text-blue-600 border-blue-100' 
                : 'bg-red-50 text-red-600 border-red-100'
            }`}>
              {error}
            </div>
          )}
          
          {!isSignup ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
                  placeholder="e.g. coach@dut.ac.za"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-dut-teal text-white rounded-lg font-bold hover:bg-teal-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : <><LogIn className="w-5 h-5" /> Sign In</>}
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-slate-500">Or continue with</span></div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Chrome className="w-5 h-5 text-red-500" />
                Sign in with Google
              </button>

              <p className="text-center text-sm text-slate-600 mt-4">
                New student? <button type="button" onClick={() => setIsSignup(true)} className="text-dut-teal font-bold hover:underline">Request to Join</button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Student Number</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
                  placeholder="21900000"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
                  placeholder="21900000@dut4life.ac.za"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-dut-teal text-white rounded-lg font-bold hover:bg-teal-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Sending Request...' : <><UserPlus className="w-5 h-5" /> Send Request</>}
              </button>
              <p className="text-center text-sm text-slate-600 mt-4">
                Already have an account? <button type="button" onClick={() => setIsSignup(false)} className="text-dut-teal font-bold hover:underline">Sign In</button>
              </p>
            </form>
          )}
        </div>
        
        <div className="p-6 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Durban University of Technology • Chess Academy
          </p>
        </div>
      </div>
    </div>
  );
}
