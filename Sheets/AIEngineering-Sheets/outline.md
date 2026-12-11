# AI Engineering Reference Guide Outline (60 sheets)

## Metadata

- **Group it belongs to:** Full Stack & Server
- **Folder Directory:** `Sheets/AIEngineering-Sheets/aie-##-[slug].html`
- **PDF Name:** `AI Engineering Reference Guide.pdf`
- **Groups:** 14
- **Sheets:** 60
- **Drafted Date:** 2026-12-10
- **Verified-Finalized Date:**

## Basic Information

Building AI features into your own apps by calling model APIs: first requests, prompts, streaming, structured output, images and files, deployment, open-source models, embeddings and RAG, agents and tool calling, context engineering, the Vercel AI SDK and MCP, plus the cost, safety and testing work that comes with shipping. For web developers who already build apps and APIs and are new to putting a model behind a feature. This is the other side of the Agentic Coding set: that set covers AI tools that write your code; this one covers code you write that calls AI. MCP internals stay in Agentic Coding (ai-50 to ai-52), HTTP and SSE basics in the HTTP set, and Node deployment details in the Node and Express sets; this set points to all three.

Groups 1–11 loosely follow the module order of Scrimba's AI Engineer Path (Intro to AI Engineering → Working with Images and Files → Deployment → Open-source Models → Embeddings and Vector Databases → Agents → Context Engineering → Vercel AI SDK → Model Context Protocol), so each group works as a companion to the matching module. Each group notes its Scrimba module. Groups 12–14 cover what the path touches only lightly: cost, reliability, security, testing, evals and production.

To match the course, code is JavaScript on Node, and the main example uses the OpenAI SDK (Chat Completions where the course starts, Responses API after that), Supabase for vectors, Hugging Face and Ollama for open models, and the Vercel AI SDK with OpenRouter. Claude, Gemini and OpenRouter get a line on every code sheet (Provider Equivalents), and every sheet shows how to do the same thing at $0 (Free Route). This is a fast-moving set: SDK method names, parameter names, model names (examples use `gpt-6-luna`, `claude-sonnet-5-5`, `gemini-flash-latest`), prices and especially free-tier limits were written as of 2026-12 and must be re-checked against each provider's docs before edits.

## Differences in Layout from Basic Structure

