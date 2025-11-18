import { useState, useEffect } from 'react';

// Module-level state
let userProfileState = null;
let listeners = new Set();

// Function to notify all listeners of state changes
const notifyListeners = () => {
  listeners.forEach((listener) => listener(userProfileState));
};

// Hook to get user profile
export function useUserProfile() {
  const [profile, setProfile] = useState(userProfileState);

  useEffect(() => {
    // Add this component as a listener
    const listener = (newProfile) => {
      setProfile(newProfile);
    };
    listeners.add(listener);

    // Return cleanup function
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return profile;
}

// Function to set user profile
export function setUserProfile(profile) {
  userProfileState = profile;
  notifyListeners();
  
  // Optionally save to AsyncStorage if available
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem('userProfile', JSON.stringify(profile));
    } catch (error) {
      console.warn('Failed to save user profile to localStorage:', error);
    }
  }
}

// Initialize from storage if available
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const stored = window.localStorage.getItem('userProfile');
    if (stored) {
      userProfileState = JSON.parse(stored);
      notifyListeners();
    }
  } catch (error) {
    console.warn('Failed to load user profile from localStorage:', error);
  }
}

