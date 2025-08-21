"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { Advocate, AdvocatesResponse } from "../types/advocate";
import { debounce } from "../utils/debounce";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useAuth } from "../contexts/AuthContext";
import SearchBar from "../components/SearchBar";
import AdvocateCard from "../components/AdvocateCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import BottomLoader from "../components/BottomLoader";
import AuthModal from "../components/AuthModal";
import ViewProfileDialog from "../components/ViewProfileDialog";
import UserDropdown from "../components/UserDropdown";
import { Heart, Users, LogIn } from "lucide-react";

export default function Home() {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [actualSearchTerm, setActualSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastId, setLastId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedAdvocate, setSelectedAdvocate] = useState<Advocate | null>(null);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  
  const { user, logout, isLoading: authLoading } = useAuth();

  const fetchAdvocates = useCallback(async (search: string = "", isLoadMore: boolean = false, currentLastId?: number | null) => {
    try {
      const isInitialLoad = !search && advocates.length === 0 && !isLoadMore;
      
      if (isInitialLoad) {
        setIsLoading(true);
      } else if (!isLoadMore) {
        setIsSearching(true);
      } else {
        setIsLoadingMore(true);
      }
      
      const params = new URLSearchParams();
      if (search) {
        params.append("search", search);
      }
      if (isLoadMore && currentLastId) {
        params.append("lastId", currentLastId.toString());
        params.append("limit", "10");
      } else {
        params.append("limit", "6");
      }
      
      const response = await fetch(`/api/advocates?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch advocates: ${response.statusText}`);
      }
      
      const data: AdvocatesResponse = await response.json();
      
      if (isLoadMore) {
        setAdvocates(prev => [...prev, ...data.data]);
      } else {
        setAdvocates(data.data);
      }
      
      setHasMore(data.pagination?.hasMore || false);
      setLastId(data.pagination?.lastId || null);
      setError(null);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
      setIsSearching(false);
      setIsLoadingMore(false);
    }
  }, [advocates.length]);

  const loadMore = useCallback(() => {
    if (hasMore && !isLoadingMore && lastId) {
      fetchAdvocates(actualSearchTerm, true, lastId);
    }
  }, [fetchAdvocates, hasMore, isLoadingMore, lastId, actualSearchTerm]);

  const { loadingElementRef } = useInfiniteScroll({
    hasMore,
    isLoading: isLoadingMore,
    onLoadMore: loadMore,
  });

  useEffect(() => {
    if (actualSearchTerm !== undefined) {
      setLastId(null);
      fetchAdvocates(actualSearchTerm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actualSearchTerm]);

  useEffect(() => {
    fetchAdvocates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const debouncedSearch = useMemo(
    () => debounce((value: string) => {
      setActualSearchTerm(value);
    }, 300),
    []
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    debouncedSearch(value);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setActualSearchTerm("");
    setLastId(null);
    fetchAdvocates("");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-12 w-12 text-indigo-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col">
      <header className="bg-white/70 backdrop-blur-xl shadow-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl blur-lg opacity-70"></div>
                <div className="relative bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl">
                  <Heart className="h-6 w-6 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <h1 className="text-xl font-extrabold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent tracking-tight">
                Solace Health
              </h1>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                <span>{advocates.length} Advocates Available</span>
              </div>
              
              {user ? (
                <UserDropdown />
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Find Your Perfect Healthcare Advocate
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect with experienced healthcare professionals who specialize in your specific needs.
            Our advocates are here to support you on your health journey.
          </p>
        </div>

        <div className="mb-8">
          <SearchBar
            value={searchTerm}
            onChange={handleSearchChange}
            onClear={handleClearSearch}
            resultsCount={advocates.length}
            totalCount={undefined}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">Error loading advocates</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <div className="relative">
            {isSearching && (
              <div className="absolute inset-0 bg-white bg-opacity-60 z-10 pointer-events-none">
                <LoadingSkeleton />
              </div>
            )}
            {advocates.length === 0 ? (
              <EmptyState searchTerm={searchTerm} />
            ) : (
              <>
                <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch transition-opacity duration-300 ${isSearching ? 'opacity-40' : 'opacity-100'}`}>
                  {advocates.map((advocate, index) => (
                    <AdvocateCard 
                      key={advocate.id || index} 
                      advocate={advocate} 
                      onViewProfile={(adv) => {
                        setSelectedAdvocate(adv);
                        setShowProfileDialog(true);
                      }}
                    />
                  ))}
                </div>
                
                <div ref={loadingElementRef} className="w-full mt-8">
                  {isLoadingMore && <BottomLoader />}
                  {!hasMore && advocates.length > 0 && (
                    <div className="text-center text-gray-500 text-sm py-8">
                      No more advocates to load
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
      
      <footer className="bg-white border-t border-gray-100 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="h-6 w-6 text-indigo-600" />
                <h3 className="text-lg font-semibold text-gray-900">Solace Health</h3>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                Connecting patients with experienced healthcare advocates who provide personalized support 
                for mental health, chronic conditions, and healthcare navigation.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Find an Advocate</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Health Resources</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Insurance Guide</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Blog</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-100 mt-8 pt-6 text-center text-sm text-gray-500">
            <p>&copy; 2025 Solace Health. All rights reserved. Built with care for better healthcare access.</p>
          </div>
        </div>
      </footer>
      
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
      
      <ViewProfileDialog
        advocate={selectedAdvocate}
        isOpen={showProfileDialog}
        onClose={() => {
          setShowProfileDialog(false);
          setSelectedAdvocate(null);
        }}
      />
    </div>
  );
}