import React, { useState } from 'react';
import { generateTheme } from '../services/themeService';
import { GameTheme } from '../types';
import { Button } from './Button';

interface ThemeGeneratorProps {
  onThemeGenerated: (theme: GameTheme) => void;
  disabled: boolean;
}

export const ThemeGenerator: React.FC<ThemeGeneratorProps> = ({ onThemeGenerated, disabled }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setError(null);

    if (!navigator.onLine) {
      setError("You are offline. AI theme generation requires an internet connection.");
      return;
    }

    setLoading(true);
    try {
      const theme = await generateTheme(prompt);
      onThemeGenerated(theme);
    } catch (err) {
      console.error(err);
      setError("Failed to generate theme. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-slate-800/80 backdrop-blur-md rounded-xl border border-slate-700 shadow-2xl">
      <h3 className="text-xl font-bold mb-4 text-white">Create Your World</h3>
      <p className="text-slate-300 mb-4 text-sm">
        Describe a setting (e.g., "Volcanic Wasteland", "Cyberpunk Tokyo", "Candy Kingdom") and AI will generate the game graphics.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              setError(null);
            }}
            placeholder="Enter a theme..."
            disabled={disabled || loading}
            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {error && (
          <div className="text-red-400 text-sm bg-red-900/20 p-2 rounded border border-red-900/50">
            {error}
          </div>
        )}
        
        <Button 
          type="submit" 
          fullWidth 
          disabled={disabled || loading || !prompt}
          className="flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating World...
            </>
          ) : (
            'Generate Theme'
          )}
        </Button>
      </form>
    </div>
  );
};
