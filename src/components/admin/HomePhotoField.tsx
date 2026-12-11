'use client';

import { useRef, useState } from 'react';

interface HomePhotoFieldProps {
  slot: string;
  label: string;
  hint: string;
  /** The photo showing now (the chosen one, or the standard one) */
  current: string;
  /** True when a photo was chosen in the admin (so "Back to the standard photo" makes sense) */
  isCustom: boolean;
  /** Called with the new path after an upload, or '' to go back to the standard photo */
  onChange: (path: string) => void;
}

/**
 * One homepage photo in the admin editor: shows the current photo, lets the owner
 * upload a new one, or go back to the standard one. The change goes live with
 * "Save & Publish", like the texts.
 */
export default function HomePhotoField({ slot, label, hint, current, isCustom, onChange }: HomePhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('slot', slot);
      const res = await fetch('/api/admin/homepage-photo', { method: 'POST', body: formData });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error || 'The photo could not be uploaded. Please try again.');
        return;
      }
      onChange(data.path);
    } catch {
      setError('The photo could not be uploaded. Please check your connection and try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="mb-5 flex gap-4 items-start p-3 border border-[#E5E5E5] rounded-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={current} alt="" className="w-28 h-28 flex-none object-cover rounded-md bg-[#F5F1EB]" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[#2C2C2C]">{label}</p>
        <p className="text-xs text-[#9CA3AF] mt-1">{hint}</p>
        <p className="text-xs text-[#6B6B6B] mt-1">{isCustom ? 'Showing: your uploaded photo' : 'Showing: the standard photo'}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="px-3 py-1.5 bg-[#C4A484] hover:bg-[#B8956F] text-white rounded-md text-sm font-medium transition-colors disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload a new photo'}
          </button>
          {isCustom && (
            <button
              type="button"
              onClick={() => onChange('')}
              disabled={uploading}
              className="text-sm text-[#6B6B6B] underline hover:text-[#2C2C2C]"
            >
              Back to the standard photo
            </button>
          )}
        </div>
        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      </div>
    </div>
  );
}