- **Extra boxes:** **Provider Equivalents** (`section-notes section-providers`, `id="providers"`) on every code sheet (all except 01, 02, 03, 05, 25, 35, 50, 58, 59, 60) · **Free Route** (`section-notes section-free`, `id="free"`) on every sheet except 03, 59, 60 · **Prefer / Avoid** (`section-notes section-idiom`, `id="idiom"`) on every sheet except 59, 60 · **Security Check** (`section-notes section-security`, `id="security"`) as a third Row 1 column on 04, 05, 13, 21, 24, 32, 39, 40, 51, 54, 55.
- **Box placement:** Provider Equivalents, Free Route and Prefer / Avoid sit side by side in their own row (`row row-boxes`) between the Code | Explain row (or the tables row) and the footer trio, so the code column keeps its full height. Row 1 with Security Check uses `row-desc-notes row-desc-notes-sec` (flex 1.6 / 1 / 1).
- **Provider Equivalents:** 3 `note-item` lines, always in this order: **Claude** · **Gemini** · **OpenRouter** (sheet 12 swaps in Groq and Gemini's OpenAI-compatible endpoint, since its main code already shows all three). Each line is the one call, parameter or difference that matters for the sheet.
- **Free Route:** 1–2 `note-item` lines naming the $0 option for the sheet's job (Gemini free tier, OpenRouter `:free` / `openrouter/free`, Groq, Ollama, Transformers.js / Hugging Face, Cloudflare Workers AI, Supabase / Render / Vercel free plans) and the catch when there is one.
- **Prefer / Avoid:** 3 `note-item` lines, `<span class="idiom-avoid">…</span> → <span class="idiom-prefer">…</span>`, same markup as the Express set.
- Fit rule: if a sheet overflows, shorten code to ~16 lines and Notes to one-line items first, then cut Free Route to 1 line, then Prefer / Avoid to 2, then drop the optional tables row, before touching the main content.
- Some code sheets add an optional small tables row (1–2 tables, 3–4 rows) between Code | Explain and the boxes row: 06, 07, 08, 09, 10, 11, 14, 16, 18, 23, 27, 31, 33, 41, 57.
- As a practice/framework set it replaces the language-basics groups with topic groups ordered to track the Scrimba AI Engineer Path, then three groups for production topics.
- Concept sheets with little code (01, 02, 03, 05, 25, 35, 50, 58) swap the Code | Explain row for two comparison/decision tables and skip Provider Equivalents; sheet 03 carries a free-options table instead of the Free Route box.
- Code blocks are JavaScript (`language-javascript`) except sheet 49 (`language-jsx`); SQL for Supabase (29, 30) sits in `/* SQL editor: … */` comments inside the JS block.
- Sheets 59–60 are quick references: tables only (no Description/Notes row, no code row, no extra boxes) plus the footer trio. Sheet 59 includes a Free Route by Task table and a Free-Tier Gotchas table.
- Sheet CSS is `Sheets/CSS/aie-cheatsheet.css`. The sheets were generated from data files; fit checked with `fit_check.py` (fallback fonts, all 60 pass with ≥20 px slack and one-line footers). Run `fit_sheets.py` in the repo as the final check.

## Groups


### Group 1: Introduction & Setup (Sheets 01–05)

Follows Scrimba: Intro to AI Engineering (opening lessons, AI Marketplace, Environment Setup, Backend Migration).

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 01 | `aie-01-introduction.html` | What Is AI Engineering | app → API → model · AI features · probabilistic output · when not to use an LLM · build vs buy |
| 02 | `aie-02-llm-basics.html` | LLM Basics for App Developers | tokens · context window · snapshots vs aliases · nondeterminism · hallucination · knowledge cutoff |
| 03 | `aie-03-ai-marketplace.html` | The AI Marketplace — Choosing a Model | OpenAI · Anthropic · Gemini · OpenRouter · Groq · open-weight models · free tiers · price per million tokens |
| 04 | `aie-04-environment-setup.html` | Environment, Keys & Client Setup | OPENAI_API_KEY · .env · --env-file · npm i openai · new OpenAI() · spend limits |
| 05 | `aie-05-backend-architecture.html` | Where the AI Call Lives | browser vs backend · server route · dangerouslyAllowBrowser · proxy endpoint · per-user limits · queued jobs |

### Group 2: Your First Requests (Sheets 06–12)

Follows Scrimba: Intro to AI Engineering (First AI Request through Responses API).

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 06 | `aie-06-first-request.html` | Your First Request — Chat Completions | chat.completions.create() · model · messages · choices[0].message.content · max_completion_tokens · finish_reason |
| 07 | `aie-07-responses-api.html` | The Responses API | responses.create() · input · instructions · output_text · output items · previous_response_id |
| 08 | `aie-08-messages-system.html` | The Messages Array & System Message | system · developer · user · assistant · conversation history · stateless API (manual history) · storing history |
| 09 | `aie-09-temperature-top-p.html` | Temperature, Top P & Sampling | temperature · top_p · seed · low vs high · reasoning models · reasoning.effort |
| 10 | `aie-10-prompting.html` | Refining Prompts & Few-Shot | clear instructions · delimiters · XML tags · few-shot examples · output format · shorter responses |
| 11 | `aie-11-errors-costs.html` | Error Handling & Token Costs | OpenAI.APIError · 401 · 429 · 500 · usage tokens · cost per request · timeouts |
| 12 | `aie-12-other-providers.html` | Other Providers' First Call | messages.create() · max_tokens · @google/genai · OpenRouter baseURL · Groq · models fallback |

### Group 3: Output, Streaming & Structure (Sheets 13–17)

Follows Scrimba: Intro to AI Engineering (Rendering Markdown Safely through Web Search Tool).

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 13 | `aie-13-rendering-markdown.html` | Rendering Markdown Safely | marked · DOMPurify.sanitize() · innerHTML · markdown replies · code blocks · XSS |
| 14 | `aie-14-streaming.html` | Streaming Responses | stream: true · for await · response.output_text.delta · choices[0].delta · final usage · stop early |
| 15 | `aie-15-streaming-endpoint-ui.html` | Streaming from Server to UI | res.write() · ReadableStream · fetch + getReader() · TextDecoder · AbortController · SSE |
| 16 | `aie-16-structured-outputs.html` | JSON Output & Structured Outputs | JSON mode · text.format json_schema · strict · zodTextFormat · responses.parse() · refusals |
| 17 | `aie-17-web-search-tool.html` | The Web Search Tool | tools: web_search · url_citation · annotations · sources in UI · cost per search |

### Group 4: Images & Files (Sheets 18–21)

Follows Scrimba: Working with Images and Files.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 18 | `aie-18-image-generation.html` | Generating Images | images.generate() · gpt-image-2.6-sunburst · size · quality · b64_json · image prompts |
| 19 | `aie-19-image-editing.html` | Editing & Reference Images | images.edit() · mask · reference images · toFile · multi-image input · token costs |
| 20 | `aie-20-image-analysis.html` | Image Analysis & OCR | input_image · URL vs base64 · detail · OCR · receipts · structured extraction |
| 21 | `aie-21-files.html` | Files & PDFs | files.create() · purpose · input_file · file_id · base64 PDFs · page limits |

### Group 5: Deploying an AI App (Sheets 22–24)

Follows Scrimba: Deployment. Node and Express deployment details live in those sets; these sheets cover the AI-app parts.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 22 | `aie-22-deploy-render.html` | Deploying to Render | GitHub · build & start commands · env vars · NODE_ENV · PORT · smoke test · free-tier sleep |
| 23 | `aie-23-staging-domains.html` | Staging, Domains & Alerts | staging branch · merging to production · custom domains · database per environment · alerts |
| 24 | `aie-24-health-shutdown.html` | Health Checks & Graceful Shutdown | /health · provider check · SIGTERM · SIGINT · server.close() · in-flight streams |

### Group 6: Open-Source Models (Sheets 25–27)

Follows Scrimba: Open-source Models.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 25 | `aie-25-open-source-hf.html` | Open vs Closed & Hugging Face | open-weight vs closed · Hugging Face Hub · @huggingface/inference · InferenceClient · summarization · classification |
| 26 | `aie-26-transformers-js.html` | Models in the Browser — Transformers.js | pipeline() · @huggingface/transformers · model caching · WebGPU · object detection · image transforms |
| 27 | `aie-27-ollama.html` | Running Models Locally with Ollama | ollama pull · ollama run · localhost:11434 · /api/chat · OpenAI-compatible /v1 · ollama npm |

### Group 7: Embeddings & RAG (Sheets 28–34)

Follows Scrimba: Embeddings and Vector Databases.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 28 | `aie-28-embeddings.html` | What Are Embeddings | embeddings.create() · text-embedding-3-small · dimensions · cosine similarity · semantic search |
| 29 | `aie-29-supabase-vectors.html` | Vector Databases with Supabase | create extension vector · vector(1536) · @supabase/supabase-js · insert embeddings · HNSW index |
| 30 | `aie-30-similarity-search.html` | Similarity Search | match_documents · <=> operator · supabase.rpc() · match_threshold · match_count |
| 31 | `aie-31-chunking.html` | Chunking Documents | RecursiveCharacterTextSplitter · chunkSize · chunkOverlap · metadata · split → embed → insert |
| 32 | `aie-32-rag-pipeline.html` | Retrieval-Augmented Generation | embed query → retrieve → build prompt → answer · answer only from context · conversational · empty results |
| 33 | `aie-33-retrieval-quality.html` | Better Retrieval | hybrid search · full-text + vectors · reciprocal rank fusion · rerankers · metadata filters · query rewriting |
| 34 | `aie-34-grounding-citations.html` | Grounding & Citations | source ids · citations in UI · "I don't know" · long context vs RAG · file search tool |

### Group 8: Agents & Tool Calling (Sheets 35–41)

Follows Scrimba: Agents.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 35 | `aie-35-what-are-agents.html` | What Are Agents | limits of plain LLMs · model + tools + loop · workflows vs agents · when an agent is overkill · patterns |
| 36 | `aie-36-tool-definitions.html` | Defining Tools | type: function · name · description · parameters JSON schema · strict · tool descriptions |
| 37 | `aie-37-agent-loop.html` | The Agent Loop | function_call · call_id · run the function · function_call_output · loop until done · max iterations |
| 38 | `aie-38-model-memory.html` | Model Memory & Reasoning Items | stateless model · output back as input · reasoning items · previous_response_id · store · conversation state |
| 39 | `aie-39-tool-inputs.html` | Tool Parameters & Inputs | parameterized tools · zod validation · inputs are untrusted · per-user scoping · read vs write tools |
| 40 | `aie-40-tool-failures.html` | Handling Every Tool Call & Failures | parallel tool calls · unknown tool names · errors to the model · retries · timeouts · confirm-before-write |
| 41 | `aie-41-agent-conversations.html` | Managing Agent Conversations | storing history · continuing conversations · Conversations API · trimming tool noise · tool_use equivalent |

### Group 9: Context Engineering (Sheets 42–44)

Follows Scrimba: Context Engineering.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 42 | `aie-42-system-prompt-design.html` | Designing the System Prompt | role & goals · rules & boundaries · output format · examples · tool guidance · what to leave out |
| 43 | `aie-43-context-window.html` | Managing the Context Window | what fills context · counting tokens · sliding window · dropping old turns · context rot · stable prefix |
| 44 | `aie-44-summarizing-context.html` | Summarizing Context | rolling summary · summarize at threshold · summary + recent turns · facts to keep · cheap model |

### Group 10: Vercel AI SDK (Sheets 45–49)

Follows Scrimba: Vercel AI SDK (and the AI SDK + OpenRouter setup from Context Engineering).

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 45 | `aie-45-ai-sdk-basics.html` | AI SDK Basics & OpenRouter | generateText · streamText · @ai-sdk/openai · @openrouter/ai-sdk-provider · swapping providers |
| 46 | `aie-46-ai-sdk-structured.html` | AI SDK Structured Outputs | Output.object · generateText · zod schemas · partialOutputStream · Output.choice · schema descriptions |
| 47 | `aie-47-ai-sdk-tools.html` | AI SDK Tool Calling | tool() · inputSchema · execute · stopWhen: isStepCount() · steps · tool results |
| 48 | `aie-48-agentic-retrieval.html` | Agentic Retrieval & Web Search Agents | retrieval as a tool · routing knowledge base vs web · web search + retrieval agent · support agent |
| 49 | `aie-49-ai-sdk-ui.html` | AI SDK UI — useChat | useChat · toUIMessageStreamResponse() · message parts · tool UI states · stop / regenerate |

### Group 11: Model Context Protocol (Sheets 50–51)

Follows Scrimba: Model Context Protocol. Protocol details and building servers live in Agentic Coding (ai-50 to ai-52).

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 50 | `aie-50-mcp-for-apps.html` | MCP for App Builders | host · client · server · connection lifecycle · tool list · requests & errors · MCP Inspector · local vs remote |
| 51 | `aie-51-mcp-from-your-app.html` | Using MCP from Your App | remote MCP tool · server_label · require_approval · AI SDK MCP client · MCP connector · trusted servers |

### Group 12: Cost, Reliability & Security (Sheets 52–55)

Beyond the Scrimba path.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 52 | `aie-52-cost-caching-batch.html` | Cost, Caching & Batch | prompt caching · cache_control · cached-token pricing · Batch API · ~50% discount · cost per user |
| 53 | `aie-53-reliability.html` | Rate Limits, Retries & Fallbacks | 429 · retry-after · exponential backoff · maxRetries · fallback provider · OpenRouter models array |
| 54 | `aie-54-prompt-injection.html` | Prompt Injection | direct vs indirect · injected docs, web pages & tool output · least-privilege tools · human approval |
| 55 | `aie-55-guardrails-privacy.html` | Guardrails, Moderation & Privacy | moderation endpoint · input/output checks · PII redaction · data retention · free-tier training terms · abuse limits |

### Group 13: Testing & Production (Sheets 56–58)

Beyond the Scrimba path.

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 56 | `aie-56-testing-ai-code.html` | Testing AI Code | mock the client · recorded fixtures · test the agent loop · schema tests · Vitest |
| 57 | `aie-57-evals-observability.html` | Evals & Observability | golden datasets · LLM-as-judge · regression runs · promptfoo · logging tokens & latency · Langfuse |
| 58 | `aie-58-shipping-checklist.html` | Shipping AI Features | AI UX patterns · keys server-side · per-user limits · cost caps · prompt versions · model deprecation |

### Group 14: Quick Reference (Sheets 59–60)

| # | Filename | Sheet Title | Key Topics |
|---|---|---|---|
| 59 | `aie-59-provider-equivalents.html` | Quick Reference — Provider Equivalents | create call · system prompt · streaming · tools · structured output · images · embeddings · free route |
| 60 | `aie-60-patterns-params.html` | Quick Reference — Parameters & Patterns | common params · finish reasons · error codes · RAG steps · agent loop · cost formula · sheet lookup |
