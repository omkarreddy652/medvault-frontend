import React, { useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios'; // Use the original axios for the direct-to-cloud upload
import apiClient from '../api/axiosConfig'; // Use our configured client for backend communication
import LoadingSpinner from './LoadingSpinner';

const UploadModal = ({ onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('Lab Report');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }
    setIsUploading(true);

    try {
      // Step 1: Get a pre-signed URL from our backend
      const startUploadResponse = await apiClient.post('/documents/upload/start/', {
        file_name: file.name,
        file_type: fileType,
      });

      const { url, s3_key } = startUploadResponse.data;
      
      // Step 2: Upload the file directly to the cloud storage (R2) using the pre-signed URL
      // We use a simple PUT request with the original axios instance for this.
      await axios.put(url, file, {
        headers: {
          'Content-Type': file.type,
        },
      });

      // Step 3: Notify our backend that the upload is complete
      await apiClient.post('/documents/upload/finish/', {
        s3_key: s3_key,
        file_name: file.name,
        file_type: fileType,
        file_size: file.size,
      });
      
      toast.success('File uploaded successfully!');
      onUploadSuccess(); // Tell the dashboard to refresh its file list
      onClose(); // Close the modal

    } catch (err) {
      toast.error('File upload failed. Please try again.');
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-white">Upload New Document</h2>
        <form onSubmit={handleUpload}>
          <div className="mb-4">
            <label className="block text-gray-400 mb-2" htmlFor="fileType">Document Type</label>
            <select
              id="fileType"
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isUploading}
            >
              <option>Lab Report</option>
              <option>Prescription</option>
              <option>Imaging</option>
              <option>Consultation Note</option>
              <option>Other</option>
            </select>
          </div>
          <div className="mb-6">
            <label className="block text-gray-400 mb-2" htmlFor="file">Select File</label>
            <input
              type="file"
              id="file"
              onChange={handleFileChange}
              className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
              disabled={isUploading}
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button 
              type="button" 
              onClick={onClose} 
              disabled={isUploading}
              className="py-2 px-4 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg flex items-center justify-center"
            >
              {isUploading ? <LoadingSpinner size="small" color="white" /> : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;


