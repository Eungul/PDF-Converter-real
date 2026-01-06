
import React, { useState, useRef } from 'react';
import { convertPDFToImages } from './services/pdfService';
import { analyzePDFContent } from './services/geminiService';
import { ImageFormat, PDFPageImage, AIAnalysis } from './types';
import { FileIcon, DownloadIcon, SparklesIcon, CheckIcon } from './components/Icons';

// JSZip is loaded via script tag
declare const JSZip: any;

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<PDFPageImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [format, setFormat] = useState<ImageFormat>(ImageFormat.PNG);
  const [quality, setQuality] = useState(0.8);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setImages([]);
      setAnalysis(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;

    setIsProcessing(true);
    setProgress({ current: 0, total: 0 });
    
    try {
      const result = await convertPDFToImages(file, format, quality, (current, total) => {
        setProgress({ current, total });
      });
      setImages(result);
    } catch (error) {
      console.error('Conversion failed:', error);
      alert('An error occurred during PDF conversion.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAIAnalysis = async () => {
    if (images.length === 0) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzePDFContent(images[0].dataUrl);
      setAnalysis(result);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const downloadAllAsZip = async () => {
    if (images.length === 0) return;
    
    const zip = new JSZip();
    const folderName = analysis?.suggestedFileName || file?.name.replace('.pdf', '') || 'converted_images';
    const folder = zip.folder(folderName);
    const ext = format === ImageFormat.PNG ? 'png' : 'jpg';

    images.forEach((img) => {
      const base64Data = img.dataUrl.split(',')[1];
      folder.file(`page_${img.pageNumber}.${ext}`, base64Data, { base64: true });
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `${folderName}.zip`;
    link.click();
  };

  const downloadSingle = (img: PDFPageImage) => {
    const ext = format === ImageFormat.PNG ? 'png' : 'jpg';
    const baseName = analysis?.suggestedFileName || file?.name.replace('.pdf', '') || 'page';
    const link = document.createElement('a');
    link.href = img.dataUrl;
    link.download = `${baseName}_page_${img.pageNumber}.${ext}`;
    link.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9E7]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center shrink-0">
            <h1 className="text-lg sm:text-xl md:text-2xl font-outfit font-[800] text-[#8C2F1B] tracking-tight flex items-center">
              <span className="mr-2">⚡</span> 
              <span className="hidden xs:inline">Lightening Flash PDF converter</span>
              <span className="xs:hidden">Flash PDF</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-6">
              <a 
                href="https://www.instagram.com/kimchimaninseoul/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-inter font-normal text-[17px] leading-none text-stone-500 hover:text-[#8C2F1B] transition-colors whitespace-nowrap"
              >
                made by kimchimaninseoul
              </a>
              <a 
                href="https://beacons.ai/kimchimaninseoul" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 bg-[#8C2F1B] hover:bg-[#702515] text-white rounded-full text-xs sm:text-sm font-bold transition-all shadow-md shadow-red-100 whitespace-nowrap"
              >
                ☕ Buy Me a coffee
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar: Controls & Info */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Upload Area */}
            <div 
              className={`relative border-2 border-dashed rounded-3xl p-10 text-center transition-all ${
                file ? 'border-[#8C2F1B] bg-white/50' : 'border-stone-300 hover:border-[#8C2F1B] bg-white/30'
              }`}
            >
              <input 
                type="file" 
                accept="application/pdf" 
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                ref={fileInputRef}
              />
              <div className="space-y-4">
                <div className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${file ? 'bg-[#8C2F1B] text-white shadow-lg' : 'bg-stone-100 text-stone-400'}`}>
                  {file ? <CheckIcon className="w-8 h-8" /> : <FileIcon className="w-8 h-8" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 truncate max-w-[200px] mx-auto">
                    {file ? file.name : "Select your PDF"}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 uppercase tracking-widest font-semibold">
                    {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Ready for conversion"}
                  </p>
                </div>
                {!file && (
                  <button className="text-sm font-bold text-[#8C2F1B] hover:underline">Click to browse</button>
                )}
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white rounded-3xl shadow-xl shadow-stone-200/50 border border-stone-100 p-8 space-y-8">
              <h2 className="text-xs font-black text-stone-400 uppercase tracking-[0.2em]">Configuration</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-3 uppercase">Export As</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setFormat(ImageFormat.PNG)}
                      className={`py-3 px-4 text-sm font-bold rounded-xl border-2 transition-all ${
                        format === ImageFormat.PNG 
                        ? 'bg-[#8C2F1B] border-[#8C2F1B] text-white shadow-lg shadow-red-100' 
                        : 'bg-white border-stone-100 text-stone-500 hover:border-stone-200'
                      }`}
                    >
                      PNG
                    </button>
                    <button 
                      onClick={() => setFormat(ImageFormat.JPEG)}
                      className={`py-3 px-4 text-sm font-bold rounded-xl border-2 transition-all ${
                        format === ImageFormat.JPEG 
                        ? 'bg-[#8C2F1B] border-[#8C2F1B] text-white shadow-lg shadow-red-100' 
                        : 'bg-white border-stone-100 text-stone-500 hover:border-stone-200'
                      }`}
                    >
                      JPEG
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-xs font-bold text-stone-600 uppercase">Image Quality</label>
                    <span className="text-xs font-black text-[#8C2F1B]">{Math.round(quality * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.1" 
                    max="1" 
                    step="0.05"
                    value={quality}
                    onChange={(e) => setQuality(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-[#8C2F1B]"
                  />
                </div>
              </div>

              <button 
                disabled={!file || isProcessing}
                onClick={handleConvert}
                className="w-full py-4 px-6 bg-[#8C2F1B] hover:bg-[#702515] disabled:bg-stone-300 text-white font-outfit font-extrabold text-lg rounded-2xl transition-all shadow-xl shadow-red-100/50 flex items-center justify-center gap-3"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    Transmuting...
                  </>
                ) : (
                  <>
                    <span>Flash Convert</span>
                    <SparklesIcon className="w-5 h-5" />
                  </>
                )}
              </button>
              
              {file && (
                <button 
                  onClick={() => { setFile(null); setImages([]); setAnalysis(null); }}
                  className="w-full text-xs font-bold text-stone-400 hover:text-red-600 transition-colors uppercase tracking-widest pt-2"
                >
                  Clear Selection
                </button>
              )}
            </div>

            {/* AI Analysis Card */}
            {images.length > 0 && (
              <div className="bg-stone-900 rounded-3xl p-8 border border-stone-800 shadow-2xl">
                {!analysis && !isAnalyzing ? (
                  <div className="text-center space-y-4">
                    <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                      <SparklesIcon className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">AI Contextual Analysis</h4>
                      <p className="text-xs text-stone-400 mt-1">Get smart file names and keywords via Gemini.</p>
                    </div>
                    <button 
                      onClick={handleAIAnalysis}
                      className="w-full py-2 bg-white text-stone-900 text-xs font-black rounded-lg uppercase tracking-widest hover:bg-stone-200 transition-colors"
                    >
                      Analyze Content
                    </button>
                  </div>
                ) : isAnalyzing ? (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <div className="w-6 h-6 border-2 border-stone-600 border-t-yellow-400 rounded-full animate-spin" />
                    <span className="text-xs font-medium text-stone-400">Consulting Gemini...</span>
                  </div>
                ) : analysis && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="flex items-center gap-2">
                      <SparklesIcon className="w-4 h-4 text-yellow-400" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-widest">Analysis Result</h4>
                    </div>
                    <div>
                      <p className="text-sm leading-relaxed text-stone-300 italic">"{analysis.summary}"</p>
                    </div>
                    <div className="pt-2">
                      <span className="text-[10px] font-bold text-stone-500 uppercase block mb-2 tracking-widest">Metadata Tags</span>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywords.map((k, i) => (
                          <span key={i} className="px-3 py-1 bg-stone-800 text-stone-300 text-[10px] rounded-lg font-bold border border-stone-700">
                            #{k}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Area: Results */}
          <div className="lg:col-span-8">
            {isProcessing ? (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-[3rem] border border-stone-100 p-12 space-y-8 shadow-xl">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle 
                      cx="64" cy="64" r="56" 
                      fill="none" stroke="#f5f5f4" strokeWidth="10"
                    />
                    <circle 
                      cx="64" cy="64" r="56" 
                      fill="none" stroke="#8C2F1B" strokeWidth="10"
                      strokeDasharray={351.8}
                      strokeDashoffset={351.8 * (1 - progress.current / (progress.total || 1))}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-2xl font-black text-[#8C2F1B]">
                    {Math.round((progress.current / (progress.total || 1)) * 100)}%
                  </div>
                </div>
                <div className="text-center">
                  <h2 className="text-2xl font-black text-stone-900">Processing Lightning Fast</h2>
                  <p className="text-sm font-medium text-stone-500 mt-2 uppercase tracking-widest">Page {progress.current} of {progress.total}</p>
                </div>
              </div>
            ) : images.length > 0 ? (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xs font-black text-stone-400 uppercase tracking-[0.2em]">Output Gallery</h2>
                    <p className="text-stone-900 font-bold mt-1">{images.length} High-Resolution Assets</p>
                  </div>
                  <button 
                    onClick={downloadAllAsZip}
                    className="w-full sm:w-auto flex items-center justify-center gap-3 py-4 px-8 bg-[#8C2F1B] text-white rounded-2xl text-base font-outfit font-extrabold hover:bg-[#702515] transition-all shadow-xl shadow-red-100"
                  >
                    <DownloadIcon className="w-5 h-5" />
                    Download All Files (.ZIP)
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {images.map((img) => (
                    <div 
                      key={img.id} 
                      className="group relative bg-white rounded-[2rem] border border-stone-100 overflow-hidden hover:border-[#8C2F1B]/30 transition-all shadow-lg hover:shadow-2xl"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-stone-50/50">
                        <img 
                          src={img.dataUrl} 
                          alt={`Page ${img.pageNumber}`} 
                          className="w-full h-full object-contain p-4 group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      </div>
                      <div className="p-6 flex items-center justify-between border-t border-stone-50 bg-white">
                        <div>
                          <p className="text-base font-black text-stone-900">Page {img.pageNumber}</p>
                          <p className="text-xs font-bold text-stone-400 uppercase tracking-tighter">{img.width} x {img.height} pixels</p>
                        </div>
                        <button 
                          onClick={() => downloadSingle(img)}
                          className="w-12 h-12 flex items-center justify-center bg-stone-50 text-[#8C2F1B] hover:bg-[#8C2F1B] hover:text-white rounded-2xl transition-all shadow-inner"
                          title="Download this page"
                        >
                          <DownloadIcon className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white/40 rounded-[3rem] border-2 border-dashed border-stone-200 p-12 text-center">
                <div className="w-24 h-24 bg-stone-50 rounded-3xl flex items-center justify-center mb-8 shadow-sm">
                  <FileIcon className="w-12 h-12 text-stone-200" />
                </div>
                <h2 className="text-2xl font-black text-stone-900">Workspace Clear</h2>
                <p className="text-sm font-medium text-stone-500 max-w-sm mt-3 mx-auto leading-relaxed">
                  Start by uploading your PDF document. Our lightning-fast engine will handle the rest.
                </p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-10 py-4 px-10 bg-white border-2 border-stone-100 text-stone-900 font-bold rounded-2xl hover:border-[#8C2F1B] hover:text-[#8C2F1B] transition-all shadow-xl shadow-stone-200/50"
                >
                  Browse Document
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/50 backdrop-blur-sm border-t border-stone-100 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-[#8C2F1B] font-outfit font-extrabold text-xl">⚡ Lightening Flash PDF converter</h3>
            <p className="text-sm font-medium text-stone-400 mt-1 uppercase tracking-widest">Precision PDF Engineering</p>
            <div className="mt-4 flex flex-col items-center md:items-start gap-1">
              <a 
                href="https://www.instagram.com/kimchimaninseoul/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-inter font-normal text-[17px] text-stone-500 hover:text-[#8C2F1B] transition-colors"
              >
                made by kimchimaninseoul
              </a>
              <a 
                href="https://beacons.ai/kimchimaninseoul" 
                target="_blank" 
                rel="noopener noreferrer"
                className="mt-3 flex items-center gap-2 px-6 py-2 bg-[#8C2F1B] text-white rounded-full text-sm font-bold shadow-lg shadow-red-100 hover:scale-105 transition-transform"
              >
                ☕ Buy Me a coffee
              </a>
            </div>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8">
            <span className="text-[10px] sm:text-xs font-bold text-stone-400 hover:text-stone-600 cursor-pointer uppercase tracking-widest">Privacy Policy</span>
            <span className="text-[10px] sm:text-xs font-bold text-stone-400 hover:text-stone-600 cursor-pointer uppercase tracking-widest">Terms of Use</span>
            <span className="text-[10px] sm:text-xs font-bold text-stone-400 hover:text-stone-600 cursor-pointer uppercase tracking-widest">API Status</span>
          </div>
          <p className="text-[10px] sm:text-xs font-bold text-stone-400 uppercase tracking-widest">
            &copy; {new Date().getFullYear()} flash.pdf
          </p>
        </div>
      </footer>
    </div>
  );
}
