import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getFirestore,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const VALID_GAME_ID = /^[a-z0-9-]{1,40}$/;
const ALLOWED_PLAYABLE_IDS = new Set([
  'sky-glider',
  'block-craft',
  'prism-breaker',
  'crown-merge',
  'four-in-a-row',
  'memory-safari',
  'sudoku-zen',
  'word-hunt',
  'snake-deluxe',
  'royal-checkers',
  'astro-dodger',
  'turbo-racer',
  'paddle-pong',
  'critter-pop',
  'tower-stacker',
  'minesweeper-pro',
  'slide-fifteen',
  'lights-out',
  'rhythm-pulse',
  'speed-math',
  'tic-tac-toe-pro',
  'reversi-club',
  'tripeaks-solitaire',
  'bubble-pop',
  'world-flags',
]);
const ALLOWED_WAVE2_IDS = new Set([
  'chess-grandmaster',
  'ludo-royal',
  'mahjong-zen',
  'tangram-studio',
  'crossword-daily',
]);

export function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null,
      isAnonymous: u ? u.isAnonymous : null,
      tenantId: u ? u.tenantId : null,
      providerInfo: u && u.providerData
        ? u.providerData.map((p) => ({ providerId: p.providerId, email: p.email }))
        : [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function sanitizePlayerName(user) {
  const raw = (user && user.displayName ? user.displayName : 'Player').trim();
  const safe = raw.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 40);
  return safe || 'Player';
}

export function isEmbeddedPreview() {
  try {
    return window.self !== window.top;
  } catch (_) {
    return true;
  }
}

export function getStandaloneUrl() {
  const u = new URL(window.location.href);
  if (u.hostname === '127.0.0.1') {
    u.hostname = 'localhost';
  }
  return u.toString();
}

export async function signInWithGoogle() {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { redirected: true, user: null };
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await signInWithPopup(auth, provider);
    return { redirected: false, user: cred.user, fallbackNeeded: false };
  } catch (err) {
    const code = err && err.code ? String(err.code) : '';
    const fallbackCodes = new Set([
      'auth/popup-blocked',
      'auth/popup-closed-by-user',
      'auth/cancelled-popup-request',
      'auth/unauthorized-domain',
    ]);
    return {
      redirected: false,
      user: null,
      errorCode: code,
      errorMessage: err instanceof Error ? err.message : String(err),
      fallbackNeeded: isEmbeddedPreview() || fallbackCodes.has(code),
      standaloneUrl: standaloneUrl.toString(),
    };
  }
}

export async function signOutPlayer() {
  await signOut(auth);
}

