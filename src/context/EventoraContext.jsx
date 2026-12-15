import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  EVENTORA_CATEGORIES,
  EVENTORA_ACTIVITY_LOGS,
  EVENTORA_DEMO_USERS,
  EVENTORA_EVENTS,
  EVENTORA_INITIAL_BOOKINGS
} from '../data/eventoraData';
import { SEED_DATA_ENABLED } from '../config/api';
import { eventoraApi, normalizeList, normalizeUser } from '../services/eventoraApi';
import { clearAccessToken, hasAccessToken, restoreSession, setAccessToken } from '../services/apiClient';

const EventoraContext = createContext(null);

const STORAGE_KEYS = {
  USER: 'eventora_react_user',
  USERS: 'eventora_react_users_list',
  EVENTS: 'eventora_react_events',
  SAVED: 'eventora_react_saved_events',
  BOOKINGS: 'eventora_react_bookings',
  CATEGORIES: 'eventora_react_categories',
  NEWSLETTER: 'eventora_react_newsletter'
};

function readStorage(key, fallback) {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be disabled or full; the current in-memory session still works.
  }
}

function removeStorage(key) {
  try {
    if (typeof window !== 'undefined') localStorage.removeItem(key);
  } catch {
    // Ignore unavailable storage.
  }
}

function hydrateEvents() {
  const stored = readStorage(STORAGE_KEYS.EVENTS, null);
  if (!Array.isArray(stored) || stored.length === 0) return EVENTORA_EVENTS;
  const freshById = new Map(EVENTORA_EVENTS.map((ev) => [Number(ev.event_id), ev]));
  const migrated = stored.map((ev) => {
    const fresh = freshById.get(Number(ev.event_id));
    if (fresh && (!ev.image_url || ev.image_url.startsWith('/images/'))) {
      return { ...ev, image_url: fresh.image_url, category: fresh.category };
    }
    return ev;
  });
  // Ensure new default events (like Comedy #12) are present if user had older storage
  const existingIds = new Set(migrated.map((e) => Number(e.event_id)));
  const missingDefaults = EVENTORA_EVENTS.filter((e) => !existingIds.has(Number(e.event_id)));
  return [...migrated, ...missingDefaults];
}

function hydrateCategories() {
  const stored = readStorage(STORAGE_KEYS.CATEGORIES, null);
  if (!Array.isArray(stored) || stored.length < EVENTORA_CATEGORIES.length) {
    return EVENTORA_CATEGORIES;
  }
  return stored;
}

