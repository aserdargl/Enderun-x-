/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'teacher' | 'student';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: any;
}

export type ActiveSessionType = 'none' | 'material' | 'poll' | 'exam';

export interface ActiveSession {
  activeType: ActiveSessionType;
  activeId: string;
  currentPage?: number;
  updatedAt: any;
}

export interface Classroom {
  id: string;
  name: string;
  teacherId: string;
  teacherName: string;
  code: string; // 6-digit Join Code
  activeSession?: ActiveSession;
  createdAt: any;
}

export type MaterialType = 'image' | 'video' | 'link' | 'text';

export interface Material {
  id: string;
  name: string;
  type: MaterialType;
  url: string; // link to direct image, youtube video, raw pdf, or web page
  content: string; // text body if type is 'text'
  createdAt: any;
}

export interface Poll {
  id: string;
  question: string;
  options: string[];
  createdAt: any;
}

export interface PollResponse {
  id: string; // studentUid
  studentName: string;
  selectedOption: string;
  submittedAt: any;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOptionIndex: number;
  timeLimitSeconds: number;
}

export interface Exam {
  id: string;
  title: string;
  questions: Question[];
  createdAt: any;
}

export interface ExamResult {
  id: string; // studentUid
  studentName: string;
  answers: Record<string, number>; // questionId -> selectedOptionIndex
  score: number; // percentage or correct count
  strikes: number; // tab blurs / application context lost counts
  isCompleted: boolean;
  submittedAt: any;
}

export interface Homework {
  id: string;
  title: string;
  description: string;
  deadline: string;
  createdAt: any;
}

export interface HomeworkSubmission {
  id: string; // studentUid
  studentName: string;
  textAnswer: string;
  fileUrl?: string;
  status: 'submitted' | 'approved' | 'rejected';
  grade?: string;
  submittedAt: any;
}

export interface ClassroomStudent {
  id: string; // studentUid
  name: string;
  isOnline: boolean;
  isFocused: boolean; // tab browser active focus state
  lastActiveAt: any;
}
