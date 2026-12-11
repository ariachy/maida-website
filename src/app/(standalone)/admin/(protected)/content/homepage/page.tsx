'use client';

import { useState, useEffect, useCallback } from 'react';
import LanguageTabs from '@/components/admin/LanguageTabs';
import ContentField from '@/components/admin/ContentField';
import RebuildModal from '@/components/admin/RebuildModal';
import HomePhotoField from '@/components/admin/HomePhotoField';
import { HOME_ADMIN_SECTIONS, HOME_DEFAULTS, HOME_PHOTOS, homePhoto } from '@/lib/homeContent';

interface LocaleData {
  [key: string]: any;
}

export default function HomepageEditorPage() {
  const [enData, setEnData] = useState<LocaleData | null>(null);
  const [ptData, setPtData] = useState<LocaleData | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<'en' | 'pt'>('en');
  const [activeSection, setActiveSection] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showRebuildModal, setShowRebuildModal] = useState(false);

  // The sections of the homepage, top to bottom. Texts, standard versions and photos
  // are all described in src/lib/homeContent.ts — add a field there and it appears here.
  const sections = HOME_ADMIN_SECTIONS;

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [enRes, ptRes] = await Promise.all([
          fetch('/api/admin/content/locales/en.json'),
          fetch('/api/admin/content/locales/pt.json'),
        ]);

        if (enRes.ok && ptRes.ok) {
          const enJson = await enRes.json();
          const ptJson = await ptRes.json();
          setEnData(enJson.data);
          setPtData(ptJson.data);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
        showToast('error', 'Failed to load content');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Toast helper
  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  // Save data only (no rebuild)
  const saveData = async (): Promise<boolean> => {
    setSaving(true);
    try {
      const [enRes, ptRes] = await Promise.all([
        fetch('/api/admin/content/locales/en.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: enData }),
        }),
        fetch('/api/admin/content/locales/pt.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: ptData }),
        }),
      ]);

      if (enRes.ok && ptRes.ok) {
        setHasUnsavedChanges(false);
        return true;
      } else {
        showToast('error', 'Failed to save changes');
        return false;
      }
    } catch (error) {
      console.error('Save error:', error);
      showToast('error', 'Failed to save homepage');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Save and trigger rebuild
  const saveAndPublish = async () => {
    const saved = await saveData();
    if (saved) {
      setShowRebuildModal(true);
    }
  };

  // Memoized update function to prevent unnecessary re-renders
  const updateField = useCallback((path: string[], value: string) => {
    const setData = activeLanguage === 'en' ? setEnData : setPtData;

    setData((prev) => {
      if (!prev) return prev;

      const newData = JSON.parse(JSON.stringify(prev));
      let current = newData;

      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) current[path[i]] = {};
        current = current[path[i]];
      }

      current[path[path.length - 1]] = value;
      return newData;
    });

    setHasUnsavedChanges(true);
  }, [activeLanguage]);

  // Helper to get value from nested path
  const getValue = useCallback((path: string[]): string => {
    const data = activeLanguage === 'en' ? enData : ptData;
    if (!data) return '';

    let current: any = data;
    for (const key of path) {
      if (current === undefined || current === null) return '';
      current = current[key];
    }
    return typeof current === 'string' ? current : '';
  }, [activeLanguage, enData, ptData]);

  // What the editor shows for a homepage text: the saved text, or the standard one.
  // touched = the field was edited in this session (so an emptied field stays empty while typing).
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const fieldValue = (section: string, key: string): string => {
    const saved = getValue([section, key]);
    if (saved || touched[`${activeLanguage}.${section}.${key}`]) return saved;
    return HOME_DEFAULTS[activeLanguage]?.[section]?.[key] ?? '';
  };
  const editField = (section: string, key: string, value: string) => {
    setTouched((prev) => ({ ...prev, [`${activeLanguage}.${section}.${key}`]: true }));
    updateField([section, key], value);
  };

  // Photos are the same in both languages, so a change is written to both files.
  const setPhoto = (slot: string, path: string) => {
    for (const setData of [setEnData, setPtData]) {
      setData((prev) => {
        if (!prev) return prev;
        const next = JSON.parse(JSON.stringify(prev));
        if (!next.homePhotos) next.homePhotos = {};
        next.homePhotos[slot] = path;
        return next;
      });
    }
    setHasUnsavedChanges(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C4A484]"></div>
      </div>
    );
  }

  // The saved content could not be read (seen on 11 Dec 2026: a new build was uploaded and
  // the app was not restarted). Show that plainly instead of an editor with empty fields.
  if (!enData || !ptData) {
    return (
      <div className="max-w-xl mx-auto mt-16 bg-white border border-red-200 rounded-lg p-6 text-[#2C2C2C]">
        <h1 className="text-2xl font-serif mb-3">The homepage content could not be loaded</h1>
        <p className="text-[#6B6B6B] mb-3">
          Nothing is lost and nothing can be saved from this screen. This usually happens right
          after a new version of the site was uploaded: restart the app in cPanel (Setup Node.js
          App, Restart), wait a minute, then reload this page.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2.5 bg-[#2C2C2C] text-white rounded-md"
        >
          Reload
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg ${
            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          } text-white`}
        >
          {toast.message}
        </div>
      )}

      {/* Rebuild Modal */}
      <RebuildModal 
        isOpen={showRebuildModal} 
        onClose={() => setShowRebuildModal(false)} 
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-serif text-[#2C2C2C]">Homepage Editor</h1>
          <p className="text-[#6B6B6B] mt-1">Edit the texts and photos of the homepage, section by section</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/${activeLanguage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 border border-[#D4C4B5] rounded-md text-[#6B6B6B] hover:bg-[#F5F1EB] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View Page
          </a>
          
          {/* Save Draft Button */}
          <button
            onClick={saveData}
            disabled={saving || !hasUnsavedChanges}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-md font-medium transition-colors border ${
              hasUnsavedChanges
                ? 'border-[#C4A484] text-[#C4A484] hover:bg-[#C4A484]/10'
                : 'border-[#E5E5E5] text-[#9CA3AF] cursor-not-allowed'
            }`}
          >
            {saving ? 'Saving...' : 'Save Draft'}
          </button>

          {/* Save & Publish Button */}
          <button
            onClick={saveAndPublish}
            disabled={saving || !hasUnsavedChanges}
            className={`relative flex items-center gap-2 px-6 py-2.5 rounded-md font-medium transition-colors ${
              hasUnsavedChanges
                ? 'bg-[#C4A484] hover:bg-[#B8956F] text-white'
                : 'bg-[#E5E5E5] text-[#9CA3AF] cursor-not-allowed'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {saving ? 'Saving...' : 'Save & Publish'}
            {hasUnsavedChanges && !saving && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full" />
            )}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Section Navigation */}
        <div className="w-56 flex-shrink-0">
          <div className="bg-white rounded-lg shadow-sm border border-[#E5E5E5] p-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md transition-colors ${
                  activeSection === section.id
                    ? 'bg-[#C4A484]/10 text-[#C4A484]'
                    : 'text-[#6B6B6B] hover:bg-[#F5F1EB]'
                }`}
              >
                <span className="block text-sm font-medium">{section.label}</span>
                <span className="block text-xs text-[#9CA3AF] mt-0.5">{section.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 bg-white rounded-lg shadow-sm border border-[#E5E5E5]">
          <LanguageTabs activeLanguage={activeLanguage} onLanguageChange={(lang) => setActiveLanguage(lang as 'en' | 'pt')} />

          <div className="p-6">
            {sections
              .filter((section) => section.id === activeSection)
              .map((section) => (
                <div key={section.id}>
                  <div className="mb-6 pb-4 border-b border-[#E5E5E5]">
                    <h2 className="text-lg font-medium text-[#2C2C2C]">{section.label}</h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">{section.intro}</p>
                  </div>

                  {section.fields.map((field) => (
                    <ContentField
                      key={`${activeLanguage}.${field.section}.${field.key}`}
                      label={field.label}
                      description={field.description}
                      value={fieldValue(field.section, field.key)}
                      onChange={(val) => editField(field.section, field.key, val)}
                      multiline={field.multiline}
                    />
                  ))}

                  {section.photos.length > 0 && (
                    <>
                      <div className="mt-8 mb-4 pt-4 border-t border-[#E5E5E5]">
                        <h3 className="text-sm font-medium text-[#2C2C2C]">Photos</h3>
                        <p className="text-xs text-[#9CA3AF] mt-1">
                          Photos are the same in English and Portuguese. A new photo goes live when you press Save &amp; Publish.
                        </p>
                      </div>
                      {section.photos.map((slot) => {
                        const photo = homePhoto(enData, slot);
                        return (
                          <HomePhotoField
                            key={slot}
                            slot={slot}
                            label={HOME_PHOTOS[slot].label}
                            hint={HOME_PHOTOS[slot].hint}
                            current={photo.src}
                            isCustom={!photo.isDefault}
                            onChange={(path) => setPhoto(slot, path)}
                          />
                        );
                      })}
                    </>
                  )}

                  <div className="mt-6 p-4 bg-[#F9F9F9] rounded-lg">
                    <p className="text-sm text-[#6B6B6B]">
                      <strong>Note:</strong> each field shows the text that is on the page now. If you empty a field and save,
                      the standard text comes back. Remember to check the other language tab too.
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
