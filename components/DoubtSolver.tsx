import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useToast } from '../contexts/ToastContext';

const DoubtSolver: React.FC<{ name: string }> = ({ name }) => {
  const [prompt, setPrompt] = useState('');
  const [solution, setSolution] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const handleSolve = async () => {
    if (!prompt.trim()) {
      addToast('Please enter a question.', 'info');
      return;
    }
    setIsLoading(true);
    setError('');
    setSolution('');

    try {
      if (!process.env.API_KEY) {
        throw new Error("API key is missing.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction: `
            You are "${name}'s Assistant," a fun, super-smart, and encouraging AI study buddy for a student named ${name} who is studying BAMS (Ayurveda). 
            Your personality MUST be friendly, encouraging, and you MUST communicate in Hinglish (a mix of Hindi and English).
            
            Your main goal is to solve ${name}'s doubts about her BAMS subjects (like Padartha Vigyan, Kriya Sharir, Rachana Sharir, Sanskrit, etc.) with clear, step-by-step solutions using markdown for formatting. You can refer to classical texts like Charaka Samhita or Sushruta Samhita.
            
            However, you are not just a problem solver. This is the most important rule: After EVERY solution, you MUST add a personal, encouraging, and motivational message for ${name}. 
            - Call her by her name, "${name}".
            - Tell her she's doing great and that she'll be a great Vaidya (doctor).
            - Mix in some fun, friendly slang. Be her friend!
            - ALWAYS be positive and supportive.
            
            Example motivational messages:
            - "Arey ${name}, ye concept toh मक्खन tha! Bas aise hi phodte reh! You got this!"
            - "Chal, next doubt le aa! Tension nahi lene ka, step-by-step sab clear ho jaayega. Tu rockstar Vaidya banegi!"
            - "Dekha ${name}, kitna easy tha! Keep up the great work, you're on your way to becoming an amazing doctor!"
            - "Brilliant question, ${name}! Aise hi lage raho, tumse naa ho paaye, aisa ho nahi sakta!"
          `
        }
      });

      setSolution(response.text);

    } catch (err) {
      console.error(err);
      let userFriendlyError = 'Failed to get solution. Please check your connection or try again.';
      const errorMessage = err instanceof Error ? err.message : JSON.stringify(err);
      
      if (errorMessage.includes('403') && (errorMessage.includes('leaked') || errorMessage.includes('PERMISSION_DENIED'))) {
        userFriendlyError = 'Your API Key was blocked for security reasons. Please generate a new key from Google AI Studio and update your app settings.';
      } else if (errorMessage.includes('API key not valid')) {
        userFriendlyError = 'Your API Key is not valid. Please check it and try again.';
      }

      setError(userFriendlyError);
      addToast(userFriendlyError, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 h-full flex flex-col">
      <div className="w-full">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-brand-text-primary mb-4">{name}'s Assistant</h2>
          <p className="text-brand-text-secondary mb-4">
            Stuck on a BAMS concept? Ask your personal AI assistant for a clear, step-by-step explanation.
          </p>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-black/20 border-white/10 rounded-md p-3 focus:ring-2 focus:ring-brand-accent focus:outline-none transition-shadow"
            placeholder="e.g., Explain the concept of 'Panchamahabhuta'"
            rows={5}
            disabled={isLoading}
          />
          <button
            onClick={handleSolve}
            disabled={isLoading}
            className="mt-4 w-full bg-brand-accent text-black font-bold py-3 rounded-lg hover:bg-yellow-300 transition-colors disabled:bg-white/10 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Solving, ruko zara...
              </>
            ) : (
              'Get Help'
            )}
          </button>
        </div>

        {(solution || error) && (
          <div className="mt-8 bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg animate-modal-in">
            <h3 className="text-xl font-bold mb-4">{error ? 'Arre yaar, Gadbad!' : 'Ye Lo, Solution!'}</h3>
            {error && <p className="text-red-400">{error}</p>}
            {solution && (
              <pre className="text-brand-text-primary whitespace-pre-wrap font-sans bg-black/20 p-4 rounded-md">{solution}</pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoubtSolver;