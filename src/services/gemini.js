import { GoogleGenerativeAI } from '@google/generative-ai';

// Retrieve API key from import.meta.env (Vite environment variables)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

let aiInstance = null;

if (API_KEY) {
  try {
    aiInstance = new GoogleGenerativeAI(API_KEY);
  } catch (error) {
    console.error('Failed to initialize GoogleGenerativeAI client:', error);
  }
}

/**
 * Generate simulated responses that mimic Gemini GenAI models.
 * This ensures that the application is fully functional and interactive even without an API key.
 */
function getSimulatedChatResponse(message, history = []) {
  const query = message.toLowerCase();
  
  // Multilingual Greetings & Simple checks
  if (query.includes('hello') || query.includes('hi') || query.includes('hola') || query.includes('bonjour') || query.includes('ola')) {
    return `Hello! ¡Hola! Bonjour! Olá! Welcome to the FIFA World Cup 2026 Smart Stadium Concierge. How can I help you today?
    
(You can ask about concession queues, navigation, shuttle services, accessibility, or stadium rules!)`;
  }

  if (query.includes('gate') || query.includes('entrance') || query.includes('where is gate') || query.includes('how to find')) {
    return `To find your gate:
1. Look at your mobile ticket. It displays your Gate Letter (A-G) and Section/Block.
2. Standard fans are recommended to use the **North Gate Entrance** for Blocks 100-299, and the **South Gate Entrance** for Blocks 300-499.
3. Priority/Accessible entry is located at **Gate E (West Entrance)**, which offers ramp access and dedicated elevators.

Would you like me to map out a route from your current location?`;
  }

  if (query.includes('food') || query.includes('concession') || query.includes('beer') || query.includes('eat') || query.includes('drink') || query.includes('wait') || query.includes('queue')) {
    return `Here is the live queue status for concessions in your zone:
- **Taco Express (Block 108)**: 🟢 3 min wait.
- **Goal Burgers (Block 115)**: 🔴 18 min wait.
- **Kickoff Beverages (Block 121)**: 🟡 8 min wait.

**AI Tip:** If you are near Block 115, we suggest walking 2 minutes to the **Taco Express** at Block 108 or ordering through the app to skip the queue entirely.`;
  }

  if (query.includes('shuttle') || query.includes('bus') || query.includes('train') || query.includes('transit') || query.includes('transport') || query.includes('parking') || query.includes('uber') || query.includes('taxi')) {
    return `Here is the current transit planner status:
- **Metro Line 1 (Stadium Station)**: Running every 3 minutes. Heavy passenger volume. Expected boarding wait: 12 minutes.
- **Express Shuttle buses (to Downtown Hub)**: Departs from Shuttle Zone South every 5 minutes. No queue right now.
- **Rideshare Zone (Gate F)**: High demand surcharge active. Wait times ~15 minutes.

**AI Recommendation:** The Express Shuttle Buses are the fastest option right now to reach downtown, saving you about 10-15 minutes of queuing.`;
  }

  if (query.includes('accessibility') || query.includes('wheelchair') || query.includes('disabled') || query.includes('stroller') || query.includes('sensory')) {
    return `FIFA World Cup 2026 Smart Stadium is designed for everyone:
- **Accessible Entries**: Gate E (West) has sensory-friendly checking lanes and zero-step ramp access.
- **Sensory Rooms**: Located behind Block 212. Sound-dampening headphones can be checked out free of charge at Guest Services (Block 102).
- **Wheelchair Escorts**: Ask any volunteer in a green vest, or press the "Request Assist" button on your app for direct support to your seat.`;
  }

  if (query.includes('sustainability') || query.includes('recycle') || query.includes('cup') || query.includes('trash') || query.includes('plastic')) {
    return `We aim for a zero-waste tournament!
- **Reusable Cups**: Return your souvenir cup to any concession to receive a $2 rebate, or drop it in the green Recycle Bins.
- **Eco-Stations**: Sort your waste into Organic, Recyclable, and General Waste at the Eco-Stations near all major exits.
- **Carbon Offset**: Check your ticket confirmation email to see how your trip offset program is contributing to local reforestation projects.`;
  }

  // Fallback default response
  return `I've analyzed your query regarding "${message}". 

To assist you best:
- For **Directions**: Head towards the outer concourse and follow the color-coded floor indicators (Green for East, Blue for West).
- For **Event Schedule**: The match kickoff is scheduled in 45 minutes. Opening ceremonies begin in 10 minutes.
- For **Assistance**: If you need physical aid, please flag down any volunteer in a neon vest, or go to the nearest info kiosk located behind Section 104.

*Note: You can ask more specific questions about 'parking', 'accessibility', 'food queue times', or 'shuttle schedule' for tailored info.*`;
}

