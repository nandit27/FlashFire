import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-card/30 p-4 h-screen sticky top-0">
      <div className="flex items-center gap-3 px-3 py-4">
        <div className="text-primary">
          <span className="material-symbols-outlined !text-3xl">local_fire_department</span>
        </div>
        <div className="flex flex-col">
          <h1 className="font-display text-lg font-bold leading-tight text-foreground">Flashfire</h1>
          <p className="text-sm font-normal leading-tight text-muted-foreground">Resume Optimizer</p>
        </div>
      </div>
      <nav className="mt-8 flex flex-col gap-2">
        <Link 
          to="/" 
          className={`group flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200 hover:bg-primary/20 ${isActive('/') ? 'bg-primary/20' : ''}`}
        >
          <span className={`material-symbols-outlined ${isActive('/') ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`}>dashboard</span>
          <p className={`text-sm font-medium ${isActive('/') ? 'text-primary' : 'text-foreground'}`}>Dashboard</p>
        </Link>
        <Link 
          to="/optimizer" 
          className={`group flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200 hover:bg-primary/20 ${isActive('/optimizer') ? 'bg-primary/20' : ''}`}
        >
          <span className={`material-symbols-outlined ${isActive('/optimizer') ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`}>auto_fix_high</span>
          <p className={`text-sm font-medium ${isActive('/optimizer') ? 'text-primary' : 'text-foreground'}`}>Optimizer</p>
        </Link>
        <Link 
          to="/history" 
          className={`group flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200 hover:bg-primary/20 ${isActive('/history') ? 'bg-primary/20' : ''}`}
        >
          <span className={`material-symbols-outlined ${isActive('/history') ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`}>history</span>
          <p className={`text-sm font-medium ${isActive('/history') ? 'text-primary' : 'text-foreground'}`}>History</p>
        </Link>
        <Link 
          to="/settings" 
          className={`group flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200 hover:bg-primary/20 ${isActive('/settings') ? 'bg-primary/20' : ''}`}
        >
          <span className={`material-symbols-outlined ${isActive('/settings') ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`}>settings</span>
          <p className={`text-sm font-medium ${isActive('/settings') ? 'text-primary' : 'text-foreground'}`}>Settings</p>
        </Link>
      </nav>
    </aside>
  );
};

export default Sidebar;