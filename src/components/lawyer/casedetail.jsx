import { useState, useEffect, useRef } from 'react';
import { api }                         from '../../services/api.js';
import { useApp }                      from '../context/appcontext.jsx';

export default function LawyerCaseDetail({ caseId, onBack }) {
  const { updateCaseStatus, uploadDocument, createMatter, transitionMatter, loading } = useApp();

  const [caseData,   setCaseData]   = useState(null);
  const [matters,    setMatters]    = useState([]);
  const [fetching,   setFetching]   = useState(true);
  const [error,      setError]      = useState('');
  const [uploading,  setUploading]  = useState(false);
  const [uploadMsg,  setUploadMsg]  = useState('');

  // Update case form
  const [newStatus,   setNewStatus]   = useState('');
  const [lawyerNote,  setLawyerNote]  = useState('');
  const [nextHearing, setNextHearing] = useState('');
  const [updating,    setUpdating]    = useState(false);
  const [updateMsg,   setUpdateMsg]   = useState('');

  // Matter form
  const [matterOpen,     setMatterOpen]     = useState(false);
  const [matterTitle,    setMatterTitle]    = useState('');
  const [matterDesc,     setMatterDesc]     = useState('');
  const [matterPriority, setMatterPriority] = useState('medium');
  const [matterMsg,      setMatterMsg]      = useState('');
  const [submitting,     setSubmitting]     = useState(false);

  // Matter transition
  const [transitioningId,  setTransitioningId]  = useState(null);
  const [transitionStatus, setTransitionStatus] = useState('');
  const [transitionReason, setTransitionReason] = useState('');
  const [transitionError,  setTransitionError]  = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (caseId) { fetchCase(); fetchMatters(); }
  }, [caseId]);

  async function fetchCase() {
    setFetching(true);
    try {
      const res = await api.getCaseById(caseId);
      const c   = res.data.case;
      setCaseData(c);
      setNewStatus(c.status);
      setLawyerNote(c.lawyerNote || '');
      setNextHearing(c.nextHearing || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setFetching(false);
    }
  }

  async function fetchMatters() {
    try {
      const res = await api.getMatters(caseId);
      setMatters(res.data.matters || []);
    } catch (err) {
      console.error('Matters error:', err.message);
    }
  }

  async function handleCaseUpdate(e) {
    e.preventDefault();
    setUpdating(true);
    setUpdateMsg('');
    const result = await updateCaseStatus(caseId, {
      status: newStatus, lawyerNote, nextHearing: nextHearing || null,
    });
    if (result.success) { setCaseData(result.case); setUpdateMsg('Updated successfully'); }
    else                { setUpdateMsg(`Error: ${result.message}`); }
    setUpdating(false);
  }

  async function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    if (file.size > 10 * 1024 * 1024) { setUploadMsg('File too large (max 10MB)'); return; }
    setUploading(true);
    setUploadMsg('Uploading...');
    const result = await uploadDocument(caseId, file);
    setUploading(false);
    if (result.success) {
      setUploadMsg(`✅ "${file.name}" uploaded`);
      fetchCase();
      setTimeout(() => setUploadMsg(''), 4000);
    } else {
      setUploadMsg(`❌ ${result.message}`);
    }
  }

  // Download a document to device
  async function handleDownload(filename) {
    try {
      const token = localStorage.getItem('democase_token');
      const BASE  = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001';

      const response = await fetch(
        `${BASE}/api/cases/${caseId}/documents/${encodeURIComponent(filename)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error('Download failed');

      const blob      = await response.blob();
      const url       = window.URL.createObjectURL(blob);
      const a         = document.createElement('a');
      a.href          = url;
      a.download      = filename.replace(/^[A-Z0-9-]+_\d+_/, '') || filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

    } catch (err) {
      alert('Could not download file. Please try again.');
    }
  }

  async function handleAddMatter(e) {
    e.preventDefault();
    if (!matterTitle.trim()) return;
    setSubmitting(true);
    setMatterMsg('');
    const result = await createMatter(caseId, {
      title:       matterTitle.trim(),
      description: matterDesc.trim() || undefined,
      priority:    matterPriority,
    });
    if (result.success) {
      setMatters(prev => [...prev, result.matter]);
      setMatterTitle(''); setMatterDesc(''); setMatterPriority('medium');
      setMatterOpen(false);
      setMatterMsg('Matter added');
      setTimeout(() => setMatterMsg(''), 3000);
    } else {
      setMatterMsg(`Error: ${result.message}`);
    }
    setSubmitting(false);
  }

  async function handleTransition(matterId) {
    if (!transitionStatus) return;
    setTransitionError('');
    const result = await transitionMatter(matterId, transitionStatus, transitionReason);
    if (result.success) {
      setMatters(prev => prev.map(m => m.id === matterId ? result.matter : m));
      setTransitioningId(null);
      setTransitionStatus('');
      setTransitionReason('');
    } else {
      setTransitionError(result.message);
    }
  }

  if (fetching) return <p className="p-6 text-stone-400 text-sm">Loading case...</p>;
  if (error)    return (
    <div className="p-6">
      <p className="text-red-600 text-sm mb-3">{error}</p>
      <button onClick={onBack} className="text-sm text-stone-500">← Back</button>
    </div>
  );
  if (!caseData) return null;

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div>
        <button onClick={onBack} className="text-sm text-stone-500 hover:text-stone-700 mb-3 block">
          ← Back to cases
        </button>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-stone-400 mb-1">{caseData.id}</p>
            <h1 className="text-2xl font-serif font-medium text-stone-800">{caseData.title}</h1>
            <p className="text-sm text-stone-500 mt-1">{caseData.category} · Client: {caseData.clientName}</p>
          </div>
          <StatusBadge status={caseData.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* MAIN (2 cols) */}
        <div className="lg:col-span-2 space-y-5">

          {/* Description */}
          <Card title="Description "className = "text-2xl fond-bold text-stone-600">
            <p className="text-sm text-stone-600 leading-relaxed">{caseData.description}</p>
          </Card>

          {/* Timeline */}
          <Card title="Timeline">
            {!caseData.timeline?.length ? (
              <p className="text-xs text-stone-400">No events</p>
            ) : (
              <div className="space-y-3">
                {caseData.timeline.map((ev, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-stone-400 mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm text-stone-700">{ev.event}</p>
                      <p className="text-xs text-stone-400 mt-0.5">{ev.date} · by {ev.by}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/*MATTERS — visible to lawyer*/}
          <Card title={`Matters (${matters.length})`}>
            {matters.length === 0 ? (
              <p className="text-xs text-stone-400 mb-3">
                No matters yet. Client or you can add matters below.
              </p>
            ) : (
              <div className="space-y-3 mb-3">
                {matters.map(m => (
                  <div key={m.id} className="border border-stone-200 rounded-xl p-4 bg-white">

                    {/* Matter header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-sm font-medium text-stone-800">{m.title}</p>
                        {m.description && (
                          <p className="text-xs text-stone-500 mt-0.5">{m.description}</p>
                        )}
                      </div>
                      <MatterBadge status={m.status} />
                    </div>

                    <div className="flex gap-3 text-xs text-stone-400 mb-2">
                      <span>Priority: {m.priority}</span>
                      {m.dueDate && <span>Due: {m.dueDate}</span>}
                    </div>
                    
                  </div>
                ))}
              </div>
            )}

            {/* Success msg */}
            {matterMsg && (
              <p className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg mb-3">{matterMsg}</p>
            )}

            {/* Add matter form */}
            {!matterOpen ? (
              <button
                onClick={() => setMatterOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-stone-200 rounded-xl text-sm text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-colors"
              >
                <span className="text-lg font-light">+</span> Add a Matter
              </button>
            ) : (
              <form onSubmit={handleAddMatter} className="border border-stone-200 rounded-xl p-4 bg-stone-50 space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-stone-700">New Matter</p>
                  <button type="button" onClick={() => setMatterOpen(false)} className="text-stone-400 hover:text-stone-600 text-xl">×</button>
                </div>
                <input
                  type="text" value={matterTitle} onChange={e => setMatterTitle(e.target.value)}
                  placeholder="Title *" required minLength={3}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none"
                />
                <textarea
                  value={matterDesc} onChange={e => setMatterDesc(e.target.value)}
                  placeholder="Description (optional)" rows={2}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none resize-none"
                />
                <select value={matterPriority} onChange={e => setMatterPriority(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm bg-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <div className="flex gap-2">
                  <button type="submit" disabled={submitting}
                    className="flex-1 bg-stone-800 text-white text-sm py-2 rounded-lg disabled:opacity-50 hover:bg-stone-700"
                  >
                    {submitting ? 'Adding...' : 'Add Matter'}
                  </button>
                  <button type="button" onClick={() => setMatterOpen(false)}
                    className="px-3 py-2 border border-stone-200 rounded-lg text-sm text-stone-500"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </Card>
        </div>

        {/* SIDEBAR (1 col) */}
        <div className="space-y-5">

          {/*DOCUMENTS with download*/}
          <Card title="Documents">
            <p className="text-xs text-stone-500 mb-3">
              Files uploaded by client or you. Click ⬇ Save to download to your device.
            </p>

            {caseData.documents?.length > 0 ? (
              <div className="space-y-2 mb-3">
                {caseData.documents.map((doc, i) => {
                  const cleanName = doc.replace(/^[A-Z0-9-]+_\d+_/, '') || doc;
                  return (
                    <div key={i} className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span>📄</span>
                        <p className="text-xs text-stone-700 truncate" title={cleanName}>{cleanName}</p>
                      </div>
                      <button
                        onClick={() => handleDownload(doc)}
                        className="ml-2 text-xs text-stone-500 hover:text-stone-800 underline shrink-0"
                        title="Download to device"
                      >
                        ⬇ Save
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-stone-400 mb-3">No documents uploaded yet</p>
            )}

            {/* Upload button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-stone-300 rounded-xl text-sm text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-colors disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : '+ Upload for Client'}
            </button>
            <input
              ref={fileInputRef} type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileSelect} className="hidden"
            />
            {uploadMsg && (
              <p className={`text-xs mt-2 px-3 py-2 rounded-lg ${
                uploadMsg.startsWith('❌') ? 'bg-red-50 text-red-600' :
                uploadMsg === 'Uploading...' ? 'bg-blue-50 text-blue-600' :
                'bg-green-50 text-green-700'
              }`}>{uploadMsg}</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5">
      <h2 className="text-sm font-medium text-stone-700 mb-3">{title}</h2>
      {children}
    </div>
  );
}

function StatusBadge({ status }) {
  const s = { pending:'bg-amber-100 text-amber-800', active:'bg-blue-100 text-blue-800', urgent:'bg-red-100 text-red-800', resolved:'bg-green-100 text-green-800', closed:'bg-stone-100 text-stone-600' };
  return <span className={`px-3 py-1 rounded-full text-sm font-medium ${s[status]||s.pending}`}>{status}</span>;
}

function MatterBadge({ status }) {
  const s = { open:'bg-stone-100 text-stone-600', in_progress:'bg-blue-100 text-blue-700', pending_review:'bg-purple-100 text-purple-700', on_hold:'bg-amber-100 text-amber-700', closed:'bg-green-100 text-green-700' };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s[status]||s.open}`}>{status?.replace(/_/g,' ')}</span>;
}