import React, { useState } from 'react';
import axios from 'axios';

function FileUpload({ onFileUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/upload-file', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onFileUploaded(response.data);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload file. Max size: 50MB');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '15px' }}>
      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: 'white' }}>📎 Upload File (PDF, PPT, DOC, etc.):</label>
      <input
        type="file"
        accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.jpg,.png,.mp4"
        onChange={handleFileChange}
        disabled={uploading}
        style={{ 
          display: 'block', 
          marginTop: '5px',
          padding: '8px',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '8px',
          width: '100%',
          background: 'rgba(255,255,255,0.05)',
          color: 'white'
        }}
      />
      {uploading && <span style={{ marginLeft: '10px', fontSize: '12px', color: '#aaa' }}>📤 Uploading...</span>}
      {fileName && !uploading && <span style={{ marginLeft: '10px', fontSize: '12px', color: '#4CAF50' }}>✅ {fileName}</span>}
    </div>
  );
}

export default FileUpload;