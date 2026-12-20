import React from 'react';
import { X, Keyboard, Sparkles } from 'lucide-react';

interface KeyboardHelpModalProps {
  onClose: () => void;
}

export const KeyboardHelpModal: React.FC<KeyboardHelpModalProps> = ({ onClose }) => {
  const shortcuts = [
    { key: '/', label: 'Focus global problem search' },
    { key: 'J / K', label: 'Navigate next / previous question' },
    { key: 'Space', label: 'Cycle question status (Todo → Solved)' },
    { key: 'B', label: 'Toggle bookmark star' },
    { key: 'R', label: 'Random problem roulette 🎲' },
    { key: 'T', label: 'Start interview practice timer' },
    { key: 'O', label: 'Open Company Overlap Finder' },
    { key: 'M', label: 'Launch Mock Interview session' },
    { key: 'A', label: 'Open Analytics & Activity Heatmap' },
    { key: '?', label: 'Open keyboard shortcuts guide' },
    { key: 'Esc', label: 'Close active modal / overlay' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0B0A]/65  animate-fade-in font-sans">
      <div className="relative w-full max-w-md bg-ec-panel border border-ec-hairline rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-ec-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Keyboard className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-ec-ink text-sm">
              Keyboard Shortcuts
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-textMuted hover:text-ec-ink hover:bg-ec-sunken/50 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="p-4 space-y-1.5 max-h-[70vh] overflow-y-auto">
          {shortcuts.map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-ec-sunken/50 transition-colors"
            >
              <span className="text-xs text-textSecondary">{label}</span>
              <kbd className="px-2.5 py-1 text-xs font-mono font-semibold bg-ec-panel border border-ec-hairline text-primary rounded-lg shadow-xs">
                {key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-ec-hairline bg-ec-panel text-center">
          <span className="text-xs text-textMuted">
            Press <kbd className="px-1.5 py-0.5 rounded bg-ec-sunken/50 text-ec-ink font-mono text-[11px]">Esc</kbd> anytime to dismiss
          </span>
        </div>
      </div>
    </div>
  );
};

export default KeyboardHelpModal;
