export interface HealthTopic {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  homeCare: string[];
  seeDoctor: string[];
  urgent: string[];
}

export const healthTopics: HealthTopic[] = [
  {
    id: "fever",
    title: "Fever",
    category: "Common illness",
    keywords: ["fever", "bukhar", "बुखार", "temperature", "तापमान"],
    homeCare: ["Drink water or ORS", "Rest and monitor temperature", "Use a cool compress"],
    seeDoctor: ["Fever lasts more than 3 days", "Fever with rash, pregnancy, or infant symptoms"],
    urgent: ["Difficulty breathing", "Loss of consciousness", "Very high fever above 105 F"]
  },
  {
    id: "diarrhea",
    title: "Diarrhea",
    category: "Child health",
    keywords: ["diarrhea", "loose motion", "दस्त", "ORS", "dehydration"],
    homeCare: ["Use ORS frequently", "Continue feeding small amounts", "Watch urine frequency"],
    seeDoctor: ["Blood in stool", "Diarrhea lasts more than 24 hours in a young child"],
    urgent: ["Severe dehydration", "Lethargy", "Unable to drink"]
  },
  {
    id: "cough",
    title: "Cough and cold",
    category: "Common illness",
    keywords: ["cough", "cold", "खांसी", "सर्दी", "breathing"],
    homeCare: ["Warm fluids", "Steam inhalation if comfortable", "Avoid smoke and dust"],
    seeDoctor: ["Cough lasts more than a week", "Fever with chest pain"],
    urgent: ["Difficulty breathing", "Blue lips", "Severe chest pain"]
  }
];

export const hospitals = [
  { name: "Primary Health Centre", distance: "2.1 km", type: "PHC" },
  { name: "District Hospital", distance: "8.4 km", type: "Emergency care" },
  { name: "Community Health Clinic", distance: "5.6 km", type: "Outpatient" }
];
