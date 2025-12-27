
import React, { useState, useCallback } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import LoadingOverlay from './components/LoadingOverlay';
import LegalModal from './components/LegalModal';
import { geminiService } from './services/geminiService';
import { ImageState, ProcessingStatus } from './types';

const App: React.FC = () => {
  const [legalModal, setLegalModal] = useState<{ isOpen: boolean; type: 'privacy' | 'terms' }>({
    isOpen: false,
    type: 'privacy'
  });
  
  const [image, setImage] = useState<ImageState>({
    original: null,
    processed: null,
    mimeType: null,
  });

  const [status, setStatus] = useState<ProcessingStatus>({
    isLoading: false,
    error: null,
    progress: 'Idle',
  });

  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleUpload = useCallback(async (base64: string, mimeType: string) => {
    setImage({ original: base64, processed: null, mimeType });
    setStatus({ isLoading: true, error: null, progress: 'Uploading image...' });

    try {
      setStatus(prev => ({ ...prev, progress: 'ClearBG AI is isolating the subject...' }));
      const processedImage = await geminiService.removeBackground(base64, mimeType);
      
      setImage(prev => ({ ...prev, processed: processedImage }));
      setStatus({ isLoading: false, error: null, progress: 'Complete' });
    } catch (err: any) {
      setStatus({ 
        isLoading: false, 
        error: err.message || 'Something went wrong during processing.', 
        progress: 'Error' 
      });
    }
  }, []);

  const reset = () => {
    setImage({ original: null, processed: null, mimeType: null });
    setStatus({ isLoading: false, error: null, progress: 'Idle' });
  };

  const downloadImage = () => {
    if (!image.processed) return;
    const link = document.createElement('a');
    link.href = image.processed;
    link.download = `clearbg-result-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openLegal = (type: 'privacy' | 'terms') => setLegalModal({ isOpen: true, type });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfdff]">
      <Header />
      
      <LegalModal 
        isOpen={legalModal.isOpen} 
        type={legalModal.type} 
        onClose={() => setLegalModal({ ...legalModal, isOpen: false })} 
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Hero Section */}
        {!image.original && (
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight">
              Remove Backgrounds <br/><span className="text-indigo-600 font-black">Instantly Free.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
              Professional-grade background removal powered by Google's latest AI. 
              No sign-up, no hidden fees, just high-quality transparent results.
            </p>
          </div>
        )}

        {/* Action Area */}
        <section id="tool" className="relative scroll-mt-24">
          {!image.original ? (
            <div className="animate-in fade-in zoom-in-95 duration-700 delay-200">
              <ImageUploader onUpload={handleUpload} disabled={status.isLoading} />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 flex flex-col h-full">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-slate-700 flex items-center gap-2 uppercase tracking-wider text-xs">
                    Original Image
                  </h3>
                  <button onClick={reset} className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors">
                    <i className="fa-solid fa-trash mr-1"></i> Clear
                  </button>
                </div>
                <div className="relative flex-1 bg-slate-50 rounded-2xl overflow-hidden min-h-[450px] flex items-center justify-center">
                  <img src={image.original} alt="Original" className="max-h-full max-w-full object-contain" />
                  {status.isLoading && <LoadingOverlay status={status.progress} />}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-200 flex flex-col h-full ring-2 ring-indigo-50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-indigo-600 flex items-center gap-2 uppercase tracking-wider text-xs">
                    AI Result (Transparent)
                  </h3>
                </div>
                <div className="relative flex-1 bg-slate-100 rounded-2xl overflow-hidden min-h-[450px] flex items-center justify-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">
                  {image.processed ? (
                    <img src={image.processed} alt="Processed" className="max-h-full max-w-full object-contain animate-in zoom-in-90 duration-500" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                      <i className="fa-solid fa-wand-sparkles text-4xl mb-4 animate-bounce text-indigo-200"></i>
                      <p className="text-sm font-medium italic">Gemini AI is isolating the subject...</p>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap gap-4">
                  <button 
                    disabled={!image.processed || status.isLoading}
                    onClick={downloadImage}
                    className="flex-1 min-w-[140px] px-6 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <i className="fa-solid fa-download mr-2"></i>
                    Download Result
                  </button>
                  <button onClick={reset} className="px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all">
                    New Image
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {status.error && (
          <div className="mt-8 max-w-2xl mx-auto bg-red-50 border border-red-200 p-4 rounded-2xl flex gap-3 text-red-700">
            <i className="fa-solid fa-circle-exclamation mt-1"></i>
            <div>
              <p className="font-semibold text-sm">Processing Error</p>
              <p className="text-sm opacity-90">{status.error}</p>
            </div>
          </div>
        )}

        {/* Contact Section */}
        <section id="contact" className="mt-24 scroll-mt-24 max-w-4xl mx-auto">
          <div className="bg-slate-900 rounded-[3rem] p-8 md:p-16 text-white overflow-hidden relative">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl"></div>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">Contact Us</h2>
                <p className="text-slate-400 mb-8 leading-relaxed text-sm md:text-base">
                  Facing an issue or have suggestions? Our team is ready to help you optimize your experience with ClearBG Studio.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-slate-300">
                    <i className="fa-solid fa-envelope text-indigo-400"></i>
                    <span className="text-sm">support@clearbg.studio</span>
                  </div>
                  <div className="flex items-center gap-4 text-slate-300">
                    <i className="fa-solid fa-clock text-indigo-400"></i>
                    <span className="text-sm">Response within 24 hours</span>
                  </div>
                </div>
              </div>
              
              {contactSubmitted ? (
                <div className="bg-white/5 p-8 rounded-3xl backdrop-blur-sm flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300 h-full">
                  <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mb-4 text-2xl">
                    <i className="fa-solid fa-check"></i>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Message Received!</h3>
                  <p className="text-slate-400 text-sm">We'll get back to you shortly at your email address.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4 bg-white/5 p-6 rounded-3xl backdrop-blur-sm">
                  <input required type="text" placeholder="Your Name" className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-colors text-sm" />
                  <input required type="email" placeholder="Email Address" className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-colors text-sm" />
                  <textarea required rows={4} placeholder="Describe your issue or feedback..." className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-colors resize-none text-sm"></textarea>
                  <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-24 py-12 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <i className="fa-solid fa-wand-magic-sparkles text-sm text-white"></i>
              </div>
              <span className="text-lg font-bold text-slate-800 tracking-tight">ClearBG Studio</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-slate-500">
              <button onClick={() => openLegal('privacy')} className="hover:text-indigo-600 transition-all cursor-pointer">Privacy Policy</button>
              <button onClick={() => openLegal('terms')} className="hover:text-indigo-600 transition-all cursor-pointer">Terms of Service</button>
              <button 
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })} 
                className="hover:text-indigo-600 transition-all cursor-pointer"
              >
                Contact Support
              </button>
            </div>
            <p className="text-xs text-slate-400 font-medium">© 2024 ClearBG Studio. AI-Powered Excellence.</p>
          </div>
          <div className="mt-8 text-[10px] text-slate-300 max-w-3xl mx-auto md:mx-0 leading-relaxed">
            ClearBG Studio ensures transient data processing. 
            Google Search Console & AdSense Compliance Ready.
          </div>
        </div>
      </footer>

      <SpeedInsights />
    </div>
  );
};

export default App;
