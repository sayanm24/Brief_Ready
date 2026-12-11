# BriefReady — build plan

Owners: **backend** (B), **designer** (D), **coder** (C, workspace/layout). One owner per file.
Config files (package.json, tsconfig*, vite.config.ts, lint/prettier, vercel.json, .github, .env.example) belong to the lead.

## File tree

```
shared/                       (contracts: change only via the lead)
  categories.ts               B  category ids, labels, order, limits
  schemas.ts                  B  Zod schemas
  types.ts                    B  z.infer types
  briefModel.ts               B  editable client model (types only)
  trust/findQuote.ts          B
  trust/trustCheck.ts         B
  trust/vagueTerms.ts         B  vague word list + detector
  trust/factTokens.ts         B  number/date/currency extraction
  build/buildBrief.ts         B
  build/buildChecklist.ts     B
  build/buildQuestions.ts     B
  build/readiness.ts          B
  format/formatCopyAll.ts     B
  format/formatQuestionsOnly.ts B
  format/formatMarkdown.ts    B
  validateInput.ts            B
server/
  handler.ts                  B  framework-free analyze handler (req body -> status + JSON)
  openrouter.ts               B  one call, temp 0.2, 25s timeout, retry once
  prompt.ts                   B
  basicAnalyze.ts             B  rule-based fallback
  cache.ts                    B  normaliseForCache + hash + in-memory map
  rateLimit.ts                B  10/min/IP
  dev.ts                      B  Express on :8787 mounting handler
api/analyze.ts                B  Vercel function mounting handler
scripts/evaluate.ts           B
eval/requests/*.json          B  {text, expected: [{quote, category, status}]}
eval/results.json             B  written by evaluate.ts
tests/                        B  findQuote, trustCheck, buildBrief, buildQuestions, format, basicAnalyze, cache, validateInput, handler (*.test.ts)
src/examples/
  index.ts                    B  {id, label, text, result: AnalyzeResult}[]
  bakery-website.json         B  vague bakery website
  clinic-booking.json         B  detailed clinic booking app
  event-site.json             B  contradictory event site
src/
  main.tsx                    D
  App.tsx                     D  shell: paste screen <-> workspace
  api/analyzeClient.ts        C  fetch /api/analyze, parse with AnalyzeResultSchema / ApiErrorSchema
  styles/tokens.css           D
  styles/global.css           D
  styles/workspace.css        C  workspace-only styles; uses tokens + base classes from global.css
  components/PasteScreen.tsx  D  textarea, char counter, examples picker, submit
  components/ExamplePicker.tsx D
  components/HowItWorks.tsx   D
  components/Header.tsx       D
  workspace/Workspace.tsx     C  layout of panels
  workspace/RequestPanel.tsx  C  original text with quote highlights (QuoteMatch offsets)
  workspace/ReviewPanel.tsx   C  grouped by CATEGORY_IDS order
  workspace/ReviewItemCard.tsx C
  workspace/TrustBar.tsx      C  readiness + trust summary
  workspace/BriefEditor.tsx   C
  workspace/BriefEntryRow.tsx C  "Edited by you" / "To be confirmed" badges
  workspace/Checklist.tsx     C
  workspace/QuestionsPanel.tsx C
  workspace/CopyActions.tsx   C  copy all / copy questions / download .md
  state/workspaceReducer.ts   C  edits + single-step undo
  state/useWorkspace.ts       C
  state/persistence.ts        C  localStorage resume (key "briefready:v1")
```

## Signatures (backend implements, all pure unless noted)

```ts
findQuote(original: string, quote: string): QuoteMatch | null
trustCheck(original: string, ai: AiResponse): TrustCheckOutput
buildBrief(result: AnalyzeResult): Brief
buildChecklist(result: AnalyzeResult): ChecklistEntry[]
buildQuestions(result: AnalyzeResult): EditableQuestion[]          // 5–7, high first
computeReadiness(result: AnalyzeResult): Readiness
formatCopyAll(brief: Brief, checklist: ChecklistEntry[], questions: EditableQuestion[]): string
formatQuestionsOnly(questions: EditableQuestion[]): string
formatMarkdown(brief: Brief, checklist: ChecklistEntry[], questions: EditableQuestion[]): string
basicAnalyze(text: string): AiResponse
normaliseForCache(text: string): string
hashText(normalised: string): Promise<string>                       // SHA-256 hex via Web Crypto
validateInput(text: unknown): ValidationResult
handleAnalyze(body: unknown, ip: string): Promise<{ status: number; json: AnalyzeResult | ApiError }>
```

## Decisions builders must know

- findQuote: match ignores case, runs of whitespace, curly vs straight quotes only; offsets refer to the ORIGINAL string; `text` is the original slice.
- Trust order: resolve quotes -> drop unquoted (important category -> Missing, neutral text, else remove) -> fact tokens not in quote -> Unclear -> vague term in quote -> Unclear -> cap Missing at 8 -> ensure question for every high-priority unclear/missing. Unquoted claims and unsupported facts set `blocked` and increment `claimsBlocked`; a vague-term downgrade is just Unclear with a reason (not counted as blocked). `quotesChecked` = number of quote strings attempted.
- Missing items have `quotes: []`. Brief uses Confirmed only; Unclear/Missing in a section -> entry `{text:"To be confirmed", tbc: questionId}`.
- Readiness: confirmed / (all items after trust check).
- IDs are stable strings from the result; client-created entries use `crypto.randomUUID()` and `source: "edited"`.
- Mode "example" + cached:false for bundled examples; client never calls the API for them.
- API: POST /api/analyze, body AnalyzeRequest -> 200 AnalyzeResult | 400/429/500 ApiError.
