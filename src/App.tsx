import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { Camera, Search, Plus, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Contact } from './types';
import { ContactCard } from './components/ContactCard';
import { ContactForm } from './components/ContactForm';
import { DrivePicker } from './components/DrivePicker';
import { initAuth, googleSignIn, logout, auth } from './lib/auth';
import { subscribeToContacts, saveContact, deleteContact } from './lib/db';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'list' | 'add' | 'edit'>('list');
  const [selectedContact, setSelectedContact] = useState<Partial<Contact> | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const cleanupAuth = initAuth(
      () => {
        setNeedsAuth(false);
        setIsAuthenticated(true);
      },
      () => {
        setNeedsAuth(true);
        setIsAuthenticated(false);
      }
    );
    return () => cleanupAuth();
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};
    if (isAuthenticated) {
      unsubscribe = subscribeToContacts(setContacts);
    } else {
      setContacts([]);
    }
    return () => unsubscribe();
  }, [isAuthenticated]);

  const processImage = async (file: File) => {
    if (!isAuthenticated) {
      alert("ログインしてください。");
      return;
    }
    setIsExtracting(true);
    setView('add');
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Str = reader.result as string;
        const response = await fetch('/api/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64Str }),
        });
        
        if (!response.ok) throw new Error('情報の抽出に失敗しました。');
        
        const extractedData = await response.json();
        setSelectedContact(extractedData);
        setIsExtracting(false);
      };
    } catch (error) {
      alert('エラーが発生しました。もう一度お試しください。');
      setIsExtracting(false);
      setView('list');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) processImage(e.target.files[0]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleSaveContact = async (data: Omit<Contact, 'id' | 'createdAt' | 'userId'>) => {
    try {
      if (view === 'add') {
        await saveContact({ ...data, createdAt: Date.now() });
      } else if (view === 'edit' && selectedContact?.id) {
        await saveContact({ ...data, createdAt: selectedContact.createdAt || Date.now() }, selectedContact.id);
      }
      setView('list');
      setSelectedContact(null);
    } catch (err) {
      console.error(err);
      alert('保存に失敗しました。');
    }
  };

  const handleDeleteContact = async () => {
    if (selectedContact?.id && window.confirm('この連絡先を削除しますか？')) {
      try {
        await deleteContact(selectedContact.id);
        setView('list');
        setSelectedContact(null);
      } catch (err) {
        console.error(err);
        alert('削除に失敗しました。');
      }
    }
  };

  const filteredContacts = contacts.filter(c => {
    const s = searchQuery.toLowerCase();
    return (
      (c.name && c.name.toLowerCase().includes(s)) ||
      (c.company && c.company.toLowerCase().includes(s)) ||
      (c.department && c.department.toLowerCase().includes(s)) ||
      (c.phone && c.phone.includes(s))
    );
  });

  const handleLogin = async () => {
    try {
      await googleSignIn();
      setNeedsAuth(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black font-mono selection:bg-black selection:text-white">
      <header className="border-b-2 border-black p-4 md:px-8 flex justify-between items-center sticky top-0 bg-white z-10">
        <h1 className="text-xl font-bold uppercase tracking-tighter cursor-pointer" onClick={() => setView('list')}>MEISHI.</h1>
        <div className="flex gap-2">
          {needsAuth ? (
            <button onClick={handleLogin} className="text-xs font-bold border-2 border-black px-3 py-1 hover:bg-black hover:text-white uppercase transition-colors">
              G LOGIN
            </button>
          ) : (
            <button onClick={logout} className="text-xs font-bold border-2 border-black px-3 py-1 hover:bg-red-600 hover:border-red-600 hover:text-white uppercase transition-colors">
              LOGOUT
            </button>
          )}
          {view === 'list' && (
            <>
              <button onClick={() => cameraInputRef.current?.click()} className="text-xs font-bold border-2 border-black px-3 py-1 hover:bg-black hover:text-white flex items-center transition-colors">
                <Camera className="w-4 h-4" />
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="text-xs font-bold border-2 border-black px-3 py-1 bg-black text-white hover:bg-white hover:text-black flex items-center transition-colors">
                <Plus className="w-4 h-4 mr-1" /> ADD
              </button>
            </>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8">
        <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} onChange={handleFileChange} className="hidden" />
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

        {view === 'list' && (
          <div className="space-y-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" />
              <input
                type="text"
                placeholder="SEARCH..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-black focus:outline-none focus:ring-4 focus:ring-black/10 uppercase bg-transparent"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredContacts.map(contact => (
                <ContactCard 
                  key={contact.id} 
                  contact={contact} 
                  onClick={(c) => { setSelectedContact(c); setView('edit'); }} 
                  onOpenPicker={(c) => { setSelectedContact(c); setShowPicker(true); }}
                />
              ))}
            </div>
          </div>
        )}

        {showPicker && (
          <DrivePicker
            onClose={() => { setShowPicker(false); setSelectedContact(null); }}
            onSelect={(file) => {
              alert(`ファイルを選択しました: ${file.name}\n(連絡先: ${selectedContact?.name})`);
              setShowPicker(false);
            }}
          />
        )}

        {view === 'add' && (
          <div className="border-2 border-black p-6 md:p-8">
            {isExtracting ? (
              <div className="py-20 text-center uppercase tracking-widest font-bold flex flex-col items-center">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                READING DATA...
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold uppercase mb-8 border-b-2 border-black pb-2">NEW ENTRY</h2>
                <ContactForm initialData={selectedContact || {}} onSave={handleSaveContact} onCancel={() => { setView('list'); setSelectedContact(null); }} />
              </div>
            )}
          </div>
        )}

        {view === 'edit' && selectedContact && (
          <div className="border-2 border-black p-6 md:p-8 relative">
            <div className="flex justify-between items-end mb-8 border-b-2 border-black pb-2">
              <h2 className="text-2xl font-bold uppercase">EDIT ENTRY</h2>
              <button onClick={handleDeleteContact} className="text-sm font-bold uppercase text-red-600 hover:bg-red-600 hover:text-white px-2 py-1 transition-colors">
                DELETE
              </button>
            </div>
            <ContactForm initialData={selectedContact} onSave={handleSaveContact} onCancel={() => { setView('list'); setSelectedContact(null); }} />
          </div>
        )}
      </main>
    </div>
  );
}

