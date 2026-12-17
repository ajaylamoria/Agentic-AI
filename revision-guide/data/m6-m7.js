window.G = window.G || {mods: [], classes: [], glossary: []};
G.mods.push(
  {id: 'm6', name: 'Project: Meridian AI', blurb: 'A procurement RAG and audit-agent app built file by file, put behind FastAPI, containerised and deployed to Google Cloud.'},
  {id: 'm7', name: 'Project: CrossExam', blurb: 'A forward-deployed-engineer project: shipment papers read by AI, decided by code, approved by people, scaled with queues and run on GKE.'},
);

G.classes.push(
/* ---------------- Class 26 ---------------- */
{n: 26, mod: 'm6', date: 'Sat 10 Oct 2026', title: 'Meridian AI: the problem, two role lenses, project setup', short: 'Meridian: problem and setup',
 folder: 'modules/06-meridian-ai',
 key: 'Understand the company before the code. A German machine builder\'s four-department purchase checks are slow and inconsistent; Meridian AI adds a grounded document Q&A helper and a procurement audit helper. Then a clean project from an empty folder.',
 topics: [
  {h: 'The problem first', p: ['A fictional machine builder runs purchase checks across four departments. A plain chatbot or reminder emails do not fix it. A good solution is fast, uses the company\'s own documents, gives consistent answers, names its source, leaves a record and keeps people in charge.',
    'Two features: a document Q&A helper and a procurement audit helper. Just as important: what the system does <i>not</i> do.']},
  {h: 'RAG, not fine-tuning; rules in code', p: ['Search the documents first, then answer, or say "I don\'t know". Consistency comes from grounding. Exact, checkable rules, such as the 5% exchange-rate check, belong in code; the model handles judgment.']},
  {h: 'Two lenses: AI engineer and FDE', table: {head: ['AI engineer', 'Forward deployed engineer'], rows: [
    ['Builds and proves the system', 'Also studies the people and their process'],
    ['Measures accuracy', 'Measures a baseline before, then the change'],
    ['Ships the feature', 'Pilots narrow, then hands over and makes sure it is used']]}},
  {h: 'Project setup', flow: {steps: ['git init', 'uv init', 'pin versions', '.env + .env.example', '.gitignore', 'one file, one job'], hl: ['.env + .env.example']},
   p: ['Pin exact versions and let <code>uv.lock</code> record what was installed. <code>uv run</code> uses the project environment without activating. Build order: settings, exceptions, logger, then RAG, then agents, then the API.']},
 ],
 got: ['Secrets go in <code>.env</code>, never in Git; <code>.env.example</code> holds names only.', 'Duplicate uploads need a hash check or they create duplicate embeddings.'],
 quiz: [
  ['Why RAG rather than fine-tuning here?', 'Answers must come from the company\'s current documents, with a source, and say "I don\'t know" otherwise.'],
  ['Where should the 5% FX variance rule live?', 'In code, not in a prompt.'],
 ]},

/* ---------------- Class 27 ---------------- */
{n: 27, mod: 'm6', date: 'Sun 11 Oct 2026', title: 'Meridian AI: settings, errors, logging and RAG theory', short: 'Settings, logging, RAG theory',
 folder: 'modules/06-meridian-ai',
 key: 'Build the backbone (typed settings with an app-mode switch, custom exceptions mapped to HTTP codes, JSON logs), then RAG in depth: index then ask, chunking, embeddings, meaning vs keyword search, and the variants that fix each failure.',
 topics: [
  {h: 'Typed settings with a mode switch', p: ['One settings object reads <code>.env</code>; <code>APP_MODE</code> switches the same code between local and cloud. Missing a required setting raises a clear error early.'],
   code: `from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_mode: Literal["local", "cloud"] = "local"
    gemini_api_key: str
    chunk_size: int = 1000
    chunk_overlap: int = 150
    class Config:
        env_file = ".env"

settings = Settings()`},
  {h: 'Custom errors and JSON logs', p: ['Exception classes map to HTTP codes: 503 for a missing setting, 422 for an ingestion failure. Logs are JSON lines with a severity field, searchable and ready for cloud logging.']},
  {h: 'RAG in two stages', flow: {steps: ['Read', 'Chunk', 'Embed', 'Store', '— ask —', 'Embed question', 'Find nearest chunks', 'Build prompt', 'Generate'], hl: ['Embed', 'Embed question'], cap: 'Use the same embedding model for documents and questions.'},
   p: ['Chunk size and overlap depend on the data; around 500 to 1000 with overlap is common, but test. Meaning search finds answers keyword search misses. Inspect retrieved chunks before blaming the model. Metadata filters help with versions and categories.']},
  {h: 'RAG variants', table: {head: ['Variant', 'Fixes'], rows: [
    ['Multi-query', 'One phrasing misses relevant chunks'],
    ['HyDE', 'Questions look unlike answers; search with an imagined answer (never shown or stored)'],
    ['Re-ranking', 'Top results are close but badly ordered'],
    ['MMR', 'Results are near-duplicates'],
    ['Corrective', 'Retrieved chunks are poor; check and retry'],
    ['Agentic', 'The retriever is a tool the agent decides to call'],
    ['Graph / multimodal', 'Relationships or images matter']]},
   tip: 'Each variant usually costs extra model calls. Start simple and measure.'},
 ],
 got: ['Swapping Gemini for another provider is a code change, not just a key change.', 'Different embedding models for indexing and querying make vectors incomparable.'],
 quiz: [
  ['Name the two RAG stages.', 'Index (read, chunk, embed, store) and ask (embed question, retrieve, prompt, generate).'],
  ['Is the HyDE imagined answer shown to the user?', 'No. It is only used to search.'],
 ]},

/* ---------------- Class 28 ---------------- */
{n: 28, mod: 'm6', date: 'Sat 17 Oct 2026', title: 'Meridian AI: the RAG backend, file by file', short: 'RAG backend code',
 folder: 'modules/06-meridian-ai',
 key: 'Eight RAG steps, each with tool choices by scale. Meridian\'s backend (LLM, embeddings, Chroma, document store, ingestion, three retrieval strategies) is walked file by file, each tested with its own try_ script.',
 topics: [
  {h: 'The eight steps', flow: {steps: ['Parse', 'Chunk', 'Embed', 'Store', 'Retrieve', 'Rerank', 'Generate', 'Evaluate']}},
  {h: 'Local vs cloud from one setting', table: {head: ['Piece', 'Local', 'Cloud'], rows: [
    ['Embeddings', 'Gemini', 'Vertex AI'],
    ['Vector store', 'Chroma', 'Vertex AI Vector Search'],
    ['Uploads', 'Local folder', 'Cloud Storage']]}},
  {h: 'Stable chunk ids', p: ['Ids are a hash of file, page and position, so re-ingesting the same file updates instead of duplicating. Keep the original PDFs: a new embedding model, chunk size or bug fix means re-indexing from source.'],
   code: `import hashlib

def chunk_id(file_hash: str, page: int, position: int) -> str:
    return hashlib.sha256(f"{file_hash}:{page}:{position}".encode()).hexdigest()[:32]`},
  {h: 'Three retrieval strategies behind one shape', p: ['Plain similarity, multi-query rewriting and contextual compression, all returning the same structure so the agent does not care which runs. Similarity scores sit in a narrow band: compare them with each other, not with zero.'],
   tip: 'Test each file on its own with a small script and read answers in the logs before reaching for evaluation tools. <code>lru_cache</code> on <code>get_llm</code> creates the model object once; it does not cache answers.'},
 ],
 got: ['Changing embedding model requires re-indexing everything.', 'A one-line change in a chunk yields a new id; update just that entry.'],
 quiz: [
  ['Why build chunk ids from a hash of file, page and position?', 'So re-ingestion is idempotent: the same chunk gets the same id, no duplicates.'],
  ['Why keep original PDFs after indexing?', 'Any change of model, chunking or a bug fix needs re-indexing from source.'],
 ]},

/* ---------------- Class 29 ---------------- */
{n: 29, mod: 'm6', date: 'Sun 18 Oct 2026', title: 'Meridian AI: agents, tools, middleware and FastAPI basics', short: 'Audit agents and FastAPI',
 folder: 'modules/06-meridian-ai',
 key: 'A chain fixes the path; an agent chooses its steps. Meridian uses three narrow specialist agents plus a CFO memo, guarded by middleware. Then why an API is needed and how FastAPI, Uvicorn, Starlette, Pydantic and Swagger fit.',
 topics: [
  {h: 'Chain vs agent', p: ['A chain is a fixed sequence. An agent picks tools and steps at runtime. A tool call is only data: the model asks, your code runs. The model sees just the tool name, docstring and arguments, so the docstring is part of the prompt.']},
  {h: 'Three specialists and a memo', flow: {steps: ['Request', 'Risk agent (sanctions, credit)', 'Tax agent (tax, live FX hedge check)', 'Control agent (expense category)', 'CFO memo'], hl: ['CFO memo']},
   p: ['Narrow agents with one or two tools are easier to test than one agent with many. The FX variance check calls the live Frankfurter API and compares in code. Agents return structured output with fixed keywords, or a Pydantic <code>response_format</code>, so code can decide on top of the text.']},
  {h: 'The middleware stack', code: `middleware = [
    PIIMiddleware("email", strategy="redact", apply_to_input=True),
    ModelCallLimitMiddleware(run_limit=6),
    ToolCallLimitMiddleware(run_limit=10),
    ToolRetryMiddleware(max_retries=2),
    log_tool_calls,            # custom wrap_tool_call for the audit trail
]`, p2: ['Guards the customer (PII), the bill (limits) and the audit trail (logging).']},
  {h: 'Why an API', p: ['A browser cannot call a Python function. FastAPI routes sit between the React screen and the agent code. Uvicorn runs it, Starlette is the web layer underneath, Pydantic checks bodies, Swagger at <code>/docs</code> documents your own routes.'],
   code: `from fastapi import FastAPI
app = FastAPI()

@app.get("/hello")
def hello(name: str = "world"):
    return {"message": f"Hello, {name}"}

# uv run uvicorn try_hello:app --reload   ->  open /docs`},
 ],
 got: ['Only tools that call a real API return real data; mocks are for learning.', 'Swagger documents only your routes, not external APIs you call.'],
 quiz: [
  ['Why three narrow agents instead of one with all tools?', 'Easier to test, debug and reason about; each has a small focused prompt.'],
  ['What stands between a React page and your agent code?', 'FastAPI routes.'],
 ]},

/* ---------------- Class 30 ---------------- */
{n: 30, mod: 'm6', date: 'Sat 24 Oct 2026', title: 'Meridian AI: API routes, main.py, logs, tests and frontend', short: 'API, tests, frontend',
 folder: 'modules/06-meridian-ai',
 key: 'Pydantic checks every request at the door; routers group endpoints; /health stays cheap while /status reports parts; slow work goes to a thread pool; main.py wires it all; tests mock the model; the React app talks through one api.ts.',
 topics: [
  {h: 'Validation at the door', p: ['A bad body gets a 422 that names the missing field before any model code runs or costs money.']},
  {h: 'Routers and health', p: ['Four routers (health, status, agent, rag) share the <code>/api</code> prefix. Routes only call the agents and RAG code already built. <code>/health</code> says the process is alive and must be cheap; <code>/status</code> reports mode, storage, Chroma and models. An uptime monitor polls them.'],
   code: `app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins)
app.include_router(health.router, prefix="/api")
app.include_router(agent.router, prefix="/api/agent")

@router.post("/ingest")
async def ingest(file: UploadFile):
    return await run_in_threadpool(ingest_pdf, file)   # slow, blocking work`},
  {h: 'Logs and tests', p: ['Logs are JSON lines with timestamp, level and event; check which handler each logger writes to, then use <code>tail</code> and <code>grep</code>. The 17 pytest tests never call Gemini or the network: they fake settings and monkeypatch the model call. A failing test is a signal to read the code.'],
   code: `def test_ask_returns_answer(client, monkeypatch):
    monkeypatch.setattr("backend.rag.answer", lambda q: {"answer": "42", "sources": []})
    r = client.post("/api/rag/ask", json={"question": "What is the limit?"})
    assert r.status_code == 200 and r.json()["answer"] == "42"`},
  {h: 'Frontend', p: ['The React app talks to the backend through one <code>api.ts</code>. In development it runs as two servers (3000 and 8080); after a build, one server serves both.'],
   tip: 'Build bottom-up, then read top-down from main.py.'},
 ],
 got: ['Use async for I/O waits; push blocking work to a thread pool.', 'LLM calls are stateless: any history must be resent.'],
 quiz: [
  ['/health vs /status?', '/health: cheap liveness. /status: detailed state of components.'],
  ['Why must tests not call Gemini?', 'They would be slow, cost money and be non-deterministic; mock the call.'],
 ]},

/* ---------------- Class 31 ---------------- */
{n: 31, mod: 'm6', date: 'Sun 25 Oct 2026', title: 'Dockerizing Meridian AI and preparing for GCP', short: 'Docker and GCP prep',
 folder: 'modules/06-meridian-ai',
 key: 'A Dockerfile writes down exactly how to build the app, ending "works on my machine". Meridian builds React and Python in two stages into one container on port 8080. In the cloud, files and vectors move to managed services; GitHub Actions runs the deploy.',
 topics: [
  {h: 'Image vs container', p: ['A Dockerfile builds an <b>image</b>; a <b>container</b> is a running copy of it. Unlike venv or uv, which only isolate Python packages, a container packages the whole environment.']},
  {h: 'Two-stage Dockerfile', code: `FROM node:20-alpine AS frontend
WORKDIR /fe
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci                         # cached unless dependencies change
COPY frontend/ .
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ backend/
COPY --from=frontend /fe/dist ./static
EXPOSE 8080
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8080"]`, lang: 'bash',
   p2: ['Copying the dependency files before the code lets Docker cache the slow install layer.']},
  {h: 'Container disks are temporary', p: ['Uploads, vectors and logs inside a container vanish when it is deleted. In cloud mode they live in Cloud Storage, Vertex AI Vector Search and Cloud Logging.']},
  {h: 'The GCP services', table: {head: ['Service', 'Role'], rows: [
    ['Cloud Run', 'Runs the container, autoscaling'],
    ['Cloud Build', 'Builds the image'],
    ['Artifact Registry', 'Stores the image'],
    ['Cloud Storage', 'Uploads and log copies'],
    ['Vertex AI', 'Embeddings and vector search'],
    ['Secret Manager', 'API keys'],
    ['IAM', 'Who may do what']]},
   tip: 'Set a billing budget. Vector search bills hourly even when idle; deleting the project stops all charges.'},
 ],
 got: ['Never commit the service-account JSON key.', 'A file uploaded into a running container is gone when the container is.'],
 quiz: [
  ['Why copy package.json before the rest of the frontend?', 'So the npm install layer is cached and reused when only code changes.'],
  ['Which service runs the container on GCP here?', 'Cloud Run.'],
 ]},

/* ---------------- Class 32 ---------------- */
{n: 32, mod: 'm6', date: 'Sat 31 Oct 2026', title: 'Meridian AI: deploy to GCP with GitHub Actions', short: 'Deploy to GCP',
 folder: 'modules/06-meridian-ai',
 key: 'Infrastructure as code: one deploy.yml provisions storage, vector search and Cloud Run, idempotently. GitHub authenticates with a service account; three secrets drive it; cleanup is part of the job.',
 topics: [
  {h: 'Why infrastructure as code', p: ['Resources created from code are identical across dev and prod, and one wrong click cannot break the project. Every step checks whether a resource exists before creating it, so reruns are safe.']},
  {h: 'Secrets and identity', p: ['GitHub cannot sign in to Google as you, so it uses a service account and its JSON key stored as a GitHub Actions secret. Three secrets: the project id, the credential JSON and the Gemini key. GCP cannot read GitHub secrets, so the workflow copies the Gemini key into Secret Manager.']},
  {h: 'The pipeline', flow: {steps: ['push to main', 'auth to GCP', 'enable APIs', 'create bucket / index (if missing)', 'build + push image', 'deploy to Cloud Run'], hl: ['create bucket / index (if missing)']},
   code: `on:
  push: {branches: [main]}
  workflow_dispatch: {}
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: google-github-actions/auth@v2
        with: {credentials_json: "\${{ secrets.GCP_SA_KEY }}"}
      - run: gcloud run deploy meridian --source . --region europe-west1`, lang: 'yaml',
   p2: ['The first run is slow: the vector index and endpoint take 20 to 30 minutes. Later runs skip existing resources.']},
  {h: 'Cost control', p: ['A budget alert only warns; a spend cap can take the app down; deleting resources or the project is what stops the bill. Ask an AI to write the cleanup script from deploy.yml.'],
   tip: 'Protect the main branch so nothing, including an AI tool, can push and deploy without human approval.'},
 ],
 got: ['Terraform creates infrastructure but is not a CI/CD runner; GitHub Actions or Jenkins runs it.', 'Leaving vector search running costs money every hour.'],
 quiz: [
  ['Why can deploy.yml be rerun safely?', 'Each step checks whether the resource exists before creating it.'],
  ['What actually stops cloud charges?', 'Deleting the resources or the project; budget alerts only warn.'],
 ]},

/* ---------------- Class 33 ---------------- */
{n: 33, mod: 'm7', date: 'Sun 1 Nov 2026', title: 'CrossExam kickoff: the FDE view, the client and the solution map', short: 'CrossExam kickoff',
 folder: 'modules/07-crossexam',
 key: 'A vague request ("can we use AI for invoices?") becomes a brief. The design rule: AI reads and investigates, code decides every rupee, a person approves. AI is used only where code cannot do the job, about 20 to 30% of the system.',
 topics: [
  {h: 'What an FDE does', p: ['A Forward Deployed Engineer works inside the client\'s setting on real messy data, ships live, hands over, and is judged by use, not by a demo. Much of the work is understanding the client and the paperwork before any code.']},
  {h: 'From vague ask to brief', flow: {steps: ['Vague request', 'Six questions', 'One-sentence brief', 'Five success measures', 'Six client concerns'], hl: ['One-sentence brief']},
   p: ['The fictional client, Kaveri Distributors, matches shipment papers (invoices, purchase orders, e-way bills) and has three cases where manual checking fails.']},
  {h: 'The rule of the design', flow: {steps: ['AI reads', 'Code decides', 'Person approves'], hl: ['Code decides'], cap: 'No agent can export a payment.'},
   p: ['Text PDFs, spreadsheets and government JSON are read with no model call. Only scans and photos go to a vision model.']},
  {h: 'Scale and duplicates', p: ['Duplicates are first caught by a content hash (not the file name). The same invoice as a PDF and a photo needs reading and comparing supplier and bill number. Scale comes from splitting work: one page is one task, priority queues, worker pools, a Redis set to join pages, and an AI cache.'],
   tip: 'Build the base system without AI first, then add AI only where a "brain" is needed.'},
 ],
 got: ['Do not reach for an agent where a rule in code is exact and cheaper.', 'Month-end is when checking and sign-off peak; design for that load.'],
 quiz: [
  ['State the CrossExam design rule.', 'AI reads and investigates, code decides every rupee, a person approves.'],
  ['Why hash file content rather than the name?', 'The same file with a different name must still be recognised as a duplicate.'],
 ]},

/* ---------------- Class 34 ---------------- */
{n: 34, mod: 'm7', date: 'Sat 14 Nov 2026', title: 'CrossExam: from vague ask to problem, and Step 0 setup', short: 'CrossExam Step 0',
 folder: 'modules/07-crossexam',
 key: 'Different problems need different tools: Celery and Redis for volume, LangChain agents for judgment, code for money. Build on branches, step by step. Step 0 proves the environment; an answer key written before code makes the system measurable.',
 topics: [
  {h: 'Who does what', table: {head: ['Kind of work', 'Goes to'], rows: [['Simple logic, all money sums', 'Code'], ['Judgment on a paper or pack', 'An agent'], ['Anything critical', 'A person']]},
   p2: ['An interactive slide scores four designs; the winner depends on what the client weights most. With exact money first, "AI reads, code decides" wins.']},
  {h: 'Branch per step', p: ['Each stage lives on its own branch. Add a part (queue, database, cloud) only when the previous step shows a problem it solves. Learn the client\'s vocabulary first: paper, shipment, bundle, purchase order, form.']},
  {h: 'Step 0: prove the environment', code: `git clone <repo> && cd crossexam
git checkout step-0
make setup     # installs, checks Docker, creates .env slot
make check     # no model call: demo papers exist, key slot present`, lang: 'bash'},
  {h: 'The answer key', p: ['Written before any code: find every planted problem, invent nothing on the clean shipment, get every amount exact. The demo has 51 papers; shipment PO 4002 has a price mismatch fixed by a debit note (not by editing the invoice). Document text is untrusted and may carry a prompt-injection line.']},
 ],
 got: ['Split a team by domain, not by tech layer.', 'Scans cannot be copied as text, so they need a vision model.'],
 quiz: [
  ['Why write the answer key first?', 'So the system can be measured against known truth from the start.'],
  ['How is a price mismatch corrected?', 'With a debit or credit note, never by editing or deleting the invoice.'],
 ]},

/* ---------------- Class 35 ---------------- */
{n: 35, mod: 'm7', date: 'Sun 15 Nov 2026', title: 'CrossExam build: one agent, fingerprint, read cheaply, split', short: 'Steps 1 to 3B',
 folder: 'modules/07-crossexam',
 key: 'Step 1 is one agent filling a Pydantic form. Step 2 decides the paper kind first, fingerprints bytes with SHA-256 and saves each result as a JSON line. Step 3A reads with the cheapest method; 3B uses vision only to copy a scanned bundle to text, then splits by title.',
 topics: [
  {h: 'Step 1: one agent, one form', p: ['The Pydantic class is the form, so <code>invoice.total</code> is a float code can trust. Text PDFs send text; image-only PDFs send a picture. Forcing every paper into the invoice form gives wrong answers, which motivates Step 2.']},
  {h: 'Step 2: kind, fingerprint, saved results', code: `def fingerprint(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()   # bytes, not name

seen = {json.loads(l)["fp"] for l in open("results.jsonl")}
fp = fingerprint(path)
if fp in seen:
    print("skipped")                    # no model call
else:
    result = read_paper(path)           # kind first, then that kind's form
    with open("results.jsonl", "a") as f:
        f.write(json.dumps({"fp": fp, **result}) + "\\n")   # saved as it arrives`},
  {h: 'Step 3A: read cheaply', flow: {steps: ['JSON / spreadsheet', 'PDF with text', 'page < 40 chars', 'vision model'], hl: ['vision model'], cap: 'Only pages with under 40 characters of text are treated as pictures.'}},
  {h: 'Step 3B: copy, do not interpret', p: ['The vision model only copies a scanned page to text ("copy, do not interpret"); that text is cached. Plain rules then use the page title to start a new paper or continue the current one.'],
   tip: 'An FDE asks the client questions (how often do duplicates arrive? which papers are scanned?) and the answers change the design.'},
 ],
 got: ['A fingerprint only catches identical bytes; the same invoice as a photo and a PDF needs content matching.', 'Sending scans to a cloud vision model can be a confidentiality risk; consider local OCR.'],
 quiz: [
  ['What does the 40-character test decide?', 'Whether a page has real text (read by code) or is effectively an image (sent to vision).'],
  ['Why save one JSON line per paper as it arrives?', 'A crash loses nothing already processed.'],
 ]},

/* ---------------- Class 36 ---------------- */
{n: 36, mod: 'm7', date: 'Sat 21 Nov 2026', title: 'CrossExam: validate, group, match, then API, database and screen', short: 'Validate, group, match',
 folder: 'modules/07-crossexam',
 key: 'Reading is not reading correctly: code validates every form. Papers are grouped into shipments by strong keys with union-find, then matched to master data with exact decimals and a client-owned tolerance. Step 4 moves the same logic behind FastAPI and Postgres.',
 topics: [
  {h: '3C: validate', p: ['Plain code checks sums, tax, check digits and formats. A deliberate +1000 on a total was caught as a mismatch. A misread is acceptable when a check pinpoints it for a person; every field worth trusting needs its own rule.']},
  {h: '3D: group with strong keys', p: ['Strong keys: PO number, e-way bill number, supplier GST + invoice number, batch number. Weak keys (invoice number alone, vehicle number) are only hints. Union-find joins papers that share a strong key: 11 papers became 2 shipments.'],
   code: `parent = {}
def find(x):
    parent.setdefault(x, x)
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def union(a, b):
    parent[find(a)] = find(b)

for paper in papers:
    for key in strong_keys(paper):          # e.g. ("po", "4002")
        union(paper.id, key)`},
  {h: '3E: match against master data', p: ['Compare invoice price, quantity and GST rate with <code>master.json</code> using <code>Decimal</code>, not float, and a 2% tolerance owned by the client. PO 4002 shows a price mismatch. Model answers are cached by file hash so repeat runs are free and identical.']},
  {h: 'Step 4: API, Postgres, one page', p: ['Only where answers are stored, requested and shown changes; the pipeline logic stays the same. Postgres, three FastAPI routes, a plain HTML page, run with <code>make up</code> and <code>make demo</code>.'],
   tip: 'A simple working screen beats a polished unfinished one. A project story opens with the business problem, not the framework.'},
 ],
 got: ['Never let the model group papers or decide money; it can hallucinate.', 'Use Decimal for money; floats round.'],
 quiz: [
  ['Strong vs weak key?', 'A strong key is surely unique (supplier GST + invoice no.); a weak one is only a hint (vehicle number).'],
  ['What algorithm groups papers into shipments?', 'Union-find over shared strong keys.'],
 ]},

/* ---------------- Class 37 ---------------- */
{n: 37, mod: 'm7', date: 'Sun 22 Nov 2026', title: 'CrossExam: queues, an approval agent and observability', short: 'Queues, approval, observability',
 folder: 'modules/07-crossexam',
 key: 'A faster request is not a fail-proof one: move work into a durable queue. Redis brokers, Celery workers run, Postgres keeps state. An approval agent may only explain and tighten; a role-and-amount gate decides. Then logs, metrics, Flower, Grafana and LangSmith.',
 topics: [
  {h: 'Step 5: Redis and Celery', flow: {steps: ['Upload', 'Postgres row', 'Redis queue', 'Celery worker', 'Result in Postgres'], hl: ['Redis queue']},
   p: ['Redis is a list in RAM used as a broker; Celery workers take jobs and run them in parallel. A task is acknowledged only after it finishes, so a killed worker\'s task goes back on the list: a crash is a timeout, not a loss.',
    'Two queues and pools: <code>read_one</code> per file, <code>finalize_batch</code> once per batch, queued only by the last file to finish.'],
   code: `@app.task(acks_late=True, queue="readers")
def read_one(paper_id: str):
    paper = db.get(paper_id)
    db.save_result(paper_id, read_paper(paper.path))
    if db.batch_remaining(paper.batch_id) == 0:
        finalize_batch.apply_async(args=[paper.batch_id], queue="agents")`},
  {h: 'Redis vs Kafka-style queues', p: ['Redis suits a single-consumer system that needs speed. Kafka, SQS and Pub/Sub suit durable, replayable, multi-consumer streams. Celery spreads Python tasks over workers; a load balancer spreads traffic over servers.']},
  {h: 'Step 6: the approval agent', p: ['The agent explains findings in plain words. It may only move a shipment to a stricter route; code wins ties. Approval is gated by role and amount, a junior gets 403, and every decision writes an audit row. Rejecting costs nothing; approving costs money.']},
  {h: 'Step 7: observability', table: {head: ['Tool', 'Watches'], rows: [
    ['Structured logs', 'What happened, per event'],
    ['Flower', 'Celery tasks and workers'],
    ['Prometheus + Grafana', 'Numbers over time'],
    ['LangSmith', 'Agent traces: inputs, outputs, latency, cost']]},
   tip: 'A number is only useful if you can explain why it is what it is.'},
 ],
 got: ['If the API crashes between saving and queuing, a row is left with no task; the queue view makes that visible.', 'Redis holds the queue, not the truth; Postgres does.'],
 quiz: [
  ['Why is a killed worker not a lost task?', 'Tasks are acknowledged only after finishing, so an unacked task returns to the queue.'],
  ['Can the approval agent let a flagged shipment through?', 'No. It can only tighten the route; code wins ties.'],
 ]},

/* ---------------- Class 38 ---------------- */
{n: 38, mod: 'm7', date: 'Sat 28 Nov 2026', title: 'CrossExam: LangSmith tracing and live GCP deployment', short: 'Tracing and GKE deploy',
 folder: 'modules/07-crossexam',
 key: 'LangSmith traces agents, not Celery. Step 8 deploys everything with Terraform (remote state bucket), Kubernetes on GKE and a GitHub Actions workflow using Workload Identity Federation instead of a key file.',
 topics: [
  {h: 'LangSmith in CrossExam', p: ['Traces agent calls with inputs, outputs, latency and cost. It is off by default and needs your own key in <code>.env</code>. It does not track Celery workers; Flower and metrics still cover those.']},
  {h: 'Terraform', p: ['Infrastructure as reviewed code. It needs a remote state bucket so it remembers what it created. Name the bucket from your project id: project ids are unique and bucket names must be globally unique.'],
   code: `gcloud auth login
gcloud auth application-default login      # a separate credential
gsutil mb gs://<PROJECT_ID>-tfstate
terraform init -backend-config="bucket=<PROJECT_ID>-tfstate"
terraform apply`, lang: 'bash'},
  {h: 'No keys in code', p: ['The Gemini key goes into Secret Manager. GitHub proves its identity to Google with <b>Workload Identity Federation</b>, so no JSON key is stored. After Terraform runs once, each push builds the image, migrates the database, rolls out to GKE and smoke-tests.'],
   flow: {steps: ['push', 'build image', 'migrate DB', 'roll out to GKE', 'smoke test'], hl: ['roll out to GKE']}},
  {h: 'Reaching the cluster', p: ['<code>gcloud container clusters get-credentials</code>, then <code>kubectl</code> and port forwarding reach services from localhost without exposing a public address. Uploading 51 files showed autoscaling, Flower and Cloud Trace. GKE was chosen over Cloud Run to show pod autoscaling.'],
   tip: 'The lab costs real money until you delete the project.'},
 ],
 got: ['gcloud login and application default credentials are two different credentials; both must point at the right account.', 'Bucket names collide globally; derive them from the project id.'],
 quiz: [
  ['What does Terraform\'s remote state bucket do?', 'Stores what Terraform has already created so later runs know the current state.'],
  ['How does GitHub authenticate to GCP without a JSON key here?', 'Workload Identity Federation.'],
 ]},
);
