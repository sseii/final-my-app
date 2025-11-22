import { useState, useEffect } from 'react';

// Module-level state
let manuallyRegisteredFriendsState = [];
let appRegisteredFriendsState = [];
let listeners = new Set();

// Function to notify all listeners of state changes
const notifyListeners = () => {
  listeners.forEach((listener) => {
    listener({
      manuallyRegistered: manuallyRegisteredFriendsState,
      appRegistered: appRegisteredFriendsState,
    });
  });
};

// Hook to get manually registered friends
export function useManuallyRegisteredFriends() {
  const [friends, setFriends] = useState(manuallyRegisteredFriendsState);

  useEffect(() => {
    const listener = ({ manuallyRegistered }) => {
      setFriends(manuallyRegistered);
    };
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  return friends;
}

// Hook to get app registered friends
export function useAppRegisteredFriends() {
  const [friends, setFriends] = useState(appRegisteredFriendsState);

  useEffect(() => {
    const listener = ({ appRegistered }) => {
      setFriends(appRegistered);
    };
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  return friends;
}

// Function to get manually registered friends (non-hook version)
export function getManuallyRegisteredFriends() {
  return manuallyRegisteredFriendsState;
}

// Function to get app registered friends (non-hook version)
export function getAppRegisteredFriends() {
  return appRegisteredFriendsState;
}

// Function to add a manually registered friend
export function addManuallyRegisteredFriend(friend) {
  const newFriend = {
    id: friend.id?.toString() || Date.now().toString(), // 백엔드 id 우선 사용
    ...friend,
    isFavorite: false,
    score: friend.score || 0,
  };
  manuallyRegisteredFriendsState = [...manuallyRegisteredFriendsState, newFriend];
  notifyListeners();
  saveToStorage();
}


// Function to update a friend
export function updateFriend(friendId, updates, isManuallyRegistered = true) {
  if (isManuallyRegistered) {
    manuallyRegisteredFriendsState = manuallyRegisteredFriendsState.map((friend) =>
      friend.id === friendId ? { ...friend, ...updates } : friend
    );
  } else {
    appRegisteredFriendsState = appRegisteredFriendsState.map((friend) =>
      friend.id === friendId ? { ...friend, ...updates } : friend
    );
  }
  notifyListeners();
  saveToStorage();
}

// Function to toggle favorite status
export function toggleFavorite(friendId, isManuallyRegistered = true) {
  if (isManuallyRegistered) {
    manuallyRegisteredFriendsState = manuallyRegisteredFriendsState.map((friend) =>
      friend.id === friendId ? { ...friend, isFavorite: !friend.isFavorite } : friend
    );
  } else {
    appRegisteredFriendsState = appRegisteredFriendsState.map((friend) =>
      friend.id === friendId ? { ...friend, isFavorite: !friend.isFavorite } : friend
    );
  }
  notifyListeners();
  saveToStorage();
}

// Function to save to storage
function saveToStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(
        'manuallyRegisteredFriends',
        JSON.stringify(manuallyRegisteredFriendsState)
      );
      window.localStorage.setItem(
        'appRegisteredFriends',
        JSON.stringify(appRegisteredFriendsState)
      );
    } catch (error) {
      console.warn('Failed to save friends to localStorage:', error);
    }
  }
}

// Initialize from storage if available
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const storedManually = window.localStorage.getItem('manuallyRegisteredFriends');
    if (storedManually) {
      manuallyRegisteredFriendsState = JSON.parse(storedManually);
    }

    const storedApp = window.localStorage.getItem('appRegisteredFriends');
    if (storedApp) {
      appRegisteredFriendsState = JSON.parse(storedApp);
    }

    notifyListeners();
  } catch (error) {
    console.warn('Failed to load friends from localStorage:', error);
  }
}

