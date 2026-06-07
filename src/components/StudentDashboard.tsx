/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  HelpCircle,
  FileText,
  AlertTriangle,
  Clock,
  Send,
  ClipboardList,
  CheckCircle,
  AlertCircle,
  Lock,
  ExternalLink,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Classroom, Material, Poll, PollResponse, Exam, Question, ExamResult, Homework, HomeworkSubmission } from '../types';

interface StudentDashboardProps {
  currentUser: any;
  userProfile: any;
}

export default function StudentDashboard({ currentUser, userProfile }: StudentDashboardProps) {
  // Navigation
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [selectedClassroom, setSelectedClassroom] = useState<Classroom | null>(null);
  const [activeTab, setActiveTab] = useState<'sync' | 'homework' | 'past-exams'>('sync');

  // Joining Class state
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Dynamic Class Resource updates
  const [materials, setMaterials] = useState<Material[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<Record<string, HomeworkSubmission>>({});
  const [students, setStudents] = useState<any[]>([]);

  // Synchronized layout values
  const [activeMaterial, setActiveMaterial] = useState<Material | null>(null);
  const [activePoll, setActivePoll] = useState<Poll | null>(null);
  const [pollVotedState, setPollVotedState] = useState<string | null>(null);
  const [activePollResponses, setActivePollResponses] = useState<any[]>([]);

  // Active exam state
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [examStudentAnswers, setExamStudentAnswers] = useState<Record<string, number>>({});
  const [examRemainingSeconds, setExamRemainingSeconds] = useState(30);
  const [examFinished, setExamFinished] = useState(false);
  const [examStrikesCount, setExamStrikesCount] = useState(0);
  const [showExamLockWarning, setShowExamLockWarning] = useState(false);

  // Submissions input
  const [homeworkInputs, setHomeworkInputs] = useState<Record<string, { answer: string; link: string }>>({});

  // Classroom ref to avoid stale closures in event listeners
  const classroomRef = useRef<Classroom | null>(null);
  useEffect(() => {
    classroomRef.current = selectedClassroom;
  }, [selectedClassroom]);

  const activeExamRef = useRef<any | null>(null);
  const examFinishedRef = useRef<boolean>(false);
  const showExamLockWarningRef = useRef<boolean>(false);
  const examStudentAnswersRef = useRef<Record<string, number>>({});
  const examStrikesCountRef = useRef<number>(0);

  useEffect(() => {
    activeExamRef.current = activeExam;
  }, [activeExam]);

  useEffect(() => {
    examFinishedRef.current = examFinished;
  }, [examFinished]);

  useEffect(() => {
    showExamLockWarningRef.current = showExamLockWarning;
  }, [showExamLockWarning]);

  useEffect(() => {
    examStudentAnswersRef.current = examStudentAnswers;
  }, [examStudentAnswers]);

  useEffect(() => {
    examStrikesCountRef.current = examStrikesCount;
  }, [examStrikesCount]);

  // Fetch list of all classes that student can access (Since standard demo, we can list classrooms they joined)
  useEffect(() => {
    if (!currentUser) return;
    const path = 'classrooms';
    
    // For simplicity and ease, we can fetch all classrooms (or filter if we save user joined lists, but let's query all available and offer Join functionality).
    // Let's listen to all classes, but remember: student can only view classes they joined or that match their entered join codes.
    // To implement persistence, we can store in LocalStorage which classroom codes they matched, so they persist across reboots!
    const savedCodesStr = localStorage.getItem(`joined_classes_${currentUser.uid}`) || '[]';
    let savedCodes: string[] = [];
    try {
      savedCodes = JSON.parse(savedCodesStr);
    } catch (_) {
      savedCodes = [];
    }

    if (savedCodes.length === 0) return;

    const q = query(collection(db, path), where('code', 'in', savedCodes));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Classroom[] = [];
      snapshot.forEach((d) => list.push({ id: d.id, ...d.data() } as any));
      setClassrooms(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [currentUser, isJoining]);

  // Handle classroom session synchronization when a classroom is chosen!
  useEffect(() => {
    if (!selectedClassroom || !currentUser) return;

    const classId = selectedClassroom.id;
    let unsubExamResult: (() => void) | null = null;
    let unsubPollResponses: (() => void) | null = null;

    // 1. Live Register Student Presence and tab monitor
    const presenceRef = doc(db, 'classrooms', classId, 'students', currentUser.uid);
    const updatePresence = async (isFocusedState: boolean) => {
      try {
        const currentCls = classroomRef.current;
        const payload: any = {
          id: currentUser.uid,
          name: currentUser.displayName || userProfile?.name || 'Öğrenci',
          isOnline: true,
          isFocused: isFocusedState,
          lastActiveAt: new Date().toISOString(),
        };

        // If lock mode is active and student is losing focus (tabbed out)
        if (currentCls?.lockModeActive && !isFocusedState) {
          payload.violationsCount = increment(1);
        }

        await setDoc(presenceRef, payload, { merge: true });
      } catch (e) {
        console.error("Presence sync failed", e);
      }
    };

    // Initial sign in presence
    updatePresence(document.hasFocus());

    // Focus/Blur event listeners
    const handleFocus = () => {
      updatePresence(true);
    };

    const handleBlur = () => {
      updatePresence(false);
      const currentCls = classroomRef.current;
      const currentExam = activeExamRef.current;
      const currentExamFinished = examFinishedRef.current;
      // IF an exam is currently active, blurs count as screen locks security violations!
      if (currentCls?.activeSession?.activeType === 'exam' && currentExam && !currentExamFinished) {
        setExamStrikesCount((prev) => {
          const next = prev + 1;
          // Sync with Firestore Result doc and trigger a persistent lock screen
          saveExamProgressWithStrikes(next, true);
          return next;
        });
        setShowExamLockWarning(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        handleBlur();
      } else {
        handleFocus();
      }
    });

    // 2. Class Sync Snapper
    const unsubClass = onSnapshot(doc(db, 'classrooms', classId), (snapshot) => {
      if (snapshot.exists()) {
        const cls = { id: snapshot.id, ...snapshot.data() } as Classroom;
        setSelectedClassroom(cls);

        // Fetch sub-details depending on current active state!
        const session = cls.activeSession;
        if (session) {
          if (session.activeType === 'none') {
            setActiveMaterial(null);
            setActivePoll(null);
            setActiveExam(null);
            setExamFinished(false);
            if (unsubExamResult) { unsubExamResult(); unsubExamResult = null; }
            if (unsubPollResponses) { unsubPollResponses(); unsubPollResponses = null; }
          } else if (session.activeType === 'material' && session.activeId) {
            getDoc(doc(db, 'classrooms', classId, 'materials', session.activeId)).then((snap) => {
              if (snap.exists()) {
                setActiveMaterial({ id: snap.id, ...snap.data() } as Material);
                setActivePoll(null);
                setActiveExam(null);
                if (unsubExamResult) { unsubExamResult(); unsubExamResult = null; }
                if (unsubPollResponses) { unsubPollResponses(); unsubPollResponses = null; }
              }
            });
          } else if (session.activeType === 'poll' && session.activeId) {
            getDoc(doc(db, 'classrooms', classId, 'polls', session.activeId)).then((snap) => {
              if (snap.exists()) {
                setActivePoll({ id: snap.id, ...snap.data() } as Poll);
                setActiveMaterial(null);
                setActiveExam(null);
                if (unsubExamResult) { unsubExamResult(); unsubExamResult = null; }
                
                // Fetch student vote state
                getDoc(doc(db, 'classrooms', classId, 'polls', session.activeId, 'responses', currentUser.uid)).then((voteSnap) => {
                  if (voteSnap.exists()) {
                    setPollVotedState(voteSnap.data()?.selectedOption || null);
                  } else {
                    setPollVotedState(null);
                  }
                });
              }
            });

            if (unsubPollResponses) unsubPollResponses();
            // Listen to total poll feedback
            unsubPollResponses = onSnapshot(collection(db, 'classrooms', classId, 'polls', session.activeId, 'responses'), (resSnap) => {
              const rlist: any[] = [];
              resSnap.forEach((d) => rlist.push(d.data()));
              setActivePollResponses(rlist);
            });
          } else if (session.activeType === 'exam' && session.activeId) {
            getDoc(doc(db, 'classrooms', classId, 'exams', session.activeId)).then((snap) => {
              if (snap.exists()) {
                const examData = { id: snap.id, ...snap.data() } as Exam;
                setActiveExam(examData);
                setActiveMaterial(null);
                setActivePoll(null);
                setCurrentQuestionIndex(0);
                if (unsubPollResponses) { unsubPollResponses(); unsubPollResponses = null; }
                
                if (unsubExamResult) unsubExamResult();
                // Real-time subscribe to student exam result so they reflect teacher force-submitting or unlocking them
                unsubExamResult = onSnapshot(doc(db, 'classrooms', classId, 'exams', session.activeId, 'results', currentUser.uid), (resSnap) => {
                  if (resSnap.exists()) {
                    const data = resSnap.data();
                    if (data?.isCompleted) {
                      setExamFinished(true);
                      setShowExamLockWarning(false);
                    } else {
                      setExamFinished(false);
                      if (data?.isLockedOut) {
                        setShowExamLockWarning(true);
                      } else {
                        setShowExamLockWarning(false);
                      }
                    }
                    if (data?.answers && JSON.stringify(data.answers) !== JSON.stringify(examStudentAnswersRef.current)) {
                      setExamStudentAnswers(data.answers);
                    }
                    if (data?.strikes !== undefined) {
                      setExamStrikesCount(data.strikes);
                    }
                  } else {
                    setExamFinished(false);
                    setShowExamLockWarning(false);
                  }
                });
              }
            });
          }
        }
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `classrooms/${classId}`));

    // 3. Homework Loader
    const unsubHw = onSnapshot(collection(db, 'classrooms', classId, 'homeworks'), (snapshot) => {
      const list: Homework[] = [];
      snapshot.forEach((d) => list.push({ id: d.id, ...d.data() } as any));
      setHomeworks(list);

      // Listen to submissions of this specific student
      list.forEach((hw) => {
        onSnapshot(doc(db, 'classrooms', classId, 'homeworks', hw.id, 'submissions', currentUser.uid), (subSnap) => {
          if (subSnap.exists()) {
            setHomeworkSubmissions((prev) => ({ ...prev, [hw.id]: { id: subSnap.id, ...subSnap.data() } as any }));
          }
        });
      });
    }, (err) => handleFirestoreError(err, OperationType.LIST, `classrooms/${classId}/homeworks`));

    // 4. Presence list monitor (to show joined classmates)
    const unsubPresence = onSnapshot(collection(db, 'classrooms', classId, 'students'), (snapshot) => {
      const ulist: any[] = [];
      snapshot.forEach((d) => {
        if (d.data().isOnline) {
          ulist.push(d.data());
        }
      });
      setStudents(ulist);
    });

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
      unsubClass();
      unsubHw();
      unsubPresence();
      if (unsubExamResult) unsubExamResult();
      if (unsubPollResponses) unsubPollResponses();
      // Set student offline on leave
      setDoc(presenceRef, { isOnline: false }, { merge: true });
    };
  }, [selectedClassroom?.id]);

  // Exam Countdown clock ticked by react interval!
  useEffect(() => {
    if (!activeExam || examFinished || showExamLockWarning) return;

    const q = activeExam.questions[currentQuestionIndex];
    if (!q) return;

    setExamRemainingSeconds(q.timeLimitSeconds);

    const timer = setInterval(() => {
      setExamRemainingSeconds((prev) => {
        if (prev <= 1) {
          // Time limit reached!
          handleNextExamQuestion();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeExam, currentQuestionIndex, examFinished, showExamLockWarning]);

  // Action: Save dynamic mid-test results & lock warnings
  const saveExamProgressWithStrikes = async (strikes: number, isLocked: boolean) => {
    if (!selectedClassroom || !activeExam || !currentUser) return;
    const path = `classrooms/${selectedClassroom.id}/exams/${activeExam.id}/results/${currentUser.uid}`;
    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'exams', activeExam.id, 'results', currentUser.uid), {
        id: currentUser.uid,
        studentName: currentUser.displayName || userProfile?.name || 'Öğrenci',
        answers: examStudentAnswersRef.current,
        strikes: strikes,
        isCompleted: false,
        isLockedOut: isLocked,
        score: 0,
        submittedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Join Classroom by entering Code
  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim() || !currentUser) return;

    setJoinError('');
    setIsJoining(true);

    try {
      const q = query(collection(db, 'classrooms'), where('code', '==', joinCode.trim()));
      const snap = await getDocs(q);

      if (snap.empty) {
        setJoinError('Hatalı sınıf kodu! Lütfen hocanızdan aldığınız 6 haneli kodu kontrol edin.');
        setIsJoining(false);
        return;
      }

      // Found code! Now save in localStorage
      const joinedCodesStr = localStorage.getItem(`joined_classes_${currentUser.uid}`) || '[]';
      const joinedCodes: string[] = JSON.parse(joinedCodesStr);
      if (!joinedCodes.includes(joinCode.trim())) {
        joinedCodes.push(joinCode.trim());
        localStorage.setItem(`joined_classes_${currentUser.uid}`, JSON.stringify(joinedCodes));
      }

      // Switch view
      const foundClass = { id: snap.docs[0].id, ...snap.docs[0].data() } as Classroom;
      setSelectedClassroom(foundClass);
      setJoinCode('');
      setIsJoining(false);
    } catch (err) {
      setJoinError('Sınıf bağlantısı kurulurken bir sorun oluştu.');
      setIsJoining(false);
    }
  };

  // Action: Cast vote during active quick poll
  const handleVotePoll = async (option: string) => {
    if (!selectedClassroom || !activePoll || !currentUser) return;

    const path = `classrooms/${selectedClassroom.id}/polls/${activePoll.id}/responses/${currentUser.uid}`;
    const vote: PollResponse = {
      id: currentUser.uid,
      studentName: currentUser.displayName || userProfile?.name || 'Öğrenci',
      selectedOption: option,
      submittedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'polls', activePoll.id, 'responses', currentUser.uid), vote);
      setPollVotedState(option);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  // Action: Record exam question response and advance
  const handleSelectExamAnswer = async (questionId: string, optionIdx: number) => {
    const updatedAnswers = { ...examStudentAnswers, [questionId]: optionIdx };
    setExamStudentAnswers(updatedAnswers);

    if (!selectedClassroom || !activeExam || !currentUser) return;
    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'exams', activeExam.id, 'results', currentUser.uid), {
        id: currentUser.uid,
        studentName: currentUser.displayName || userProfile?.name || 'Öğrenci',
        answers: updatedAnswers,
        strikes: examStrikesCountRef.current,
        isCompleted: false,
        isLockedOut: showExamLockWarningRef.current,
        score: 0,
        submittedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      console.error("Failed to sync answer response real-time", err);
    }
  };

  const handleNextExamQuestion = () => {
    if (!activeExam) return;
    if (currentQuestionIndex + 1 < activeExam.questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Finished all questions! Auto-submit
      submitCompletedExam();
    }
  };

  const submitCompletedExam = async () => {
    if (!selectedClassroom || !activeExam || !currentUser) return;

    // Calculate score
    let correctCount = 0;
    activeExam.questions.forEach((q) => {
      const studAns = examStudentAnswers[q.id];
      if (studAns !== undefined && studAns === q.correctOptionIndex) {
        correctCount += 1;
      }
    });

    const scorePct = Math.round((correctCount / activeExam.questions.length) * 100);
    const path = `classrooms/${selectedClassroom.id}/exams/${activeExam.id}/results/${currentUser.uid}`;

    const res: ExamResult = {
      id: currentUser.uid,
      studentName: currentUser.displayName || userProfile?.name || 'Öğrenci',
      answers: examStudentAnswers,
      score: scorePct,
      strikes: examStrikesCount,
      isCompleted: true,
      submittedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'exams', activeExam.id, 'results', currentUser.uid), res);
      setExamFinished(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  // Action: Submit Homework submission
  const handleSubmitHomework = async (hwId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroom || !currentUser) return;

    const data = homeworkInputs[hwId];
    if (!data || !data.answer.trim()) return;

    const path = `classrooms/${selectedClassroom.id}/homeworks/${hwId}/submissions/${currentUser.uid}`;
    const sub: HomeworkSubmission = {
      id: currentUser.uid,
      studentName: currentUser.displayName || userProfile?.name || 'Öğrenci',
      textAnswer: data.answer,
      fileUrl: data.link || '',
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'homeworks', hwId, 'submissions', currentUser.uid), sub);
      alert('Ödeviniz başarıyla teslim edildi!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleUpdateHomeworkInput = (hwId: string, field: 'answer' | 'link', val: string) => {
    setHomeworkInputs((prev) => ({
      ...prev,
      [hwId]: {
        answer: prev[hwId]?.answer || '',
        link: prev[hwId]?.link || '',
        [field]: val,
      },
    }));
  };

  const myPresenceDoc = students.find((s) => s.id === currentUser?.uid);
  const myViolationsCount = myPresenceDoc?.violationsCount || 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col" id="student-dashboard-viewport">
      {/* CENTRAL STATE LOCK MODE SHIELD */}
      {selectedClassroom?.lockModeActive && (
        <div className="fixed inset-0 bg-slate-950/95 flex flex-col items-center justify-center z-[110] p-6 text-center backdrop-blur-lg animate-fadeIn" id="central-lockdown-shield">
          <div className="bg-red-600 text-white p-5 rounded-full mb-6 animate-pulse shadow-lg shadow-red-500/30">
            <Lock className="w-14 h-14 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-serif text-slate-100 max-w-lg mb-3 tracking-tight">
            EKRAN KİLİTLİ / ODAK MODU AKTİF
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md mb-8 leading-relaxed font-light">
            Öğretmeniniz, ders akışını ve materyalleri takip etmeniz için akıllı ekran kilidini devreye aldı. Başka pencerelere veya uygulamalara geçiş yapmanız durumunda ihlal kaydı oluşturulacaktır.
          </p>
          
          <div className="grid grid-cols-2 gap-4 max-w-sm w-full mb-8">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">DURUMUNUZ</span>
              <span className={`text-[11px] font-bold ${document.hasFocus() ? 'text-emerald-400' : 'text-red-400 animate-pulse'}`}>
                {document.hasFocus() ? '● DERS ODAĞINDASINIZ' : '● ODAK KAYIP'}
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">İHLAL SAYINIZ</span>
              <span className={`text-[11px] font-mono font-bold ${myViolationsCount > 0 ? 'text-red-400 font-extrabold' : 'text-slate-300'}`}>
                {myViolationsCount} Kez Tab-Out
              </span>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono">
            Sınıf Kodu: {selectedClassroom.code} • Sunucu Saati ile Canlı Senkronize
          </div>
        </div>
      )}

      {/* EXAM FOCUS PROTECT: Lockdown Screen Modal (Hard Lock) */}
      {showExamLockWarning && (
        <div className="fixed inset-0 bg-slate-900/90 flex flex-col items-center justify-center z-[100] p-6 text-center backdrop-blur-md animate-fadeIn" id="exam-lockdown-shield">
          <div className="bg-red-500 text-white p-4 rounded-full mb-4 animate-bounce">
            <Lock className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold font-sans text-red-100 max-w-lg mb-2">
            SINAV YÖNETMELİK İHLALİ! ODAK KAYBOLDU
          </h2>
          <p className="text-slate-300 text-sm max-w-sm mb-6">
            Sınav sırasında başka uygulamalara girmek, tabı arka plana atmak ya da ekran değiştirmek kesinlikle yasaktır! Bu ihlal anlık olarak öğretmen paneline rapor edildi.
          </p>
          <div className="bg-slate-800 border border-red-500/20 text-red-400 px-4 py-2 rounded-xl text-xs font-mono font-bold mb-8">
            Güncel İhlal Sayınız: +{examStrikesCount}
          </div>
          <div className="text-xs text-slate-400 italic max-w-sm">
            Lütfen öğretmeninizden kilidinizi kaldırmasını ("Kilidi Kaldır" butonuna basmasını) isteyin. Sınava tekrar devam edebilmeniz için sadece öğretmen onay verebilir.
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* Main layout grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Column 1: Join Class & Classes list (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Join Classroom Card */}
            <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-sm">
              <h2 className="text-md font-bold text-slate-850 font-sans mb-1 flex items-center gap-1.5">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                Sınıfa Bağlan (Katıl)
              </h2>
              <p className="text-slate-400 text-xs mb-4">Öğretmeninizden aldığınız 6 haneli sınıf katılım kodunu girin.</p>
              
              <form onSubmit={handleJoinByCode} className="space-y-3">
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Hoca Sınıf Kodu (Örn: 481920)"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="w-full text-center tracking-widest font-mono text-base font-bold bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-505 focus:ring-indigo-500 p-2.5 rounded-xl transition"
                />

                {joinError && <p className="text-red-500 text-xs font-semibold">{joinError}</p>}

                <button
                  type="submit"
                  disabled={isJoining}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-sm shadow-indigo-100 cursor-pointer"
                >
                  {isJoining ? 'Bağlanıyor...' : 'Ders Sınıfına Katıl'}
                </button>
              </form>
            </div>

            {/* Joined Classes List */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block px-1">Girebileceğim Dersler</span>

              {classrooms.length === 0 ? (
                <p className="text-xs text-slate-400 italic">Henüz katıldığınız bir sınıf bulunmuyor. Sol panelden kod kullanarak hemen bir sınıfa bağlanın!</p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  {classrooms.map((cls) => {
                    const isSelected = selectedClassroom?.id === cls.id;
                    const isClassLive = cls.activeSession?.activeType && cls.activeSession.activeType !== 'none';
                    return (
                      <button
                        key={cls.id}
                        onClick={() => setSelectedClassroom(cls)}
                        className={`w-full text-left p-4 rounded-xl border transition flex justify-between items-center cursor-pointer ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                            : 'border-slate-205 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="font-bold text-slate-800 block text-sm">{cls.name}</span>
                          <span className="text-[10px] text-slate-400 font-medium block">Hoca: {cls.teacherName}</span>
                        </div>

                        {isClassLive ? (
                          <span className="bg-red-100 border border-red-200 text-red-700 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wide flex items-center gap-1 animate-pulse">
                            <span className="h-1.5 w-1.5 bg-red-500 rounded-full"></span>
                            YAYINDA
                          </span>
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-300" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Column 2: Synchronized Interactive Workspace (8 cols) */}
          <div className="lg:col-span-8">
            {!selectedClassroom ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 min-h-[440px] flex flex-col items-center justify-center">
                <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full mb-4 animate-bounce">
                  <GraduationCap className="w-10 h-10" />
                </div>
                <h3 className="text-base font-bold text-slate-800 font-sans mb-1">Ders Seçilmedi</h3>
                <p className="text-xs max-w-xs leading-relaxed">
                  Hocanızın yönettiği canlı tahtayı ve sınavları takip etmek için sol taraftan katıldığınız bir dersi seçerek canlı kanala bağlanın.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
                
                {/* Classroom Bar */}
                <div className="bg-slate-900 text-white p-5">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <h2 className="text-lg font-sans font-bold text-white leading-tight">{selectedClassroom.name}</h2>
                      <span className="text-[11px] text-slate-400 block mt-0.5 font-mono">Hoca: {selectedClassroom.teacherName}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-xs">
                      {/* Subtab selection */}
                      {[
                        { id: 'sync', name: 'Canlı Sınıf', icon: Sparkles },
                        { id: 'homework', name: 'Ödevlerim', icon: ClipboardList },
                      ].map((sub) => {
                        const Icon = sub.icon;
                        return (
                          <button
                            key={sub.id}
                            onClick={() => setActiveTab(sub.id as any)}
                            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition cursor-pointer ${
                              activeTab === sub.id
                                ? 'bg-indigo-600 text-white text-xs shadow'
                                : 'bg-slate-800 text-slate-300 text-xs hover:bg-slate-750'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{sub.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Main dynamic viewport panel */}
                <div className="p-6 min-h-[380px] bg-slate-50/30">
                  
                  {/* TAB 1: Live Sync Canvas */}
                  {activeTab === 'sync' && (
                    <div className="space-y-6">
                      
                      {/* If nothing is active */}
                      {!activeMaterial && !activePoll && !activeExam && (
                        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400 min-h-[300px] flex flex-col items-center justify-center animate-fadeIn">
                          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-3 animate-pulse">
                            <Clock className="w-6 h-6" />
                          </div>
                          <h4 className="text-sm font-bold text-slate-800 mb-1 font-sans">Eşzamanlı Yayın Bekleniyor</h4>
                          <p className="text-xs max-w-xs leading-relaxed">
                            Telefonunuz şu anda hocanın tam kontrolünde! Hoca panosundan hangi materyali, anketi veya sınavı açarsa o anlık olarak önünüze yansır.
                          </p>
                          
                          {/* Live classmates tally */}
                          <div className="mt-8 pt-4 border-t border-slate-100 w-full flex items-center justify-center gap-2">
                            <UserCheck className="w-4 h-4 text-emerald-500 animate-pulse" />
                            <span className="text-[11px] font-medium text-slate-500">Sınıfta aktif {students.length} öğrenci var</span>
                          </div>
                        </div>
                      )}

                      {/* If ACTIVE MATERIAL is shared by teacher */}
                      {activeMaterial && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 animate-fadeIn">
                          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1">
                              <BookOpen className="w-4 h-4 text-indigo-505 text-indigo-600 animate-pulse" />
                              HOCANIZIN ANLIK EKRANI
                            </span>
                            <span className="bg-indigo-100 border text-indigo-850 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                              {activeMaterial.type}
                            </span>
                          </div>

                          <h3 className="text-lg font-bold text-slate-800 font-sans">{activeMaterial.name}</h3>

                          {/* Render view matches type */}
                          <div className="bg-slate-900 rounded-2xl overflow-hidden relative border min-h-[220px] flex items-center justify-center p-4">
                            {activeMaterial.type === 'text' && (
                              <div className="text-left w-full max-w-xl text-slate-200 font-sans space-y-2 py-4">
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{activeMaterial.content}</p>
                              </div>
                            )}

                            {activeMaterial.type === 'image' && (
                              <img
                                src={activeMaterial.url || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80'}
                                alt="Ders Paylaşımı"
                                referrerPolicy="no-referrer"
                                className="max-h-80 object-contain rounded-xl w-full"
                              />
                            )}

                            {activeMaterial.type === 'video' && (
                              <div className="w-full text-center text-xs text-slate-300 py-8 space-y-4">
                                <p className="text-sm font-medium">Hocanız ders anlatım videosu başlattı:</p>
                                <a
                                  href={activeMaterial.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mx-auto block w-max bg-indigo-600 font-bold text-white rounded-xl px-4 py-2 hover:scale-105 active:scale-95 transition cursor-pointer shadow-md shadow-indigo-900/30"
                                >
                                  Videoyu Yeni Tabda Oynat
                                </a>
                              </div>
                            )}

                            {activeMaterial.type === 'link' && (
                              <div className="w-full text-center text-xs text-slate-300 py-8 space-y-4">
                                <p className="text-sm font-medium">Hocanız bir dış doküman/web bağlantısı paylaştı:</p>
                                <a
                                  href={activeMaterial.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mx-auto bg-slate-800 border-2 border-slate-700 block w-max rounded-xl px-4 py-2 hover:scale-105 active:scale-95 text-indigo-300 font-bold transition flex items-center gap-1.5 cursor-pointer"
                                >
                                  Bağlantıyı Aç
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* If ACTIVE POLL is shared */}
                      {activePoll && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 animate-fadeIn">
                          <div className="flex justify-between items-center pb-3 border-b border-indigo-100">
                            <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest block flex items-center gap-1">
                              <HelpCircle className="w-4 h-4 text-indigo-500 animate-pulse" />
                              HOCANIZDAN ANLIK SORU var!
                            </span>
                          </div>

                          <h3 className="text-base font-bold text-slate-800 font-sans mb-4">{activePoll.question}</h3>

                          {pollVotedState ? (
                            <div className="space-y-4">
                              <div className="bg-indigo-50/50 border border-indigo-100/50 p-3 rounded-xl text-indigo-800 text-xs font-semibold">
                                Cevabınızı gönderdiniz: <span className="font-bold underline">{pollVotedState}</span>
                              </div>

                              {/* Realtime progress */}
                              <div className="space-y-3 pt-2 text-xs">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sınıf oy dağılımı:</span>
                                {activePoll.options.map((opt) => {
                                  const votesCount = activePollResponses.filter(r => r.selectedOption === opt).length;
                                  const pct = activePollResponses.length > 0 ? Math.round((votesCount / activePollResponses.length) * 100) : 0;
                                  return (
                                    <div key={opt} className="space-y-1">
                                      <div className="flex justify-between font-medium text-slate-600">
                                        <span>{opt}</span>
                                        <span>%{pct} ({votesCount} Kişi)</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div
                                          className="bg-indigo-505 bg-indigo-500 h-2 rounded-full transition-all duration-300"
                                          style={{ width: `${pct}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 gap-2.5">
                              {activePoll.options.map((opt) => (
                                <button
                                  key={opt}
                                  onClick={() => handleVotePoll(opt)}
                                  className="w-full text-left bg-indigo-50 hover:bg-indigo-100/80 active:scale-[0.99] transition border border-indigo-100 p-4 rounded-xl text-indigo-900 font-bold text-xs"
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* If ACTIVE EXAM is launched by teacher */}
                      {activeExam && (
                        <div className="bg-white border-2 border-emerald-400 rounded-2xl p-6 shadow-md space-y-4 animate-fadeIn select-none">
                          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1 font-sans">
                              <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
                              SÜRELİ SINAV: {activeExam.title}
                            </span>
                            <span className="bg-red-100 border border-red-200 text-red-700 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full animate-pulse">
                              FOCUS KİLİDİ AKTİF
                            </span>
                          </div>

                          {examFinished ? (
                            <div className="text-center py-6 space-y-3">
                              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                              <h3 className="text-md font-bold text-slate-800">Sınav Tamamlandı!</h3>
                              <p className="text-xs text-slate-400">Sonuçlarınız hocanıza anlık olarak raporlanmaktadır.</p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {/* Clock countdown indicator */}
                              <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400 font-medium">
                                  Soru {currentQuestionIndex + 1} / {activeExam.questions.length}
                                </span>
                                
                                <div className="bg-red-50 border border-red-100 text-red-650 px-3 py-1 rounded-lg flex items-center space-x-1.5 text-xs font-bold font-mono">
                                  <Clock className="w-4 h-4 animate-spin text-red-400" />
                                  <span>{examRemainingSeconds} saniye</span>
                                </div>
                              </div>

                              {/* Question display */}
                              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                                <h4 className="text-sm font-bold text-slate-800">{activeExam.questions[currentQuestionIndex]?.text}</h4>
                              </div>

                              {/* Options */}
                              <div className="grid grid-cols-1 gap-2">
                                {activeExam.questions[currentQuestionIndex]?.options.map((opt, optIdx) => {
                                  const isSelected = examStudentAnswers[activeExam.questions[currentQuestionIndex].id] === optIdx;
                                  return (
                                    <button
                                      key={opt}
                                      onClick={() => handleSelectExamAnswer(activeExam.questions[currentQuestionIndex].id, optIdx)}
                                      className={`w-full text-left p-3 rounded-xl border text-xs transition font-semibold ${
                                        isSelected
                                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                          : 'border-slate-200 bg-white hover:bg-slate-50'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Next question */}
                              <div className="flex justify-end pt-2">
                                <button
                                  onClick={handleNextExamQuestion}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                                >
                                  {currentQuestionIndex + 1 === activeExam.questions.length ? 'Sınavı Tamamla' : 'Sonraki Soru >'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: Homework list for students */}
                  {activeTab === 'homework' && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 mb-1 font-sans">Ders Ödevleri</h3>
                        <p className="text-slate-400 text-xs">Aşağıdan ödevlerinizi takip edin, cevaplayıp linkler yükleyerek hocanıza gönderin.</p>
                      </div>

                      {homeworks.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Dersi veren hoca henüz ödev eklemedi.</p>
                      ) : (
                        <div className="space-y-4">
                          {homeworks.map((hw) => {
                            const sub = homeworkSubmissions[hw.id];
                            return (
                              <div key={hw.id} className="bg-white border rounded-2xl p-4 shadow-sm space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-2.5 gap-2">
                                  <div>
                                    <h4 className="text-sm font-bold text-slate-800">{hw.title}</h4>
                                    <p className="text-xs text-slate-500">{hw.description}</p>
                                  </div>
                                  <span className="text-[10px] bg-slate-50 border px-2 py-0.5 rounded font-mono text-slate-500">
                                    Son Tarih: {hw.deadline || 'Sınır Yok'}
                                  </span>
                                </div>

                                {sub ? (
                                  <div className="bg-slate-50 border rounded-xl p-3 text-xs space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span className="font-bold text-slate-600 uppercase tracking-wide">TESLİM EDİLDİ</span>
                                      <span className={`font-bold px-2 py-0.5 rounded ${
                                        sub.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : sub.status === 'submitted' ? 'bg-yellow-100 text-yellow-850' : 'bg-red-100 text-red-800'
                                      }`}>
                                        {sub.status === 'approved' ? 'Kabul Edildi' : sub.status === 'submitted' ? 'Kontrol Bekleniyor' : 'Yeniden Teslim'}
                                      </span>
                                    </div>
                                    <p className="text-slate-600 italic">"Cevap: {sub.textAnswer}"</p>
                                    {sub.grade && (
                                      <div className="bg-white border p-2 rounded text-indigo-700 font-bold font-mono">
                                        Aldığınız Not: {sub.grade}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <form onSubmit={(e) => handleSubmitHomework(hw.id, e)} className="space-y-3">
                                    <div className="grid grid-cols-1 gap-2">
                                      <textarea
                                        required
                                        placeholder="Buraya ödev açıklamanızı veya çözüm metninizi yazın..."
                                        value={homeworkInputs[hw.id]?.answer || ''}
                                        onChange={(e) => handleUpdateHomeworkInput(hw.id, 'answer', e.target.value)}
                                        className="bg-slate-50 border text-xs border-slate-205 rounded-xl p-3 w-full h-20 focus:outline-none"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Dosya/Bağlantı Linki (Örn: Drive, GitHub link vb.)"
                                        value={homeworkInputs[hw.id]?.link || ''}
                                        onChange={(e) => handleUpdateHomeworkInput(hw.id, 'link', e.target.value)}
                                        className="bg-slate-50 border text-xs border-slate-250 rounded-xl px-3 p-2 w-full focus:outline-none"
                                      />
                                    </div>
                                    <button
                                      type="submit"
                                      className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                      <span>Ödevi Gönder</span>
                                    </button>
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
