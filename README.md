# CodeLens
Ai code analyzer
CodeLens: AI Code Analyzer

Description:
CodeLens is a web app built with the Gemini API that helps developers and students understand and debug code quickly. The user pastes or uploads code and gets three outputs: a flowchart of the program's logic, a bug report with severity levels and suggested fixes, and a plain-language explanation of each function. It turns unfamiliar or buggy code into something readable in seconds.

Problem:
Beginners struggle to follow other people's code and to spot bugs. Manual debugging and code review are slow, and most tools show errors without explaining them.

Solution:
Gemini analyzes the code through three structured prompts, run in parallel:

Flowchart: Gemini generates Mermaid code, which the app renders as a diagram.
Bug report: a JSON list of bugs with line number, severity (Critical/High/Medium/Low), explanation, and fix code.
Explanation: a JSON list of functions with purpose, inputs, output, and a plain-English description.

Key features:

Paste or upload code (Python, JavaScript, Java, C++)
Auto-detect language
Sample buggy code loader for demos
Apply Fix button
Beginner mode with simple language and analogies
Downloadable Markdown report

Why Gemini:

Large context window handles whole files
Reliable structured JSON output
Strong code understanding
Free tier in AI Studio makes it easy to build and deploy

Tech stack: Gemini API, Google AI Studio (Build mode), Mermaid.js, HTML/CSS/JavaScript.

Limitations:

Very large codebases must be analyzed file by file
AI can miss bugs or suggest wrong fixes, so output needs human review
Flowcharts for complex code can get cluttered

Future scope:

GitHub repository analysis
IDE extension (VS Code)
Automatic test case generation
Security vulnerability scanning
Support for more languages
