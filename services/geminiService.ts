
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateDjangoModel(description: string): Promise<string> {
  const model = 'gemini-2.5-flash';
  
  const prompt = `
You are an expert Django developer. Your task is to generate Python code for a Django model based on the user's description.

**Instructions:**
1.  Only output the Python code for the Django model.
2.  Do not include any explanations, comments (unless essential for the code), or surrounding text like "Here is the code:".
3.  The model should inherit from \`models.Model\`.
4.  Import the necessary \`models\` from \`django.db\`.
5.  If a user model is mentioned, import \`User\` from \`django.contrib.auth.models\`.
6.  Use appropriate Django model field types (e.g., CharField, TextField, DateTimeField, ForeignKey, DecimalField, IntegerField, BooleanField, SlugField, URLField).
7.  Add \`on_delete=models.CASCADE\` to ForeignKey fields.
8.  For timestamps like 'created' or 'updated', use \`auto_now_add=True\` and \`auto_now=True\` on DateTimeField respectively.
9.  Add a \`__str__\` method that returns a sensible string representation of the object, usually the name or title.

**User Description:**
"${description}"
`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    
    const code = response.text.trim();
    // Clean up markdown fences if they are present
    if (code.startsWith('```python')) {
        return code.replace(/```python\n|```/g, '').trim();
    }
    return code;
  } catch (error) {
    console.error("Error generating Django model:", error);
    throw new Error("Failed to generate model. Please check your connection or try again later.");
  }
}
