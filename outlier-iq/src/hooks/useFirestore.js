import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useAuth } from './useAuth';
import toast from 'react-hot-toast';

export const useFirestore = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Save a new session to Firestore
  const saveSession = useCallback(
    async (sessionData) => {
      if (!user) {
        toast.error('You must be logged in to save sessions');
        return null;
      }

      try {
        const docRef = await addDoc(collection(db, 'sessions'), {
          userId: user.uid,
          filename: sessionData.filename,
          rowCount: sessionData.rowCount,
          columnCount: sessionData.columnCount,
          numericColumns: sessionData.numericColumns,
          outlierSummary: sessionData.outlierSummary,
          totalOutliersFound: sessionData.totalOutliersFound,
          iqrMultiplier: sessionData.iqrMultiplier,
          uploadedAt: serverTimestamp(),
        });

        toast.success('Session saved successfully!');
        return docRef.id;
      } catch (error) {
        console.error('Error saving session:', error);
        toast.error('Failed to save session');
        return null;
      }
    },
    [user]
  );

  // Load all sessions for the current user
  const loadSessions = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const q = query(
        collection(db, 'sessions'),
        where('userId', '==', user.uid),
        orderBy('uploadedAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const loadedSessions = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setSessions(loadedSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Delete a session
  const deleteSession = useCallback(
    async (sessionId) => {
      if (!user) return false;

      try {
        await deleteDoc(doc(db, 'sessions', sessionId));
        setSessions((prev) => prev.filter((session) => session.id !== sessionId));
        toast.success('Session deleted successfully');
        return true;
      } catch (error) {
        console.error('Error deleting session:', error);
        toast.error('Failed to delete session');
        return false;
      }
    },
    [user]
  );

  // Load sessions when user changes
  useEffect(() => {
    if (user) {
      loadSessions();
    } else {
      setSessions([]);
    }
  }, [user, loadSessions]);

  return {
    sessions,
    loading,
    saveSession,
    loadSessions,
    deleteSession,
  };
};
