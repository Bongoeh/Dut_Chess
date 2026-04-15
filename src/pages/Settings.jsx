import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase/config';
import { doc, onSnapshot, updateDoc, setDoc } from 'firebase/firestore';
import { Settings as SettingsIcon, Camera, Save, Globe, User } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState({
    appName: 'DUT Chess Academy',
    logoUrl: '',
    coachBio: '',
    coachPhotoUrl: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'app'), (snap) => {
      if (snap.exists()) {
        setSettings(snap.data());
      }
    });
    return () => unsub();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await setDoc(doc(db, 'settings', 'app'), settings);
      alert('Settings updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Error updating settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">App Settings</h1>
        <p className="text-slate-500">Customize the academy branding and your coach profile.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-8">
        <section className="card">
          <div className="flex items-center gap-2 mb-6 text-dut-teal">
            <Globe className="w-5 h-5" />
            <h2 className="text-xl font-bold text-slate-900">Branding</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Academy Name</label>
              <input
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal"
                value={settings.appName}
                onChange={(e) => setSettings({...settings, appName: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Logo URL</label>
              <input
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal"
                placeholder="https://..."
                value={settings.logoUrl}
                onChange={(e) => setSettings({...settings, logoUrl: e.target.value})}
              />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="flex items-center gap-2 mb-6 text-dut-teal">
            <User className="w-5 h-5" />
            <h2 className="text-xl font-bold text-slate-900">Coach Profile</h2>
          </div>
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-slate-100 rounded-full overflow-hidden border-2 border-slate-200 flex items-center justify-center relative group">
                {settings.coachPhotoUrl ? (
                  <img src={settings.coachPhotoUrl} alt="Coach" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User className="w-10 h-10 text-slate-300" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Photo URL</label>
                <input
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal"
                  placeholder="https://..."
                  value={settings.coachPhotoUrl}
                  onChange={(e) => setSettings({...settings, coachPhotoUrl: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Coach Bio</label>
              <textarea
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal h-32"
                placeholder="Tell your students about your chess journey..."
                value={settings.coachBio}
                onChange={(e) => setSettings({...settings, coachBio: e.target.value})}
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-dut-teal text-white rounded-xl font-bold hover:bg-teal-700 shadow-lg shadow-teal-900/20 flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {loading ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
