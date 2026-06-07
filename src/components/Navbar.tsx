/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogOut, User, Award, ShieldAlert, GraduationCap, Video } from 'lucide-react';
import { auth } from '../lib/firebase';

interface NavbarProps {
  currentUser: any;
  userProfile: any;
  onLogout: () => void;
}

export default function Navbar({ currentUser, userProfile, onLogout }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm" id="main-navigation-bar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100">
              <GraduationCap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg tracking-tight text-slate-850">
                Eşzamanlı Akıllı Sınıf
              </span>
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                Real-time Sync Classroom
              </span>
            </div>
          </div>

          {/* User Profile Summary */}
          {currentUser && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 rounded-full py-1.5 px-3">
                {userProfile?.role === 'teacher' ? (
                  <div className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Video className="w-3 h-3" />
                    Öğretmen
                  </div>
                ) : userProfile?.role === 'student' ? (
                  <div className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    Öğrenci
                  </div>
                ) : (
                  <div className="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full">
                    Misafir
                  </div>
                )}
                
                <span className="text-sm font-medium text-slate-700 hidden sm:inline-block max-w-[120px] truncate">
                  {userProfile?.name || currentUser.displayName}
                </span>

                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt="Profil"
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full border border-slate-300"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
                    <User className="w-3 h-3 text-slate-500" />
                  </div>
                )}
              </div>

              <button
                onClick={onLogout}
                id="sign-out-navbar-btn"
                className="inline-flex items-center space-x-1 border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-600 px-3 py-1.5 rounded-lg text-sm font-medium transition"
                title="Çıkış Yap"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Çıkış</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
