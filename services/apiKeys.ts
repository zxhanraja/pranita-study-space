// Central file to store all API keys and sensitive information.
// This approach is more secure and maintainable than embedding keys in HTML or using browser-based process.env shims.
// Fix: Hardcoded API keys are a security risk. Using environment variables instead.
// These will be replaced by Vite during the build process.

export const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
