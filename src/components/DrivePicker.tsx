import { useState, useEffect } from 'react';
import { getAccessToken } from '../lib/auth';
import { Folder, File, X, Loader2 } from 'lucide-react';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
}

export function DrivePicker({ onClose, onSelect }: { onClose: () => void, onSelect: (file: DriveFile) => void }) {
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const token = await getAccessToken();
        if (!token) throw new Error('Not authenticated');

        const res = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=20&q=trashed=false&fields=files(id,name,mimeType)&orderBy=modifiedTime desc', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch files');
        const data = await res.json();
        setFiles(data.files || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFiles();
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white border-2 border-black p-4 w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 border-b-2 border-black pb-2">
          <h2 className="font-bold uppercase tracking-tighter">SELECT FILE</h2>
          <button onClick={onClose} className="hover:bg-black hover:text-white transition-colors p-1"><X className="w-4 h-4" /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto min-h-[300px]">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : files.length > 0 ? (
            <div className="space-y-2">
              {files.map(file => (
                <button
                  key={file.id}
                  onClick={() => onSelect(file)}
                  className="w-full text-left p-2 border border-black hover:bg-black hover:text-white transition-colors flex items-center gap-2 text-sm"
                >
                  {file.mimeType === 'application/vnd.google-apps.folder' ? <Folder className="w-4 h-4" /> : <File className="w-4 h-4" />}
                  <span className="truncate">{file.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-sm">NO FILES FOUND</div>
          )}
        </div>
      </div>
    </div>
  );
}
