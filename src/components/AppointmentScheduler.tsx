"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";

interface AppointmentSchedulerProps {
  advocateId: number;
  advocateName: string;
  userId: number | null;
  onSchedule: (date: string, time: string, notes: string) => Promise<void>;
}

const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
];

export default function AppointmentScheduler({
  advocateId,
  advocateName,
  userId,
  onSchedule
}: AppointmentSchedulerProps) {
  console.log("AppointmentScheduler props:", { advocateId, advocateName, userId });
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (selectedDate) {
      fetchBookedSlots(selectedDate);
    }
  }, [selectedDate]);

  const fetchBookedSlots = async (date: Date) => {
    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await fetch(`/api/appointments?advocateId=${advocateId}&date=${dateStr}`);
      const data = await response.json();
      
      if (data.success) {
        const booked = data.appointments
          .filter((apt: any) => apt.status === "confirmed")
          .map((apt: any) => apt.time);
        setBookedSlots(booked);
      }
    } catch (error) {
      console.error("Error fetching booked slots:", error);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const handleDateSelect = (date: Date | null) => {
    if (!date) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (date < today) return;
    
    setSelectedDate(date);
    setSelectedTime("");
  };

  const handleSchedule = async () => {
    if (!selectedDate || !selectedTime || !userId) return;
    
    setIsLoading(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      await onSchedule(dateStr, selectedTime, notes);
      setSelectedDate(null);
      setSelectedTime("");
      setNotes("");
    } catch (error) {
      console.error("Error scheduling appointment:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const isDateDisabled = (date: Date | null) => {
    if (!date) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      {!userId && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            Please sign in to schedule an appointment with {advocateName}
          </div>
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-indigo-600" />
            Select Date
          </h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePreviousMonth}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>
            <span className="text-sm font-medium text-gray-900">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {getDaysInMonth(currentMonth).map((date, index) => (
            <button
              key={index}
              onClick={() => handleDateSelect(date)}
              disabled={!date || isDateDisabled(date) || !userId}
              className={`
                p-2 text-sm rounded-lg transition-colors
                ${!date ? 'invisible' : ''}
                ${date && isDateDisabled(date) ? 'text-gray-300 cursor-not-allowed' : ''}
                ${date && !isDateDisabled(date) && userId ? 'hover:bg-indigo-50 cursor-pointer' : ''}
                ${selectedDate && date && 
                  selectedDate.toDateString() === date.toDateString() 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                  : 'text-gray-700'}
                ${!userId && date && !isDateDisabled(date) ? 'cursor-not-allowed opacity-50' : ''}
              `}
            >
              {date?.getDate()}
            </button>
          ))}
        </div>
      </div>

      {/* Time Slots */}
      {selectedDate && userId && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2 text-indigo-600" />
            Select Time
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {timeSlots.map(time => {
              const isBooked = bookedSlots.includes(time);
              return (
                <button
                  key={time}
                  onClick={() => !isBooked && setSelectedTime(time)}
                  disabled={isBooked}
                  className={`
                    px-3 py-2 text-sm rounded-lg transition-colors
                    ${isBooked 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed line-through' 
                      : selectedTime === time
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-gray-300 hover:border-indigo-300 text-gray-700'
                    }
                  `}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Notes */}
      {selectedDate && selectedTime && userId && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes for your appointment (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
            placeholder="Any specific concerns or topics you'd like to discuss..."
          />
        </div>
      )}

      {/* Confirmation */}
      {selectedDate && selectedTime && userId && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <div className="text-sm text-indigo-900 mb-3">
            <strong>Appointment Summary:</strong>
            <div className="mt-2 space-y-1">
              <div>Date: {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              <div>Time: {selectedTime}</div>
              <div>Duration: 60 minutes</div>
              <div>With: {advocateName}</div>
            </div>
          </div>
          <button
            onClick={handleSchedule}
            disabled={isLoading}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Scheduling..." : "Confirm Appointment"}
          </button>
        </div>
      )}
    </div>
  );
}