export function createCloudBridge(callbacks) {
  let unsubOwnScores = null;
  let unsubLeaderboard = null;
  let unsubVotes = null;

  const state = {
    user: null,
    ready: false,
    ownScores: {},
    leaderboard: [],
    votes: new Set(),
    lastError: null,
  };

  function cleanupListeners() {
    if (unsubOwnScores) { unsubOwnScores(); unsubOwnScores = null; }
    if (unsubLeaderboard) { unsubLeaderboard(); unsubLeaderboard = null; }
    if (unsubVotes) { unsubVotes(); unsubVotes = null; }
  }

  function emit() {
    if (callbacks && typeof callbacks.onChange === 'function') {
      callbacks.onChange({
        user: state.user,
        ready: state.ready,
        ownScores: Object.assign({}, state.ownScores),
        leaderboard: state.leaderboard.slice(),
        votes: Array.from(state.votes),
        lastError: state.lastError,
      });
    }
  }

  onAuthStateChanged(auth, (user) => {
    cleanupListeners();
    state.user = user || null;
    state.ready = true;
    state.lastError = null;

    if (!user) {
      state.ownScores = {};
      state.leaderboard = [];
      state.votes = new Set();
      emit();
      return;
    }

    const ownScoresQuery = query(
      collection(db, 'gameScores'),
      where('ownerId', '==', user.uid)
    );
    unsubOwnScores = onSnapshot(
      ownScoresQuery,
      (snap) => {
        const map = {};
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d && d.gameId) {
            map[d.gameId] = {
              bestScore: Number(d.bestScore || 0),
              stars: Number(d.stars || 0),
              plays: Number(d.plays || 0),
              isPublic: d.isPublic !== false,
            };
          }
        });
        state.ownScores = map;
        emit();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'gameScores');
        } catch (wrapped) {
          state.lastError = wrapped.message;
          emit();
        }
      }
    );

    const leaderboardQuery = query(
      collection(db, 'gameScores'),
      where('isPublic', '==', true),
      limit(100)
    );
    unsubLeaderboard = onSnapshot(
      leaderboardQuery,
      (snap) => {
        const rows = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d && d.gameId) {
            rows.push({
              id: docSnap.id,
              ownerId: d.ownerId,
              playerName: d.playerName || 'Player',
              gameId: d.gameId,
              bestScore: Number(d.bestScore || 0),
              stars: Number(d.stars || 0),
              plays: Number(d.plays || 0),
            });
          }
        });
        rows.sort((a, b) => b.bestScore - a.bestScore);
        state.leaderboard = rows;
        emit();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'gameScores');
        } catch (wrapped) {
          state.lastError = wrapped.message;
          emit();
        }
      }
    );

    const votesQuery = query(
      collection(db, 'wave2Votes'),
      where('ownerId', '==', user.uid)
    );
    unsubVotes = onSnapshot(
      votesQuery,
      (snap) => {
        const nextVotes = new Set();
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d && d.gameId) nextVotes.add(d.gameId);
        });
        state.votes = nextVotes;
        emit();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'wave2Votes');
        } catch (wrapped) {
          state.lastError = wrapped.message;
          emit();
        }
      }
    );

    emit();
  });

  async function saveGameScore(gameId, score, stars) {
    if (!VALID_GAME_ID.test(gameId) || !ALLOWED_PLAYABLE_IDS.has(gameId)) {
      throw new Error('Invalid gameId');
    }
    let user = auth.currentUser;
    if (!user) {
      const signInRes = await signInWithGoogle();
      if (signInRes.redirected || !signInRes.user) {
        return { saved: false, authResult: signInRes };
      }
      user = signInRes.user;
    }

    const cleanScore = Math.max(0, Math.min(100000000, Math.floor(Number(score) || 0)));
    const cleanStars = Math.max(0, Math.min(3, Math.floor(Number(stars) || 0)));
    const docId = `${user.uid}_${gameId}`;
    const docPath = `gameScores/${docId}`;
    const ref = doc(db, 'gameScores', docId);

    try {
      const txResult = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const existing = snap.exists() ? snap.data() : null;
        const prevBest = existing ? Number(existing.bestScore || 0) : 0;
        const prevStars = existing ? Number(existing.stars || 0) : 0;
        const prevPlays = existing ? Number(existing.plays || 0) : 0;

        const nextBest = Math.max(prevBest, cleanScore);
        const nextStars = Math.max(prevStars, cleanStars);
        const nextPlays = Math.min(1000000, prevPlays + 1);
        const isNewBest = cleanScore > prevBest;

        tx.set(ref, {
          ownerId: user.uid,
          playerName: sanitizePlayerName(user),
          gameId,
          bestScore: nextBest,
          stars: nextStars,
          plays: nextPlays,
          isPublic: existing && typeof existing.isPublic === 'boolean' ? existing.isPublic : true,
          updatedAt: serverTimestamp(),
        });

        return { saved: true, isNewBest, best: nextBest, stars: nextStars };
      });
      return txResult;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  }

  async function toggleWave2Vote(gameId) {
    if (!VALID_GAME_ID.test(gameId) || !ALLOWED_WAVE2_IDS.has(gameId)) {
      throw new Error('Invalid upcoming gameId');
    }
    let user = auth.currentUser;
    if (!user) {
      const signInRes = await signInWithGoogle();
      if (signInRes.redirected || !signInRes.user) {
        return { voted: false, saved: false, authResult: signInRes };
      }
      user = signInRes.user;
    }

    const docId = `${user.uid}_${gameId}`;
    const docPath = `wave2Votes/${docId}`;
    const ref = doc(db, 'wave2Votes', docId);

    try {
      const txResult = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (snap.exists()) {
          tx.delete(ref);
          return { voted: false, saved: true };
        }
        tx.set(ref, {
          ownerId: user.uid,
          gameId,
          createdAt: serverTimestamp(),
        });
        return { voted: true, saved: true };
      });
      return txResult;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  }

  return {
    getState: () => ({
      user: state.user,
      ready: state.ready,
      ownScores: Object.assign({}, state.ownScores),
      leaderboard: state.leaderboard.slice(),
      votes: Array.from(state.votes),
      lastError: state.lastError,
    }),
    signInWithGoogle,
    signOutPlayer,
    saveGameScore,
    toggleWave2Vote,
    isEmbeddedPreview,
    getStandaloneUrl,
  };
}
