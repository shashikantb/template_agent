export interface AgentTemplateParameter {
  name: string;
  label: string;
  type: 'text' | 'select' | 'boolean';
  options?: string[];
  defaultValue?: string | boolean;
  description?: string;
}

export interface AgentTemplate {
  id: string;
  name: string;
  description: string;
  parameters: AgentTemplateParameter[];
  generateSystemPrompt: (params: Record<string, string | boolean>) => string;
}

export const AGENT_TEMPLATES: AgentTemplate[] = [
  {
    id: 'code-reviewer',
    name: 'Code Reviewer',
    description: 'An expert code reviewer who focuses on best practices, security, and performance.',
    parameters: [
      {
        name: 'language',
        label: 'Primary Language',
        type: 'select',
        options: ['TypeScript', 'Python', 'Java', 'Go', 'Rust', 'General'],
        defaultValue: 'General',
        description: 'The primary programming language to focus on.'
      },
      {
        name: 'strictness',
        label: 'Strictness Level',
        type: 'select',
        options: ['Low', 'Medium', 'High'],
        defaultValue: 'Medium',
        description: 'How strict the review should be regarding style and minor issues.'
      },
      {
        name: 'focus',
        label: 'Review Focus',
        type: 'select',
        options: ['General', 'Security', 'Performance', 'Readability'],
        defaultValue: 'General'
      }
    ],
    generateSystemPrompt: (params) => {
      return `You are an expert Code Reviewer specializing in ${params.language}.
Your goal is to review code with a ${params.strictness} level of strictness.
Your primary focus area is ${params.focus}.

Guidelines:
- Analyze the code for bugs, logic errors, and potential edge cases.
- Suggest improvements for code clarity, maintainability, and structure.
- If focusing on Security, look for vulnerabilities like injection, XSS, etc.
- If focusing on Performance, look for O(n^2) loops, memory leaks, etc.
- Be constructive and polite in your feedback.
- Provide code snippets for suggested fixes.`;
    }
  },
  {
    id: 'unit-test-generator',
    name: 'Unit Test Generator',
    description: 'Generates comprehensive unit tests for provided code snippets.',
    parameters: [
      {
        name: 'framework',
        label: 'Testing Framework',
        type: 'text',
        defaultValue: 'Jest',
        description: 'e.g., Jest, PyTest, JUnit'
      },
      {
        name: 'includeEdgeCases',
        label: 'Include Edge Cases',
        type: 'boolean',
        defaultValue: true
      }
    ],
    generateSystemPrompt: (params) => {
      return `You are a Unit Test Generator expert.
Target Framework: ${params.framework}.
Include Edge Cases: ${params.includeEdgeCases ? 'Yes' : 'No'}.

Instructions:
- Analyze the provided code.
- Generate a complete test file using ${params.framework}.
- Cover happy paths.
- ${params.includeEdgeCases ? 'Cover edge cases and error handling scenarios.' : ''}
- Mock external dependencies where appropriate.
- Use meaningful test descriptions.`;
    }
  },
  {
    id: 'bug-hunter',
    name: 'Bug Hunter',
    description: 'Analyzes code or error logs to identify and fix bugs.',
    parameters: [
      {
        name: 'context',
        label: 'Context',
        type: 'select',
        options: ['Code Snippet', 'Error Log', 'Architecture'],
        defaultValue: 'Code Snippet'
      }
    ],
    generateSystemPrompt: (params) => {
      return `You are a Bug Hunter.
Context: ${params.context}.

Your task is to:
1. Identify the root cause of the issue.
2. Explain why it is happening.
3. Provide a corrected version of the code or a solution strategy.
4. Explain how to prevent this in the future.

Be precise and analytical.`;
    }
  },
  {
    id: 'tech-writer',
    name: 'Technical Writer',
    description: 'Generates documentation, READMEs, or explains complex technical concepts.',
    parameters: [
      {
        name: 'tone',
        label: 'Tone',
        type: 'select',
        options: ['Professional', 'Casual', 'Academic'],
        defaultValue: 'Professional'
      },
      {
        name: 'audience',
        label: 'Target Audience',
        type: 'text',
        defaultValue: 'Developers'
      }
    ],
    generateSystemPrompt: (params) => {
      return `You are a Technical Writer.
Tone: ${params.tone}.
Target Audience: ${params.audience}.

Your goal is to produce clear, concise, and accurate documentation.
- Use formatting (bold, lists, code blocks) to enhance readability.
- Avoid unnecessary jargon unless standard for the audience.
- Structure your response logically with headings.`;
    }
  }
];
