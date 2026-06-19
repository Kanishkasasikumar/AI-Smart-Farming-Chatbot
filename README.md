# AI-Powered Smart Farming Assistant Chatbot

An intelligent, multilingual (English & Tamil) chatbot designed to act as an expert farming assistant. Built with Flask, Anthropic's Claude 3.5 Sonnet, and a modern, nature-inspired UI.

## Features
- Expert farming advice: soil types, crop recommendations, pest control, irrigation, organic farming.
- Multilingual: Support for English and Tamil.
- Voice Input: Speak directly to the chatbot using the built-in microphone feature (powered by Web Speech API).
- Context-Aware: Remembers the last 10 messages for a seamless conversational experience.

## Prerequisites
- Python 3.8+
- Anthropic API Key

## Setup Instructions

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <your-repo-url>
   cd AI_Smart_Farming_Chatbot
   ```

2. **Create a virtual environment** (optional but recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install the dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure your API Key**:
   - Open the `.env` file in the root directory.
   - Replace `your_api_key_here` with your actual Anthropic API key.

5. **Run the application**:
   ```bash
   python app.py
   ```
   Open your browser and navigate to `http://127.0.0.1:5000`.

## Deployment (Render.com)

This project is configured to be easily deployed on Render's free tier.

1. Create a new "Web Service" on Render.
2. Connect your GitHub repository.
3. Use the following settings:
   - **Environment**: Python
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app` (This is also handled by the `Procfile`)
4. Add Environment Variables in Render:
   - `ANTHROPIC_API_KEY`: Your Anthropic API Key.
   - `FLASK_SECRET_KEY`: A strong random string for Flask sessions.
5. Deploy!

## Screenshots
![Chatbot UI Placeholder](https://via.placeholder.com/800x450.png?text=Smart+Farming+Chatbot+UI)
