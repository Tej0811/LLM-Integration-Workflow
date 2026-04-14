const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");
const readline = require("readline");

// Load the environment variables from the .env file
dotenv.config();
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey || apiKey === "your_api_key_goes_here") {
    console.log("❌ ERROR: Please add your API Key to the .env file first!");
    process.exit(1);
}

// Initialize the API client
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Setup a way to read user input from the terminal
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("==================================================");
console.log("🤖 Welcome to your Personal AI Assistant Tejaswi!");
console.log("Type 'exit' or 'quit' to end the conversation.");
console.log("==================================================\n");

// We use 'startChat' to maintain the history of the conversation, 
// a core reason why LLMs are so useful! 
const chat = model.startChat({
    history: [
        {
            role: "user",
            parts: [{ text: "Hello Tejaswi! You are a helpful AI assistant. Please keep your answers short." }],
        },
        {
            role: "model",
            parts: [{ text: "Hello Tejaswi! I am ready to help. What can I do for you today?" }],
        },
    ],
});

function askQuestion() {
    rl.question("You: ", async (userInput) => {
        // Check if the user wants to exit
        if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
            console.log("\nGoodbye! 👋");
            rl.close();
            return;
        }

        try {
            process.stdout.write("AI is thinking... ");
            
            // Send the user's message to the LLM
            const result = await chat.sendMessage(userInput);
            const response = result.response.text();
            
            // Clear the "thinking..." text and print the actual response
            process.stdout.clearLine();
            process.stdout.cursorTo(0);
            
            console.log(`🤖 AI: ${response}\n`);
            
            // Loop back to ask the next question!
            askQuestion();
        } catch (error) {
            console.log("\n❌ Error communicating with the LLM:", error.message);
            rl.close();
        }
    });
}

// Start the loop
askQuestion();


