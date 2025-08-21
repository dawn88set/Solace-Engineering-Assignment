"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Star, MapPin, DollarSign, Clock, Calendar, MessageCircle, ThumbsUp, Award, Shield, Heart, User } from "lucide-react";
import { Advocate } from "../types/advocate";
import { useAuth } from "../contexts/AuthContext";
import AppointmentScheduler from "./AppointmentScheduler";
import ToastContainer, { ToastMessage } from "./Toast";

interface ViewProfileDialogProps {
  advocate: Advocate | null;
  isOpen: boolean;
  onClose: () => void;
}

interface Review {
  id: number;
  userName?: string;
  rating: number;
  createdAt?: string;
  comment: string;
  helpful: number;
}


export default function ViewProfileDialog({ advocate, isOpen, onClose }: ViewProfileDialogProps) {
  const [activeTab, setActiveTab] = useState<"about" | "reviews" | "availability">("about");
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);
  
  console.log("ViewProfileDialog user state:", user);

  const addToast = (toast: Omit<ToastMessage, "id">) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { ...toast, id }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  useEffect(() => {
    if (isOpen && advocate) {
      fetchReviews();
    }
  }, [isOpen, advocate]);

  const fetchReviews = async () => {
    if (!advocate) return;
    
    setIsLoadingReviews(true);
    try {
      const response = await fetch(`/api/reviews?advocateId=${advocate.id}`);
      const data = await response.json();
      
      if (data.success) {
        // Transform API response to match our Review interface
        const transformedReviews = data.reviews.map((review: any) => ({
          id: review.id,
          userName: review.userName || 'Anonymous',
          rating: review.rating,
          createdAt: review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recently',
          comment: review.comment,
          helpful: review.helpful || 0
        }));
        setReviews(transformedReviews);
      } else {
        console.error("Failed to fetch reviews:", data.message);
        setReviews([]);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    } finally {
      setIsLoadingReviews(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!user || !advocate || !newComment.trim()) return;
    
    setIsSubmittingReview(true);
    try {
      console.log("Submitting review with data:", {
        advocateId: advocate.id,
        userId: user.id,
        rating: newRating,
        comment: newComment,
      });
      
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          advocateId: advocate.id,
          userId: user.id,
          rating: newRating,
          comment: newComment,
        }),
      });
      
      const data = await response.json();
      console.log("Review submission response:", data);
      
      if (data.success) {
        setShowCommentBox(false);
        setNewComment("");
        setNewRating(5);
        fetchReviews();
        addToast({
          type: "success",
          title: "Review Submitted",
          message: "Thank you for your feedback! Your review has been posted."
        });
      } else {
        addToast({
          type: "error",
          title: "Submission Failed",
          message: data.message || "Failed to submit review. Please try again."
        });
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      addToast({
        type: "error",
        title: "Submission Failed",
        message: "An error occurred while submitting your review."
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleScheduleAppointment = async (date: string, time: string, notes: string) => {
    if (!user || !advocate) return;
    
    try {
      console.log("Scheduling appointment with data:", {
        advocateId: advocate.id,
        userId: user.id,
        date,
        time,
        notes,
      });
      
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          advocateId: advocate.id,
          userId: user.id,
          date,
          time,
          notes,
        }),
      });
      
      const data = await response.json();
      console.log("Appointment scheduling response:", data);
      
      if (data.success) {
        addToast({
          type: "success",
          title: "Appointment Scheduled",
          message: `Your appointment with ${advocate.firstName} ${advocate.lastName} is confirmed for ${new Date(date).toLocaleDateString()} at ${time}.`
        });
        // Reset the appointment scheduler by switching tabs
        setActiveTab("about");
        setTimeout(() => setActiveTab("availability"), 100);
      } else {
        addToast({
          type: "error",
          title: "Scheduling Failed",
          message: data.message || "Failed to schedule appointment. Please try again."
        });
      }
    } catch (error) {
      console.error("Error scheduling appointment:", error);
      addToast({
        type: "error",
        title: "Scheduling Failed",
        message: "An error occurred while scheduling your appointment."
      });
    }
  };

  if (!isOpen || !advocate) return null;

  const averageRating = 4.7;
  const totalReviews = 47;

  return (
    <>
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-start space-x-4">
            <div className="relative">
              <div className="w-24 h-24 bg-white rounded-2xl p-1">
                <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <User className="h-12 w-12 text-indigo-600" />
                </div>
              </div>
              {advocate.isActive && (
                <div className="absolute -bottom-1 -right-1 bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span>Active</span>
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">{advocate.firstName} {advocate.lastName}, {advocate.degree}</h2>
              <p className="text-white/90 mb-3">{advocate.specialties.join(', ')}</p>
              
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{advocate.city}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Award className="h-4 w-4" />
                  <span>{advocate.yearsOfExperience} years exp.</span>
                </div>
                <div className="flex items-center space-x-1">
                  <DollarSign className="h-4 w-4" />
                  <span>$150/session</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 mt-3">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < Math.floor(averageRating) ? 'text-yellow-400 fill-current' : 'text-white/40'}`}
                    />
                  ))}
                </div>
                <span className="text-white/90 text-sm">{averageRating} ({totalReviews} reviews)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-gray-50">
          <div className="flex">
            <button
              onClick={() => setActiveTab("about")}
              className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === "about"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              About
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === "reviews"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Reviews & Comments
            </button>
            <button
              onClick={() => setActiveTab("availability")}
              className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === "availability"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Availability
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ maxHeight: "calc(90vh - 280px)" }}>
          {activeTab === "about" && (
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Heart className="h-5 w-5 text-indigo-600 mr-2" />
                  About {advocate.firstName}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {advocate.bio || `${advocate.firstName} is a dedicated healthcare advocate with ${advocate.yearsOfExperience} years of experience 
                  specializing in ${advocate.specialties.join(', ')}. They are passionate about helping patients navigate the healthcare system 
                  and ensuring everyone receives the care and support they deserve.`}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Shield className="h-5 w-5 text-indigo-600 mr-2" />
                  Specializations
                </h3>
                <div className="flex flex-wrap gap-2">
                  {advocate.specialties.map((spec, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium"
                    >
                      {spec.trim()}
                    </span>
                  ))}
                  {advocate.specialties.includes("Mental Health") && (
                    <>
                      <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                        Anxiety Management
                      </span>
                      <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                        Depression Support
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Education</h4>
                  <p className="text-sm text-gray-600">Master's in Healthcare Administration</p>
                  <p className="text-sm text-gray-500">Certified Patient Advocate</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Languages</h4>
                  <p className="text-sm text-gray-600">English (Native)</p>
                  <p className="text-sm text-gray-600">Spanish (Conversational)</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Patient Reviews</h3>
                <button
                  onClick={() => setShowCommentBox(!showCommentBox)}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Write a Review
                </button>
              </div>

              {showCommentBox && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setNewRating(star)}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              star <= newRating
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            } hover:text-yellow-400 transition-colors`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Review</label>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={3}
                      placeholder="Share your experience with this advocate..."
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleSubmitReview}
                      disabled={isSubmittingReview || !newComment.trim()}
                      className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                    <button
                      onClick={() => {
                        setShowCommentBox(false);
                        setNewComment("");
                        setNewRating(5);
                      }}
                      className="px-4 py-2 text-gray-600 text-sm font-medium hover:text-gray-900 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {isLoadingReviews ? (
                <div className="text-center py-8">
                  <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-gray-500 bg-white">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading reviews...
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900">{review.userName}</span>
                            <span className="text-sm text-gray-500">{review.createdAt}</span>
                          </div>
                          <div className="flex items-center mt-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mb-3">{review.comment}</p>
                      
                      <div className="flex items-center space-x-4">
                        <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-indigo-600 transition-colors">
                          <ThumbsUp className="h-4 w-4" />
                          <span>Helpful ({review.helpful})</span>
                        </button>
                        <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-indigo-600 transition-colors">
                          <MessageCircle className="h-4 w-4" />
                          <span>Reply</span>
                        </button>
                      </div>
                    </div>
                  ))}
                  {reviews.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No reviews yet. Be the first to write one!
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === "availability" && (
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <Calendar className="h-5 w-5 text-indigo-600 mr-2" />
                Schedule an Appointment
              </h3>
              
              <AppointmentScheduler
                advocateId={advocate.id}
                advocateName={`${advocate.firstName} ${advocate.lastName}`}
                userId={user?.id || null}
                onSchedule={handleScheduleAppointment}
              />
            </div>
          )}
        </div>
      </div>
    </div>
    
    {/* Toast Container */}
    {mounted && createPortal(
      <ToastContainer toasts={toasts} onRemove={removeToast} />,
      document.body
    )}
  </>
  );
}