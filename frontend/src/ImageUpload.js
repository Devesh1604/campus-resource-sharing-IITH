import React, { useState } from 'react';
import axios from 'axios';

function ImageUpload({ onImageUploaded, currentImage }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onImageUploaded(response.data.imageUrl);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '15px' }}>
      <label>Resource Image:</label>
      {preview && (
        <div style={{ marginTop: '5px', marginBottom: '5px' }}>
          <img src={preview} alt="Preview" style={{ maxWidth: '100px', maxHeight: '100px', borderRadius: '5px' }} />
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
        style={{ marginTop: '5px' }}
      />
      {uploading && <span style={{ marginLeft: '10px', fontSize: '12px' }}>Uploading...</span>}
    </div>
  );
}

export default ImageUpload;