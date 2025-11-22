import { useState, useEffect } from 'react';

// Module-level state
let recentSearchesState = [];
let listeners = new Set();

// Function to notify all listeners of state changes
const notifyListeners = () => {
  listeners.forEach((listener) => listener(recentSearchesState));
};

// Hook to get recent searches
export function useRecentSearches() {
  const [searches, setSearches] = useState(recentSearchesState);

  useEffect(() => {
    const listener = (newSearches) => {
      setSearches(newSearches);
    };
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  return searches;
}

// Function to add a recent search
export function addRecentSearch(search) {
  // Remove if already exists
  recentSearchesState = recentSearchesState.filter((s) => s !== search);
  // Add to beginning
  recentSearchesState = [search, ...recentSearchesState];
  // Limit to 10 most recent
  recentSearchesState = recentSearchesState.slice(0, 10);
  notifyListeners();
  saveToStorage();
}

// Function to remove a recent search
export function removeRecentSearch(search) {
  recentSearchesState = recentSearchesState.filter((s) => s !== search);
  notifyListeners();
  saveToStorage();
}

// Function to save to storage
function saveToStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem('recentSearches', JSON.stringify(recentSearchesState));
    } catch (error) {
      console.warn('Failed to save recent searches to localStorage:', error);
    }
  }
}

// Initialize from storage if available
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const stored = window.localStorage.getItem('recentSearches');
    if (stored) {
      recentSearchesState = JSON.parse(stored);
      notifyListeners();
    }
  } catch (error) {
    console.warn('Failed to load recent searches from localStorage:', error);
  }
}

