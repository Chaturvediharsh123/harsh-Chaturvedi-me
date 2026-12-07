import type { PortfolioData } from "@/types";

export const portfolioData: PortfolioData = {
  name: "Harsh Chaturvedi",
  shortName: "Harsh",
  role: "AI Engineer",
  location: "India",
  timezone: "Asia/Kolkata",
  status: "Open to AI engineering roles",
  email: "chaturvediharsh123@gmail.com",
  github: "https://github.com/Chaturvediharsh123",
  githubUser: "Chaturvediharsh123",
  linkedin: "https://www.linkedin.com/in/harsh-chaturvedi-537589292/",
  twitter: "https://x.com/Harshchaturv",
  // Your Cal.com event, as "username/event-slug". Until it is set, "Book a call" opens email instead.
  calLink: "harsh-chaturvedi-dvjg4d",
  intro:
    "I build AI systems end to end: retrieval pipelines, agents, computer vision, and the FastAPI backends that put them in front of people.",
  experiences: [
    {
      id: "foundry-loop",
      role: "AI/ML Engineer Intern",
      organization: "Foundry & Loop",
      period: "Oct 2026 — Present",
      location: "Remote",
      points: [],
      stack: [],
    },
    // Add role, dates and a line about the work here.
    { id: "zoolarity-labs", organization: "Zoolarity Labs", period: "Present", points: [], stack: [] },
    {
      id: "habilelabs",
      role: "AI Engineering Intern",
      organization: "HabileLabs",
      period: "May 2026 — Jul 2026",
      location: "Jaipur · Remote",
      points: [
        "Built an HR assistant that answers questions from company policies and employee documents.",
        "Wired ingestion, embeddings, retrieval, prompting and LLM responses into one FastAPI service backed by PostgreSQL, Redis and ChromaDB.",
      ],
      stack: ["LangChain", "Hugging Face", "ChromaDB", "FastAPI", "PostgreSQL", "Redis"],
    },
    {
      id: "open-source",
      role: "Open Source Contributor",
      organization: "google/benchmark · LLVM · SynapseKit",
      period: "2026 — Present",
      points: [
        "Two merged pull requests in Google's C++ microbenchmark library: a Windows 64-bit iteration-count parsing fix and a new profiler hooks API.",
        "MLIR patch in review at LLVM for oversized coefficients in floor-division detection.",
        "Shipped an image generation tool for the SynapseKit LLM framework.",
      ],
      stack: ["C++", "MLIR", "Python"],
    },
    {
      id: "bit-mesra",
      role: "B.Tech, Artificial Intelligence",
      organization: "Birla Institute of Technology, Mesra",
      period: "2023 — Present",
      points: ["CGPA 8.5. Coursework and projects across machine learning, computer vision and agentic AI."],
      stack: ["Python", "TensorFlow", "OpenCV"],
    },
  ],
  achievements: [
    {
      title: "MakeX Award",
      event: "MAXIMALLY AI Hackathon",
      description: "Awarded for an AI project with clear real-world impact.",
    },
    {
      title: "Finalist",
      event: "MNIT Jaipur Energy Taskmaster Hackathon",
      description: "Among the top teams for an AI-driven energy solution.",
    },
  ],
  skills: [
    { label: "AI / ML", items: ["Python", "TensorFlow", "Scikit-learn", "Hugging Face", "XGBoost"] },
    { label: "LLMs & Agents", items: ["LangChain", "LangGraph", "RAG", "ChromaDB", "Groq", "Prompt engineering"] },
    { label: "Vision", items: ["YOLOv8", "OpenCV", "EasyOCR", "Tesseract"] },
    { label: "Backend", items: ["FastAPI", "PostgreSQL", "Redis", "REST APIs", "Docker"] },
    { label: "Tools", items: ["Git", "GitLab", "Linux", "Figma", "Streamlit"] },
    { label: "Languages", items: ["Python", "C++", "Kotlin", "SQL"] },
  ],
  socials: [
    { name: "GitHub", url: "https://github.com/Chaturvediharsh123", handle: "Chaturvediharsh123" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/harsh-chaturvedi-537589292/", handle: "harsh-chaturvedi" },
    { name: "X", url: "https://x.com/Harshchaturv", handle: "@Harshchaturv" },
    { name: "Email", url: "mailto:chaturvediharsh123@gmail.com", handle: "chaturvediharsh123@gmail.com" },
  ],
};
