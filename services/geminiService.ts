import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DiagnosisType, DiagnosisResult } from "../types";

export interface AIConfig {
  provider: 'GEMINI' | 'DEEPSEEK' | 'KIMI';
  keys: {
    GEMINI: string;
    DEEPSEEK: string;
    KIMI: string;
  };
}

export const getAIConfig = (): AIConfig => {
  try {
    const saved = localStorage.getItem('tcm_ai_llm_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure basic structure matches
      if (parsed.provider && parsed.keys) {
        return parsed as AIConfig;
      }
    }
  } catch (error) {
    console.error("Error reading AI config:", error);
  }
  return {
    provider: 'DEEPSEEK',
    keys: {
      GEMINI: '',
      DEEPSEEK: '',
      KIMI: ''
    }
  };
};

export const saveAIConfig = (config: AIConfig) => {
  localStorage.setItem('tcm_ai_llm_config', JSON.stringify(config));
};

// Schema for structured JSON output
const diagnosisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    diagnosis_title: { type: Type.STRING, description: "Main diagnosis name in TCM terms (Chinese)" },
    constitution: { type: Type.STRING, description: "The identified body constitution (e.g. Yin Deficiency) in Chinese" },
    analysis_details: { type: Type.STRING, description: "Detailed analysis of visual features observed in Chinese" },
    herbal_recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          pinyin: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          benefits: { type: Type.STRING },
          usage: { type: Type.STRING },
        }
      }
    },
    lifestyle_advice: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          tip: { type: Type.STRING },
        }
      }
    },
    dietary_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    warning: { type: Type.STRING, description: "Medical disclaimer in Chinese" },
  },
  required: ["diagnosis_title", "constitution", "analysis_details", "herbal_recommendations", "lifestyle_advice"],
};

export const analyzeImage = async (base64Image: string, type: DiagnosisType): Promise<DiagnosisResult> => {
  const modelId = "gemini-2.5-flash"; // Vision engine matching multi-modal capabilities
  const config = getAIConfig();
  
  // For vision-based diagnosis, use Gemini as the primary vision engine
  const geminiKey = config.keys.GEMINI || process.env.GEMINI_API_KEY || '';
  if (!geminiKey || geminiKey === 'PLACEHOLDER_API_KEY') {
    throw new Error("请在右上角「模型设置」中配置您的 Gemini API Key，或配置系统环境变量。视觉识别功能需依托 Gemini 引擎。");
  }

  const aiInstance = new GoogleGenAI({ apiKey: geminiKey });
  
  let promptText = "";
  switch (type) {
    case DiagnosisType.TONGUE:
      promptText = "你是资深中医专家。请分析这张舌象图片。观察舌色、舌苔、舌形、津液和裂纹。用中文给出中医诊断结果。";
      break;
    case DiagnosisType.PALM:
      promptText = "你是资深中医专家。请分析这张手诊图片。观察手掌颜色、掌纹、掌丘和指甲健康。根据中医手诊原理用中文给出诊断。";
      break;
    case DiagnosisType.FACE:
      promptText = "你是资深中医专家。请进行中医面诊分析。观察面部气色、光泽、五官特征及对应的脏腑反射区。判断气血状况。用中文给出诊断。";
      break;
    case DiagnosisType.EYE:
      promptText = "你是资深中医专家。请进行中医眼诊（目诊）。观察白睛（巩膜）的血丝、颜色、斑点，以及黑睛（虹膜）的状态。分析肝胆及全身健康状况。用中文给出诊断。";
      break;
    default:
      promptText = "请从专业中医角度分析此图片。";
  }

  try {
    const response = await aiInstance.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          { text: promptText }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: diagnosisSchema,
        systemInstruction: "请始终使用简体中文（Simplified Chinese）回答。作为一名专业、富有同情心的中医专家，为用户提供诊断。必须包含免责声明：本结果仅供健康参考，不可替代专业医疗建议。",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const parsedResult = JSON.parse(text) as DiagnosisResult;

    // Direct dynamic refinement if DeepSeek/Kimi is selected
    if (config.provider !== 'GEMINI') {
      try {
        const refined = await refineWithProvider(parsedResult, type, config.provider);
        return refined;
      } catch (refineError) {
        console.warn(`${config.provider} refinement failed, returning original Gemini diagnostic results:`, refineError);
        return parsedResult;
      }
    }

    return parsedResult;
  } catch (error) {
    console.error("Diagnosis Error:", error);
    throw error;
  }
};

