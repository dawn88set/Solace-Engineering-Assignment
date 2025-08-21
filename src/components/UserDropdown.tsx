"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { User, Calendar, LogOut, ChevronDown, Clock, X, Edit } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import ConfirmationDialog from "./ConfirmationDialog";
import ToastContainer, { ToastMessage } from "./Toast";
import ModifyAppointmentModal from "./ModifyAppointmentModal";

interface Appointment {
  id: number;
  date: string;
  time: string;
  duration: number;
  status: string;
  notes?: string;
  advocateName?: string;
  advocateLastName?: string;
}

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSchedules, setShowSchedules] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<number | null>(null);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [appointmentToModify, setAppointmentToModify] = useState<Appointment | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowSchedules(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchUserAppointments = async () => {
    if (!user) return;
    
    console.log("Fetching appointments for user:", user.id);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/appointments?userId=${user.id}`);
      console.log("Appointments response status:", response.status);
      const data = await response.json();
      console.log("Appointments data:", data);
      
      if (data.success) {
        setAppointments(data.appointments);
        console.log("Set appointments:", data.appointments);
      } else {
        console.error("Failed to fetch appointments:", data.message);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToast = (toast: Omit<ToastMessage, "id">) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { ...toast, id }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleViewSchedules = () => {
    setShowSchedules(true);
    setIsOpen(false);
    fetchUserAppointments();
  };

  const handleCancelAppointment = async (appointmentId: number) => {
    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "DELETE",
      });
      
      const data = await response.json();
      
      if (data.success) {
        setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
        addToast({
          type: "success",
          title: "Appointment Cancelled",
          message: "Your appointment has been successfully cancelled."
        });
      } else {
        addToast({
          type: "error",
          title: "Cancellation Failed",
          message: data.message || "Failed to cancel appointment. Please try again."
        });
      }
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      addToast({
        type: "error",
        title: "Cancellation Failed",
        message: "An error occurred while cancelling the appointment."
      });
    }
  };

  const handleModifyAppointment = async (appointmentId: number, updates: { date: string; time: string; notes: string }) => {
    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setAppointments(prev => prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, ...updates }
            : apt
        ));
        addToast({
          type: "success",
          title: "Appointment Updated",
          message: "Your appointment has been successfully updated."
        });
      } else {
        addToast({
          type: "error",
          title: "Update Failed",
          message: data.message || "Failed to update appointment. Please try again."
        });
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
      addToast({
        type: "error",
        title: "Update Failed",
        message: "An error occurred while updating the appointment."
      });
    }
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    setShowSchedules(false);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };


  if (!user) return null;

  const modalContent = showSchedules && mounted ? (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setShowSchedules(false);
        }
      }}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden relative"
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-6 w-6" />
              <h2 className="text-xl font-bold">My Appointments</h2>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                console.log("Close button clicked");
                setShowSchedules(false);
              }}
              className="text-white/80 hover:text-white transition-colors p-1"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="text-gray-500 mt-4">Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments scheduled</h3>
              <p className="text-gray-500">You don't have any appointments yet. Book one with an advocate!</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {appointments.length} Appointment{appointments.length !== 1 ? 's' : ''}
                </h3>
                <div className="text-sm text-gray-500">
                  Sorted by date
                </div>
              </div>
              
              {appointments.map((appointment) => (
                <div key={appointment.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900">
                          {appointment.advocateName} {appointment.advocateLastName}
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(appointment.date)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4" />
                          <span>{appointment.time} ({appointment.duration} minutes)</span>
                        </div>
                        {appointment.notes && (
                          <div className="mt-2">
                            <p className="text-gray-700 text-sm">
                              <strong>Notes:</strong> {appointment.notes}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2 ml-4">
                      {appointment.status === 'confirmed' && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAppointmentToModify(appointment);
                              setShowModifyModal(true);
                            }}
                            className="flex items-center space-x-1 px-3 py-1 text-xs text-indigo-600 border border-indigo-200 rounded hover:bg-indigo-50 transition-colors"
                          >
                            <Edit className="h-3 w-3" />
                            <span>Modify</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAppointmentToCancel(appointment.id);
                              setShowConfirmDialog(true);
                            }}
                            className="flex items-center space-x-1 px-3 py-1 text-xs text-red-600 border border-red-200 rounded hover:bg-red-50 transition-colors"
                          >
                            <X className="h-3 w-3" />
                            <span>Cancel</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:text-indigo-600 transition-colors rounded-lg hover:bg-white/50"
        >
          <User className="h-4 w-4" />
          <span className="hidden sm:block">{user.name}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2" style={{ zIndex: 1000 }}>
            <div className="px-4 py-2 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            
            <button
              onClick={handleViewSchedules}
              className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Calendar className="h-4 w-4" />
              <span>My Schedules</span>
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>

      {/* Render modal using portal */}
      {mounted && modalContent && createPortal(modalContent, document.body)}
      
      {/* Confirmation Dialog */}
      {mounted && createPortal(
        <ConfirmationDialog
          isOpen={showConfirmDialog}
          title="Cancel Appointment"
          message="Are you sure you want to cancel this appointment? This action cannot be undone."
          confirmText="Yes, Cancel"
          cancelText="Keep Appointment"
          type="danger"
          onConfirm={() => {
            if (appointmentToCancel) {
              handleCancelAppointment(appointmentToCancel);
            }
            setShowConfirmDialog(false);
            setAppointmentToCancel(null);
          }}
          onCancel={() => {
            setShowConfirmDialog(false);
            setAppointmentToCancel(null);
          }}
        />,
        document.body
      )}

      {/* Modify Modal */}
      {mounted && createPortal(
        <ModifyAppointmentModal
          isOpen={showModifyModal}
          appointment={appointmentToModify}
          onClose={() => {
            setShowModifyModal(false);
            setAppointmentToModify(null);
          }}
          onSave={handleModifyAppointment}
        />,
        document.body
      )}

      {/* Toast Container */}
      {mounted && createPortal(
        <ToastContainer toasts={toasts} onRemove={removeToast} />,
        document.body
      )}
    </>
  );
}