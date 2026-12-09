'use client';

import { useState, useEffect, useCallback } from 'react';
import LanguageTabs from '@/components/admin/LanguageTabs';
import ContentField from '@/components/admin/ContentField';
import { ToastContainer, useToast } from '@/components/admin/Toast';
import RebuildModal from '@/components/admin/RebuildModal';

interface LocaleData {
  [key: string]: any;
}

export default function StoryEditorPage() {
  const toast = useToast();
  
  const [enData, setEnData] = useState<LocaleData | null>(null);
  const [ptData, setPtData] = useState<LocaleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeLanguage, setActiveLanguage] = useState<'en' | 'pt'>('en');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [activeSection, setActiveSection] = useState('story');
  const [showRebuildModal, setShowRebuildModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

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

  const loadData = async () => {
    setLoading(true);
    try {
      const [enRes, ptRes] = await Promise.all([
        fetch('/api/admin/content/locales/en.json'),
        fetch('/api/admin/content/locales/pt.json'),
      ]);

      if (!enRes.ok || !ptRes.ok) throw new Error('Failed to load data');

      const [enJson, ptJson] = await Promise.all([enRes.json(), ptRes.json()]);
      setEnData(enJson.data);
      setPtData(ptJson.data);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Failed to load story data');
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (): Promise<boolean> => {
    if (!enData || !ptData) return false;

    setSaving(true);
    try {
      const results = await Promise.all([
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

      if (!results.every((r) => r.ok)) throw new Error('Failed to save');

      setHasUnsavedChanges(false);
      return true;
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save story page');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveAndPublish = async () => {
    const saved = await saveData();
    if (saved) {
      setShowRebuildModal(true);
    }
  };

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

  const createOnChange = useCallback((path: string[]) => {
    return (value: string) => updateField(path, value);
  }, [updateField]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C4A484]" />
      </div>
    );
  }

  if (!enData || !ptData) {
    return (
      <div className="text-center py-12">
        <p className="text-[#6B6B6B]">Failed to load data</p>
        <button onClick={loadData} className="mt-4 px-4 py-2 bg-[#C4A484] text-white rounded-md">
          Retry
        </button>
      </div>
    );
  }

  const sections = [
    { id: 'story', label: 'Introduction', description: 'Opening section with your concept' },
    { id: 'about', label: 'Our Journey', description: 'From Beirut to Lisboa + Founders' },
  ];

  return (
    <div>
      {/* Rebuild Modal */}
      <RebuildModal 
        isOpen={showRebuildModal} 
        onClose={() => setShowRebuildModal(false)} 
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-serif text-[#2C2C2C]">Story Page Editor</h1>
          <p className="text-[#6B6B6B] mt-1">Edit the About/Story page content</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/${activeLanguage}/story`}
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

      {/* Language Tabs */}
      <div className="mb-6">
        <LanguageTabs
          activeLanguage={activeLanguage}
          onLanguageChange={(lang) => setActiveLanguage(lang as 'en' | 'pt')}
        />
      </div>

      {/* Section Navigation */}
      <div className="flex gap-2 mb-6">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeSection === section.id
                ? 'bg-[#C4A484] text-white'
                : 'bg-white text-[#6B6B6B] hover:bg-[#F5F1EB]'
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-lg shadow-sm border border-[#E5E5E5]">
        <div className="p-6">
          {/* STORY / INTRODUCTION SECTION */}
          {activeSection === 'story' && (
            <>
              <div className="mb-6 pb-4 border-b border-[#E5E5E5]">
                <h2 className="text-lg font-medium text-[#2C2C2C]">Introduction Section</h2>
                <p className="text-sm text-[#6B6B6B] mt-1">The opening story section on the homepage and story page</p>
              </div>

              <ContentField 
                label="Section Label" 
                description="Small hashtag or label above the title"
                value={getValue(['story', 'label'])}
                onChange={createOnChange(['story', 'label'])}
                placeholder="#FromOurRoots"
              />

              <div className="grid grid-cols-2 gap-4">
                <ContentField 
                  label="Title (regular part)" 
                  description="Normal text part of title"
                  value={getValue(['story', 'title'])}
                  onChange={createOnChange(['story', 'title'])}
                  placeholder="Where every meal is"
                />
                <ContentField 
                  label="Title (highlighted part)" 
                  description="Emphasized part in accent color"
                  value={getValue(['story', 'titleHighlight'])}
                  onChange={createOnChange(['story', 'titleHighlight'])}
                  placeholder="an invitation"
                />
              </div>

              <ContentField 
                label="First Paragraph" 
                description="Opening statement about Maída"
                value={getValue(['story', 'text1'])}
                onChange={createOnChange(['story', 'text1'])}
                multiline
                placeholder="Maída is more than a restaurant..."
                required
              />

              <ContentField 
                label="Second Paragraph" 
                description="Explanation of the name and concept"
                value={getValue(['story', 'text2'])}
                onChange={createOnChange(['story', 'text2'])}
                multiline
                placeholder="The word مائدة (ma'ida) means..."
                required
              />

              <ContentField 
                label="Button Text" 
                description="Call-to-action (if used)"
                value={getValue(['story', 'cta'])}
                onChange={createOnChange(['story', 'cta'])}
                placeholder="Read Our Story"
              />

              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium text-[#2C2C2C] mb-3">Arabic Word Feature</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ContentField 
                  label="Arabic Word" 
                  description="The Arabic word displayed"
                  value={getValue(['story', 'arabicWord'])}
                  onChange={createOnChange(['story', 'arabicWord'])}
                  placeholder="مائدة"
                />
                <ContentField 
                  label="Arabic Meaning" 
                  description="Translation of the Arabic word"
                  value={getValue(['story', 'arabicMeaning'])}
                  onChange={createOnChange(['story', 'arabicMeaning'])}
                  placeholder="The Gathering Table"
                />
              </div>
            </>
          )}

          {/* ABOUT / JOURNEY SECTION */}
          {activeSection === 'about' && (
            <>
              <div className="mb-6 pb-4 border-b border-[#E5E5E5]">
                <h2 className="text-lg font-medium text-[#2C2C2C]">Our Journey - From Beirut to Lisboa</h2>
                <p className="text-sm text-[#6B6B6B] mt-1">The story of how Maída came to be</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <ContentField 
                  label="Headline Word 1" 
                  description="First word"
                  value={getValue(['about', 'rootsHeadline1'])}
                  onChange={createOnChange(['about', 'rootsHeadline1'])}
                  placeholder="FROM"
                />
                <ContentField 
                  label="Headline Word 2" 
                  description="Second word"
                  value={getValue(['about', 'rootsHeadline2'])}
                  onChange={createOnChange(['about', 'rootsHeadline2'])}
                  placeholder="BEIRUT TO"
                />
                <ContentField 
                  label="Headline Word 3" 
                  description="Third word"
                  value={getValue(['about', 'rootsHeadline3'])}
                  onChange={createOnChange(['about', 'rootsHeadline3'])}
                  placeholder="LISBOA"
                />
              </div>

              <ContentField 
                label="Journey Text - Paragraph 1" 
                description="About Lebanese dining culture"
                value={getValue(['about', 'rootsText1'])}
                onChange={createOnChange(['about', 'rootsText1'])}
                multiline
                placeholder="In Lebanon, meals are never rushed..."
                required
              />

              <ContentField 
                label="Journey Text - Paragraph 2" 
                description="Discovery of Portuguese similarity"
                value={getValue(['about', 'rootsText2'])}
                onChange={createOnChange(['about', 'rootsText2'])}
                multiline
                placeholder="When we arrived in Lisbon..."
                required
              />

              <ContentField 
                label="Journey Text - Paragraph 3" 
                description="What Maída represents"
                value={getValue(['about', 'rootsText3'])}
                onChange={createOnChange(['about', 'rootsText3'])}
                multiline
                placeholder="That's how two worlds became one..."
                required
              />

              <div className="mt-6 mb-4 pt-4 border-t border-[#E5E5E5]">
                <h3 className="text-sm font-medium text-[#2C2C2C] mb-3">SAJ Section</h3>
                <p className="text-sm text-[#6B6B6B] -mt-2">
                  The bread section on the Story page (maida.pt/story/#saj). It replaced the old
                  &quot;What is SAJ?&quot; page. Leave a field empty to use the built-in text.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <ContentField
                  label="Small Label"
                  description="Above the title"
                  value={getValue(['about', 'sajLabel'])}
                  onChange={createOnChange(['about', 'sajLabel'])}
                  placeholder="Our bread"
                />
                <ContentField
                  label="Title (regular part)"
                  description="First part"
                  value={getValue(['about', 'sajTitle'])}
                  onChange={createOnChange(['about', 'sajTitle'])}
                  placeholder="SAJ,"
                />
                <ContentField
                  label="Title (highlighted part)"
                  description="Italic, in red"
                  value={getValue(['about', 'sajHighlight'])}
                  onChange={createOnChange(['about', 'sajHighlight'])}
                  placeholder="baked in-house"
                />
              </div>

              <ContentField
                label="SAJ Text - Paragraph 1"
                description="What saj is"
                value={getValue(['about', 'sajText1'])}
                onChange={createOnChange(['about', 'sajText1'])}
                multiline
                placeholder="Saj is a traditional Lebanese flatbread..."
              />

              <ContentField
                label="SAJ Text - Paragraph 2"
                description="How it is served at Maída"
                value={getValue(['about', 'sajText2'])}
                onChange={createOnChange(['about', 'sajText2'])}
                multiline
                placeholder="At Maída we bake our saj fresh every day..."
              />

              <div className="mt-6 mb-4 pt-4 border-t border-[#E5E5E5]">
                <h3 className="text-sm font-medium text-[#2C2C2C] mb-3">Founders Section</h3>
              </div>

              <ContentField 
                label="Section Label" 
                description="Label above founders names"
                value={getValue(['about', 'foundersLabel'])}
                onChange={createOnChange(['about', 'foundersLabel'])}
                placeholder="Who we are"
              />

              <div className="grid grid-cols-2 gap-4">
                <ContentField 
                  label="Founders Headline 1" 
                  description="First part of names"
                  value={getValue(['about', 'foundersHeadline1'])}
                  onChange={createOnChange(['about', 'foundersHeadline1'])}
                  placeholder="ANNA &"
                />
                <ContentField 
                  label="Founders Headline 2" 
                  description="Second part"
                  value={getValue(['about', 'foundersHeadline2'])}
                  onChange={createOnChange(['about', 'foundersHeadline2'])}
                  placeholder="ANTHONY"
                />
              </div>

              <ContentField 
                label="About Anna" 
                description="Description of Anna"
                value={getValue(['about', 'foundersAnna'])}
                onChange={createOnChange(['about', 'foundersAnna'])}
                multiline
                placeholder="is a culinary and animation director by heart..."
                required
              />

              <ContentField 
                label="About Anthony" 
                description="Description of Anthony"
                value={getValue(['about', 'foundersAnthony'])}
                onChange={createOnChange(['about', 'foundersAnthony'])}
                multiline
                placeholder="is an electrical engineer and consultant by trade..."
                required
              />

              <ContentField 
                label="Their Story" 
                description="How they started Maída"
                value={getValue(['about', 'foundersStory'])}
                onChange={createOnChange(['about', 'foundersStory'])}
                multiline
                placeholder="After opening The Happy Salad..."
                required
              />

              <ContentField 
                label="Today" 
                description="Where they are now"
                value={getValue(['about', 'foundersToday'])}
                onChange={createOnChange(['about', 'foundersToday'])}
                multiline
                placeholder="Today, you'll find them where they belong..."
                required
              />

              <div className="mt-6 mb-4 pt-4 border-t border-[#E5E5E5]">
                <h3 className="text-sm font-medium text-[#2C2C2C] mb-3">Final Call-to-Action</h3>
              </div>

              <ContentField 
                label="CTA Title" 
                description="Main call-to-action text"
                value={getValue(['about', 'ctaTitle'])}
                onChange={createOnChange(['about', 'ctaTitle'])}
                placeholder="Find your place at the table"
              />

              <div className="grid grid-cols-2 gap-4">
                <ContentField 
                  label="Hashtag" 
                  description="Branded hashtag"
                  value={getValue(['about', 'ctaHashtag'])}
                  onChange={createOnChange(['about', 'ctaHashtag'])}
                  placeholder="#MeetMeAtMaída"
                />
                <ContentField 
                  label="Button Text" 
                  description="Reservation button"
                  value={getValue(['about', 'ctaButton'])}
                  onChange={createOnChange(['about', 'ctaButton'])}
                  placeholder="Book a table"
                />
              </div>
            </>
          )}
        </div>
      </div>

      <ToastContainer toasts={toast.toasts} onClose={toast.removeToast} />
    </div>
  );
}
