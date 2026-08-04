import React, { useState, useEffect, useRef } from 'react';
import { Clock, User, Zap, LogOut, Sparkles } from 'lucide-react';
import { useRestaurant } from '../contexts/RestaurantContext';
import { formatDate, formatTime } from '../utils/formatting';
import VisenLogo from './VisenLogo';
import { NavLink, useNavigate } from 'react-router-dom';

export const TopBar: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { liveMode, setLiveMode } = useRestaurant();
  
  const [showProfile, setShowProfile] = useState(false);
  
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
            setShowProfile(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigate = useNavigate();
  return (
    <>
    <div className="sticky top-0 z-40 border-b border-[#e8eaed] bg-white/88 shadow-[0_2px_12px_rgba(60,64,67,0.08)] backdrop-blur-xl transition-all duration-300">
      <div className="ai-gradient-bar h-1" />
      <div className="px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Brand */}
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e8eaed] bg-white shadow-[0_2px_8px_rgba(60,64,67,0.08)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_24px_rgba(60,64,67,0.12)]">
                <VisenLogo height={28} />
              </div>
              <div>
                <h1 className="text-xl font-bold leading-none tracking-normal text-[#3c4043]">
                  Vista
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#5f6368]">
                  <Sparkles className="h-3 w-3 text-[#4285f4]" />
                  AI Operations Dashboard
                </p>
              </div>
            </div>

            {/* Time Widget */}
            <div className="hidden items-center gap-3 rounded-lg border border-[#e8eaed] bg-[#f8f9fa] px-3 py-2 md:flex">
              <div className="rounded-lg bg-white p-2 shadow-[0_2px_8px_rgba(60,64,67,0.08)]">
                <Clock className="w-4 h-4 text-[#4285f4]" />
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-sm font-bold leading-none tabular-nums text-[#3c4043]">
                  {formatTime(currentTime)}
                </span>
                <span className="mt-1 text-xs font-medium text-[#5f6368]">
                  {formatDate(currentTime)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <nav className="hidden items-center gap-1 rounded-lg border border-[#e8eaed] bg-[#f8f9fa] p-1 lg:flex">
              <TopNavLink to="/">Home</TopNavLink>
              <TopNavLink to="/operations">Operations</TopNavLink>
            </nav>

            {/* Actions & Profile */}
            <div className="relative flex items-center gap-3 border-l border-[#e8eaed] pl-5">
              <button
                onClick={() => setLiveMode(!liveMode)}
                className={`material-button px-3 py-2 text-xs ${
                  liveMode
                    ? 'border border-[#ea4335]/20 bg-[#ea4335]/10 text-[#c5221f] hover:bg-[#ea4335]/15'
                    : 'border border-[#e8eaed] bg-white text-[#5f6368] hover:bg-[#f8f9fa]'
                }`}
              >
                <Zap className={`w-3 h-3 ${liveMode ? 'fill-current' : ''}`} />
                {liveMode ? 'LIVE' : 'DEMO'}
              </button>
              
              {/* Profile Modal Trigger */}
              <div className="relative" ref={profileRef}>
                  <button 
                    onClick={() => setShowProfile(!showProfile)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#4285f4] to-[#00bcd4] shadow-[0_6px_18px_rgba(66,133,244,0.28)] transition-all hover:-translate-y-0.5"
                  >
                    <User className="w-5 h-5 text-white" />
                  </button>

                  {showProfile && (
                      <div className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-lg border border-[#e8eaed] bg-white shadow-[0_8px_24px_rgba(60,64,67,0.14)]">
                          <div className="bg-gradient-to-r from-[#4285f4] to-[#34a853] p-6 text-white">
                              <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-xl font-bold">
                                      JS
                                  </div>
                                  <div>
                                      <h3 className="font-bold text-lg">John Smith</h3>
                                      <p className="text-xs text-gray-300">Operations Admin</p>
                                      <p className="text-[10px] text-gray-400 mt-1">ID: OP-8821-X</p>
                                  </div>
                              </div>
                          </div>
                          <div className="p-2">
                              <button onClick={() => { navigate('/account-settings'); setShowProfile(false); }} className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm text-[#3c4043] hover:bg-[#f8f9fa]">
                                  <User size={16} />
                                  Account Settings
                              </button>
                              <div className="h-px bg-gray-100 my-1"></div>
                              <button className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm text-[#ea4335] hover:bg-[#ea4335]/10">
                                  <LogOut size={16} />
                                  Logout
                              </button>
                          </div>
                      </div>
                  )}
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>

    </>
  );
};

const TopNavLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <NavLink
    to={to}
    end={to === '/'}
    className={({ isActive }) =>
      `rounded-md px-4 py-2 text-sm font-semibold transition-all ${
        isActive
          ? 'bg-white text-[#1967d2] shadow-[0_2px_8px_rgba(60,64,67,0.08)]'
          : 'text-[#5f6368] hover:bg-white hover:text-[#3c4043]'
      }`
    }
  >
    {children}
  </NavLink>
);