const refineWithProvider = async (rawResult: DiagnosisResult, type: DiagnosisType, provider: 'DEEPSEEK' | 'KIMI'): Promise<DiagnosisResult> => {
  const prompt = `你是一位精通黄帝内经、伤寒论的顶级中医国医大师。以下是通过视觉识别模型初步解析得出的中医报告 JSON：
${JSON.stringify(rawResult, null, 2)}

请结合你在中医病理、草药配合（君臣佐使关系）及体质论治上的至高造诣，在不改变诊断原意的前提下，精善润色和重组如下节点：
1. analysis_details (让其更契合经典古籍描述，生动易懂)
2. herbal_recommendations (将组方和草药细节调配得完美)
3. lifestyle_advice (提供更有季节和体质穿透力的生活调护)
4. dietary_recommendations (推荐更精准的药膳食疗)

务必只返回一个标准的 JSON 对象，其属性字段必须与上面输入的 JSON 属性结构完全等一致。
严禁返回任何 Markdown 语法标签，不含任何 \`\`\`json 标记，绝不要包含多余的自然语言说明，需要能被 JSON.parse 完美解析。`;

  try {
    const text = await chatWithTCM(prompt, [], "你是一个专门负责将中医处方与论治结果结构化标准化的后端专家。只能回复能被直接解析的纯 JSON 字符串。严禁携带 Markdown 的包围代码块。");
    let cleaned = text.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    cleaned = cleaned.trim();
    return JSON.parse(cleaned) as DiagnosisResult;
  } catch (e) {
    console.error("Refinement failed, fallback into primary diagnosis:", e);
    return rawResult;
  }
};

export const chatWithTCM = async (message: string, history: {role: string, parts: {text: string}[]}[] = [], systemInstruction?: string) => {
  const config = getAIConfig();
  const provider = config.provider;

  const defaultInstruction = "你是一位知识渊博且彬彬有礼的中医（TCM）健康助手。请使用简体中文回答。帮助用户解答一般性的养生问题，解释中药材，探讨中医理论。不要在未见患者的情况下诊断严重疾病，对于严重症状，始终建议就医。";
  const finalInstruction = systemInstruction || defaultInstruction;

  if (provider === 'GEMINI') {
    const geminiKey = config.keys.GEMINI || process.env.GEMINI_API_KEY || '';
    const activeKey = (!geminiKey || geminiKey === 'PLACEHOLDER_API_KEY') ? 'dummy-key' : geminiKey;
    
    const aiInstance = new GoogleGenAI({ apiKey: activeKey });
    
    const normalizedHistory = history.map(h => ({
      role: h.role === 'assistant' || h.role === 'model' ? 'model' : 'user',
      parts: h.parts
    }));

    const chat = aiInstance.chats.create({
      model: "gemini-2.5-flash",
      history: normalizedHistory,
      config: {
        systemInstruction: finalInstruction,
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text || '';
  }

  // Otherwise, DeepSeek or Kimi with fetch
  let apiUrl = "";
  let modelName = "";
  let apiKey = "";

  if (provider === 'DEEPSEEK') {
    apiUrl = "https://api.deepseek.com/v1/chat/completions";
    modelName = "deepseek-chat";
    apiKey = config.keys.DEEPSEEK || process.env.DEEPSEEK_API_KEY || '';
  } else if (provider === 'KIMI') {
    apiUrl = "https://api.moonshot.cn/v1/chat/completions";
    modelName = "moonshot-v1-8k";
    apiKey = config.keys.KIMI || process.env.KIMI_API_KEY || '';
  }

  if (!apiKey) {
    throw new Error(`请先点击右上角「模型设置」配置您的 ${provider} API Key，以便发起会话。`);
  }

  // Convert history from Gemini format to OpenAI format
  const messages: { role: string; content: string }[] = [];
  messages.push({ role: "system", content: finalInstruction });

  history.forEach(item => {
    const role = item.role === 'model' || item.role === 'assistant' ? 'assistant' : 'user';
    const text = item.parts?.[0]?.text || '';
    if (text) {
      messages.push({ role, content: text });
    }
  });

  messages.push({ role: 'user', content: message });

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: modelName,
      messages: messages,
      temperature: 0.3
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`${provider} API Request failed:`, errText);
    throw new Error(`${provider} API 响应错误 (状态码: ${response.status})。请检查您的 API 秘钥或配置。`);
  }

  const resJson = await response.json();
  return resJson?.choices?.[0]?.message?.content || '';
};
