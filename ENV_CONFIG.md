# Environment Configuration

This file contains configuration options for the AI-Powered Personal Stylist Platform.

## Google API Configuration (Optional)

If you want to use Google Vision API and Gemini API for cloud-based styling analysis:

1. Create a `.env.local` file in the root directory
2. Add your Google API key:

```
NEXT_PUBLIC_GOOGLE_API_KEY=your-google-api-key-here
```

### Getting Your Google API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the following APIs:
   - Cloud Vision API
   - Generative Language API (Gemini)
4. Create an API key (Restricted to these APIs for security)
5. Copy the key to your `.env.local` file

**Note**: If you don't provide a Google API key, the application will automatically use the local rule-based stylist system.

## Local Model Configuration

The platform includes a lightweight local LLM option that works entirely in the browser without external APIs. This is the default mode and requires no additional configuration.

### Features Available Without Google API:

- Body shape analysis and recommendations
- Color palette generation
- Clothing fit suggestions
- Occasion-based styling advice
- Rule-based styling chat assistant

## Privacy Settings

Users can disable:
- Color analysis if preferred
- Stylist features if they want basic measurements only

All user data remains private and is never sent to external servers unless a Google API key is configured.
