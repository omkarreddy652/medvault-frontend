import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Import Link for navigation
import apiClient from '../api/axiosConfig';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const DoctorDashboardPage = () => {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  
  // Loading states
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(true);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchDoctorAppointments();
    fetchAccessiblePatients();
  }, []);

  const fetchProfile = async () => {
    setIsLoadingProfile(true);
    try {
      const response = await apiClient.get('/profile/');
      setProfile(response.data);
    } catch {
      toast.error('Could not fetch profile.');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const fetchDoctorAppointments = async () => {
    setIsLoadingAppointments(true);
    try {
      const response = await apiClient.get('/appointments/my-appointments/');
      setAppointments(response.data);
    } catch {
      toast.error('Could not fetch appointments.');
    } finally {
      setIsLoadingAppointments(false);
    }
  };

  const fetchAccessiblePatients = async () => {
    setIsLoadingPatients(true);
    try {
      const response = await apiClient.get('/permissions/my-patients/');
      setPatients(response.data);
    } catch {
      toast.error('Could not fetch patient list.');
    } finally {
      setIsLoadingPatients(false);
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="bg-gray-800 shadow-md p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Doctor Dashboard</h1>
        <div className="flex items-center">
          {isLoadingProfile ? (
            <div className="mr-4">
              <LoadingSpinner size="small" color="white" />
            </div>
          ) : (
            <span className="mr-4">Welcome, {profile ? profile.full_name : 'Doctor'}</span>
          )}
          <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg">
            Logout
          </button>
        </div>
      </header>
      
      <main className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Appointments Section */}
        <div>
          <h2 className="text-3xl font-bold mb-6">Upcoming Appointments</h2>
          <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            {isLoadingAppointments ? (
              <div className="py-8">
                <LoadingSpinner />
              </div>
            ) : appointments.length > 0 ? (
              <ul className="space-y-4">
                {appointments.map(app => (
                  <li key={app.id} className="bg-gray-700 p-4 rounded-lg">
                    <p className="font-bold">{app.patient_profile.full_name}</p>
                    <p className="text-sm text-gray-400">{new Date(app.appointment_datetime).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-gray-400 text-center">No upcoming appointments.</p>}
          </div>
        </div>

        {/* Patients with Access Section */}
        <div>
          <h2 className="text-3xl font-bold mb-6">Your Patients</h2>
          <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            {isLoadingPatients ? (
              <div className="py-8">
                <LoadingSpinner />
              </div>
            ) : patients.length > 0 ? (
              <ul className="space-y-4">
                {patients.map(patient => (
                  <li key={patient.id} className="bg-gray-700 p-4 rounded-lg">
                    {/* Turn the patient's name into a clickable link */}
                    <Link to={`/doctor/patient/${patient.id}`} className="font-bold hover:text-indigo-400">
                      {patient.profile.full_name}
                    </Link>
                    <p className="text-sm text-gray-400">{patient.email}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-gray-400 text-center">No patients have granted you access yet.</p>}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboardPage;

