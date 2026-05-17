/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { FileUploader } from './components/FileUploader';
import { FileList } from './components/FileList';
import { AdminPanel } from './components/AdminPanel';
import { LoginModal } from './components/LoginModal';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { FileUp, Files, ShieldCheck, Database, AlertTriangle, ShieldAlert, LogOut, Home, Moon, Code2, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState('upload');
  const [isInternalMode, setIsInternalMode] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      if (!user) {
        setIsInternalMode(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleUpdate = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handlePortalToggle = () => {
    if (isInternalMode) {
      setIsInternalMode(false);
      setActiveTab('files');
    } else {
      if (isAuthenticated) {
        setIsInternalMode(true);
        setActiveTab('upload');
      } else {
        setIsLoginModalOpen(true);
      }
    }
  };

  const handleLoginSuccess = () => {
    setIsInternalMode(true);
    setActiveTab('upload');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsInternalMode(false);
      setActiveTab('files');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleConnectDrive = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/drive.file');
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        sessionStorage.setItem('google_drive_access_token', credential.accessToken);
      }
      
      if (result.user) {
        toast.success('Connected to Google Drive');
        setIsInternalMode(true);
        setActiveTab('upload');
      }
    } catch (error) {
      console.error('Drive connection error:', error);
      toast.error('Failed to connect Google Drive');
    }
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 transition-colors">
      {/* Header */}
      <header className="relative w-full bg-[#641A23] text-white shadow-lg overflow-hidden border-b-4 border-[#C1272D]">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 2px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        
        <div className="relative w-full max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-6 flex flex-col md:flex-row md:items-start justify-between gap-6">
          {/* Logo & Title */}
          <div className="flex items-center gap-4 md:gap-6">
            <div className="bg-white rounded-2xl md:rounded-3xl p-2 w-16 h-16 md:w-20 md:h-20 flex outline-none shadow-md shrink-0 items-center justify-center border-4 border-white">
              <img 
                src="https://upload.wikimedia.org/wikipedia/en/3/32/India_Post.svg" 
                alt="India Post Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight mb-1 text-white">India Post Forms/Documents</h1>
              <p className="text-xs md:text-sm lg:text-base text-white/90">Dhenkanal RS SO - Updates & Circulars Portal</p>
            </div>
          </div>
          
          {/* Actions & Badge */}
          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <Button 
                onClick={handlePortalToggle}
                className="bg-white/10 hover:bg-white/20 text-white border-none font-semibold px-4 h-10 gap-2 shadow-sm rounded-lg"
              >
                {isInternalMode ? (
                  <><Home className="w-4 h-4" /> <span>Back to Home</span></>
                ) : (
                  <><ShieldAlert className="w-4 h-4" /> <span>Portal Access</span></>
                )}
              </Button>
              <Button 
                className="bg-white/10 hover:bg-white/20 text-white border-none w-10 h-10 p-0 shadow-sm rounded-lg"
                onClick={() => document.documentElement.classList.toggle('dark')}
              >
                <Moon className="w-4 h-4" />
              </Button>

              {/* Admin specific buttons */}
              {isInternalMode && (
                <>
                  <Button 
                    onClick={handleConnectDrive}
                    className="bg-white/10 hover:bg-white/20 text-white border-none px-3 h-10 gap-2 shadow-sm rounded-lg"
                  >
                    <Database className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline text-xs">Drive</span>
                  </Button>
                  {isAuthenticated && (
                    <Button 
                      onClick={handleLogout}
                      className="bg-white/10 hover:bg-red-500/80 text-white border-none px-3 h-10 shadow-sm rounded-lg"
                    >
                      <LogOut className="w-4 h-4" />
                    </Button>
                  )}
                </>
              )}
            </div>
            
            {/* Developed By Badge */}
            <div className="flex items-center gap-3 bg-black/20 hover:bg-black/30 transition-colors rounded-full pl-1.5 pr-4 py-1.5 border border-white/5">
              <div className="h-8 w-8 rounded-full overflow-hidden bg-white/10 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-white/70" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-medium leading-none text-white/60 mb-0.5 tracking-wider">DESIGNED & DEVELOPED BY</span>
                <span className="text-sm font-bold leading-none text-white/90">Kalandi Charan Sahoo, PA, Dhenkanal RS SO</span>
              </div>
              <Code2 className="w-4 h-4 text-white/40 ml-1" />
            </div>
          </div>
        </div>
      </header>

      <main className="w-full px-6 py-8 md:py-12">
        <div className="w-full space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4 mb-12">
            <motion.h2 
              key={isInternalMode ? 'internal' : 'public'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-extrabold tracking-tight text-balance"
            >
              {isInternalMode ? 'Internal Management Portal' : 'India Post Forms/Documents'}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground text-lg max-w-2xl mx-auto"
            >
              {isInternalMode 
                ? 'Securely upload new forms and manage the digital repository records.' 
                : 'Access and download official India Post forms from our secure digital repository.'}
            </motion.p>
          </div>

          {isInternalMode ? (
            /* Internal View with Tabs */
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="flex justify-center mb-8">
                <TabsList className="grid w-full max-w-md grid-cols-2 p-1 bg-primary/10 rounded-xl border-2 border-primary/20">
                  <TabsTrigger 
                    value="upload" 
                    className="rounded-lg gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                  >
                    <FileUp className="w-4 h-4" />
                    Upload Form
                  </TabsTrigger>
                  <TabsTrigger 
                    value="admin" 
                    className="rounded-lg gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Admin Panel
                  </TabsTrigger>
                </TabsList>
              </div>

              <AnimatePresence mode="wait">
                <TabsContent value="upload" key="upload">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FileUploader onUploadComplete={handleUpdate} />
                  </motion.div>
                </TabsContent>

                <TabsContent value="admin" key="admin">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AdminPanel refreshTrigger={refreshTrigger} onUpdate={handleUpdate} />
                  </motion.div>
                </TabsContent>
              </AnimatePresence>
            </Tabs>
          ) : (
            /* Public View - Only File List */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <FileList refreshTrigger={refreshTrigger} />
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-12 border-t bg-primary text-primary-foreground">
        <div className="w-full px-6 text-center space-y-4">
          <div className="flex justify-center items-center gap-2 opacity-80">
            <ShieldCheck className="w-5 h-5" />
            <span className="font-bold uppercase tracking-widest text-[10px]">India Post Forms/Documents</span>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-tighter opacity-90">
              Prepared by Kalandi Charan Sahoo, Postal Assistant, Dhenkanal RS SO
            </p>
            <p className="text-[10px] opacity-60">
              &copy; {new Date().getFullYear()} India Post. All rights reserved. Secure Cloud Storage Powered by Firebase.
            </p>
          </div>
        </div>
      </footer>

      <Toaster position="top-center" richColors />
      
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLoginSuccess={handleLoginSuccess} 
      />
      </div>
    </TooltipProvider>
  );
}

