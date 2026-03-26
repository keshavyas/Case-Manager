import { useState, useRef } from 'react';
import { useApp }           from '../context/appcontext.jsx';
import { api }              from '../../services/api.js';

export default function FileComplaint({ onSuccess }) {
  const { fileComplaint, loading } = useApp();

  // Form fields
  const [title,       setTitle]       = useState('');
  const [category,    setCategory]    = useState('civil');
  const [priority,    setPriority]    = useState('medium');
  const [description, setDescription] = useState('');

  // Files selected for upload
  const [selectedFiles, setSelectedFiles] = useState([]); // array of File objects
  const [uploadProgress, setUploadProgress] = useState(''); // upload status message

  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(null);
  const fileInputRef = useRef(null);

  // Handle file selection
  function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(f => f.size <= 10 * 1024 * 1024); // 10MB limit
    const tooLarge   = files.filter(f => f.size  > 10 * 1024 * 1024);

    if (tooLarge.length > 0) {
      setError(`${tooLarge.map(f => f.name).join(', ')} exceed 10MB limit and were skipped`);
    }

    setSelectedFiles(prev => {
      // Avoid duplicate filenames
      const existing = new Set(prev.map(f => f.name));
      return [...prev, ...validFiles.filter(f => !existing.has(f.name))];
    });

    // Reset input so same file can be selected again
    e.target.value = '';
  }

  function removeFile(name) {
    setSelectedFiles(prev => prev.filter(f => f.name !== name));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setUploadProgress('');

    if (description.length < 10) {
      setError('Description must be at least 10 characters');
      return;
    }

    // Step 1: Create the case
    const result = await fileComplaint({ title, category, priority, description });

    if (!result.success) {
      setError(result.message);
      return;
    }

    const newCase = result.case;

    // Step 2: Upload each selected file to the new case
    if (selectedFiles.length > 0) {
      setUploadProgress(`Uploading ${selectedFiles.length} document(s)...`);

      let uploadedCount = 0;
      for (const file of selectedFiles) {
        try {
          await api.uploadDocument(newCase.id, file);
          uploadedCount++;
          setUploadProgress(`Uploaded ${uploadedCount} / ${selectedFiles.length}`);
        } catch (uploadErr) {
          console.error(`Failed to upload ${file.name}:`, uploadErr.message);
        }
      }
      setUploadProgress('');
    }

    // Step 3: Show success
    setSuccess(newCase);
    setTitle('');
    setCategory('Civil');
    setPriority('medium');
    setDescription('');
    setSelectedFiles([]);
  }

  // Success screen 
  if (success) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
          <div className="text-4xl mb-4">✅</div>
          <h2 className="text-xl font-serif font-medium text-green-800 mb-2">
            Complaint Filed Successfully
          </h2>
          <p className="text-sm text-green-700 mb-4">
            Your case has been registered. A lawyer will review it shortly.
          </p>

          <div className="bg-white border border-green-200 rounded-xl px-5 py-4 mb-6 inline-block">
            <p className="text-xs text-green-600 mb-1">Your Case ID</p>
            <p className="text-2xl font-mono font-semibold text-green-800">{success.id}</p>
          </div>

          <p className="text-xs text-green-600 mb-6">
            Save this ID. You can track your case from "My Cases" in the sidebar.
          </p>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => onSuccess && onSuccess(success.id)}
              className="px-5 py-2.5 bg-stone-800 text-white rounded-xl text-sm font-medium hover:bg-stone-700"
            >
              View My Case →
            </button>
            <button
              onClick={() => setSuccess(null)}
              className="px-5 py-2.5 border border-stone-200 rounded-xl text-sm text-stone-600 hover:bg-stone-50"
            >
              File Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  //Form 
  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-serif font-medium text-stone-800 mb-6">
        File a Complaint
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Case Title */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Case Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            minLength={5}
            placeholder="Brief title of your legal issue"
            className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 bg-white"
          />
        </div>

        {/* Category + Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none bg-white"
            >
              <option value="Civil">Civil</option>
              <option value="Criminal">Criminal</option>
              <option value="Family">Family</option>
              <option value="Consumer">Consumer</option>
              <option value="Labour">Labour</option>
              <option value="Corporate">Corporate</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Priority
            </label>
            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
              className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none bg-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
            rows={5}
            placeholder="Describe your legal issue in detail. Include all relevant dates, amounts, and parties involved."
            className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 bg-white resize-none"
          />
          <p className="text-xs text-stone-400 mt-1">
            Minimum 10 characters. {description.length} / 5000
          </p>
        </div>

        {/* Document Upload Section */}
        <div className="border border-stone-200 rounded-xl p-4 bg-stone-50">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-medium text-stone-700">Supporting Documents</p>
              <p className="text-xs text-stone-400 mt-0.5">
                Upload any documents related to your case (optional)
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-medium text-stone-700 hover:bg-stone-100 transition-colors"
            >
              + Add File
            </button>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Selected files list */}
          {selectedFiles.length > 0 ? (
            <div className="space-y-2">
              {selectedFiles.map(file => (
                <div
                  key={file.name}
                  className="flex items-center justify-between bg-white border border-stone-200 rounded-lg px-3 py-2"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="text-base">📄</span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-stone-700 truncate">{file.name}</p>
                      <p className="text-xs text-stone-400">
                        {(file.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(file.name)}
                    className="ml-2 text-stone-400 hover:text-red-500 text-lg leading-none"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-stone-200 rounded-lg p-4 text-center cursor-pointer hover:border-stone-400 transition-colors"
            >
              <p className="text-xs text-stone-400">
                Click "Add File" or drag files here
              </p>
              <p className="text-xs text-stone-300 mt-0.5">PDF, JPG, PNG, DOC · Max 10MB each</p>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Upload progress */}
        {uploadProgress && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-700">
            {uploadProgress}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-stone-800 text-white rounded-xl text-sm font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>
    </div>
  );
}