import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../ui/ThemeToggle';

const Header = () => {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const mockNotifications = [
    { id: 1, message: "Resume optimization completed for TechCorp position", time: "2 minutes ago", read: false },
    { id: 2, message: "New job application added to dashboard", time: "1 hour ago", read: true },
    { id: 3, message: "Weekly optimization summary available", time: "1 day ago", read: true },
  ];

  const unreadCount = mockNotifications.filter(n => !n.read).length;

  return (
    <header className="flex h-16 items-center justify-end border-b border-solid border-border px-8 py-3 relative">
      <div className="flex items-center gap-4">
        <ThemeToggle />
        
        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-full transition-colors hover:bg-muted"
          >
            <span className="material-symbols-outlined text-2xl text-muted-foreground transition-colors hover:text-foreground">
              notifications
            </span>
            {unreadCount > 0 && (
              <div className="absolute -right-1 -top-1 size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                {unreadCount}
              </div>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-lg shadow-lg z-50">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Notifications</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {mockNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b border-border hover:bg-muted/50 transition-colors ${
                      !notification.read ? 'bg-primary/5' : ''
                    }`}
                  >
                    <p className="text-sm text-foreground">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                  </div>
                ))}
              </div>
              <div className="p-3 text-center border-t border-border">
                <button className="text-sm text-primary hover:underline">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="relative rounded-full transition-transform hover:scale-105"
          >
            <div 
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary/50 hover:border-primary transition-colors" 
              style={{ backgroundImage: 'url("https://ui-avatars.com/api/?name=User&background=0D8ABC&color=fff")' }}
            ></div>
          </button>

          {showProfile && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50">
              <div className="p-4 border-b border-border">
                <p className="font-semibold text-foreground">User Profile</p>
                <p className="text-sm text-muted-foreground">user@example.com</p>
              </div>
              <div className="py-2">
                <button
                  onClick={() => {
                    setShowProfile(false);
                    navigate('/settings');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">settings</span>
                  Settings
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    navigate('/');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">dashboard</span>
                  Dashboard
                </button>
                <hr className="my-2 border-border" />
                <button
                  onClick={() => {
                    setShowProfile(false);
                    // Add logout logic here
                    console.log('Logout clicked');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">logout</span>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(showNotifications || showProfile) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNotifications(false);
            setShowProfile(false);
          }}
        />
      )}
    </header>
  );
};

export default Header;