export interface Player {
  number: number;
  position: string;
  role: string;
  trait: string;
}

export type FormationKey = "4-3-3" | "4-2-3-1" | "3-5-2" | "4-4-2" | "3-4-3" | "5-3-2" | "4-1-4-1";

/** Rows run attack → goalkeeper. */
export const formations: Record<FormationKey, Player[][]> = {
  "4-3-3": [
    [
      { number: 10, position: "LW", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 9, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 11, position: "RW", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 17, position: "LM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "4-2-3-1": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
    ],
    [
      { number: 10, position: "LAM", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 11, position: "CAM", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
      { number: 7, position: "RAM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 17, position: "CDM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CDM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "3-5-2": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 10, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
    ],
    [
      { number: 11, position: "LWB", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RCM", role: "LLMs", trait: "Generates reasoning and language at the core" },
      { number: 2, position: "RWB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 3, position: "LCB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "RCB", role: "DBs", trait: "Data integrity and performance under pressure" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "4-4-2": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 10, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
    ],
    [
      { number: 11, position: "LM", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "RCM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "3-4-3": [
    [
      { number: 10, position: "LW", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 9, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 11, position: "RW", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 3, position: "LM", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "RCM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 2, position: "RM", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 5, position: "LCB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 7, position: "RCB", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "5-3-2": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 10, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
    ],
    [
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RCM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LWB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "LCB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RCB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
      { number: 11, position: "RWB", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "4-1-4-1": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
    ],
    [
      { number: 10, position: "LM", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "RCM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 11, position: "RM", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 7, position: "CDM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
};

export const formationOptions: FormationKey[] = ["4-3-3", "4-2-3-1", "3-5-2", "4-4-2", "3-4-3", "5-3-2", "4-1-4-1"];

export const techStackByRole: Record<string, string[]> = {
  "Core Languages": ["Python API Development", "Python OOP", "Java OOP", "Java Multithreading", "Exception Handling"],
  Cloud: ["AWS Bedrock", "AWS Lambda", "AWS EC2", "Azure OpenAI", "Azure AI Search"],
  DevOps: ["Git", "JIRA", "Docker", "CI/CD"],
  DBs: ["MySQL", "Oracle DB", "Pinecone", "ChromaDB"],
  Speech: ["Azure AI Speech Services", "PipeCat", "FastMCP"],
  "Agentic Frameworks": ["CrewAI", "LangChain", "LangGraph", "FastMCP", "MCP Server Building"],
  "ML/AI": ["Scikit-learn", "BERT", "Prompt Engineering", "MLOps", "MLFlow"],
  LLMs: ["OpenAI", "Anthropic", "Gemini", "Llama", "Fine-tuning"],
  "Backend APIs": ["Python API Development", "Java Collections", "Java Multithreading", "FastMCP"],
  HuggingFace: ["Hugging Face", "BERT", "Fine-tuning", "Prompt Engineering"],
  "MCP Tooling": ["MCP Server Building", "FastMCP", "PipeCat", "Prompt Engineering"],
};