export function EventoraProvider({ children }) {
  const [events, setEvents] = useState(() => SEED_DATA_ENABLED ? hydrateEvents() : []);
  const [bookings, setBookings] = useState(() => SEED_DATA_ENABLED ? readStorage(STORAGE_KEYS.BOOKINGS, EVENTORA_INITIAL_BOOKINGS) : []);
  const [users, setUsers] = useState(() => SEED_DATA_ENABLED ? readStorage(STORAGE_KEYS.USERS, EVENTORA_DEMO_USERS) : []);
  const [categories, setCategories] = useState(() => SEED_DATA_ENABLED ? hydrateCategories() : []);
  const [activityLogs, setActivityLogs] = useState(() => SEED_DATA_ENABLED ? EVENTORA_ACTIVITY_LOGS : []);
  const [savedIds, setSavedIds] = useState(() => SEED_DATA_ENABLED ? readStorage(STORAGE_KEYS.SAVED, [1, 4, 11]) : []);
  const [currentUser, setCurrentUser] = useState(() => SEED_DATA_ENABLED ? readStorage(STORAGE_KEYS.USER, null) : null);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(!SEED_DATA_ENABLED);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (SEED_DATA_ENABLED) writeStorage(STORAGE_KEYS.EVENTS, events);
  }, [events]);

  useEffect(() => {
    if (SEED_DATA_ENABLED) writeStorage(STORAGE_KEYS.BOOKINGS, bookings);
  }, [bookings]);

  useEffect(() => {
    if (SEED_DATA_ENABLED) writeStorage(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    if (SEED_DATA_ENABLED) writeStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    if (SEED_DATA_ENABLED) writeStorage(STORAGE_KEYS.SAVED, savedIds);
  }, [savedIds]);

  useEffect(() => {
    if (!SEED_DATA_ENABLED) return;
    if (currentUser) {
      writeStorage(STORAGE_KEYS.USER, currentUser);
    } else {
      removeStorage(STORAGE_KEYS.USER);
    }
  }, [currentUser]);

  const loadBackendData = useCallback(async () => {
    if (SEED_DATA_ENABLED) return;
    setLoading(true);
    const errors = [];
    await restoreSession();
    const [eventsResult, categoriesResult, userResult] = await Promise.allSettled([
      eventoraApi.getEvents(),
      eventoraApi.getCategories(),
      eventoraApi.getCurrentUser()
    ]);

    if (eventsResult.status === 'fulfilled') setEvents(normalizeList(eventsResult.value));
    else { setEvents([]); errors.push(`Events: ${eventsResult.reason.message}`); }
    if (categoriesResult.status === 'fulfilled') setCategories(normalizeList(categoriesResult.value));
    else { setCategories([]); errors.push(`Categories: ${categoriesResult.reason.message}`); }

    let user = null;
    if (userResult.status === 'fulfilled') {
      user = normalizeUser(userResult.value);
      setCurrentUser(user);
    } else if (userResult.reason.status !== 401) {
      errors.push(`Session: ${userResult.reason.message}`);
      setCurrentUser(null);
    } else {
      setCurrentUser(null);
    }

    if (user) {
      const [bookingsResult, savedResult, usersResult, activityResult] = await Promise.allSettled([
        eventoraApi.getBookings(),
        eventoraApi.getSavedEvents(),
        user.role === 'admin' ? eventoraApi.getUsers() : Promise.resolve([]),
        user.role === 'admin' ? eventoraApi.getActivityLogs() : Promise.resolve([])
      ]);
      if (bookingsResult.status === 'fulfilled') setBookings(normalizeList(bookingsResult.value));
      else { setBookings([]); errors.push(`Bookings: ${bookingsResult.reason.message}`); }
      if (savedResult.status === 'fulfilled') {
        setSavedIds(normalizeList(savedResult.value).map((item) => Number(item.event_id ?? item.id ?? item)));
      } else { setSavedIds([]); errors.push(`Saved events: ${savedResult.reason.message}`); }
      if (usersResult.status === 'fulfilled') setUsers(normalizeList(usersResult.value));
      else if (user.role === 'admin') { setUsers([]); errors.push(`Users: ${usersResult.reason.message}`); }
      if (activityResult.status === 'fulfilled') setActivityLogs(normalizeList(activityResult.value));
      else if (user.role === 'admin') { setActivityLogs([]); errors.push(`Activity: ${activityResult.reason.message}`); }
    } else {
      setBookings([]);
      setSavedIds([]);
      setUsers([]);
      setActivityLogs([]);
    }
    setLoadError(errors.join(' '));
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!SEED_DATA_ENABLED) void loadBackendData();
  }, [loadBackendData]);

  useEffect(() => {
    if (SEED_DATA_ENABLED) void restoreSession();
  }, []);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const runBackendAction = async (request, successMessage, onSuccess) => {
    try {
      const result = await request();
      onSuccess?.(result);
      if (successMessage) showToast(successMessage, 'success');
      return result;
    } catch (error) {
      showToast(error.message || 'The request failed. Please try again.', 'error');
      return null;
    }
  };

  useEffect(() => {
    if (SEED_DATA_ENABLED || typeof window === 'undefined') return undefined;
    const onSessionExpired = () => {
      clearAccessToken();
      setCurrentUser(null);
      setBookings([]);
      setSavedIds([]);
      showToast('Your session has expired. Please sign in again.', 'error');
    };
    window.addEventListener('eventora:session-expired', onSessionExpired);
    return () => window.removeEventListener('eventora:session-expired', onSessionExpired);
  }, []);

  const signIn = async ({ email, password }) => {
    if (SEED_DATA_ENABLED) {
      let user = users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) {
        const lower = email.toLowerCase();
        const role = lower.includes('admin') ? 'admin' : lower.includes('organizer') ? 'organizer' : 'customer';
        user = {
          user_id: Date.now(),
          full_name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase()),
          email: email.trim(),
          phone: '+91 98000 00000',
          role,
          city: 'Mumbai',
          is_active: true,
          created_at: new Date().toISOString().slice(0, 10)
        };
        setUsers((previous) => [...previous, user]);
      }
      setCurrentUser(user);
      return user;
    }

    const response = await eventoraApi.login({ email: email.trim(), password });
    setAccessToken(response?.access || response?.access_token || response?.token);
    const user = normalizeUser(response);
    if (!user?.user_id) throw new Error('The backend sign-in response did not include a user ID.');
    setCurrentUser(user);
    await loadBackendData();
    return user;
  };

  const signInGoogle = async (idToken) => {
    const response = await eventoraApi.googleLogin(idToken);
    setAccessToken(response?.access);
    const user = normalizeUser(response);
    if (!user?.user_id) throw new Error('The Google sign-in response did not include a user ID.');
    setCurrentUser(user);
    await loadBackendData();
    return user;
  };

  const signInDemo = (role) => {
    if (!SEED_DATA_ENABLED) return null;
    const demoUser = users.find((user) => user.role === role) || users[0];
    if (!demoUser) return null;
    setCurrentUser(demoUser);
    return demoUser;
  };

  const toggleSavedEvent = (eventId) => {
    const numericId = Number(eventId);
    const exists = savedIds.includes(numericId);
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(
        () => exists ? eventoraApi.unsaveEvent(numericId) : eventoraApi.saveEvent(numericId),
        exists ? 'Removed from saved events.' : 'Event saved to your wishlist.',
        () => setSavedIds((previous) => exists ? previous.filter((id) => id !== numericId) : [...previous, numericId])
      );
    }
    const next = exists ? savedIds.filter((id) => id !== numericId) : [...savedIds, numericId];
    setSavedIds(next);
    showToast(exists ? 'Removed from saved events.' : 'Event saved to your wishlist.', exists ? 'info' : 'success');
  };

  const addBooking = (booking) => {
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.createBooking(booking), 'Booking saved successfully.', (created) => {
        setBookings((previous) => [created?.booking || created || booking, ...previous]);
      });
    }
    setBookings((prev) => [booking, ...prev]);
    return booking;
  };

  const toggleBookingStatus = (bookingId, nextStatus) => {
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.updateBooking(bookingId, { status: nextStatus }), 'Booking status updated.', (updated) => {
        setBookings((previous) => previous.map((booking) => Number(booking.booking_id ?? booking.id) === Number(bookingId)
          ? { ...booking, ...(updated?.booking || updated || {}), status: nextStatus } : booking));
      });
    }
    setBookings((prev) =>
      prev.map((b) => (Number(b.booking_id) === Number(bookingId) ? { ...b, status: nextStatus } : b))
    );
  };

  const toggleCheckIn = (bookingId) => {
    if (!SEED_DATA_ENABLED) {
      const booking = bookings.find((item) => Number(item.booking_id ?? item.id) === Number(bookingId));
      if (!booking) return null;
      return runBackendAction(() => eventoraApi.updateBooking(bookingId, { checked_in: !booking.checked_in }), 'Attendee check-in log updated.', (updated) => {
        setBookings((previous) => previous.map((item) => Number(item.booking_id ?? item.id) === Number(bookingId)
          ? { ...item, ...(updated?.booking || updated || {}), checked_in: !booking.checked_in } : item));
      });
    }
    setBookings((prev) =>
      prev.map((b) => (Number(b.booking_id) === Number(bookingId) ? { ...b, checked_in: !b.checked_in } : b))
    );
    showToast('Attendee check-in log updated.', 'success');
  };

  const addEvent = (newEvent) => {
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.createEvent(newEvent), `"${newEvent.title}" was created.`, (created) => {
        setEvents((previous) => [created?.event || created || newEvent, ...previous]);
      });
    }
    setEvents((prev) => [newEvent, ...prev]);
    showToast(`"${newEvent.title}" published to Eventora!`, 'success');
  };

  const toggleEventStatus = (eventId) => {
    if (!SEED_DATA_ENABLED) {
      const current = events.find((event) => Number(event.event_id ?? event.id) === Number(eventId));
      if (!current) return null;
      const status = current.status === 'published' ? 'draft' : 'published';
      return runBackendAction(() => eventoraApi.updateEvent(eventId, { status }), 'Event status updated.', (updated) => {
        setEvents((previous) => previous.map((event) => Number(event.event_id ?? event.id) === Number(eventId)
          ? { ...event, ...(updated?.event || updated || {}), status } : event));
      });
    }
    setEvents((prev) =>
      prev.map((ev) =>
        Number(ev.event_id) === Number(eventId)
          ? { ...ev, status: ev.status === 'published' ? 'draft' : 'published' }
          : ev
      )
    );
    showToast('Event status updated.', 'info');
  };

  const deleteEvent = (eventId) => {
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.deleteEvent(eventId), 'Event removed.', () => {
        setEvents((previous) => previous.filter((event) => Number(event.event_id ?? event.id) !== Number(eventId)));
      });
    }
    setEvents((prev) => prev.filter((ev) => Number(ev.event_id) !== Number(eventId)));
    showToast('Event removed from demo catalog.', 'info');
  };

  const toggleUserStatus = (userId) => {
    if (!SEED_DATA_ENABLED) {
      const current = users.find((user) => Number(user.user_id ?? user.id) === Number(userId));
      if (!current) return null;
      const isActive = !current.is_active;
      return runBackendAction(() => eventoraApi.updateUser(userId, { is_active: isActive }), 'User account status updated.', (updated) => {
        setUsers((previous) => previous.map((user) => Number(user.user_id ?? user.id) === Number(userId)
          ? { ...user, ...(updated?.user || updated || {}), is_active: isActive } : user));
      });
    }
    setUsers((prev) =>
      prev.map((u) => (Number(u.user_id) === Number(userId) ? { ...u, is_active: !u.is_active } : u))
    );
    showToast('User account status updated.', 'info');
  };

  const addCategory = (name, description) => {
    const newCat = {
      category_id: Date.now(),
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      icon: 'bi-tag-fill',
      description
    };
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.createCategory(newCat), `Category "${name}" added.`, (created) => {
        setCategories((previous) => [...previous, created?.category || created || newCat]);
      });
    }
    setCategories((prev) => [...prev, newCat]);
    showToast(`Category "${name}" added.`, 'success');
  };

  const registerUser = async (userObj) => {
    if (!SEED_DATA_ENABLED) {
      const { user_id, is_active, created_at, ...registration } = userObj;
      const response = await eventoraApi.register(registration);
      setAccessToken(response?.access || response?.access_token || response?.token);
      const user = normalizeUser(response);
      if (!user?.user_id) throw new Error('The backend registration response did not include a user ID.');
      setCurrentUser(user);
      return user;
    }
    setUsers((prev) => [...prev, userObj]);
    setCurrentUser(userObj);
    return userObj;
  };

  const updateCurrentUserProfile = (patch) => {
    if (!currentUser) return;
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.updateProfile(patch), 'Profile settings saved.', (response) => {
        const updated = { ...currentUser, ...(response?.user || response || {}), ...patch };
        setCurrentUser(updated);
        setUsers((previous) => previous.map((user) => Number(user.user_id ?? user.id) === Number(updated.user_id) ? updated : user));
      });
    }
    const updated = { ...currentUser, ...patch };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.user_id === updated.user_id ? updated : u)));
    showToast('Profile settings saved.', 'success');
  };

  const logout = () => {
    if (hasAccessToken()) {
      void eventoraApi.logout().catch(() => undefined);
      clearAccessToken();
    }
    if (!SEED_DATA_ENABLED) {
      setBookings([]);
      setSavedIds([]);
      setUsers([]);
    }
    setCurrentUser(null);
    removeStorage(STORAGE_KEYS.USER);
    showToast('You have been signed out.', 'info');
  };

  const subscribeNewsletter = (email) => {
    if (!SEED_DATA_ENABLED) {
      return runBackendAction(() => eventoraApi.subscribeNewsletter(email), 'Subscribed to the newsletter.');
    }
    const list = readStorage(STORAGE_KEYS.NEWSLETTER, []);
    if (!list.includes(email)) {
      writeStorage(STORAGE_KEYS.NEWSLETTER, [...list, email]);
    }
    showToast('Subscribed! Weekly curated events will land in your inbox.', 'success');
  };

  const requestPasswordReset = (email) => {
    if (!SEED_DATA_ENABLED) return runBackendAction(() => eventoraApi.requestPasswordReset(email), 'Password reset instructions have been requested.');
    showToast('Password reset link sent (Demo Mode).', 'success');
    return Promise.resolve(true);
  };

  return (
    <EventoraContext.Provider
      value={{
        events,
        bookings,
        users,
        activityLogs,
        categories,
        savedIds,
        currentUser,
        setCurrentUser,
        seedDataEnabled: SEED_DATA_ENABLED,
        loading,
        loadError,
        retryLoad: loadBackendData,
        toasts,
        showToast,
        signIn,
        signInGoogle,
        signInDemo,
        toggleSavedEvent,
        addBooking,
        toggleBookingStatus,
        toggleCheckIn,
        addEvent,
        toggleEventStatus,
        deleteEvent,
        toggleUserStatus,
        addCategory,
        registerUser,
        updateCurrentUserProfile,
        logout,
        subscribeNewsletter,
        requestPasswordReset
      }}
    >
      {children}
      <div className="ev-toast-container" aria-live="polite">
        {toasts.map((t) => {
          const icon =
            t.type === 'success'
              ? 'bi-check-circle-fill'
              : t.type === 'error'
              ? 'bi-exclamation-triangle-fill'
              : 'bi-info-circle-fill';
          return (
            <div key={t.id} className={`ev-toast ${t.type}`}>
              <i className={`bi ${icon}`} />
              <span>{t.message}</span>
            </div>
          );
        })}
      </div>
    </EventoraContext.Provider>
  );
}

export function useEventora() {
  const ctx = useContext(EventoraContext);
  if (!ctx) {
    throw new Error('useEventora must be used inside EventoraProvider');
  }
  return ctx;
}
