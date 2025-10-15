import React, { useState } from "react";
import {
  Upload,
  X,
  Loader2,
  Camera,
  Clock,
  Pill,
  AlertCircle,
} from "lucide-react";

interface MedicineInfo {
  name: string;
  purpose: string;
  dosage: string;
  timing: string[];
  warnings: string[];
  sideEffects: string[];
}

interface MedicineInfoPageProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}
function parseModelResponse(data: any): any {
  // Try several known places for structured output
  const candidate = data?.candidates?.[0];
  const content0 = candidate?.content?.[0];

  // 1) If the model returned a parsed JSON object
  if (content0?.json) return content0.json;

  // 2) If response has outputText / output_text
  const outputText =
    data?.outputText ||
    data?.output_text ||
    candidate?.content?.[0]?.text ||
    candidate?.content?.parts?.[0]?.text ||
    "";

  if (!outputText) {
    throw new Error("No textual output found in model response");
  }

  // 3) Clean text: remove markdown fences, leading/trailing code fences, and extra whitespace
  const cleaned = outputText
    .toString()
    .replace(/^\s*```(?:json)?\s*/, "")
    .replace(/\s*```\s*$/, "")
    .trim();

  // 4) If cleaned looks like plain JSON, parse it
  //    If it's something else, try to extract the first {...} block
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Failed to parse JSON from model output");
  }
}
export const MedicineInfoPage = ({ showToast }: MedicineInfoPageProps) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [medicineInfo, setMedicineInfo] = useState<MedicineInfo | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // helper - read file as base64 (returns only base64 string, no data: prefix)
  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.onload = () => {
        const result = reader.result as string;
        // data:<mime>;base64,<data> -> return part after comma
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.readAsDataURL(file);
    });

  // --- Upload Handler ---
  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("Please upload an image file", "error");
      return;
    }

    try {
      const imageSrc = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed reading preview"));
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      setUploadedImage(imageSrc);
      await processImageREST(file);
    } catch (err) {
      console.error(err);
      showToast("Could not read file", "error");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleRemoveImage = () => {
    setUploadedImage(null);
    setMedicineInfo(null);
  };

  // --- REST API call using inline_data (base64) ---
  const processImageREST = async (file: File) => {
    setIsProcessing(true);
    setMedicineInfo(null);
    showToast("Analyzing image with Gemini (REST)...", "info");
  
    try {
      const apiKey = "AIzaSyAg3len7QoM_IbbyjyXL5YlmFtSJAztzkE" ;
      if (!apiKey) throw new Error("Missing API key (VITE_GEMINI_API_KEY).");
  
      // convert to base64 (no data: prefix)
      const base64 = await fileToBase64(file);
  
      // Build the JSON payload using inline_data (matches your curl example)
      const body = {
        contents: [
          {
            parts: [
              {
                text:
                  "You are a medical label reader AI. Extract structured medicine details (name, purpose, dosage, timing, warnings, side effects) from this image. Respond strictly in JSON with keys: name, purpose, dosage, timing (array), warnings (array), sideEffects (array).",
              },
              {
                inline_data: {
                  mime_type: file.type,
                  data: base64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              name: { type: "STRING" },
              purpose: { type: "STRING" },
              dosage: { type: "STRING" },
              timing: { type: "ARRAY", items: { type: "STRING" } },
              warnings: { type: "ARRAY", items: { type: "STRING" } },
              sideEffects: { type: "ARRAY", items: { type: "STRING" } },
            },
          },
        },
      };
  
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(body),
        }
      );
  
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`API returned ${res.status}: ${res.statusText} - ${errText}`);
      }
  
      const data = await res.json();
      console.log("Raw model response:", data); // debug: remove in prod
  
      const parsed = parseModelResponse(data);
  
      // Basic validation / normalization
      const maybeMed: MedicineInfo = {
        name: parsed.name || "Unknown",
        purpose: parsed.purpose || "",
        dosage: parsed.dosage || "",
        timing: Array.isArray(parsed.timing) ? parsed.timing : [],
        warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
        sideEffects: Array.isArray(parsed.sideEffects) ? parsed.sideEffects : [],
      };
  
      setMedicineInfo(maybeMed);
      showToast("Medicine identified successfully!", "success");
    } catch (err: any) {
      console.error("processImageREST error:", err);
      showToast(err?.message || "Failed to analyze the image.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gradient-to-br from-green-50/30 to-white px-6 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Medicine Information
          </h1>
          <p className="text-gray-600">
            Upload a photo of your medicine to get detailed information about
            usage, dosage, and warnings.
          </p>
        </div>

        {/* Upload Section */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`bg-white rounded-2xl border-2 border-dashed transition-all ${
            isDragging
              ? "border-green-500 bg-green-50"
              : uploadedImage
              ? "border-green-200"
              : "border-gray-300"
          }`}
        >
          {!uploadedImage ? (
            <label className="block cursor-pointer p-12">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  e.target.files && handleFileUpload(e.target.files[0])
                }
                className="hidden"
              />
              <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                  <Camera className="w-10 h-10 text-green-600" />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Upload Medicine Photo
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Drag and drop an image here, or click to browse
                  </p>
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                    <Upload className="w-4 h-4" />
                    <span>Supports: JPG, PNG, WEBP</span>
                  </div>
                </div>
              </div>
            </label>
          ) : (
            <div className="p-6">
              <div className="relative">
                <img
                  src={uploadedImage}
                  alt="Uploaded medicine"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isProcessing && (
                <div className="mt-6 flex items-center justify-center gap-3 text-green-600">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="font-medium">Analyzing medicine...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Output Section */}
        {medicineInfo && !isProcessing && (
          <div className="mt-8 space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Pill className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    {medicineInfo.name}
                  </h2>
                  <p className="text-gray-600">{medicineInfo.purpose}</p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <InfoCard
                icon={<Pill className="w-5 h-5 text-blue-600" />}
                title="Dosage"
                content={medicineInfo.dosage}
              />
              <ListCard
                icon={<Clock className="w-5 h-5 text-green-600" />}
                title="Timing"
                items={medicineInfo.timing}
              />
            </div>

            <ListCard
              icon={<AlertCircle className="w-5 h-5 text-yellow-600" />}
              title="Warnings & Precautions"
              items={medicineInfo.warnings}
              color="yellow"
            />

            <ListCard
              icon={<AlertCircle className="w-5 h-5 text-red-600" />}
              title="Possible Side Effects"
              items={medicineInfo.sideEffects}
              color="red"
            />

            <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-green-800">
                  Important Note:
                </span>{" "}
                This information is for educational purposes only. Always
                consult a healthcare professional before starting any
                medication. If you experience severe side effects, seek
                immediate medical attention.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable Components
const InfoCard = ({
  icon,
  title,
  content,
}: {
  icon: JSX.Element;
  title: string;
  content: string;
}) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    </div>
    <p className="text-gray-700 leading-relaxed">{content}</p>
  </div>
);

const ListCard = ({
  icon,
  title,
  items,
  color,
}: {
  icon: JSX.Element;
  title: string;
  items: string[];
  color?: string;
}) => (
  <div
    className={`bg-white rounded-2xl shadow-lg p-6 border ${
      color === "yellow"
        ? "border-yellow-200"
        : color === "red"
        ? "border-red-200"
        : "border-green-100"
    }`}
  >
    <div className="flex items-center gap-3 mb-4">
      <div
        className={`w-10 h-10 rounded-full ${
          color === "yellow"
            ? "bg-yellow-100"
            : color === "red"
            ? "bg-red-100"
            : "bg-green-100"
        } flex items-center justify-center`}
      >
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    </div>
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-gray-700">
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              color === "yellow"
                ? "bg-yellow-600"
                : color === "red"
                ? "bg-red-600"
                : "bg-green-600"
            } mt-2`}
          ></div>
          {item}
        </li>
      ))}
    </ul>
  </div>
);


