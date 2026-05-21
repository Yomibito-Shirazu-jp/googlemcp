import { MouseEvent } from 'react';
import { Phone, Mail, FileText, Calendar, HardDrive, PenBox, MessageSquare, ListTodo, FileSpreadsheet, Presentation, FolderSearch, Users, StickyNote, FormInput } from 'lucide-react';
import { Contact } from '../types';
import { exportToDocs, scheduleMeeting, exportToDrive, createDraftEmail, sendChatNotification, exportToSheets, exportToSlides, createFollowupTask, exportToContacts, createKeepNote, createContactForm } from '../lib/workspace';

interface ContactCardProps {
  key?: string;
  contact: Contact;
  onClick: (contact: Contact) => void;
  onOpenPicker?: (contact: Contact) => void;
}

export function ContactCard({ contact, onClick, onOpenPicker }: ContactCardProps) {
  const handleExport = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const docId = await exportToDocs(contact);
      alert('Google Docsにエクスポートしました！');
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('出力に失敗しました');
    }
  };

  const handleDriveExport = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      await exportToDrive(contact);
      alert('Google Driveにエクスポートしました！');
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('Drive出力に失敗しました');
    }
  };

  const handleDraftEmail = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      await createDraftEmail(contact);
      alert('Gmailの下書きを作成しました！ Draftsフォルダを確認してください。');
      window.open('https://mail.google.com/mail/u/0/#drafts', '_blank');
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert(err.message || 'メール作成に失敗しました');
    }
  };

  const handleChat = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      await sendChatNotification(contact);
      alert('Google Chatに共有しました！');
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert(err.message || 'Chat通知に失敗しました');
    }
  };

  const handleSchedule = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const link = await scheduleMeeting(contact);
      if (link) {
        alert('カレンダーに予定を作成しました！');
        window.open(link, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('予定の作成に失敗しました');
    }
  };

  const handleSheetsExport = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const link = await exportToSheets(contact);
      if (link) {
        alert('Google Sheetsにエクスポートしました！');
        window.open(link, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('Sheetsへの出力に失敗しました');
    }
  };

  const handleSlidesExport = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const link = await exportToSlides(contact);
      if (link) {
        alert('Google Slidesを作成しました！');
        window.open(link, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('Slidesの作成に失敗しました: ' + err.message);
    }
  };

  const handleTasks = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      await createFollowupTask(contact);
      alert('Google Tasksにフォローアップのタスクを作成しました！');
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('タスクの作成に失敗しました: ' + err.message);
    }
  };

  const handleMeet = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const { createMeetSpace } = await import('../lib/workspace');
      const uri = await createMeetSpace();
      if (uri) {
        alert('Google Meetの会議室を作成しました！');
        window.open(uri, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('Meetの作成に失敗しました: ' + err.message);
    }
  };

  const handleContacts = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const link = await exportToContacts(contact);
      if (link) {
        alert('Google Contactsに連絡先を追加しました！');
        window.open(link, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('連絡先の追加に失敗しました: ' + err.message);
    }
  };

  const handleKeep = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const link = await createKeepNote(contact);
      if (link) {
        alert('Google Keepにメモを作成しました！');
        window.open(link, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('メモの作成に失敗しました: ' + err.message);
    }
  };

  const handleForms = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const link = await createContactForm(contact);
      if (link) {
        alert('Google Formsを作成しました！');
        window.open(link, '_blank');
      }
    } catch (err: any) {
      if (err.message === 'Not authenticated') alert('右上のログインボタンから認証してください');
      else alert('フォームの作成に失敗しました: ' + err.message);
    }
  };

  const handlePicker = async (e: MouseEvent) => {
    e.stopPropagation();
    if (onOpenPicker) {
      onOpenPicker(contact);
    }
  };

  return (
    <div 
      onClick={() => onClick(contact)}
      className="bg-white p-6 rounded-none border border-black cursor-pointer hover:bg-slate-50 transition-colors group relative"
    >
      <h3 className="text-2xl font-bold tracking-tight mb-2">{contact.name || '名前なし'}</h3>
      <p className="text-sm font-medium mb-4">{[contact.company, contact.department, contact.title].filter(Boolean).join(' / ')}</p>
      
      <div className="space-y-2 mb-6">
        {contact.phone && (
          <div className="flex items-center text-sm">
            <Phone className="w-4 h-4 mr-3" />
            <a href={`tel:${contact.phone}`} onClick={e => e.stopPropagation()}>{contact.phone}</a>
          </div>
        )}
        {contact.email && (
          <div className="flex items-center text-sm">
            <Mail className="w-4 h-4 mr-3" />
            <a href={`mailto:${contact.email}`} onClick={e => e.stopPropagation()}>{contact.email}</a>
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2 p-4 bg-slate-50 -mx-6 -mb-6 border-t border-black">
        <button onClick={handleExport} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><FileText className="w-3 h-3" /> DOCS</button>
        <button onClick={handleSheetsExport} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><FileSpreadsheet className="w-3 h-3" /> SHEETS</button>
        <button onClick={handleSlidesExport} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><Presentation className="w-3 h-3" /> SLIDES</button>
        <button onClick={handleForms} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><FormInput className="w-3 h-3" /> FORMS</button>
        <button onClick={handleDriveExport} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><HardDrive className="w-3 h-3" /> DRIVE</button>
        <button onClick={handleDraftEmail} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><PenBox className="w-3 h-3" /> GMAIL</button>
        <button onClick={handleChat} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><MessageSquare className="w-3 h-3" /> CHAT</button>
        <button onClick={handleSchedule} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><Calendar className="w-3 h-3" /> CAL</button>
        <button onClick={handleMeet} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5">MEET</button>
        <button onClick={handleTasks} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><ListTodo className="w-3 h-3" /> TASK</button>
        <button onClick={handleContacts} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><Users className="w-3 h-3" /> PEOPLE</button>
        <button onClick={handleKeep} className="border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><StickyNote className="w-3 h-3" /> KEEP</button>
        <button onClick={handlePicker} className="col-span-4 border border-black px-1 py-2 text-[10px] uppercase font-bold hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1.5"><FolderSearch className="w-3 h-3" /> OPEN DRIVE PICKER</button>
      </div>
    </div>
  );
}