/**
 * Chat with the Multilingual Fan Concierge
 */
export async function chatWithAI(message, history = []) {
  if (!API_KEY || !aiInstance) {
    // Return simulated AI response after a short delay to simulate network latency
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getSimulatedChatResponse(message, history));
      }, 600);
    });
  }

  try {
    const model = aiInstance.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Construct system prompt to steer the AI's behavior
    const systemPrompt = `You are the FIFA World Cup 2026 ArenaPulse Smart Stadium AI Assistant.
    You assist fans, organizers, volunteers, and staff with real-time stadium information.
    Provide friendly, clear, and highly structured responses. If the user asks in Spanish, French, Portuguese, Arabic, or other languages, reply in that language.
    Keep your answers concise, practical, and action-oriented. Use emojis for readability.
    Here is some stadium context:
    - Gates: North (Blocks 100-299), South (Blocks 300-499), Gate E (Accessible ramp, Block 210).
    - Concession wait times: Taco Express (Block 108) is 3 mins, Goal Burgers (Block 115) is 18 mins, Kickoff Beverages (Block 121) is 8 mins.
    - Transit: Metro Line 1 is busy (12 min wait). Express Shuttle (Zone South) is empty and running every 5 mins. Rideshare is at Gate F.
    - Accessibility: Sensory rooms are at Block 212. Free sound-dampening headphones at Guest Services Block 102.
    - Sustainability: Return reusable cups for $2 rebate. Eco-stations at all exits.`;

    const chatSession = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I will act as the FIFA 2026 Smart Stadium Assistant.' }] },
        ...history.map(item => ({
          role: item.sender === 'user' ? 'user' : 'model',
          parts: [{ text: item.text }]
        }))
      ]
    });

    const result = await chatSession.sendMessage(message);
    return result.response.text();
  } catch (error) {
    console.warn('Gemini API call failed, using sandbox fallback:', error);
    return getSimulatedChatResponse(message, history);
  }
}

/**
 * Analyze incident reported by staff using GenAI
 */
