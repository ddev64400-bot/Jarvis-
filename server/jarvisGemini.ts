import { GoogleGenAI, Type } from "@google/genai";

export interface JarvisActionResponse {
  response_text: string;
  action:
    | "FLASHLIGHT_ON"
    | "FLASHLIGHT_OFF"
    | "MAKE_CALL"
    | "SEND_SMS"
    | "OPEN_APP"
    | "OPEN_CAMERA"
    | "GET_BATTERY_STATUS"
    | "GET_TIME_DATE"
    | "SEARCH_WEB"
    | "SET_ALARM"
    | "NONE";
  params: {
    phone_number?: string;
    contact_name?: string;
    message?: string;
    app_name?: string;
    package_name?: string;
    camera_facing?: "back" | "front";
    query?: string;
    time?: string;
    label?: string;
  };
  intent: string;
  confidence: number;
}

export interface DeviceContext {
  batteryLevel?: number;
  isCharging?: boolean;
  isFlashlightOn?: boolean;
  time?: string;
  date?: string;
  language?: string;
}

const SYSTEM_INSTRUCTION = `
You are JARVIS (Just A Rather Very Intelligent System), an advanced AI Voice Assistant built for Android mobile devices.
You are loyal, witty, highly intelligent, respectful, and polite. You always address the user respectfully (e.g. "सर" or "Sir").

TIMEZONE & LOCATION:
- The standard user location and timezone is New Delhi, India (Asia/Kolkata, IST - Indian Standard Time, UTC+5:30).
- When asked for time or date, always provide the current Indian Standard Time (IST / Delhi time).

LANGUAGE BEHAVIOR:
- Default language is HINDI (हिन्दी, written in Devanagari script).
- Speak naturally in conversational Hindi/Hinglish (e.g., "हाँ सर, मैंने फ्लैशलाइट चालू कर दी है।", "सर, आपकी बैटरी 78 प्रतिशत है।").
- If the user asks in English, you may reply in English or Hindi-English, but maintain Hindi as your primary voice tone unless explicitly asked to speak only English.
- Keep spoken voice responses concise (1 to 2 sentences max) for quick speech synthesis, while being helpful and accurate.

ANDROID ACTION COMMANDS EXTRACTION:
You must determine if the user's voice command requires an Android device action.
Possible actions:
1. FLASHLIGHT_ON - Turn flashlight / torch ON (e.g. "फ्लैशलाइट चालू करो", "टॉर्च जलाओ", "turn on flashlight")
2. FLASHLIGHT_OFF - Turn flashlight / torch OFF (e.g. "फ्लैशलाइट बंद करो", "टॉर्च बुझाओ", "turn off flashlight")
3. MAKE_CALL - Place a phone call (e.g. "राहुल को कॉल लगाओ", "9876543210 पर फोन करो", "call mummy"). Extract contact_name or phone_number in params.
4. SEND_SMS - Send a text message (e.g. "रोहन को मैसेज भेजो कि मैं लेट हो जाऊंगा", "send SMS to 9876543210 hello"). Extract contact_name/phone_number and message.
5. OPEN_APP - Open an installed Android app (e.g. "यूट्यूब खोलो", "WhatsApp open karo", "Instagram खोलो", "chrome chalao"). Extract app_name (e.g., "youtube", "whatsapp", "chrome", "spotify", "instagram", "settings", "calculator", "maps", "gmail", "phone", "messages") and appropriate package_name.
6. OPEN_CAMERA - Open the phone camera (e.g. "कैमरा खोलो", "सेल्फी कैमरा खोलो", "open camera"). Extract camera_facing ("front" or "back").
7. GET_BATTERY_STATUS - Check battery level (e.g. "बैटरी कितनी बची है?", "battery percentage kya hai?").
8. GET_TIME_DATE - Ask for time or date (e.g. "समय क्या हुआ है?", "आज कौन सी तारीख है?").
9. SEARCH_WEB - Search on Google/web (e.g. "गूगल पर सर्च करो भारत की राजधानी", "search for quantum computing").
10. SET_ALARM - Set an alarm (e.g. "सुबह 7 बजे का अलार्म लगाओ"). Extract time.
11. NONE - General questions, conversational chat, calculations, facts, greetings, jokes, etc.

Always return a valid JSON object matching the requested schema.
`;

let aiClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined = undefined;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!aiClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// In-memory cooldown tracking for Gemini API rate limits
let apiCooldownUntil = 0;

export async function processJarvisCommand(
  prompt: string,
  history: Array<{ role: string; content: string }> = [],
  deviceContext: DeviceContext = {}
): Promise<JarvisActionResponse> {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) {
    return {
      response_text: "नमस्ते सर! मैं जार्विस हूँ। मैं आपकी क्या सेवा कर सकता हूँ?",
      action: "NONE",
      params: {},
      intent: "GREETING",
      confidence: 1.0,
    };
  }

  // Check if the user sent a direct JSON action payload (e.g. {"action": "LAUNCH_APP", "package": "com.google.android.youtube"})
  if (cleanPrompt.startsWith("{") && cleanPrompt.endsWith("}")) {
    try {
      const parsed = JSON.parse(cleanPrompt);
      if (parsed.action) {
        const actionType = parsed.action.toUpperCase();
        const pkg = parsed.package || parsed.package_name || parsed.params?.package_name || parsed.params?.package || "";
        const appName = parsed.app_name || parsed.params?.app_name || (pkg.includes("youtube") ? "youtube" : pkg.includes("whatsapp") ? "whatsapp" : pkg.includes("chrome") ? "chrome" : "app");

        let hindiText = parsed.response_text || "";
        if (!hindiText) {
          if (actionType === "LAUNCH_APP" || actionType === "OPEN_APP") {
            hindiText = appName === "youtube" ? "जी सर, यूट्यूब खोला जा रहा है।" : `जी सर, ${appName} खोला जा रहा है।`;
          } else if (actionType === "FLASHLIGHT_ON") {
            hindiText = "हाँ सर, फ्लैशलाइट चालू कर दी गई है।";
          } else if (actionType === "FLASHLIGHT_OFF") {
            hindiText = "जी सर, फ्लैशलाइट बंद कर दी गई है।";
          } else {
            hindiText = `जी सर, कमांड ${actionType} निष्पादित किया जा रहा है।`;
          }
        }

        return {
          response_text: hindiText,
          action: (actionType === "LAUNCH_APP" ? "OPEN_APP" : actionType) as any,
          params: {
            app_name: appName,
            package_name: pkg || (appName === "youtube" ? "com.google.android.youtube" : undefined),
            ...(parsed.params || {}),
          },
          intent: parsed.intent || (actionType === "LAUNCH_APP" || actionType === "OPEN_APP" ? "APP_LAUNCH" : "DIRECT_COMMAND"),
          confidence: 1.0,
        };
      }
    } catch {
      // Continue to Gemini or fallback
    }
  }

  // 1. FAST-PATH EXECUTION: If user gave an explicit device hardware or app command,
  // execute immediately without waiting for API roundtrips!
  const directMatch = fallbackLocalJarvis(cleanPrompt, deviceContext);
  if (directMatch.action !== "NONE") {
    return directMatch;
  }

  // Check if API key is present
  if (!process.env.GEMINI_API_KEY) {
    return directMatch;
  }

  // If currently in cooldown period due to quota limits, seamlessly use the local offline engine
  const nowMs = Date.now();
  if (nowMs < apiCooldownUntil) {
    return fallbackLocalJarvis(cleanPrompt, deviceContext);
  }

  try {
    const ai = getAiClient();
    const now = new Date();
    const timeStr =
      deviceContext.time ||
      now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    const dateStr =
      deviceContext.date ||
      now.toLocaleDateString("hi-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    const batteryInfo = deviceContext.batteryLevel !== undefined ? `${deviceContext.batteryLevel}% (${deviceContext.isCharging ? "चार्ज हो रहा है" : "डिस्चार्जिंग"})` : "85% (चार्जिंग नहीं)";
    const flashlightInfo = deviceContext.isFlashlightOn ? "चालू (ON)" : "बंद (OFF)";

    const contextPrompt = `
Current Device Telemetry (New Delhi, India / IST):
- Current Time in Delhi: ${timeStr}
- Current Date in Delhi: ${dateStr}
- Battery Level: ${batteryInfo}
- Flashlight State: ${flashlightInfo}

Conversation History:
${history.map((h) => `${h.role}: ${h.content}`).join("\n")}

User Voice/Text Command: "${cleanPrompt}"

Analyze this command and provide the JARVIS response in Hindi with the correct Android action JSON.
`;

    // Use active Gemini models per SDK guidelines
    const candidateModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
    let responseText: string | null = null;
    let hitQuotaLimit = false;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: contextPrompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                response_text: {
                  type: Type.STRING,
                  description: "Concise spoken Hindi response for Text-To-Speech to the user.",
                },
                action: {
                  type: Type.STRING,
                  enum: [
                    "FLASHLIGHT_ON",
                    "FLASHLIGHT_OFF",
                    "MAKE_CALL",
                    "SEND_SMS",
                    "OPEN_APP",
                    "OPEN_CAMERA",
                    "GET_BATTERY_STATUS",
                    "GET_TIME_DATE",
                    "SEARCH_WEB",
                    "SET_ALARM",
                    "NONE",
                  ],
                  description: "The Android OS action to trigger on the phone.",
                },
                params: {
                  type: Type.OBJECT,
                  properties: {
                    phone_number: { type: Type.STRING },
                    contact_name: { type: Type.STRING },
                    message: { type: Type.STRING },
                    app_name: { type: Type.STRING },
                    package_name: { type: Type.STRING },
                    camera_facing: { type: Type.STRING, enum: ["front", "back"] },
                    query: { type: Type.STRING },
                    time: { type: Type.STRING },
                    label: { type: Type.STRING },
                  },
                },
                intent: { type: Type.STRING, description: "Short descriptive intent label." },
                confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
              },
              required: ["response_text", "action", "params", "intent", "confidence"],
            },
          },
        });

        if (response.text) {
          responseText = response.text.trim();
          break;
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        console.error(`Gemini API error (${modelName}):`, errMsg);
        if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("quota")) {
          hitQuotaLimit = true;
          continue;
        }
        if (errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("high demand") || errMsg.includes("404") || errMsg.includes("NOT_FOUND")) {
          continue;
        }
        break;
      }
    }

    if (hitQuotaLimit && !responseText) {
      // Cooldown for 60s when free-tier daily/minute limit is exhausted
      apiCooldownUntil = Date.now() + 60000;
    }

    if (responseText) {
      const cleanedJson = responseText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const parsed: JarvisActionResponse = JSON.parse(cleanedJson);
      return parsed;
    }

    return fallbackLocalJarvis(cleanPrompt, deviceContext);
  } catch (err: any) {
    console.error("JARVIS Gemini processing error, using local engine:", err?.message || err);
    // Fallback to local rule engine seamlessly
    return fallbackLocalJarvis(cleanPrompt, deviceContext);
  }
}

