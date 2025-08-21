"use client";

import { Phone, MapPin, Briefcase, Award, Clock, Star, Calendar } from "lucide-react";
import { Advocate } from "../types/advocate";

interface AdvocateCardProps {
  advocate: Advocate;
  onViewProfile: (advocate: Advocate) => void;
}

export default function AdvocateCard({ advocate, onViewProfile }: AdvocateCardProps) {
  const formatPhoneNumber = (phone: number) => {
    const phoneStr = phone.toString();
    return `(${phoneStr.slice(0, 3)}) ${phoneStr.slice(3, 6)}-${phoneStr.slice(6)}`;
  };

  const formatNextAvailable = () => {
    if (!advocate.nextAvailable) return "Contact for availability";
    const date = new Date(advocate.nextAvailable.date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();
    
    if (isToday) return `Today, ${advocate.nextAvailable.time}`;
    if (isTomorrow) return `Tomorrow, ${advocate.nextAvailable.time}`;
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${advocate.nextAvailable.time}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-indigo-200 hover:-translate-y-1 flex flex-col min-h-[380px]">
      {/* Header Section */}
      <div className="p-6 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900">
              {advocate.firstName} {advocate.lastName}, {advocate.degree}
            </h3>
            <div className="flex items-center mt-2 space-x-4">
              <div className="flex items-center text-gray-600">
                <MapPin className="h-4 w-4 mr-1" />
                <span className="text-sm">{advocate.city}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Clock className="h-4 w-4 mr-1" />
                <span className="text-sm">{advocate.yearsOfExperience} years</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Reviews Section */}
        <div className="mt-3 flex items-center space-x-3">
          {advocate.totalReviews && advocate.totalReviews > 0 ? (
            <>
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(advocate.averageRating || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-gray-700">
                {advocate.averageRating ? advocate.averageRating.toFixed(1) : '0.0'}
              </span>
              <span className="text-sm text-gray-500">
                ({advocate.totalReviews} {advocate.totalReviews === 1 ? 'review' : 'reviews'})
              </span>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-gray-300" />
                ))}
              </div>
              <span className="text-sm text-gray-500 italic">No reviews yet</span>
            </div>
          )}
        </div>
      </div>

      {/* Middle Section - Stretches to fill space */}
      <div className="px-6 pb-4 flex-1 flex flex-col space-y-3">
        {/* Specialties */}
        <div className="flex items-start">
          <Award className="h-4 w-4 mr-2 mt-1 text-indigo-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700 mb-2">Specialties</p>
            <div className="flex flex-wrap gap-1">
              {advocate.specialties.slice(0, 3).map((specialty, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 rounded-md"
                >
                  {specialty}
                </span>
              ))}
              {advocate.specialties.length > 3 && (
                <span className="inline-block px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-md">
                  +{advocate.specialties.length - 3} more
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Next Available */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center">
            <Calendar className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-green-800">Next Available</p>
              <p className="text-sm text-green-700">{formatNextAvailable()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Section - Always at bottom */}
      <div className="border-t bg-gray-50 px-6 py-4 rounded-b-xl">
        <div className="flex items-center justify-between">
          <a
            href={`tel:${advocate.phoneNumber}`}
            className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            <Phone className="h-4 w-4" />
            <span className="text-sm font-medium">{formatPhoneNumber(advocate.phoneNumber)}</span>
          </a>
          <button 
            onClick={() => onViewProfile(advocate)}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            View Profile
          </button>
        </div>
      </div>
    </div>
  );
}