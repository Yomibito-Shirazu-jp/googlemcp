import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Contact } from '../types';

interface ContactFormProps {
  initialData: Partial<Contact>;
  onSave: (contact: Omit<Contact, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export function ContactForm({ initialData, onSave, onCancel }: ContactFormProps) {
  const [formData, setFormData] = useState<Partial<Contact>>(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(formData as Omit<Contact, 'id' | 'createdAt'>);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-widest block">氏名</label>
          <input
            type="text"
            name="name"
            value={formData.name || ''}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="山田 太郎"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-widest block">会社名</label>
          <input
            type="text"
            name="company"
            value={formData.company || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="株式会社〇〇"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-widest block">部署</label>
          <input
            type="text"
            name="department"
            value={formData.department || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="営業部"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-widest block">役職</label>
          <input
            type="text"
            name="title"
            value={formData.title || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="部長"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-widest block">メールアドレス</label>
          <input
            type="email"
            name="email"
            value={formData.email || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="taro@example.com"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-widest block">電話番号</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="03-1234-5678"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold uppercase tracking-widest block">住所</label>
          <input
            type="text"
            name="address"
            value={formData.address || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="東京都渋谷区..."
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold uppercase tracking-widest block">ウェブサイト</label>
          <input
            type="url"
            name="website"
            value={formData.website || ''}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-black bg-white focus:outline-none focus:ring-4 focus:ring-black/10 transition-all font-sans"
            placeholder="https://example.com"
          />
        </div>
      </div>
      <div className="flex gap-4 pt-8">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-5 py-3 text-sm font-bold tracking-widest border-2 border-black uppercase text-black hover:bg-black hover:text-white transition-colors"
        >
          CANCEL
        </button>
        <button
          type="submit"
          className="flex-1 px-5 py-3 text-sm font-bold tracking-widest border-2 border-black uppercase bg-black text-white hover:bg-white hover:text-black transition-colors"
        >
          SAVE
        </button>
      </div>
    </form>
  );
}
