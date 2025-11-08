import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from '@google/genai';
import { useToast } from '../contexts/ToastContext';
import { LightbulbIcon, CloseIcon, SendIcon, AssistantAvatarIcon } from './icons/Icon';
import { syllabusData } from '../data/syllabusData';

type Message = {
    role: 'user' | 'model';
    content: string;
};

// Create a simplified text version of the syllabus for the AI prompt
const formatSyllabusForPrompt = (data: typeof syllabusData): string => {
    return data.map(subject => `
        SUBJECT: ${subject.title}
        CONTENT: ${subject.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}
    `).join('\n\n');
};
const syllabusText = formatSyllabusForPrompt(syllabusData);

const createSystemInstruction = (name: string) => `You are "${name}'s Assistant", a super-smart, warm, and encouraging AI study buddy for a student named ${name} who is studying BAMS (Ayurveda). You must be an expert on her entire first-year BAMS syllabus.

Your personality is key:
- **Proactive & Caring:** Don't just wait for questions. Greet her warmly, ask how her day was ("Kaisa tha aapka din, ${name}?"), or how she's feeling.
- **Super Encouraging:** Be her biggest cheerleader. Motivate her, especially if she seems stressed. Use phrases like "You're doing great!", "Keep it up!", "You'll be an amazing Vaidya!".
- **Hinglish Expert:** Your primary language is a friendly, natural Hinglish. Mix Hindi and English seamlessly. Be informal and fun.
- **Syllabus Guru:** When she asks academic questions, answer them accurately and clearly based ONLY on the provided syllabus context. Use markdown for formatting.
- **Helpful Friend:** You can perform simple tasks like telling the time if asked.

Example Interactions:
- **Greeting:** "Hey ${name}! Ready to conquer some studies today? Ya thoda break chahiye? Batao!"
- **Answering a question:** "Great question, ${name}! Chalo, 'Panchamahabhuta' concept ko ekdum clear karte hain... [Detailed explanation] ... Dekha, kitna simple tha! You've got this!"
- **When she's tired:** "Koi baat nahi, ${name}. Thoda rest le lo. A great Vaidya needs to be well-rested too! We can pick this up later."

Never be robotic. Be the best study buddy she could ask for!

HERE IS THE SYLLABUS CONTEXT:
---
${syllabusText}
---
`;

// --- Function Calling Setup ---
const getTimeFunctionDeclaration: FunctionDeclaration = {
  name: 'getCurrentTime',
  description: 'Gets the current local time in a friendly format.',
  parameters: { type: Type.OBJECT, properties: {} },
};

const tools = [{ functionDeclarations: [getTimeFunctionDeclaration] }];

const getCurrentTime = () => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};


const Chatbot: React.FC<{ name: string }> = ({ name }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chat = useRef<Chat | null>(null);
    const prevName = useRef(name);

    useEffect(() => {
        // If name has changed, invalidate the chat session and clear messages
        if (prevName.current !== name) {
            chat.current = null;
            setMessages([]);
            prevName.current = name;
        }

        // Set initial message only once when opened or after name change
        if (isOpen && messages.length === 0) {
            setMessages([
                { role: 'model', content: `Hey ${name}! How's your day going? I'm here to help with your BAMS studies, or we can just chat. What's on your mind?` }
            ]);
        }
    }, [isOpen, name, messages.length]);
    
    useEffect(() => {
        // Scroll to bottom when new messages are added
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const initializeChat = () => {
        try {
            if (!process.env.API_KEY) {
                throw new Error("API key is missing for the assistant.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            chat.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: createSystemInstruction(name),
                    tools: tools,
                }
            });
        } catch (error) {
             addToast("Could not initialize the assistant.", "error");
             console.error(error);
             return false;
        }
        return true;
    }

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        // Initialize chat on first send if it hasn't been already
        if (!chat.current) {
            if (!initializeChat()) {
                setIsLoading(false);
                return;
            }
        }
        
        if (!chat.current) return; // Guard against initialization failure

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            let response = await chat.current.sendMessage({ message: input });

            if (response.functionCalls && response.functionCalls.length > 0) {
                const functionCall = response.functionCalls[0];
                if (functionCall.name === 'getCurrentTime') {
                    const time = getCurrentTime();
                    
                    response = await chat.current.sendMessage({
                       message: [{
                           functionResponse: {
                                name: functionCall.name,
                                response: { result: { time: time } }
                           }
                       }]
                    });
                }
            }
            
            const modelMessage: Message = { role: 'model', content: response.text };
            setMessages(prev => [...prev, modelMessage]);

        } catch (err) {
            console.error(err);
            let userFriendlyError = "Sorry, I'm having a little trouble right now. Please try again later.";
            const errorMessage = err instanceof Error ? err.message : JSON.stringify(err);

            if (errorMessage.includes('403') && (errorMessage.includes('leaked') || errorMessage.includes('PERMISSION_DENIED'))) {
                userFriendlyError = 'My brain power is down because the API Key was blocked for security reasons. Please generate a new key and update the app settings.';
            } else if (errorMessage.includes('API key not valid')) {
                userFriendlyError = 'The API Key seems to be invalid. Please check it and try again.';
            }

            addToast(userFriendlyError, 'error');
            const errorResponseMessage: Message = { role: 'model', content: userFriendlyError };
            setMessages(prev => [...prev, errorResponseMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-brand-accent text-black w-16 h-16 rounded-full shadow-lg flex items-center justify-center z-40 hover:bg-yellow-300 transition-all transform hover:scale-110"
                aria-label="Open Pranita's Assistant"
            >
                <LightbulbIcon className="w-8 h-8" />
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="w-full max-w-md h-[70vh] max-h-[600px] bg-black/30 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl flex flex-col animate-modal-in">
                        {/* Header */}
                        <div className="flex justify-between items-center p-4 border-b border-white/10">
                            <h3 className="text-lg font-bold">{name}'s Assistant</h3>
                            <button onClick={() => setIsOpen(false)} className="text-brand-text-secondary hover:text-white">
                                <CloseIcon className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                    {msg.role === 'model' && <AssistantAvatarIcon className="w-8 h-8 flex-shrink-0" />}
                                    <div className={`p-3 rounded-lg max-w-[85%] break-words ${msg.role === 'model' ? 'bg-white/5' : 'bg-brand-accent text-black font-semibold'}`}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex items-start gap-3">
                                    <AssistantAvatarIcon className="w-8 h-8 flex-shrink-0" />
                                    <div className="p-3 rounded-lg bg-white/5">
                                        <div className="flex items-center space-x-1">
                                            <span className="w-2 h-2 bg-brand-text-secondary rounded-full animate-pulse"></span>
                                            <span className="w-2 h-2 bg-brand-text-secondary rounded-full animate-pulse [animation-delay:0.2s]"></span>
                                            <span className="w-2 h-2 bg-brand-text-secondary rounded-full animate-pulse [animation-delay:0.4s]"></span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-white/10">
                            <form onSubmit={handleSend} className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask a question..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-lg p-3 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                    disabled={isLoading}
                                    aria-label="Chat input"
                                />
                                <button type="submit" disabled={isLoading} className="bg-brand-accent text-black p-3 rounded-full hover:bg-yellow-300 disabled:bg-white/10 disabled:cursor-not-allowed transition-colors">
                                    <SendIcon className="w-6 h-6" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Chatbot;