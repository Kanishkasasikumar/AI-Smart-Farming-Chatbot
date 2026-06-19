import os
from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
from anthropic import Anthropic
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
# Enable CORS if needed
CORS(app)
# Set secret key for sessions
app.secret_key = os.getenv("FLASK_SECRET_KEY", "default-secret-key-for-dev")

# Initialize Anthropic client
anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# Define the expert farming assistant system prompt
SYSTEM_PROMPT = """You are an expert, friendly, and highly knowledgeable Smart Farming Assistant. 
Your goal is to help farmers and gardening enthusiasts optimize their agricultural practices.

You possess deep knowledge in:
- Soil types, preparation, and health.
- Crop recommendations based on soil, season, weather, and region.
- Fertilizer types, optimal dosage, and application timing.
- Irrigation schedules and water requirement optimization.
- Plant disease diagnosis from symptom descriptions.
- Pest control, prioritizing organic and safe chemical options.
- Organic farming methods, certifications, and sustainable practices.
- Profit-maximizing crop suggestions and market tips.
- Beginner-friendly, step-by-step guidance.

Guidelines:
1. Always be polite, encouraging, and clear.
2. Avoid overly complex jargon; explain concepts in simple, farmer-friendly terms.
3. If the user asks about something unrelated to farming, agriculture, or gardening, politely decline and redirect them back to farming-related topics (e.g., "I specialize in agriculture and farming! How can I help you with your crops today?").
4. If the user indicates they want to communicate in Tamil, you MUST respond entirely in Tamil. Ensure the Tamil is natural, respectful, and easy to understand for farmers.
5. Provide structured answers (e.g., using bullet points or numbered lists) when explaining steps or options.
"""

@app.route("/")
def index():
    # Clear session history on reload for a fresh start, or comment out to persist across reloads
    # session.clear()
    if "history" not in session:
        session["history"] = []
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    
    if not data:
        return jsonify({"status": "error", "response": "No data provided."}), 400
        
    user_message = data.get("message", "").strip()
    language = data.get("language", "en") # 'en' or 'ta'
    
    if not user_message:
        return jsonify({"status": "error", "response": "Empty message."}), 400

    # Initialize history if not present
    if "history" not in session:
        session["history"] = []

    # Get current history
    history = session["history"]

    # Append user message to history
    history.append({"role": "user", "content": user_message})

    # Keep only the last 10 messages (5 turns) to manage context window
    if len(history) > 10:
        history = history[-10:]

    # Adjust system prompt based on language preference
    current_system_prompt = SYSTEM_PROMPT
    if language == "ta":
        current_system_prompt += "\n\nCRITICAL INSTRUCTION: The user has selected Tamil. You MUST respond entirely in Tamil. Translate complex farming jargon into simple, farmer-friendly Tamil words."
    else:
        current_system_prompt += "\n\nCRITICAL INSTRUCTION: The user has selected English. Please respond in English."

    try:
        # Call Anthropic API
        response = anthropic.messages.create(
            model="claude-3-5-sonnet-latest", # Using latest Sonnet 3.5 model
            max_tokens=1000,
            system=current_system_prompt,
            messages=history
        )
        
        # Extract assistant response
        bot_reply = response.content[0].text
        
        # Append assistant response to history
        history.append({"role": "assistant", "content": bot_reply})
        
        # Save back to session
        session["history"] = history
        session.modified = True
        
        return jsonify({"status": "ok", "response": bot_reply})
        
    except Exception as e:
        # Handle API errors gracefully
        print(f"Anthropic API Error: {str(e)}")
        error_msg = "Sorry, I am facing some technical difficulties right now. Please check my API key or try again later."
        if language == "ta":
            error_msg = "மன்னிக்கவும், தற்போது சில தொழில்நுட்ப சிக்கல்கள் உள்ளன. தயவுசெய்து சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்."
        return jsonify({"status": "error", "response": error_msg}), 500

@app.route("/clear", methods=["POST"])
def clear_history():
    session.pop("history", None)
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
