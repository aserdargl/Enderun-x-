/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Plus,
  Play,
  Square,
  BookOpen,
  FileText,
  Video,
  BarChart2,
  Trash2,
  Users,
  AlertOctagon,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  ChevronRight,
  ClipboardList,
  Lock,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Classroom, Material, Poll, Exam, Question, Homework, HomeworkSubmission, ClassroomStudent } from '../types';

interface TeacherDashboardProps {
  currentUser: any;
  userProfile: any;
}

export default function TeacherDashboard({ currentUser, userProfile }: TeacherDashboardProps) {
  // Navigation & UI tabs
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [selectedClassroom, setSelectedClassroom] = useState<Classroom | null>(null);
  const [currentTab, setCurrentTab] = useState<'live' | 'materials' | 'polls' | 'exams' | 'homework' | 'students'>('live');

  // Loading & Action states
  const [isCreatingClass, setIsCreatingClass] = useState(false);
  const [newClassName, setNewClassName] = useState('');

  // Subcollection states for selected classroom
  const [materials, setMaterials] = useState<Material[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [students, setStudents] = useState<ClassroomStudent[]>([]);

  // Sub-detail monitors/submissions
  const [livePollResponses, setLivePollResponses] = useState<any[]>([]);
  const [liveExamResults, setLiveExamResults] = useState<any[]>([]);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<Record<string, HomeworkSubmission[]>>({});

  // Inputs for creating sub-entities
  const [newMaterial, setNewMaterial] = useState({ name: '', type: 'text' as any, url: '', content: '' });
  const [newPoll, setNewPoll] = useState({ question: '', option1: '', option2: '', option3: '', option4: '' });
  const [newHomework, setNewHomework] = useState({ title: '', description: '', deadline: '' });
  
  // Quiz creator state
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamQuestions, setNewExamQuestions] = useState<Question[]>([]);
  const [tempQuestion, setTempQuestion] = useState({
    text: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correctIndex: 0,
    timeLimit: 30
  });

  // Load classrooms on start
  useEffect(() => {
    if (!currentUser) return;
    const path = 'classrooms';
    const q = query(collection(db, path), where('teacherId', '==', currentUser.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Classroom[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as any);
      });
      setClassrooms(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Load resources for selected classroom
  useEffect(() => {
    if (!selectedClassroom) return;

    const classId = selectedClassroom.id;

    // Materials
    const matPath = `classrooms/${classId}/materials`;
    const unsubMat = onSnapshot(collection(db, matPath), (snapshot) => {
      const list: Material[] = [];
      snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as any));
      setMaterials(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, matPath));

    // Polls
    const pollPath = `classrooms/${classId}/polls`;
    const unsubPoll = onSnapshot(collection(db, pollPath), (snapshot) => {
      const list: Poll[] = [];
      snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as any));
      setPolls(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, pollPath));

    // Exams
    const examPath = `classrooms/${classId}/exams`;
    const unsubExam = onSnapshot(collection(db, examPath), (snapshot) => {
      const list: Exam[] = [];
      snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as any));
      setExams(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, examPath));

    // Homeworks
    const hwPath = `classrooms/${classId}/homeworks`;
    const unsubHw = onSnapshot(collection(db, hwPath), (snapshot) => {
      const list: Homework[] = [];
      snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as any));
      setHomeworks(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, hwPath));

    // Live Registered Students Presence
    const studPath = `classrooms/${classId}/students`;
    const unsubStud = onSnapshot(collection(db, studPath), (snapshot) => {
      const list: ClassroomStudent[] = [];
      snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as any));
      setStudents(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, studPath));

    // Classroom document monitor (to keep classroom sync updated)
    const classDocPath = `classrooms/${classId}`;
    const unsubClassDoc = onSnapshot(doc(db, 'classrooms', classId), (snapshot) => {
      if (snapshot.exists()) {
        setSelectedClassroom({ id: snapshot.id, ...snapshot.data() } as any);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, classDocPath));

    return () => {
      unsubMat();
      unsubPoll();
      unsubExam();
      unsubHw();
      unsubStud();
      unsubClassDoc();
    };
  }, [selectedClassroom?.id]);

  // Load submissions for dynamic content (active live session tracking)
  useEffect(() => {
    if (!selectedClassroom || !selectedClassroom.activeSession) return;
    const { activeType, activeId } = selectedClassroom.activeSession;
    const classId = selectedClassroom.id;

    if (activeType === 'poll' && activeId) {
      const path = `classrooms/${classId}/polls/${activeId}/responses`;
      const unsub = onSnapshot(collection(db, path), (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setLivePollResponses(list);
      });
      return () => unsub();
    }

    if (activeType === 'exam' && activeId) {
      const path = `classrooms/${classId}/exams/${activeId}/results`;
      const unsub = onSnapshot(collection(db, path), (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setLiveExamResults(list);
      });
      return () => unsub();
    }
  }, [selectedClassroom?.id, selectedClassroom?.activeSession?.activeId, selectedClassroom?.activeSession?.activeType]);

  // Load homework submissions on demand inside homework views
  useEffect(() => {
    if (!selectedClassroom || homeworks.length === 0) return;
    const unsubscribers = homeworks.map((hw) => {
      const path = `classrooms/${selectedClassroom.id}/homeworks/${hw.id}/submissions`;
      return onSnapshot(collection(db, path), (snapshot) => {
        const list: HomeworkSubmission[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() } as any));
        setHomeworkSubmissions((prev) => ({ ...prev, [hw.id]: list }));
      });
    });

    return () => unsubscribers.forEach((fn) => fn());
  }, [selectedClassroom?.id, homeworks]);

  // Action: Create Classroom
  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit Join Code
    const path = 'classrooms';

    try {
      const docRef = doc(collection(db, path));
      const newClass: Classroom = {
        id: docRef.id,
        name: newClassName,
        teacherId: currentUser.uid,
        teacherName: currentUser.displayName || userProfile?.name || 'Öğretmen',
        code,
        activeSession: {
          activeType: 'none',
          activeId: '',
          updatedAt: new Date().toISOString(),
        },
        createdAt: new Date().toISOString(),
      };

      await setDoc(docRef, newClass);
      setNewClassName('');
      setIsCreatingClass(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  // Action: Delete Classroom
  const handleDeleteClassroom = async (classId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Sınıfı silmek istediğinizden emin misiniz?')) return;
    const path = `classrooms/${classId}`;
    try {
      await deleteDoc(doc(db, 'classrooms', classId));
      if (selectedClassroom?.id === classId) {
        setSelectedClassroom(null);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  // Action: Trigger Real-time Presentation Synchronizer
  const handleToggleLiveSession = async (type: 'material' | 'poll' | 'exam', id: string, pageNum = 0) => {
    if (!selectedClassroom) return;
    const currentActive = selectedClassroom.activeSession;
    const path = `classrooms/${selectedClassroom.id}`;

    const isCurrentlyActive = currentActive?.activeType === type && currentActive?.activeId === id;

    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id), {
        ...selectedClassroom,
        activeSession: {
          activeType: isCurrentlyActive ? 'none' : type,
          activeId: isCurrentlyActive ? '' : id,
          currentPage: pageNum,
          updatedAt: new Date().toISOString(),
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Action: Stop Live sync presentation
  const handleStopLiveSession = async () => {
    if (!selectedClassroom) return;
    const path = `classrooms/${selectedClassroom.id}`;
    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id), {
        ...selectedClassroom,
        activeSession: {
          activeType: 'none',
          activeId: '',
          currentPage: 0,
          updatedAt: new Date().toISOString(),
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Action: Toggle Classroom Lock Mode (Central Lock Mechanism)
  const handleToggleLockMode = async () => {
    if (!selectedClassroom) return;
    const path = `classrooms/${selectedClassroom.id}`;
    const nextLockState = !selectedClassroom.lockModeActive;
    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id), {
        ...selectedClassroom,
        lockModeActive: nextLockState,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Action: Create Material
  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroom || !newMaterial.name.trim()) return;

    const path = `classrooms/${selectedClassroom.id}/materials`;
    try {
      const docRef = doc(collection(db, 'classrooms', selectedClassroom.id, 'materials'));
      const mat: Material = {
        id: docRef.id,
        name: newMaterial.name,
        type: newMaterial.type,
        url: newMaterial.url,
        content: newMaterial.content,
        createdAt: new Date().toISOString(),
      };
      await setDoc(docRef, mat);
      setNewMaterial({ name: '', type: 'text', url: '', content: '' });
      setCurrentTab('live');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  // Action: Create Quick Poll
  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroom || !newPoll.question.trim()) return;

    const path = `classrooms/${selectedClassroom.id}/polls`;
    const opts = [newPoll.option1, newPoll.option2, newPoll.option3, newPoll.option4].filter(Boolean);

    try {
      const docRef = doc(collection(db, 'classrooms', selectedClassroom.id, 'polls'));
      const poll: Poll = {
        id: docRef.id,
        question: newPoll.question,
        options: opts,
        createdAt: new Date().toISOString(),
      };
      await setDoc(docRef, poll);
      setNewPoll({ question: '', option1: '', option2: '', option3: '', option4: '' });
      setCurrentTab('live');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  // Action: Add Temporary Question to Exam Draft
  const handleAddExamQuestionTemp = () => {
    if (!tempQuestion.text.trim()) return;
    const q: Question = {
      id: Math.random().toString(36).substr(2, 9),
      text: tempQuestion.text,
      options: [tempQuestion.option1, tempQuestion.option2, tempQuestion.option3, tempQuestion.option4].filter(Boolean),
      correctOptionIndex: tempQuestion.correctIndex,
      timeLimitSeconds: Number(tempQuestion.timeLimit),
    };
    setNewExamQuestions([...newExamQuestions, q]);
    setTempQuestion({ text: '', option1: '', option2: '', option3: '', option4: '', correctIndex: 0, timeLimit: 30 });
  };

  // Action: Create Exam Definition
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroom || !newExamTitle.trim() || newExamQuestions.length === 0) return;

    const path = `classrooms/${selectedClassroom.id}/exams`;
    try {
      const docRef = doc(collection(db, 'classrooms', selectedClassroom.id, 'exams'));
      const exam: Exam = {
        id: docRef.id,
        title: newExamTitle,
        questions: newExamQuestions,
        createdAt: new Date().toISOString(),
      };
      await setDoc(docRef, exam);
      setNewExamTitle('');
      setNewExamQuestions([]);
      setCurrentTab('live');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  // Action: Create Homework
  const handleCreateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroom || !newHomework.title.trim()) return;

    const path = `classrooms/${selectedClassroom.id}/homeworks`;
    try {
      const docRef = doc(collection(db, 'classrooms', selectedClassroom.id, 'homeworks'));
      const hw: Homework = {
        id: docRef.id,
        title: newHomework.title,
        description: newHomework.description,
        deadline: newHomework.deadline,
        createdAt: new Date().toISOString(),
      };
      await setDoc(docRef, hw);
      setNewHomework({ title: '', description: '', deadline: '' });
      setCurrentTab('homework');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  // Action: Accept/Reject/Grade Homework
  const handleReviewHomework = async (hwId: string, studId: string, status: 'approved' | 'rejected', grade: string) => {
    if (!selectedClassroom) return;
    const path = `classrooms/${selectedClassroom.id}/homeworks/${hwId}/submissions/${studId}`;
    try {
      await setDoc(
        doc(db, 'classrooms', selectedClassroom.id, 'homeworks', hwId, 'submissions', studId),
        { status, grade },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Action: Force complete dynamic exam for student
  const handleForceFinishStudentExam = async (studentId: string, examId: string) => {
    if (!selectedClassroom) return;
    const path = `classrooms/${selectedClassroom.id}/exams/${examId}/results/${studentId}`;
    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'exams', examId, 'results', studentId), {
        isCompleted: true,
        submittedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Action: Remove lock / allow student to continue exam after blur infraction
  const handleUnlockStudentExam = async (studentId: string, examId: string) => {
    if (!selectedClassroom) return;
    const path = `classrooms/${selectedClassroom.id}/exams/${examId}/results/${studentId}`;
    try {
      await setDoc(doc(db, 'classrooms', selectedClassroom.id, 'exams', examId, 'results', studentId), {
        isLockedOut: false,
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col" id="teacher-dashboard-viewport">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* Main Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="font-sans font-bold text-3xl text-slate-855 tracking-tight font-serif pb-1">Hoca Yönetim Paneli</h1>
            <p className="text-slate-500 text-xs">Synchronous presentation, real-time material feed and lockdown exam control</p>
          </div>

          <button
            onClick={() => setIsCreatingClass(!isCreatingClass)}
            id="create-new-classroom-btn"
            className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl transition shadow-md shadow-indigo-100 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Yeni Sınıf Oluştur</span>
          </button>
        </div>

        {/* Create Classroom Modal/Form */}
        {isCreatingClass && (
          <div className="mb-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm max-w-lg transition animate-fadeIn">
            <h2 className="text-lg font-bold text-slate-850 mb-4 font-sans font-serif">Yeni Akıllı Sınıf Oluşturun</h2>
            <form onSubmit={handleCreateClassroom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Sınıf / Ders Başlığı</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: 10-A Fizik Laboratuvarı, Matematik Analiz"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsCreatingClass(false)}
                  className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-100 rounded-lg transition animate-none cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg text-xs transition cursor-pointer shadow-sm"
                >
                  Oluştur (Kod Üret)
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Grid: Classrooms Selection vs Class Control Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Column 1: Classroom List (3 cols desktop) */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-md font-bold text-slate-700 font-sans tracking-tight uppercase px-1">Sınıflarım</h2>
            
            {classrooms.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400">
                <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-sm">Henüz bir akıllı sınıf oluşturmadınız.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {classrooms.map((cls) => {
                  const isSelected = selectedClassroom?.id === cls.id;
                  const liveStatus = cls.activeSession?.activeType && cls.activeSession.activeType !== 'none';

                  return (
                    <div
                      key={cls.id}
                      onClick={() => {
                        setSelectedClassroom(cls);
                        setCurrentTab('live');
                      }}
                      className={`cursor-pointer border text-left p-4 rounded-xl transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 shadow-sm shadow-indigo-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-sans font-bold text-slate-800 text-base">{cls.name}</span>
                            {liveStatus && (
                              <span className="flex h-2.5 w-2.5 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400 font-mono block mt-1">Kod: {cls.code}</span>
                        </div>
                        
                        <button
                          onClick={(e) => handleDeleteClassroom(cls.id, e)}
                          className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-100 transition"
                          title="Sınıfı Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          Aktif Kontrol
                        </span>
                        <span className="flex items-center text-indigo-650 font-bold">
                          Yönet
                          <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2: Dashboard Control Panel (8 cols desktop) */}
          <div className="lg:col-span-8">
            {!selectedClassroom ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400 min-h-[400px] flex flex-col items-center justify-center">
                <div className="bg-teal-50 text-teal-600 p-4 rounded-full mb-4">
                  <BookOpen className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 font-sans mb-1">Ders Seçilmedi</h3>
                <p className="text-sm max-w-sm">
                  Öğrencilerle eşzamanlı şekilde veri ve ekran yönetmek için sol panelden bir sınıf seçin veya yeni bir sınıf ekleyin.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
                
                {/* Classroom Header */}
                <div className="bg-slate-900 text-white p-6 relative">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-sans font-bold text-white tracking-tight">{selectedClassroom.name}</h2>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-400">
                        <span className="bg-slate-800 border border-slate-700 font-mono text-indigo-400 font-bold px-2 py-0.5 rounded">
                          KATILIM KODU: {selectedClassroom.code}
                        </span>
                        <span>•</span>
                        <span>Canlı Ekran Senkronizasyonu Aktif</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Central Lock Mode Toggle */}
                      <button
                        onClick={handleToggleLockMode}
                        className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold text-xs tracking-wide transition cursor-pointer border ${
                          selectedClassroom.lockModeActive
                            ? 'bg-red-650 hover:bg-red-700 text-white border-red-500 animate-pulse shadow-md shadow-red-950/40'
                            : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700 hover:border-slate-650'
                        }`}
                        title="Tüm öğrencilerin sekmeler arası geçiş yapmasını engellemek için ekranı kilitleyin"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{selectedClassroom.lockModeActive ? 'KİLİT MODU: AKTİF' : 'KİLİT MODU: KAPALI'}</span>
                      </button>

                      {/* Active session floating indicator */}
                      {selectedClassroom.activeSession?.activeType !== 'none' ? (
                        <div className="bg-red-500/15 border border-red-500/30 text-red-400 px-3 py-1.5 rounded-lg flex items-center space-x-2 text-xs">
                          <span className="h-2 w-2 bg-red-500 rounded-full animate-ping"></span>
                          <span className="font-bold uppercase tracking-wider">
                            Canlı Yayın: {selectedClassroom.activeSession?.activeType === 'material' ? 'Materyal' : selectedClassroom.activeSession?.activeType === 'poll' ? 'Anket' : 'Sınav'}
                          </span>
                          <button
                            onClick={handleStopLiveSession}
                            className="bg-red-600 hover:bg-red-700 text-white rounded px-2 py-0.5 font-medium flex items-center transition cursor-pointer"
                          >
                            <Square className="w-2.5 h-2.5 mr-1" />
                            Yayını Kapat
                          </button>
                        </div>
                      ) : (
                        <div className="bg-slate-800 border border-slate-700 text-slate-300 px-3 py-1.5 rounded-lg flex items-center space-x-2 text-xs">
                          <span className="h-2 w-2 bg-slate-500 rounded-full"></span>
                          <span>Canlı Yayın Pasif (Hoca Serbest)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sub-navigation Tabs */}
                <div className="border-b border-slate-100 bg-slate-50/50 flex flex-wrap" id="class-control-tabs">
                  {[
                    { id: 'live', name: 'Canlı Ekran Kontrolü', icon: Play },
                    { id: 'students', name: 'Öğrenci İzleme', icon: Users },
                    { id: 'homework', name: 'Ödev Takip', icon: ClipboardList },
                    { id: 'materials', name: 'Materyal Ekle', icon: BookOpen },
                    { id: 'polls', name: 'Anket Oluştur', icon: BarChart2 },
                    { id: 'exams', name: 'Sınav Oluştur', icon: FileText },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setCurrentTab(tab.id as any)}
                        className={`flex items-center space-x-2 px-4 py-3.5 border-b-2 text-xs font-semibold tracking-wide transition uppercase cursor-pointer ${
                          currentTab === tab.id
                            ? 'border-indigo-600 text-indigo-650 bg-white shadow-sm'
                            : 'border-transparent text-slate-500 hover:text-slate-850 hover:bg-slate-100/50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Content Panel Body */}
                <div className="p-6 min-h-[360px]">
                  
                  {/* TAB 1: Live Presentation Control */}
                  {currentTab === 'live' && (
                    <div className="space-y-8">
                      <div>
                        <h3 className="text-base font-bold text-slate-800 mb-1 font-sans">Anlık Ekran Kontrol Sistemi</h3>
                        <p className="text-slate-400 text-xs mb-4">
                          Buradan açtığınız her şey, sınıftaki öğrencilerin cihazlarında (telefon/bilgisayar) gerçek zamanlı olarak otomatik olarak görüntülenir.
                        </p>
                      </div>

                      {/* Sync Item 1: Materials */}
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                        <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-slate-500" />
                          Ders Materyali Senkronizasyonu
                        </h4>

                        {materials.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Kayıtlı ders materyali bulunamadı. "Materyal Ekle" sekmesinden PDF, video veya slayt ekleyebilirsiniz.</p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2">
                            {materials.map((mat) => {
                              const isActive = selectedClassroom.activeSession?.activeType === 'material' && selectedClassroom.activeSession.activeId === mat.id;
                              return (
                                <div
                                  key={mat.id}
                                  className={`p-3 rounded-xl border flex items-center justify-between text-xs transition ${
                                    isActive
                                      ? 'bg-indigo-50 border-indigo-200 shadow-sm'
                                      : 'bg-white border-slate-150 hover:border-slate-300'
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center space-x-2">
                                      <span className="font-bold text-slate-700">{mat.name}</span>
                                      <span className="bg-slate-100 border text-[9px] font-medium text-slate-500 px-1.5 py-0.5 rounded uppercase">
                                        {mat.type}
                                      </span>
                                    </div>
                                    <span className="text-[11px] text-slate-400 block mt-1 font-mono truncate max-w-xs">{mat.url || mat.content}</span>
                                  </div>

                                  <button
                                    onClick={() => handleToggleLiveSession('material', mat.id)}
                                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                                      isActive
                                        ? 'bg-red-600 hover:bg-red-700 text-white'
                                        : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-850'
                                    }`}
                                  >
                                    {isActive ? (
                                      <>
                                        <Square className="w-3.5 h-3.5" />
                                        <span>Yayını Kapat</span>
                                      </>
                                    ) : (
                                      <>
                                        <Play className="w-3.5 h-3.5" />
                                        <span>Canlı Yayına Al</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Sync Item 2: Quick Polls (Anket) */}
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                        <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-1.5">
                          <BarChart2 className="w-4 h-4 text-slate-500" />
                          Anlık Soru & Anket Senkronizasyonu
                        </h4>

                        {polls.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Kayıtlı anket bulunamadı. "Anket Oluştur" sekmesinden yeni bir anket yaratın.</p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2">
                            {polls.map((poll) => {
                              const isActive = selectedClassroom.activeSession?.activeType === 'poll' && selectedClassroom.activeSession.activeId === poll.id;
                              return (
                                <div key={poll.id} className="space-y-3">
                                  <div
                                    className={`p-3 rounded-xl border flex items-center justify-between text-xs transition ${
                                      isActive
                                        ? 'bg-amber-50 border-amber-200'
                                        : 'bg-white border-slate-150 hover:border-slate-300'
                                    }`}
                                  >
                                    <div>
                                      <span className="font-bold text-slate-700">{poll.question}</span>
                                      <span className="text-[11px] text-slate-400 block mt-1 italic">
                                        Şıklar: {poll.options.join(', ')}
                                      </span>
                                    </div>

                                    <button
                                      onClick={() => handleToggleLiveSession('poll', poll.id)}
                                      className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
                                        isActive
                                          ? 'bg-red-600 hover:bg-red-700 text-white'
                                          : 'bg-amber-100 hover:bg-amber-200 text-amber-800'
                                      }`}
                                    >
                                      {isActive ? (
                                        <>
                                          <Square className="w-3.5 h-3.5" />
                                          <span>Yayını Kapat</span>
                                        </>
                                      ) : (
                                        <>
                                          <Play className="w-3.5 h-3.5" />
                                          <span>Konuyu Canlı Sor</span>
                                        </>
                                      )}
                                    </button>
                                  </div>

                                  {/* Real-time responses table/chart if active */}
                                  {isActive && (
                                    <div className="bg-white border border-amber-100 rounded-xl p-4 text-xs space-y-4 shadow-sm animate-fadeIn">
                                      <div className="flex justify-between items-center pb-2 border-b border-amber-50">
                                        <span className="font-bold text-slate-700 uppercase">CANLI YANIT ANALİZİ</span>
                                        <span className="text-slate-400 font-mono">Toplam Oy: {livePollResponses.length}</span>
                                      </div>

                                      {/* Bar aggregation charts */}
                                      <div className="space-y-2">
                                        {poll.options.map((opt) => {
                                          const count = livePollResponses.filter(r => r.selectedOption === opt).length;
                                          const pct = livePollResponses.length > 0 ? Math.round((count / livePollResponses.length) * 100) : 0;
                                          return (
                                            <div key={opt} className="space-y-1">
                                              <div className="flex justify-between font-medium text-slate-600">
                                                <span>{opt}</span>
                                                <span>{count} Oy (%{pct})</span>
                                              </div>
                                              <div className="w-full bg-slate-100 rounded-full h-2">
                                                <div
                                                  className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                                                  style={{ width: `${pct}%` }}
                                                ></div>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {/* Student details list */}
                                      <div className="pt-2">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Oy Veren Öğrenciler:</span>
                                        <div className="flex flex-wrap gap-1.5">
                                          {livePollResponses.map((res) => (
                                            <span key={res.id} className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-600">
                                              {res.studentName}: <span className="font-bold text-amber-600">{res.selectedOption}</span>
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Sync Item 3: Exams Sınav */}
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                        <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-slate-500" />
                          Sınav & Kilitli/Odaklı Test Başlatıcı
                        </h4>

                        {exams.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Kayıtlı sınav bulunamadı. "Sınav Soru Hazırla" sekmesinden yeni sınav yaratabilirsiniz.</p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2">
                            {exams.map((ex) => {
                              const isActive = selectedClassroom.activeSession?.activeType === 'exam' && selectedClassroom.activeSession.activeId === ex.id;
                              return (
                                <div key={ex.id} className="space-y-3">
                                  <div
                                    className={`p-3 rounded-xl border flex items-center justify-between text-xs transition ${
                                      isActive
                                        ? 'bg-emerald-50 border-emerald-200'
                                        : 'bg-white border-slate-150 hover:border-slate-300'
                                    }`}
                                  >
                                    <div>
                                      <span className="font-bold text-slate-700">{ex.title}</span>
                                      <span className="text-[11px] text-slate-400 block mt-1">
                                        Soru Adeti: {ex.questions.length} | Süreli & Kilitli Sistem Aktif
                                      </span>
                                    </div>

                                    <button
                                      onClick={() => handleToggleLiveSession('exam', ex.id)}
                                      className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
                                        isActive
                                          ? 'bg-red-600 hover:bg-red-700 text-white'
                                          : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                                      }`}
                                    >
                                      {isActive ? (
                                        <>
                                          <Square className="w-3.5 h-3.5" />
                                          <span>Sınavı Bitir</span>
                                        </>
                                      ) : (
                                        <>
                                          <Play className="w-3.5 h-3.5" />
                                          <span>Sınavı Canlı Başlat!</span>
                                        </>
                                      )}
                                    </button>
                                  </div>

                                  {/* Real-time exam status reporting */}
                                  {isActive && (
                                    <div className="bg-white border border-emerald-100 rounded-xl p-4 text-xs space-y-4 shadow-sm animate-fadeIn">
                                      <div className="flex justify-between items-center pb-2 border-b border-emerald-50">
                                        <span className="font-bold text-slate-700 uppercase">SINAV ANLIK RAPORLAMA</span>
                                        <span className="bg-red-100 text-red-850 font-bold px-2 py-0.5 rounded text-[10px] animate-pulse">ODAK KİLİDİ AKTİF</span>
                                      </div>

                                      {/* Student monitoring stats */}
                                      {liveExamResults.length === 0 ? (
                                        <p className="text-xs text-slate-400 italic">Henüz sınava giren öğrenci verisi yok. Öğrencilerin ders modülüne girmesi gerekir.</p>
                                      ) : (
                                        <div className="overflow-x-auto">
                                          <table className="w-full text-left" id="exam-live-report-table">
                                            <thead>
                                              <tr className="border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold">
                                                <th className="pb-2">Öğrenci Adı</th>
                                                <th className="pb-2">Cevaplanan Soru</th>
                                                <th className="pb-2">Süreç / Puan</th>
                                                <th className="pb-2 text-right">Kilit İhlali (Odaktan Çıkma)</th>
                                                <th className="pb-2 text-right pl-4">Hoca Müdahalesi</th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50">
                                              {liveExamResults.map((res) => {
                                                const answered = Object.keys(res.answers || {}).length;
                                                const totalQ = ex.questions.length;
                                                return (
                                                  <tr key={res.id}>
                                                    <td className="py-2.5 font-bold text-slate-700 flex items-center gap-1.5">
                                                      {res.isLockedOut && (
                                                        <Lock className="w-3.5 h-3.5 text-rose-600 animate-pulse" title="Öğrenci Ekranı Kilitlendi (Sekme Değiştirdi)" />
                                                      )}
                                                      <span>{res.studentName}</span>
                                                    </td>
                                                    <td className="py-2.5 font-mono">{answered} / {totalQ}</td>
                                                    <td className="py-2.5">
                                                      {res.isCompleted ? (
                                                        <span className="bg-emerald-50 border border-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                                                          %{res.score} (Tamamlandı)
                                                        </span>
                                                      ) : (
                                                        <span className="bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                                                          Devam Ediyor
                                                        </span>
                                                      )}
                                                    </td>
                                                    <td className="py-2.5 text-right font-mono">
                                                      {res.strikes > 0 ? (
                                                        <span className="bg-red-100 border border-red-200 text-red-700 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                                          <AlertOctagon className="w-3.5 h-3.5" />
                                                          {res.strikes} Cihaz İhlali!
                                                        </span>
                                                      ) : (
                                                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                                          Güvenli / Odakta
                                                        </span>
                                                      )}
                                                    </td>
                                                    <td className="py-2.5 text-right pl-4">
                                                      {res.isCompleted ? (
                                                        <span className="text-slate-400 font-medium text-[11px] font-sans">İnceleme Hazır</span>
                                                      ) : (
                                                        <div className="flex items-center justify-end gap-2">
                                                          {res.isLockedOut && (
                                                            <button
                                                              onClick={() => handleUnlockStudentExam(res.id, ex.id)}
                                                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2.5 py-1 rounded text-[10px] uppercase tracking-wider transition hover:scale-105 active:scale-95 shadow-sm inline-flex items-center gap-1 cursor-pointer"
                                                              title="Ekranı kilitleyen ihlali temizle, öğrencinin sınavına devam etmesine izin ver"
                                                            >
                                                              Kilidi Kaldır (İzin Ver)
                                                            </button>
                                                          )}
                                                          <button
                                                            onClick={() => handleForceFinishStudentExam(res.id, ex.id)}
                                                            className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-2.5 py-1 rounded text-[10px] uppercase tracking-wider transition hover:scale-105 active:scale-95 shadow-sm inline-flex items-center gap-1 cursor-pointer"
                                                            title="Öğrencinin sınavını şu anki durumunda sonlandır"
                                                          >
                                                            Sınavı Bitir
                                                          </button>
                                                        </div>
                                                      )}
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                          </table>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: Students Monitoring */}
                  {currentTab === 'students' && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-800 mb-1 font-sans">Sınıftaki Öğrenciler ve Canlı Odak Takipçisi</h3>
                        <p className="text-slate-400 text-xs">
                          Öğrencilerin sınıf uygulamasında kalıp kalmadığını, başka sekme veya uygulamaya geçip geçmediğini buradan anlık kontrol edebilirsiniz.
                        </p>
                      </div>

                      {students.length === 0 ? (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-slate-400">
                          <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                          <p className="text-xs">Sınıfa henüz öğrenci girmedi.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {students.map((stud) => (
                            <div
                              key={stud.id}
                              className={`p-4 rounded-2xl border flex items-center justify-between text-xs transition bg-white ${
                                stud.isOnline && stud.isFocused
                                  ? 'border-emerald-200 shadow-sm'
                                  : 'border-rose-200 bg-rose-50/10'
                              }`}
                            >
                              <div className="space-y-1">
                                <span className="font-bold text-slate-800 block text-sm">{stud.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono block">
                                  Son Aktivite: {new Date(stud.lastActiveAt).toLocaleTimeString()}
                                </span>
                                {stud.violationsCount !== undefined && stud.violationsCount > 0 && (
                                  <span className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 text-red-650 font-extrabold font-mono text-[9px] px-1.5 py-0.5 rounded-md mt-1 shadow-sm">
                                    <AlertOctagon className="w-2.5 h-2.5 text-red-500 animate-bounce" />
                                    KİLİT İHLALİ: {stud.violationsCount} TAB-OUT
                                  </span>
                                )}
                              </div>

                              <div>
                                {stud.isOnline ? (
                                  stud.isFocused ? (
                                    <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px]">
                                      <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                      Sınıfta / Odakta
                                    </span>
                                  ) : (
                                    <span className="bg-red-50 border border-red-100 text-red-650 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px] animate-pulse">
                                      <AlertOctagon className="w-3.5 h-3.5" />
                                      Odaktan Çıktı!
                                    </span>
                                  )
                                ) : (
                                  <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Çevrimdışı</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: Homework Management */}
                  {currentTab === 'homework' && (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-800 mb-1 font-sans">Ödev Paylaşımı & Ödev Takip</h3>
                          <p className="text-slate-400 text-xs">Öğrencilere ödev verebilir ve teslimlerini canlı takip ederek anlık puanlayabilirsiniz.</p>
                        </div>

                        {/* Fast mini homework addition */}
                        <form
                          onSubmit={handleCreateHomework}
                          className="w-full sm:max-w-md bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3 shadow-inner"
                        >
                          <span className="text-xs font-bold text-slate-700 uppercase block">Pratik Ödev Ata</span>
                          <input
                            type="text"
                            required
                            placeholder="Ödev Adı"
                            value={newHomework.title}
                            onChange={(e) => setNewHomework({ ...newHomework, title: e.target.value })}
                            className="bg-white border text-xs border-slate-200 rounded-lg p-2 w-full focus:outline-none"
                          />
                          <textarea
                            placeholder="Ödev Açıklaması ve Kaynaklar"
                            value={newHomework.description}
                            onChange={(e) => setNewHomework({ ...newHomework, description: e.target.value })}
                            className="bg-white border text-xs border-slate-200 rounded-lg p-2 w-full focus:outline-none h-16 resize-none"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Teslim Tarihi (Örn: 15 Haziran)"
                              value={newHomework.deadline}
                              onChange={(e) => setNewHomework({ ...newHomework, deadline: e.target.value })}
                              className="bg-white border text-xs border-slate-200 rounded-lg p-2 flex-grow focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="bg-indigo-600 text-white rounded-lg px-3 py-1 text-xs font-bold hover:bg-indigo-700 transition cursor-pointer shadow-sm"
                            >
                              Paylaş
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Homework list and submissions */}
                      <div className="space-y-4">
                        {homeworks.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Henüz atanmış bir ödev yok.</p>
                        ) : (
                          homeworks.map((hw) => {
                            const submissions = homeworkSubmissions[hw.id] || [];
                            return (
                              <div key={hw.id} className="border border-slate-150 rounded-2xl p-4 bg-white shadow-sm space-y-4">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="text-sm font-bold text-slate-800">{hw.title}</h4>
                                    <p className="text-xs text-slate-500 mt-1">{hw.description}</p>
                                    <span className="text-[10px] bg-slate-100 border text-slate-500 font-mono tracking-wide px-2 py-0.5 rounded block mt-2 w-max">
                                      Son Teslim: {hw.deadline || 'Serbest'}
                                    </span>
                                  </div>
                                </div>

                                {/* Homework Submissions table */}
                                <div className="pt-3 border-t border-slate-50 space-y-2">
                                  <span className="text-xs font-bold text-slate-600 block">Yapılan Teslimler ({submissions.length}):</span>
                                  {submissions.length === 0 ? (
                                    <p className="text-[11px] text-slate-400 italic font-mono pl-1">Henüz teslim yapılmadı.</p>
                                  ) : (
                                    <div className="space-y-2">
                                      {submissions.map((sub) => (
                                        <div key={sub.id} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                          <div>
                                            <span className="font-bold text-slate-700">{sub.studentName}</span>
                                            <p className="text-slate-600 text-[11px] mt-1 italic">"{sub.textAnswer}"</p>
                                            {sub.fileUrl && (
                                              <a
                                                href={sub.fileUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-1 mt-1 text-[11px]"
                                              >
                                                <ExternalLink className="w-3.5 h-3.5" />
                                                Ek/Dosya Bağlantısı
                                              </a>
                                            )}
                                          </div>

                                          <div className="flex items-center gap-3">
                                            {/* Status indicator */}
                                            {sub.status === 'submitted' ? (
                                              <div className="flex items-center space-x-1.5">
                                                <button
                                                  onClick={() => handleReviewHomework(hw.id, sub.id, 'approved', '100')}
                                                  className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-2 py-1 rounded font-bold text-[11px] flex items-center gap-0.5 transition"
                                                >
                                                  <CheckCircle className="w-3 h-3" />
                                                  Kabul Et
                                                </button>
                                                <button
                                                  onClick={() => handleReviewHomework(hw.id, sub.id, 'rejected', '0')}
                                                  className="bg-red-100 hover:bg-red-200 text-red-800 px-2 py-1 rounded font-bold text-[11px] flex items-center gap-0.5 transition"
                                                >
                                                  <XCircle className="w-3 h-3" />
                                                  Reddet
                                                </button>
                                              </div>
                                            ) : (
                                              <div className="flex items-center space-x-2">
                                                <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                                                  sub.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-105 text-red-800'
                                                }`}>
                                                  {sub.status === 'approved' ? 'Kabul Edildi' : 'Reddedildi'}
                                                </span>
                                                {sub.grade && (
                                                  <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold font-mono px-2 py-0.5 rounded text-[11px]">
                                                    Not: {sub.grade}
                                                  </span>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Materials Upload */}
                  {currentTab === 'materials' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-base font-bold text-slate-800 mb-1 font-sans">Ders Materyali Yükle</h3>
                        <p className="text-slate-400 text-xs">PDF bağlantıları, görseller, YouTube veya diğer bağlantıları yükleyebilirsiniz.</p>
                      </div>

                      <form onSubmit={handleCreateMaterial} className="space-y-4 max-w-xl">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Materyal Adı</label>
                          <input
                            type="text"
                            required
                            placeholder="Doğrusal Hareket Slaytı, Konu Özeti PDF'i"
                            value={newMaterial.name}
                            onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value })}
                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Materyal Tipi</label>
                            <select
                              value={newMaterial.type}
                              onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value as any })}
                              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none bg-white"
                            >
                              <option value="text">Düz Metin / Slayt Metni</option>
                              <option value="image">Görsel / Şekil Resmi</option>
                              <option value="video">Ders Videosu (YouTube vb.)</option>
                              <option value="link">Web Sitesi / Doküman PDF Bağlantısı</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Erişim Adresi/Link (varsa)</label>
                            <input
                              type="text"
                              placeholder="https://..."
                              value={newMaterial.url}
                              disabled={newMaterial.type === 'text'}
                              onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Yerleşik Metin / Slayt İçeriği</label>
                          <textarea
                            placeholder="Slayt içeriğini buraya girin..."
                            value={newMaterial.content}
                            onChange={(e) => setNewMaterial({ ...newMaterial, content: e.target.value })}
                            className="w-full border border-slate-200 rounded-xl p-3 text-xs h-32 focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold rounded-xl tracking-wide transition shadow-sm cursor-pointer"
                        >
                          Ders Materyalini Ekle
                        </button>
                      </form>
                    </div>
                  )}

                  {/* TAB 5: Poll / Anket Creator */}
                  {currentTab === 'polls' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-base font-bold text-slate-800 mb-1 font-sans">Anlatırken Anket Yap</h3>
                        <p className="text-slate-400 text-xs">Konu esnasında öğrencilerinizin anlamasını anlık test etmek için hızlı çoktan seçmeli sorular yazın.</p>
                      </div>

                      <form onSubmit={handleCreatePoll} className="space-y-4 max-w-xl">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Anket veya Soru Metni</label>
                          <input
                            type="text"
                            required
                            placeholder="Sizce bu formülün sonucu nedir?"
                            value={newPoll.question}
                            onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">A Şıkkı</label>
                            <input
                              type="text"
                              required
                              placeholder="Seçenek A"
                              value={newPoll.option1}
                              onChange={(e) => setNewPoll({ ...newPoll, option1: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">B Şıkkı</label>
                            <input
                              type="text"
                              required
                              placeholder="Seçenek B"
                              value={newPoll.option2}
                              onChange={(e) => setNewPoll({ ...newPoll, option2: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">C Şıkkı</label>
                            <input
                              type="text"
                              placeholder="Seçenek C (Opsiyonel)"
                              value={newPoll.option3}
                              onChange={(e) => setNewPoll({ ...newPoll, option3: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">D Şıkkı</label>
                            <input
                              type="text"
                              placeholder="Seçenek D (Opsiyonel)"
                              value={newPoll.option4}
                              onChange={(e) => setNewPoll({ ...newPoll, option4: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold rounded-xl tracking-wide transition shadow-sm cursor-pointer"
                        >
                          Anketi Kaydet
                        </button>
                      </form>
                    </div>
                  )}

                  {/* TAB 6: Exam Builder (Sınav Hazırla) */}
                  {currentTab === 'exams' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-base font-bold text-slate-800 mb-1 font-sans">Korumalı & Süreli Sınav Hazırlama Paneli</h3>
                        <p className="text-slate-400 text-xs">
                          Burada hazırlayacağınız sınavlar zaman kısıtlamalı olup, sınav esnasında öğrencilerin odağını (arka plana atma, başka sekmeye geçme) takip edecek şekilde kilitlenir.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        {/* Questions Builder Form */}
                        <div className="md:col-span-7 bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block border-b pb-1">SORU EKLEME PANELİ</span>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Soru Metni</label>
                            <input
                              type="text"
                              placeholder="Soru açıklamasını buraya girin..."
                              value={tempQuestion.text}
                              onChange={(e) => setTempQuestion({ ...tempQuestion, text: e.target.value })}
                              className="bg-white border text-xs border-slate-200 rounded-lg p-2.5 w-full focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Seçenek A</label>
                              <input
                                type="text"
                                placeholder="A seçeneği"
                                value={tempQuestion.option1}
                                onChange={(e) => setTempQuestion({ ...tempQuestion, option1: e.target.value })}
                                className="bg-white border p-1.5 rounded-lg w-full focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Seçenek B</label>
                              <input
                                type="text"
                                placeholder="B seçeneği"
                                value={tempQuestion.option2}
                                onChange={(e) => setTempQuestion({ ...tempQuestion, option2: e.target.value })}
                                className="bg-white border p-1.5 rounded-lg w-full focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Seçenek C</label>
                              <input
                                type="text"
                                placeholder="C seçeneği"
                                value={tempQuestion.option3}
                                onChange={(e) => setTempQuestion({ ...tempQuestion, option3: e.target.value })}
                                className="bg-white border p-1.5 rounded-lg w-full focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Seçenek D</label>
                              <input
                                type="text"
                                placeholder="D seçeneği"
                                value={tempQuestion.option4}
                                onChange={(e) => setTempQuestion({ ...tempQuestion, option4: e.target.value })}
                                className="bg-white border p-1.5 rounded-lg w-full focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Doğru Şık Hangisi?</label>
                              <select
                                value={tempQuestion.correctIndex}
                                onChange={(e) => setTempQuestion({ ...tempQuestion, correctIndex: Number(e.target.value) })}
                                className="bg-white border p-2 rounded-lg w-full focus:outline-none"
                              >
                                <option value={0}>Şık A</option>
                                <option value={1}>Şık B</option>
                                <option value={2}>Şık C</option>
                                <option value={3}>Şık D</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Zaman Sınırı (Saniye)</label>
                              <input
                                type="number"
                                placeholder="Saniye"
                                value={tempQuestion.timeLimit}
                                onChange={(e) => setTempQuestion({ ...tempQuestion, timeLimit: Number(e.target.value) })}
                                className="bg-white border p-1.5 rounded-lg w-full focus:outline-none"
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleAddExamQuestionTemp}
                            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-lg text-xs transition"
                          >
                            Bu Soruyu Sınav Slaytına Ekle
                          </button>
                        </div>

                        {/* Exam Title & Created Questions Panel */}
                        <div className="md:col-span-5 space-y-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Sınav Başlığı</label>
                            <input
                              type="text"
                              required
                              placeholder="Olasılık Kuramı Kısa Sınavı"
                              value={newExamTitle}
                              onChange={(e) => setNewExamTitle(e.target.value)}
                              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                            />
                          </div>

                          <div className="bg-white border rounded-2xl p-4 text-xs space-y-3">
                            <span className="font-bold text-slate-600 block uppercase">Sınav Yapısı ({newExamQuestions.length} Soru):</span>
                            
                            {newExamQuestions.length === 0 ? (
                              <p className="text-slate-400 italic">Sol panelden soru ekleyerek sınavı doldurun.</p>
                            ) : (
                              <div className="space-y-2 max-h-48 overflow-y-auto">
                                {newExamQuestions.map((q, idx) => (
                                  <div key={q.id} className="bg-slate-50 border p-2.5 rounded-lg">
                                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                                      <span>Soru {idx + 1}: {q.text}</span>
                                      <span className="text-[10px] bg-slate-200 px-1 py-0.5 rounded flex items-center gap-0.5">
                                        <Clock className="w-3 h-3" /> {q.timeLimitSeconds}sn
                                      </span>
                                    </div>
                                    <ul className="list-disc list-inside text-slate-500 font-mono text-[10px] pl-1">
                                      {q.options.map((opt, oIdx) => (
                                        <li key={opt} className={oIdx === q.correctOptionIndex ? 'text-emerald-700 font-bold' : ''}>
                                          {opt} {oIdx === q.correctOptionIndex ? '(Correct)' : ''}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            )}

                            <button
                              onClick={handleCreateExam}
                              disabled={!newExamTitle.trim() || newExamQuestions.length === 0}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg text-xs transition disabled:bg-slate-200 disabled:text-slate-400 shadow-sm cursor-pointer"
                            >
                              Sınavı Kaydet & Yayın Listesine Gönder
                            </button>
                          </div>
                        </div>
                      </div>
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
