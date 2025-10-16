import React, { useState, useEffect, useMemo } from 'react';
import apiClient from '../api/axiosConfig';
import UploadModal from '../components/UploadModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const DashboardPage = () => {
  const [profile, setProfile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Loading states
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(true);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
  const [isGrantingAccess, setIsGrantingAccess] = useState(false);
  
  // New state for managing doctor access
  const [allDoctors, setAllDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchDocuments();
    fetchAllDoctors();
  }, []);

  const fetchProfile = async () => {
    setIsLoadingProfile(true);
    try {
      const response = await apiClient.get('/profile/');
      setProfile(response.data);
    } catch {
      toast.error('Could not fetch profile information.');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const fetchDocuments = async () => {
    setIsLoadingDocuments(true);
    try {
      const response = await apiClient.get('/documents/my-documents/');
      setDocuments(response.data);
    } catch {
      toast.error('Could not fetch documents.');
    } finally {
      setIsLoadingDocuments(false);
    }
  };

  // --- New Functions for Access Management ---
  const fetchAllDoctors = async () => {
    setIsLoadingDoctors(true);
    try {
      const response = await apiClient.get('/doctors/');
      setAllDoctors(response.data);
    } catch {
      toast.error('Could not fetch list of doctors.');
    } finally {
      setIsLoadingDoctors(false);
    }
  };

  const grantAccess = async (doctorId) => {
    setIsGrantingAccess(true);
    try {
      await apiClient.post('/permissions/grant/', { doctor_id: doctorId });
      toast.success('Access granted successfully!');
      // Here you would ideally refresh the list of doctors with access
    } catch {
      toast.error('Failed to grant access.');
    } finally {
      setIsGrantingAccess(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  const onUploadSuccess = () => {
    fetchDocuments();
  };
  
  const filteredDoctors = useMemo(() => {
    if (!searchTerm) return [];
    return allDoctors.filter(doctor =>
      doctor.profile.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, allDoctors]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {isModalOpen && <UploadModal onClose={() => setIsModalOpen(false)} onUploadSuccess={onUploadSuccess} />}
      
      <header className="bg-gray-800 shadow-md p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Patient Dashboard</h1>
        <div className="flex items-center">
          {isLoadingProfile ? (
            <div className="mr-4">
              <LoadingSpinner size="small" color="white" />
            </div>
          ) : (
            <span className="mr-4">Welcome, {profile ? profile.full_name : 'User'}</span>
          )}
          <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg">
            Logout
          </button>
        </div>
      </header>
      
      <main className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Documents */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Your Documents</h2>
            <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-lg">
              Upload New File
            </button>
          </div>
          <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            {isLoadingDocuments ? (
              <div className="py-8">
                <LoadingSpinner />
              </div>
            ) : documents.length === 0 ? (
              <p className="text-gray-400 text-center">You have no documents uploaded yet.</p>
            ) : (
              <ul className="space-y-4">
                {documents.map(doc => (
                  <li key={doc.id} className="bg-gray-700 p-4 rounded-lg">
                    <p className="font-bold text-lg">{doc.file_name}</p>
                    <p className="text-sm text-gray-400">{doc.file_type} - Uploaded on {new Date(doc.upload_date).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Column: Manage Access */}
        <div>
          <h2 className="text-3xl font-bold mb-6">Share with a Doctor</h2>
          <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            <label htmlFor="doctor-search" className="block text-gray-400 mb-2">Search for a doctor by name or email</label>
            <input 
              type="text"
              id="doctor-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., Dr. Smith or doc@example.com"
              disabled={isLoadingDoctors}
            />
            {/* Search Results */}
            {isLoadingDoctors ? (
              <div className="py-8">
                <LoadingSpinner />
              </div>
            ) : searchTerm && (
              <ul className="mt-4 space-y-2">
                {filteredDoctors.length > 0 ? filteredDoctors.map(doctor => (
                  <li key={doctor.id} className="bg-gray-700 p-3 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-bold">{doctor.profile.full_name}</p>
                      <p className="text-sm text-gray-400">{doctor.profile.specialty}</p>
                    </div>
                    <button 
                      onClick={() => grantAccess(doctor.id)} 
                      disabled={isGrantingAccess}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-1 px-3 rounded-lg text-sm flex items-center"
                    >
                      {isGrantingAccess ? <LoadingSpinner size="small" color="white" /> : 'Grant Access'}
                    </button>
                  </li>
                )) : <p className="text-gray-400 text-center mt-4">No doctors found.</p>}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;