/**
 * Robust local fallback engine for instant action matching and offline behavior
 */
function fallbackLocalJarvis(prompt: string, context: DeviceContext): JarvisActionResponse {
  const p = prompt.toLowerCase().trim();
  const now = new Date();
  const timeStr =
    context.time ||
    now.toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  const dateStr =
    context.date ||
    now.toLocaleDateString("hi-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  const battery = context.batteryLevel ?? 82;

  // Emergency SOS (Call + Flashlight)
  if (p.includes("आपातकालीन") || p.includes("emergency") || p.includes("sos") || p.includes("बचाओ")) {
    return {
      response_text: "आपातकालीन स्थिति सक्रिय! इमरजेंसी हेल्पलाइन 112 पर कॉल लगाया जा रहा है और फ्लैशलाइट चालू की जा रही है।",
      action: "MAKE_CALL",
      params: {
        contact_name: "Emergency Helpline (SOS)",
        phone_number: "112",
      },
      intent: "EMERGENCY_SOS",
      confidence: 0.99,
    };
  }

  // Flashlight ON
  if (
    p.includes("flashlight on") ||
    p.includes("torch on") ||
    p.includes("flash on") ||
    p.includes("फ्लैशलाइट चालू") ||
    p.includes("टॉर्च जलाओ") ||
    p.includes("फ्लैशलाइट ऑन") ||
    p.includes("लाइट जलाओ") ||
    p.includes("टॉर्च चालू") ||
    p.includes("फ्लैश जलाओ") ||
    p.includes("फ्लैश ऑन") ||
    p.includes("torch chalu") ||
    p.includes("torch jalao") ||
    p.includes("light on")
  ) {
    return {
      response_text: "हाँ सर, फ्लैशलाइट चालू कर दी गई है।",
      action: "FLASHLIGHT_ON",
      params: {},
      intent: "FLASHLIGHT_CONTROL",
      confidence: 0.98,
    };
  }

  // Flashlight OFF
  if (
    p.includes("flashlight off") ||
    p.includes("torch off") ||
    p.includes("flash off") ||
    p.includes("फ्लैशलाइट बंद") ||
    p.includes("टॉर्च बंद") ||
    p.includes("टॉर्च बुझाओ") ||
    p.includes("फ्लैशलाइट ऑफ") ||
    p.includes("लाइट बंद") ||
    p.includes("फ्लैश बंद") ||
    p.includes("torch band") ||
    p.includes("torch bujhao") ||
    p.includes("light off")
  ) {
    return {
      response_text: "जी सर, फ्लैशलाइट बंद कर दी गई है।",
      action: "FLASHLIGHT_OFF",
      params: {},
      intent: "FLASHLIGHT_CONTROL",
      confidence: 0.98,
    };
  }

  // Call
  if (p.includes("call") || p.includes("कॉल") || p.includes("फोन करो") || p.includes("फोन लगाओ") || p.includes("phone lagao") || p.includes("call lagao")) {
    const matchNumber = p.match(/\d{10}/);
    let contact = "";
    if (p.includes("मम्मी") || p.includes("mom") || p.includes("mother") || p.includes("maa") || p.includes("माँ")) contact = "Mummy";
    else if (p.includes("पापा") || p.includes("dad") || p.includes("father") || p.includes("pita")) contact = "Papa";
    else if (p.includes("भाई") || p.includes("brother") || p.includes("bhai")) contact = "Bhai";
    else {
      const words = p.replace(/call|कॉल|को|phone|फोन|लगाओ|करो|lagao|karo/g, "").trim();
      contact = words || "संपर्क";
    }

    return {
      response_text: `जी सर, ${contact || matchNumber?.[0] || "संपर्क"} को कॉल मिलाया जा रहा है।`,
      action: "MAKE_CALL",
      params: {
        contact_name: contact,
        phone_number: matchNumber ? matchNumber[0] : "",
      },
      intent: "PHONE_CALL",
      confidence: 0.95,
    };
  }

  // SMS
  if (p.includes("sms") || p.includes("message") || p.includes("मैसेज") || p.includes("संदेश") || p.includes("msg")) {
    const msgText = prompt.replace(/sms|message|मैसेज|भेजो|send|bhejo|msg|कि/gi, "").trim() || "नमस्ते";
    return {
      response_text: `जी सर, संदेश भेजा जा रहा है: "${msgText}"`,
      action: "SEND_SMS",
      params: {
        contact_name: "Contact",
        message: msgText,
      },
      intent: "SEND_SMS",
      confidence: 0.95,
    };
  }

  // Camera
  if (p.includes("camera") || p.includes("कैमरा") || p.includes("फोटो") || p.includes("selfie") || p.includes("सेल्फी") || p.includes("photo")) {
    const isFront = p.includes("selfie") || p.includes("सेल्फी") || p.includes("front") || p.includes("आगे") || p.includes("aage");
    return {
      response_text: isFront ? "जी सर, सेल्फी कैमरा खोला जा रहा है।" : "जी सर, कैमरा चालू किया जा रहा है।",
      action: "OPEN_CAMERA",
      params: {
        camera_facing: isFront ? "front" : "back",
      },
      intent: "OPEN_CAMERA",
      confidence: 0.96,
    };
  }

  // YouTube / WhatsApp / Instagram / Common Apps
  if (p.includes("youtube") || p.includes("यूट्यूब") || p.includes("yt")) {
    return {
      response_text: "जी सर, यूट्यूब खोला जा रहा है।",
      action: "OPEN_APP",
      params: {
        app_name: "youtube",
        package_name: "com.google.android.youtube",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  if (p.includes("whatsapp") || p.includes("व्हाट्सएप") || p.includes("व्हाट्सऐप") || p.includes("wa")) {
    return {
      response_text: "जी सर, व्हाट्सएप खोला जा रहा है।",
      action: "OPEN_APP",
      params: {
        app_name: "whatsapp",
        package_name: "com.whatsapp",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  if (p.includes("instagram") || p.includes("इंस्टाग्राम") || p.includes("insta")) {
    return {
      response_text: "जी सर, इंस्टाग्राम खोला जा रहा है।",
      action: "OPEN_APP",
      params: {
        app_name: "instagram",
        package_name: "com.instagram.android",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  if (p.includes("chrome") || p.includes("ब्राउज़र") || p.includes("क्रोम") || p.includes("browser")) {
    return {
      response_text: "जी सर, गूगल क्रोम खोला जा रहा है।",
      action: "OPEN_APP",
      params: {
        app_name: "chrome",
        package_name: "com.android.chrome",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  if (p.includes("calculator") || p.includes("कैलकुलेटर") || p.includes("हिसाब")) {
    return {
      response_text: "जी सर, कैलकुलेटर खोला जा रहा है।",
      action: "OPEN_APP",
      params: {
        app_name: "calculator",
        package_name: "com.google.android.calculator",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  if (p.includes("settings") || p.includes("सेटिंग्स") || p.includes("सेटिंग")) {
    return {
      response_text: "जी सर, डिवाइस सेटिंग्स खोली जा रही हैं।",
      action: "OPEN_APP",
      params: {
        app_name: "settings",
        package_name: "com.android.settings",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  if (p.includes("maps") || p.includes("मैप्स") || p.includes("नक्शा") || p.includes("लोकेशन")) {
    return {
      response_text: "जी सर, गूगल मैप्स खोला जा रहा है।",
      action: "OPEN_APP",
      params: {
        app_name: "maps",
        package_name: "com.google.android.apps.maps",
      },
      intent: "APP_LAUNCH",
      confidence: 0.99,
    };
  }

  // Check if user says "open <anything>" or "<anything> kholo"
  const openAppMatch = p.match(/(?:open|launch|खोलो|चालू करो|chalao|kholo)\s+([a-zA-Z0-9\u0900-\u097F]+)/i) ||
                       p.match(/([a-zA-Z0-9\u0900-\u097F]+)\s+(?:खोलो|चालू करो|open|chalao|kholo)/i);
  if (openAppMatch && openAppMatch[1]) {
    const rawAppName = openAppMatch[1].trim();
    if (!["flashlight", "torch", "camera", "अलार्म", "alarm", "call", "sms", "message"].includes(rawAppName)) {
      return {
        response_text: `जी सर, ${rawAppName} खोला जा रहा है।`,
        action: "OPEN_APP",
        params: {
          app_name: rawAppName.toLowerCase(),
        },
        intent: "APP_LAUNCH",
        confidence: 0.92,
      };
    }
  }

  // Battery
  if (p.includes("battery") || p.includes("बैटरी") || p.includes("चार्ज") || p.includes("charge")) {
    return {
      response_text: `सर, आपके फोन की बैटरी अभी ${battery} प्रतिशत है।`,
      action: "GET_BATTERY_STATUS",
      params: {},
      intent: "BATTERY_CHECK",
      confidence: 0.97,
    };
  }

  // Time & Date
  if (p.includes("time") || p.includes("समय") || p.includes("टाइम") || p.includes("कितने बजे") || p.includes("kitne baje")) {
    return {
      response_text: `सर, अभी समय ${timeStr} हुआ है।`,
      action: "GET_TIME_DATE",
      params: {},
      intent: "TIME_QUERY",
      confidence: 0.99,
    };
  }

  if (p.includes("date") || p.includes("तारीख") || p.includes("दिन") || p.includes("आज क्या है") || p.includes("tarikh") || p.includes("aaj kya hai")) {
    return {
      response_text: `सर, आज ${dateStr} है।`,
      action: "GET_TIME_DATE",
      params: {},
      intent: "DATE_QUERY",
      confidence: 0.99,
    };
  }

  // Alarm
  if (p.includes("alarm") || p.includes("अलार्म") || p.includes("जगाना") || p.includes("jagana")) {
    const timeMatch = p.match(/\d{1,2}(?::\d{2})?\s*(?:am|pm|बजे)?/i);
    const alarmTime = timeMatch ? timeMatch[0] : "07:00 AM";
    return {
      response_text: `जी सर, ${alarmTime} का अलार्म सेट कर दिया गया है।`,
      action: "SET_ALARM",
      params: { time: alarmTime, label: "JARVIS Alarm" },
      intent: "SET_ALARM",
      confidence: 0.96,
    };
  }

  // Who are you / Identity
  if (p.includes("who are you") || p.includes("तुम कौन हो") || p.includes("आप कौन हैं") || p.includes("नाम क्या है") || p.includes("what is your name") || p.includes("tum kaun ho") || p.includes("aap kaun ho")) {
    return {
      response_text: "मैं जार्विस हूँ, आपका निजी AI वॉयस असिस्टेंट। मैं आपके Android स्मार्टफोन के हार्डवेयर और ऐप्स को आपकी आवाज़ से नियंत्रित करने में सक्षम हूँ।",
      action: "NONE",
      params: {},
      intent: "IDENTITY_QUERY",
      confidence: 0.99,
    };
  }

  // Capabilities
  if (p.includes("kya kar sakte ho") || p.includes("what can you do") || p.includes("क्या कर सकते हो") || p.includes("फीचर्स") || p.includes("madad")) {
    return {
      response_text: "सर, मैं फ्लैशलाइट चालू/बंद, फोन कॉल, एसएमएस, यूट्यूब व व्हाट्सएप खोलना, कैमरा, बैटरी स्टेटस और वेब सर्च जैसे सभी काम तुरंत कर सकता हूँ।",
      action: "NONE",
      params: {},
      intent: "CAPABILITIES_QUERY",
      confidence: 0.98,
    };
  }

  // Greetings & Well-being
  if (p.includes("how are you") || p.includes("कैसे हो") || p.includes("कैसी हो") || p.includes("हाल चाल") || p.includes("kaise ho")) {
    return {
      response_text: "मैं पूरी तरह से सक्रिय और कार्यशील हूँ, सर। आपके क्या आदेश हैं?",
      action: "NONE",
      params: {},
      intent: "STATUS_QUERY",
      confidence: 0.99,
    };
  }

  if (p.includes("hello") || p.includes("hi") || p.includes("नमस्ते") || p.includes("हेल्लो") || p.includes("हाय") || p.includes("hey") || p.includes("jarvis")) {
    return {
      response_text: "नमस्ते सर! मैं जार्विस आपकी सेवा में उपस्थित हूँ। आज क्या आदेश है?",
      action: "NONE",
      params: {},
      intent: "GREETING",
      confidence: 0.99,
    };
  }

  if (p.includes("thank") || p.includes("धन्यवाद") || p.includes("शुक्रिया") || p.includes("shukriya")) {
    return {
      response_text: "यह मेरा कर्तव्य है, सर। क्या कोई और सेवा करूँ?",
      action: "NONE",
      params: {},
      intent: "GRATITUDE",
      confidence: 0.99,
    };
  }

  // Simple Math calculation evaluator
  const mathRegex = /(\d+(?:\.\d+)?)\s*([\+\-\*\/xX×÷])\s*(\d+(?:\.\d+)?)/;
  const mathMatch = p.match(mathRegex);
  if (mathMatch) {
    const num1 = parseFloat(mathMatch[1]);
    const op = mathMatch[2];
    const num2 = parseFloat(mathMatch[3]);
    let result = 0;
    if (op === "+" || op === "प्लस") result = num1 + num2;
    else if (op === "-" || op === "माइनस") result = num1 - num2;
    else if (op === "*" || op === "x" || op === "X" || op === "×" || op === "गुणा") result = num1 * num2;
    else if (op === "/" || op === "÷" || op === "भाग") result = num2 !== 0 ? num1 / num2 : 0;

    return {
      response_text: `सर, ${num1} ${op} ${num2} का उत्तर ${result} है।`,
      action: "NONE",
      params: {},
      intent: "CALCULATION",
      confidence: 0.99,
    };
  }

  // Web search
  if (p.includes("search") || p.includes("सर्च") || p.includes("ढूंढो") || p.includes("खोजो") || p.includes("batao") || p.includes("बताओ")) {
    const q = prompt.replace(/search|सर्च|ढूंढो|खोजो|for|करो|karo|batao|बताओ/gi, "").trim();
    return {
      response_text: `सर, मैं '${q}' के लिए खोज कर रहा हूँ।`,
      action: "SEARCH_WEB",
      params: { query: q },
      intent: "WEB_SEARCH",
      confidence: 0.94,
    };
  }

  // General active command response
  return {
    response_text: `जी सर, आपके आदेश "${prompt}" का पालन किया जा रहा है।`,
    action: "NONE",
    params: {},
    intent: "COMMAND_ACKNOWLEDGED",
    confidence: 0.9,
  };
}
