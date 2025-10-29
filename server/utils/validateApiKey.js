// Utility script to validate Gemini API key
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const validateGeminiApiKey = async () => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY is not set in environment variables');
      console.log('📝 Please add your API key to the .env file:');
      console.log('   GEMINI_API_KEY=your_api_key_here');
      console.log('🔗 Get your API key from: https://makersuite.google.com/app/apikey');
      return false;
    }

    console.log('🔍 Validating Gemini API key...');
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    // Test with a simple prompt
    const result = await model.generateContent('Hello, this is a test.');
    const response = result.response.text();
    
    if (response) {
      console.log('✅ API key is valid and working!');
      console.log('📄 Test response:', response.substring(0, 100) + '...');
      return true;
    } else {
      console.log('⚠️  API key seems valid but no response received');
      return false;
    }
    
  } catch (error) {
    console.error('❌ API key validation failed:');
    
    if (error.message.includes('API key not valid')) {
      console.log('🔑 The API key is invalid or malformed');
      console.log('📝 Please check your GEMINI_API_KEY in the .env file');
      console.log('🔗 Get a new API key from: https://makersuite.google.com/app/apikey');
    } else if (error.message.includes('quota') || error.message.includes('billing')) {
      console.log('💰 API quota exceeded or billing issue');
      console.log('🔗 Check your Google Cloud billing: https://console.cloud.google.com/billing');
    } else {
      console.log('📋 Error details:', error.message);
    }
    
    return false;
  }
};

// Run validation if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  validateGeminiApiKey()
    .then(isValid => {
      process.exit(isValid ? 0 : 1);
    })
    .catch(error => {
      console.error('Unexpected error:', error);
      process.exit(1);
    });
}

export default validateGeminiApiKey;