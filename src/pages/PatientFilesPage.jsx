import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../api/axiosConfig';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const PatientFilesPage = () => {
  const { patientId } = useParams(); // Get the patient's ID from the URL
  const [patient, setPatient] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPatientData();
  }, [fetchPatientData]);

  const fetchPatientData = useCallback(async () => {
    setIsLoading(true);
    try {
      // This requires a new backend endpoint to get a specific patient's details
      // For now, we'll focus on just getting the documents
      const docsResponse = await apiClient.get(`/permissions/patient-documents/${patientId}/`);
      setDocuments(docsResponse.data);
      // To get the patient's name, you would add another API call here
      // const detailsResponse = await apiClient.get(`/permissions/patient-details/${patientId}/`);
      // setPatient(detailsResponse.data);
      
      // For now, set a placeholder patient object to avoid unused variable error
      setPatient({ id: patientId, profile: { full_name: 'Patient' }, email: '' });

    } catch {
      toast.error('Could not fetch patient data. You may not have access.');
    } finally {
      setIsLoading(false);
    }
  }, [patientId]);

  const handleDownload = async (doc) => {
    try {
        const response = await apiClient.get(`/documents/${doc.id}/download/`);
        const downloadUrl = response.data.download_url;
        // Open the secure, temporary download URL in a new tab
        window.open(downloadUrl, '_blank');
    } catch {
        toast.error('Could not get download link for the document.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="mb-8">
        <Link to="/doctor-dashboard" className="text-indigo-400 hover:underline mb-4 block">&larr; Back to Dashboard</Link>
        {patient ? (
          <>
            <h1 className="text-4xl font-bold">Medical Documents for {patient.profile.full_name}</h1>
            <p className="text-gray-400">{patient.email}</p>
          </>
        ) : (
          <h1 className="text-4xl font-bold">Patient Medical Documents</h1>
        )}
      </header>

      <main>
        <div className="bg-gray-800 rounded-lg shadow-lg p-6">
          {isLoading ? (
            <div className="py-8">
              <LoadingSpinner />
            </div>
          ) : documents.length === 0 ? (
            <p className="text-gray-400 text-center">This patient has no documents uploaded.</p>
          ) : (
            <ul className="space-y-4">
              {documents.map(doc => (
                <li key={doc.id} className="bg-gray-700 p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-bold text-lg">{doc.file_name}</p>
                    <p className="text-sm text-gray-400">{doc.file_type} - Uploaded on {new Date(doc.upload_date).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => handleDownload(doc)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg">
                    Download
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default PatientFilesPage;

