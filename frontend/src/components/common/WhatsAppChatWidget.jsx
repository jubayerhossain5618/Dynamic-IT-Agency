import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, X } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';

const QUICK_PROMPTS = [
  'Hi, I need a business website quote.',
  'Tell me about Meta Ads & SEO packages.',
  'I want to discuss a custom web application.',
];

const WhatsAppIcon = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.29.598 4.525 1.734 6.495L3 29l6.67-1.748a12.95 12.95 0 0 0 6.334 1.652h.005C23.176 28.904 29 23.072 29 15.9 29 8.73 23.176 3 16.004 3zm7.588 18.374c-.318.898-1.86 1.717-2.573 1.825-.662.099-1.501.14-2.421-.153-.558-.177-1.275-.415-2.192-.81-3.854-1.664-6.37-5.545-6.563-5.802-.192-.258-1.566-2.084-1.566-3.975 0-1.89.99-2.82 1.342-3.204.352-.384.769-.48 1.025-.48.257 0 .513.002.737.013.236.012.553-.09.865.66.318.769 1.084 2.66 1.18 2.852.096.192.16.416.032.672-.128.257-.192.416-.384.64-.192.224-.404.501-.577.673-.192.192-.392.4-.168.785.224.384.996 1.643 2.138 2.661 1.469 1.31 2.707 1.717 3.091 1.909.384.192.608.16.832-.096.224-.257.96-1.12 1.216-1.504.256-.384.513-.32.865-.192.352.128 2.24 1.057 2.625 1.249.384.192.64.288.736.448.096.16.096.929-.222 1.827z" />
  </svg>
);

const sanitizePhoneForWhatsApp = (raw) => {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '8801711000111';
  if (digits.startsWith('0') && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
};

const WhatsAppChatWidget = () => {
  const location = useLocation();
  const { content } = useSiteContent();
  const global = content.global || {};
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  // Keep Admin Control Center clean and unobstructed
  if (location.pathname.startsWith('/admin') || global.whatsappEnabled === false) {
    return null;
  }

  const targetPhone = sanitizePhoneForWhatsApp(global.whatsappNumber || global.officePhone);
  const brandName = `${global.brandPrimary || 'Dynamic'} ${global.brandAccent || 'IT'}`.trim();

  const openWhatsApp = (customText) => {
    const finalText = (customText || message || `Hello ${brandName}, I would like to discuss a project.`).trim();
    const url = `https://wa.me/${targetPhone}?text=${encodeURIComponent(finalText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    openWhatsApp(message);
    setMessage('');
  };

  return (
    <div className="fixed top-1/2 -translate-y-1/2 right-4 sm:right-5 z-50 flex flex-col items-end gap-3">
      {/* Interactive WhatsApp-style Mini Chat Window */}
      {open && (
        <div className="w-[320px] sm:w-[360px] max-h-[82vh] overflow-y-auto rounded-2xl bg-[#0E1627] border border-slate-700/90 shadow-2xl shadow-slate-950/60 animate-scale-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0F766E] via-[#15803D] to-[#16A34A] px-4 py-3.5 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white p-1.5 flex items-center justify-center shadow-md">
                  <img
                    src="/logo.png"
                    alt={brandName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-300 border-2 border-[#15803D] animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-bold font-display leading-tight">{brandName} Support</p>
                <p className="text-[11px] text-emerald-100 mt-0.5">
                  {global.whatsappResponseTime || 'Typically replies in minutes'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp chat"
              className="p-1.5 rounded-lg bg-black/15 hover:bg-black/25 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Thread Canvas */}
          <div className="p-4 space-y-3.5 bg-[#0B1120] bg-architectural-grid-dark">
            {/* Incoming Agency Bubble */}
            <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-[#152036] border border-slate-800 px-3.5 py-3 shadow-md">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold text-emerald-400">{brandName}</span>
                <span className="font-mono text-[10px] text-slate-400">WhatsApp Direct</span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                {global.whatsappGreeting ||
                  'Hi there! Need a website, digital marketing campaign, or custom quotation? Write your message below to chat directly with Dynamic IT on WhatsApp.'}
              </p>
            </div>

            {/* Quick Start Prompts */}
            <div className="space-y-1.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Quick Start Messages
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => openWhatsApp(prompt)}
                    className="text-left px-2.5 py-1.5 rounded-lg bg-[#131C31] hover:bg-[#192845] border border-slate-700/80 hover:border-emerald-500/50 text-[11px] font-medium text-slate-200 transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Message Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#101828] border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message for WhatsApp..."
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[#0B1120] border border-slate-700/80 text-white placeholder:text-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              aria-label="Start WhatsApp Chat"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-slate-950 font-bold shadow-lg shadow-emerald-600/25 transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating WhatsApp Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open WhatsApp Direct Chat"
        className="group relative inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-slate-950 font-bold text-xs shadow-2xl shadow-emerald-600/35 transition-all duration-300 hover:-translate-y-0.5"
      >
        {!open && (
          <span className="pointer-events-none absolute -inset-1 rounded-full bg-[#25D366]/35 animate-ping opacity-60" />
        )}
        <span className="relative z-10 flex items-center gap-2">
          {open ? <X className="w-5 h-5" /> : <WhatsAppIcon className="w-5 h-5" />}
          <span className="font-display tracking-tight">
            {open ? 'Close Chat' : 'Chat with us'}
          </span>
        </span>
      </button>
    </div>
  );
};

export default WhatsAppChatWidget;