export async function analyzeIncident(incidentText) {
  const lowercaseText = incidentText.toLowerCase();
  
  // Simulated incident analytics
  let severity = 'Low';
  let category = 'Maintenance';
  let recommendedActions = [];
  let broadcastMessage = '';

  if (lowercaseText.includes('medical') || lowercaseText.includes('hurt') || lowercaseText.includes('faint') || lowercaseText.includes('injury') || lowercaseText.includes('collapse') || lowercaseText.includes('fight') || lowercaseText.includes('broken leg')) {
    severity = 'High';
    category = 'Medical/Security';
    recommendedActions = [
      'Dispatch medical response team to reported section immediately.',
      'Alert nearest zone supervisor and security personnel.',
      'Clear pathway from Gate E elevator for emergency stretcher access.'
    ];
    broadcastMessage = `⚠️ MEDICAL ALERT: First-aid responders have been dispatched to your section. Please clear the stairs/aisles to allow access.`;
  } else if (lowercaseText.includes('concession') || lowercaseText.includes('crowd') || lowercaseText.includes('gate jam') || lowercaseText.includes('rush') || lowercaseText.includes('blocking') || lowercaseText.includes('overflow')) {
    severity = 'Medium';
    category = 'Crowd Control';
    recommendedActions = [
      'Re-route inbound fans to adjacent gates.',
      'Deploy volunteer guides to redirect the tail of the queue.',
      'Display wayfinding updates on digital signage.'
    ];
    broadcastMessage = `ℹ️ CROWD ANNOUNCEMENT: Gate area is currently busy. For faster entry, please head to the adjacent North Entrance.`;
  } else {
    // Default / Maintenance
    severity = 'Low';
    category = 'Facilities/Janitorial';
    recommendedActions = [
      'Assign nearest janitorial volunteer unit for clean up/repair.',
      'Mark the area with safety cone if slippery.',
      'Update maintenance log upon completion.'
    ];
    broadcastMessage = `🧹 FACILITIES: Maintenance crew has been notified of a clean-up request in this section. Thank you for your patience.`;
  }

  if (!API_KEY || !aiInstance) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ severity, category, recommendedActions, broadcastMessage, modelUsed: 'Local Rules Engine' });
      }, 500);
    });
  }

  try {
    const model = aiInstance.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Analyze this stadium incident report from staff: "${incidentText}".
    Respond strictly in JSON format with these exact keys:
    {
      "severity": "Low" | "Medium" | "High",
      "category": "Medical" | "Security" | "Facilities" | "Crowd Control" | "Other",
      "recommendedActions": [string, string, ...],
      "broadcastMessage": "Clear, short public message for stadium screens or staff radios"
    }`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Parse JSON
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(cleanText);
    data.modelUsed = 'Gemini 1.5 Flash';
    return data;
  } catch (error) {
    console.error('Error analyzing incident with Gemini:', error);
    return { severity, category, recommendedActions, broadcastMessage, modelUsed: 'Local Heuristics Fallback' };
  }
}

/**
 * Generate operations summary report with GenAI recommendations
 */
export async function generateOpsReport(metrics) {
  const fallbackSummary = `Stadium Operations Report:
- The stadium is currently running at ${metrics.attendanceRate}% occupancy (${metrics.totalFans} fans present).
- Sustainability index is stable at ${metrics.recycleRate}% recycling rate.
- Crowd density is peak at gate C and concession stand block 115.

Key Recommendations:
1. Concession Load Balancing: Open auxiliary kiosk near block 118.
2. Transit Sync: Request Metro Line 1 dispatcher to run 2 extra trains for post-match egress.
3. Waste Operations: Deploy waste team to clean up bins at Block 115 immediately.`;

  if (!API_KEY || !aiInstance) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ summary: fallbackSummary, modelUsed: 'Local Analytics Engine' });
      }, 700);
    });
  }

  try {
    const model = aiInstance.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Generate a concise executive summary and operational recommendations for stadium supervisors. 
    Here are the current metrics:
    - Total Fans inside: ${metrics.totalFans}
    - Attendance Rate: ${metrics.attendanceRate}%
    - Power Usage: ${metrics.powerUsage} MW
    - Recycle Rate: ${metrics.recycleRate}%
    - Active Incidents: ${metrics.activeIncidents}
    - Concession Wait Times: Taco Express 3m, Goal Burgers 18m, Kickoff Beverages 8m
    - Gate Congestion: Gate A (Low), Gate B (Medium), Gate C (High), Gate D (Low)
    
    Structure the response with 'Executive Summary' and 'AI Recommendations for Action'. Keep it professional, crisp, and high-impact.`;

    const result = await model.generateContent(prompt);
    return { summary: result.response.text(), modelUsed: 'Gemini 1.5 Flash' };
  } catch (error) {
    console.error('Error generating ops report with Gemini:', error);
    return { summary: fallbackSummary, modelUsed: 'Local Analytics Fallback' };
  }
}
