window.G = window.G || {mods: [], classes: [], glossary: []};
/* Diagrams. arch: n = [id, label, col, row, kind, widthInCols], e = [from, to, label, style]
   kinds: ai (model/agent), code, store, user, ext (external), mw (middleware), warn
   style: c / C = curved, d = dashed, h = highlighted
   seq: a = actors, m = [fromIdx, toIdx, label, style] or ['note', text, fromIdx, toIdx] */
const A = (n, e, cap, g) => ({type: 'arch', n, e, cap, g});
const Q = (a, m, cap, hi) => ({type: 'seq', a, m, cap, hi});

G.figs = {
 0: {hero: A([
   ['f', 'Foundations\nLLMs, tokens', 0, 0], ['c', 'Core frameworks\nLangChain, MCP, LangGraph', 1, 0, 'ai'], ['m', 'Mini-projects', 2, 0], ['d', 'Deployed projects\nCloud + VPS', 3, 0, 'code'],
   ['k', 'Coding agents\nClaude Code', 3, 1], ['x', 'Extended frameworks\nADK, Agent SDK', 2, 1], ['p', 'Capstones\n~9 real builds', 1, 1, 'code'], ['r', 'Golden rules\ncost · failure · latency · quality', 0, 1, 'mw']],
   [['f', 'c'], ['c', 'm'], ['m', 'd'], ['d', 'k'], ['k', 'x'], ['x', 'p'], ['r', 'f', 'judge every design', 'd']],
   'The course arc, left to right then back along the bottom.')},
 1: {hero: A([
   ['u', 'Your script', 0, 0, 'user'], ['r', 'requests.get\n(timeout=10)', 1, 0, 'code'], ['api', 'Frankfurter API', 2, 0, 'ext'], ['j', 'JSON rates\nparsed', 3, 0],
   ['i', 'uv init', 0, 1, 'code'], ['p', 'pyproject.toml\n+ uv.lock', 1, 1, 'store'], ['v', '.venv', 2, 1, 'store'], ['run', 'uv run main.py', 3, 1, 'code']],
   [['u', 'r'], ['r', 'api', 'GET ?from=USD'], ['api', 'j', 'response', 'd'], ['i', 'p'], ['p', 'v', 'uv add'], ['v', 'run']],
   'Top: the API call shape every LLM call reuses. Bottom: a reproducible uv project.')},
 2: {hero: A([
   ['call', 'caller', 0, 0, 'user'], ['an', '@announce\nwrapper', 1, 0, 'mw'], ['ti', '@timed\nwrapper', 2, 0, 'mw'], ['fn', 'slow_greeting()', 3, 0, 'code'],
   ['dc', '@dataclass Book\nno validation', 1, 1, 'warn'], ['pd', 'Pydantic\n(next class)', 2, 1, 'ai']],
   [['call', 'an'], ['an', 'ti'], ['ti', 'fn'], ['fn', 'call', 'result travels back', 'c'], ['dc', 'pd', 'gap it fills']],
   'Decorators wrap behaviour around a function without changing it; the same pattern becomes @tool.')},
 3: {hero: A([
   ['llm', 'LLM reply (text)\n{"amount": "five hundred"}', 0, 0.5, 'ext', 1.3], ['v', 'model_validate_json', 1.5, 0.5, 'ai'], ['ok', 'StrictAmount\namount=300.0, USD', 2.6, 0, 'code'], ['bad', 'ValidationError\ncaught early', 2.6, 1, 'warn'],
   ['f', 'Field(gt=0)\nfield_validator', 1.5, 1.6, 'mw']],
   [['llm', 'v'], ['v', 'ok', 'valid'], ['v', 'bad', 'invalid', 'h'], ['f', 'v', 'rules']],
   'Pydantic is the gate between untrusted model text and code that does maths with it.')},
 4: {hero: A([
   ['b', 'Brain\nLLM', 1, 0, 'ai'], ['m', 'Memory\nhistory list', 0, 1, 'store'], ['a', 'Agent', 1, 1, 'code'], ['t', 'Tools\nfunctions', 2, 1], ['u', 'User', 1, 2, 'user']],
   [['u', 'a', 'question'], ['a', 'b', 'full history resent'], ['b', 'a', 'answer', 'c'], ['a', 'm', 'append'], ['a', 't', 'decide + call']],
   'An agent is brain + memory + tools. The model itself remembers nothing.'),
   t: {0: Q(['App', 'Model'], [[0, 1, 'call 1: [Hi, I am Mayank]'], [1, 0, 'Hello Mayank', 'd'], ['note', 'model forgets everything', 0, 1], [0, 1, 'call 2: [Hi…, Hello…, my name?]', 'h'], [1, 0, 'You are Mayank', 'd']], 'Memory is the app resending the history.')}},
 5: {hero: A([
   ['u', 'User question', 0, 1, 'user'], ['loop', 'run_agent()\nloop, max_turns=4', 1, 1, 'code'], ['mdl', 'Model\n+ TOOL_SCHEMAS', 2, 0, 'ai'], ['tl', 'Python tools\nget_weather, calc', 2, 2], ['mem', 'messages list\n(user, assistant, tool)', 1, 2.2, 'store'], ['ans', 'Final answer', 3, 1, 'user']],
   [['u', 'loop'], ['loop', 'mdl', 'messages + tools'], ['mdl', 'loop', 'tool_calls', 'C'], ['loop', 'tl', 'execute'], ['tl', 'mem', 'role: tool'], ['mem', 'loop', '', 'd'], ['loop', 'ans', 'no tool_calls', 'h']],
   'The agentic loop: the model asks, your code runs the tool and sends the result back.')},
 6: {hero: A([
   ['m', 'model\n"openai:gpt-5-mini"', 0, 0, 'ai'], ['t', 'tools\n[get_weather, fetch_url]', 0, 1], ['s', 'system_prompt', 0, 2], ['ca', 'create_agent()', 1.3, 1, 'code'], ['ag', 'agent.invoke()\n{"messages": [...]}', 2.4, 1], ['r', 'result["messages"]\n[-1] = answer', 3.5, 1, 'store']],
   [['m', 'ca'], ['t', 'ca'], ['s', 'ca'], ['ca', 'ag', 'runs the loop'], ['ag', 'r']],
   'create_agent packages the hand-written loop from Class 5.')},
 7: {hero: A([
   ['da', 'Deep Agents\nplanning · files · sub-agents', 0, 0, '', 2], ['lc', 'LangChain create_agent\nconfigurable harness', 0, 1, 'ai', 2], ['lg', 'LangGraph\nstate · loops · persistence', 0, 2, 'code', 2], ['ls', 'LangSmith\ntraces + evals', 2.4, 1, 'ext']],
   [['da', 'lc', 'built on', 'd'], ['lc', 'lg', 'built on', 'd'], ['ls', 'da', 'observes', 'c'], ['ls', 'lc', 'observes'], ['ls', 'lg', 'observes', 'C']],
   'Three layers you build with, one platform that watches them all.')},
 8: {hero: A([
   ['inv', 'model.invoke()', 0, 1, 'ai'], ['msg', 'AIMessage', 1, 1, 'code'], ['tx', '.text', 2, 0], ['tc', '.tool_calls', 2, 1], ['us', '.usage_metadata\ntokens in/out', 2, 2],
   ['st', 'model.stream()', 0, 2.3, 'ai'], ['ch', 'chunk + chunk + …', 1, 2.3, 'mw'], ['bt', 'bind_tools()\naware, not running', 0, 0, 'warn']],
   [['inv', 'msg'], ['msg', 'tx'], ['msg', 'tc'], ['msg', 'us'], ['st', 'ch'], ['ch', 'msg', 'sums to', 'd'], ['bt', 'inv', '', 'd']],
   'Everything a model call gives back, and two ways to get it.')},
 9: {hero: A([
   ['u', '"book me a seat for\ndune, im rohan"', 0, 1, 'user'], ['mdl', 'Model', 1, 1, 'ai'], ['sch', 'BookingRequest\nLiteral, Field(le=10)', 2, 1, 'code'], ['out', 'structured_response\nsame shape every time', 3, 1, 'store'], ['err', 'ValidationError\n→ ToolMessage', 2, 0, 'warn']],
   [['u', 'mdl'], ['mdl', 'sch', 'fills'], ['sch', 'out', 'valid', 'h'], ['sch', 'err', 'invalid'], ['err', 'mdl', '"please fix"', 'c']],
   'Structured output with automatic self-correction when validation fails.')},
 10: {hero: A([
   ['mdl', 'Model sees only\nname · description · args', 0, 1, 'ai', 1.2], ['tool', '@tool function', 1.4, 1, 'code'], ['rt', 'ToolRuntime\n(hidden from model)', 2.5, 1, 'mw'],
   ['st', 'runtime.state\nthis chat', 3.6, 0, 'store'], ['cx', 'runtime.context\nper run', 3.6, 1], ['sr', 'runtime.store\nacross sessions', 3.6, 2, 'store']],
   [['mdl', 'tool', 'tool call'], ['tool', 'rt'], ['rt', 'st'], ['rt', 'cx'], ['rt', 'sr']],
   'The mirror: the model sees the front; the tool reaches into the back room.')},
 11: {hero: A([
   ['ag', 'TripMate agent', 0, 2, 'ai'], ['w', 'get_real_weather', 1, 0], ['s', 'search_travel_info', 1, 1], ['db', 'save_trip\nget_saved_trips', 1, 2], ['p', 'save/recall\npreference', 1, 3], ['c', 'premium concierge\n(gated)', 1, 4, 'warn'],
   ['om', 'Open-Meteo', 2, 0, 'ext'], ['tv', 'Tavily search', 2, 1, 'ext'], ['sq', 'SQLite', 2, 2, 'store'], ['ms', 'runtime.store', 2, 3, 'store'], ['gate', 'wrap_model_call\nremoves tool if not VIP', 2, 4, 'mw']],
   [['ag', 'w'], ['ag', 's'], ['ag', 'db'], ['ag', 'p'], ['ag', 'c', '', 'd'], ['w', 'om'], ['s', 'tv'], ['db', 'sq'], ['p', 'ms'], ['gate', 'c', 'hides', 'h']],
   'Five real capabilities behind one agent, one of them gated in code.')},
 12: {hero: A([
   ['rq', 'Request', 0, 0, 'user'], ['ba', 'before_agent', 1, 0, 'mw'], ['bm', 'before_model\nSummarization', 2, 0, 'mw'], ['wm', 'wrap_model_call\nFallback, limits', 3, 0, 'mw'], ['m', 'Model', 4, 0, 'ai'],
   ['am', 'after_model', 4, 1, 'mw'], ['wt', 'wrap_tool_call\nHITL pause', 3, 1, 'mw'], ['tl', 'Tool', 2, 1, 'code'], ['aa', 'after_agent', 1, 1, 'mw'], ['rs', 'Response', 0, 1, 'user']],
   [['rq', 'ba'], ['ba', 'bm'], ['bm', 'wm'], ['wm', 'm'], ['m', 'am'], ['am', 'wt'], ['wt', 'tl'], ['tl', 'bm', 'loop again', 'C'], ['tl', 'aa', '', 'd'], ['aa', 'rs']],
   'Where each middleware hooks into the agent loop.'),
   t: {2: Q(['User', 'Agent', 'HITL middleware', 'Human'], [[0, 1, 'Cancel BK1042'], [1, 2, 'cancel_booking requested'], [2, 3, 'interrupt: approve?', 'h'], ['note', 'run paused, saved by checkpointer', 1, 3], [3, 2, 'Command(resume=approve)'], [2, 1, 'tool runs'], [1, 0, 'Booking cancelled', 'd']], 'Human-in-the-loop pauses before an irreversible tool.', 2)}},
 13: {hero: A([
   ['in', 'priya@example.com\n4111-1111-1111-1234', 0, 0, 'user', 1.2], ['pii', 'PIIMiddleware\nredact · mask · hash · block', 1.4, 0, 'mw', 1.1], ['clean', '[REDACTED_EMAIL]\n****-****-****-1234', 2.7, 0], ['m', 'Model', 3.8, 0, 'ai'],
   ['t', 'flaky tool', 0, 1.3, 'code'], ['rt', 'ToolRetry\n1s → 2s → 4s', 1.2, 1.3, 'mw'], ['er', 'ToolError\nreadable message', 2.4, 1.3, 'mw'], ['m2', 'Model can\nreact', 3.6, 1.3, 'ai']],
   [['in', 'pii'], ['pii', 'clean'], ['clean', 'm'], ['t', 'rt', 'fails'], ['rt', 'er', 'still failing'], ['er', 'm2']],
   'Guardrails as middleware: protect data going in, keep failures from crashing the run.')},
 14: {hero: Q(['Agent', 'MW1', 'MW2', 'MW3', 'Model'], [[0, 1, 'before_model'], [1, 2, 'before_model'], [2, 3, 'before_model'], [3, 4, 'call'], [4, 3, 'after_model (MW3 first)', 'h'], [3, 2, 'after_model'], [2, 1, 'after_model'], ['note', 'before: declared order · after: reverse (stack)', 0, 4]],
   'Before hooks run in order; after hooks unwind in reverse.')},
 15: {hero: A([
   ['inv', 'invoke(..., context=\nCineBotContext("Priya"))', 0, 1, 'user', 1.2], ['rt', 'Runtime', 1.5, 1, 'ai'],
   ['cx', 'context', 2.6, 0], ['st', 'store', 2.6, 1, 'store'], ['ei', 'execution_info\nthread_id', 2.6, 2], ['tools', 'Tools\n(ToolRuntime)', 3.7, 0.5, 'code'], ['hooks', 'Middleware hooks\n(state, runtime)', 3.7, 1.5, 'mw']],
   [['inv', 'rt'], ['rt', 'cx'], ['rt', 'st'], ['rt', 'ei'], ['cx', 'tools', '', 'd'], ['st', 'tools', '', 'd'], ['cx', 'hooks', '', 'd'], ['ei', 'hooks', '', 'd']],
   'Runtime is the wristband: who the user is travels into every tool and hook.'),
   t: {4: Q(['User', 'Agent', 'when=is_large_refund', 'Manager'], [[0, 1, 'refund $25'], [1, 2, 'check args'], [2, 1, 'small: run tool', 'd'], [0, 1, 'refund $500'], [1, 2, 'check args'], [2, 3, 'large: interrupt', 'h'], [3, 1, 'approve / edit / reject']], 'Conditional interrupts fire only when the data calls for it.', 2)}},
 16: {hero: A([
   ['p', 'Person', 0, 1, 'user'], ['h', 'Host\nClaude Desktop, VS Code', 1, 1, 'ai'], ['c1', 'Client 1', 2, 0], ['c2', 'Client 2', 2, 1], ['c3', 'Client 3', 2, 2], ['s1', 'Gmail server', 3, 0, 'ext'], ['s2', 'GitHub server', 3, 1, 'ext'], ['s3', 'Your server', 3, 2, 'code']],
   [['p', 'h'], ['h', 'c1'], ['h', 'c2'], ['h', 'c3'], ['c1', 's1', 'JSON-RPC'], ['c2', 's2', 'JSON-RPC'], ['c3', 's3', 'JSON-RPC']],
   'One host, one dedicated client per server. A failure stays inside one connection.')},
 17: {hero: Q(['Client', 'Server'], [['note', 'Initialization', 0, 1], [0, 1, 'initialize (id 1, latest version)'], [1, 0, 'result: version + capabilities', 'd'], [0, 1, 'notifications/initialized (no id)', 'h'], ['note', 'Operation', 0, 1], [0, 1, 'tools/list (id 2)'], [1, 0, 'tools + schemas', 'd'], [0, 1, 'tools/call add {a:2,b:3}'], [1, 0, 'result: 5', 'd'], ['note', 'Shutdown (transport closes)', 0, 1]],
   'The three lifecycle phases as JSON-RPC messages.')},
 18: {hero: Q(['User', 'Host + model', 'Client', 'Server', 'Model provider'], [[2, 3, 'tools/list (no LLM tokens)'], [3, 2, 'names, descriptions, schemas', 'd'], [0, 1, 'list my notes'], [1, 4, 'prompt + tool list'], [4, 1, 'call list_notes', 'd'], [1, 2, 'tools/call'], [2, 3, 'list_notes'], [3, 2, 'note contents', 'd'], [1, 4, 'tool result goes to provider', 'h'], [1, 0, 'answer', 'd']],
   'Discovery is free; tool results travel all the way to the model provider.')},
 19: {hero: A([
   ['h1', 'Host process', 0, 0, 'ai'], ['s1', 'Server sub-process\n(same machine)', 2, 0, 'code'], ['h2', 'Client', 0, 1.4, 'ai'], ['s2', 'Server anywhere\nPOST /mcp', 2, 1.4, 'ext']],
   [['h1', 's1', 'stdin / stdout', 'c'], ['s1', 'h1', '', 'c'], ['h2', 's2', 'Streamable HTTP', 'h']],
   'STDIO for local servers, Streamable HTTP for hosted ones. Same JSON-RPC either way.', [['STDIO', 0, 0, 3, 1], ['HTTP', 0, 1.4, 3, 1]])},
 20: {hero: A([
   ['b', 'Browser UI', 0, 0, 'user'], ['cd', 'Claude Desktop\n(MCP client)', 0, 2, 'ai'], ['root', 'FastAPI routes\n/api/*, /', 1.3, 0, 'code'], ['mcp', 'FastMCP mounted\nat /mcp', 1.3, 2, 'code'], ['db', 'database.py', 2.6, 1], ['sq', 'timetrack.db', 3.7, 1, 'store']],
   [['b', 'root', 'HTTP'], ['cd', 'mcp', 'JSON-RPC'], ['root', 'db'], ['mcp', 'db'], ['db', 'sq']],
   'One app, two front doors, one database: the website and the AI see the same data.', [['FastAPI app (one process)', 1.3, 0, 1, 3]])},
 21: {hero: A([
   ['l', 'Local repo\nmain.py, uv.lock', 0, 1, 'code'], ['gh', 'GitHub', 1, 1, 'ext'], ['hz', 'Prefect Horizon\nMCP only, sign-in', 2, 0, 'ext'], ['vc', 'Vercel\nwhole app', 2, 2, 'ext'], ['url', 'https://…/mcp', 3, 1, 'store'], ['cl', 'Claude connector', 4, 1, 'ai']],
   [['l', 'gh', 'git push'], ['gh', 'hz'], ['gh', 'vc'], ['hz', 'url'], ['vc', 'url'], ['url', 'cl', 'add custom connector', 'h']],
   'From laptop to a URL any host can connect to.')},
 22: {hero: A([
   ['u', 'User', 0, 1, 'user'], ['cl', 'Your client\n(agent loop)', 1, 1, 'code'], ['m', 'LLM\n(Anthropic SDK)', 2, 0, 'ai'], ['s', 'MCP server\nTimeTrack', 2, 2, 'ext']],
   [['u', 'cl'], ['cl', 's', 'list_tools / call_tool'], ['s', 'cl', 'results', 'C'], ['cl', 'm', 'message + tools'], ['m', 'cl', 'tool_use', 'C']],
   'The model only asks. The client lists, calls and loops.')},
 23: {hero: A([
   ['main', 'Main agent\n11K tokens', 0, 1, 'ai'], ['sub', 'Sub-agent\nreads code', 1.5, 1, 'ai'], ['files', 'Codebase\n~170K tokens', 3, 1, 'store'],
   ['ad', 'LangChain MCP adapter', 0, 2.4, 'mw'], ['fc', 'FastMCP client', 1.5, 2.4, 'code'], ['sv', 'MCP servers', 3, 2.4, 'ext']],
   [['main', 'sub', 'delegate task'], ['sub', 'files', 'reads all'], ['sub', 'main', 'short summary', 'Ch'], ['ad', 'fc', 'wraps'], ['fc', 'sv']],
   'Top: sub-agents keep the main context small. Bottom: MCP is just another tool source.')},
 24: {hero: A([
   ['ag', 'create_agent\n+ HITL middleware', 0, 1, 'ai'], ['ad', 'langchain.mcp\nMCPAdapter', 1, 1, 'mw'], ['cg', 'MCPConfig /\nclient group', 2, 1, 'code'],
   ['c7', 'Context7\n(bearer token)', 3, 0, 'ext'], ['tt', 'TimeTrack\n(HTTP)', 3, 1, 'ext'], ['cb', 'CineBot\n(STDIO)', 3, 2, 'code']],
   [['ag', 'ad', 'list_tools()'], ['ad', 'cg'], ['cg', 'c7'], ['cg', 'tt'], ['cg', 'cb'], ['cb', 'ag', 'destructive_hint → interrupt', 'Ch']],
   'One agent, three servers; tool annotations decide which calls need a human.')},
 25: {hero: A([
   ['su', 'Supervisor', 1, 0, 'ai'], ['a1', 'Booking agent\n(as a tool)', 0, 1, 'ai'], ['a2', 'Showtimes agent\n(as a tool)', 2, 1, 'ai'], ['u', 'User', 1, 1.2, 'user'],
   ['r', 'Router\nclassify()', 3.3, 0, 'code'], ['k1', 'GitHub agent', 3, 1], ['k2', 'Notion agent', 4, 1], ['sy', 'Synthesize', 3.5, 2, 'code']],
   [['u', 'su'], ['su', 'a1'], ['a1', 'su', 'result back', 'c'], ['su', 'a2'], ['r', 'k1'], ['r', 'k2'], ['k1', 'sy'], ['k2', 'sy']],
   'Subagents report back to a supervisor; a router fans out and a synthesise step merges.', [['Subagents', 0, 0, 3, 1.4], ['Router', 3, 0, 2, 2.2]]),
   t: {1: A([['s1', 'Step 1\nwarranty check', 0, 0, 'ai'], ['s2', 'Step 2\nissue classifier', 1, 0, 'ai'], ['s3', 'Step 3\nresolution', 2, 0, 'ai'], ['st', 'state.current_step\n+ checkpointer', 1, 1, 'store']],
     [['s1', 's2', 'Command(update=…)'], ['s2', 's3', 'Command'], ['st', 's1', '', 'd'], ['st', 's2', '', 'd'], ['st', 's3', '', 'd']], 'Handoffs: one agent whose prompt and tools change with a state variable.')}},
 26: {hero: A([
   ['u', 'Procurement staff', 0, 1, 'user'], ['ui', 'React UI', 1, 1], ['api', 'FastAPI', 2, 1, 'code'], ['qa', 'Document Q&A\n(RAG)', 3, 0, 'ai'], ['au', 'Audit agents\nrisk · tax · control', 3, 2, 'ai'], ['docs', 'Company PDFs\n(policies)', 4, 0, 'store'], ['fx', 'Frankfurter FX\nrules in code', 4, 2, 'ext']],
   [['u', 'ui'], ['ui', 'api'], ['api', 'qa'], ['api', 'au'], ['qa', 'docs', 'retrieve'], ['au', 'fx', '5% check']],
   'Meridian AI: grounded answers from company documents plus an audit team with rules in code.')},
 27: {hero: A([
   ['pdf', 'PDFs', 0, 0, 'store'], ['ch', 'Chunk\nsize + overlap', 1, 0, 'code'], ['em', 'Embed', 2, 0, 'ai'], ['vs', 'Vector store', 3, 0, 'store'],
   ['q', 'Question', 0, 1.3, 'user'], ['eq', 'Embed\n(same model)', 1, 1.3, 'ai'], ['srch', 'Nearest chunks', 2, 1.3, 'code'], ['gen', 'Prompt + chunks\n→ LLM → answer', 3, 1.3, 'ai']],
   [['pdf', 'ch'], ['ch', 'em'], ['em', 'vs'], ['q', 'eq'], ['eq', 'srch'], ['srch', 'vs', 'search', 'd'], ['srch', 'gen']],
   'RAG in two stages: index once, ask many times.', [['Index', 0, 0, 4, 1], ['Ask', 0, 1.3, 4, 1]])},
 28: {hero: A([
   ['mode', 'APP_MODE', 0, 1, 'mw'], ['l1', 'Gemini embeddings', 1.3, 0], ['l2', 'Chroma', 2.3, 0, 'store'], ['l3', 'local uploads/', 3.3, 0, 'store'],
   ['c1', 'Vertex AI embeddings', 1.3, 2, 'ai'], ['c2', 'Vertex Vector Search', 2.3, 2, 'store'], ['c3', 'Cloud Storage', 3.3, 2, 'store']],
   [['mode', 'l1', 'local'], ['mode', 'c1', 'cloud'], ['l1', 'l2'], ['l2', 'l3', '', 'd'], ['c1', 'c2'], ['c2', 'c3', '', 'd']],
   'One setting switches every RAG component between laptop and cloud.', [['Local', 1.3, 0, 3, 1], ['Cloud', 1.3, 2, 3, 1]])},
 29: {hero: A([
   ['req', 'Purchase request', 0, 1, 'user'], ['sup', 'ProcurementSupervisor', 1, 1, 'code'], ['r', 'Risk agent\nsanctions, credit', 2, 0, 'ai'], ['t', 'Tax agent\ntax, FX hedge', 2, 1, 'ai'], ['c', 'Control agent\nexpense category', 2, 2, 'ai'], ['memo', 'CFO memo\n(synthesis)', 3, 1, 'store'], ['fx', 'Frankfurter API', 3, 0, 'ext']],
   [['req', 'sup'], ['sup', 'r', '1'], ['sup', 't', '2'], ['sup', 'c', '3'], ['r', 'memo'], ['t', 'memo'], ['c', 'memo'], ['t', 'fx', 'live rate', 'd']],
   'Three narrow specialists run in turn; one LLM call writes the CFO memo.')},
 30: {hero: A([
   ['fe', 'React app\napi.ts', 0, 1, 'user'], ['main', 'main.py\nCORS · lifespan · errors', 1, 1, 'code'], ['h', '/api/health', 2, 0], ['s', '/api/status', 2, 1], ['a', '/api/audit', 2, 2], ['r', '/api/rag/*', 2, 3],
   ['sup', 'Supervisor\n(cached)', 3, 2, 'ai'], ['rag', 'RAG pipeline\nthread pool', 3, 3, 'ai'], ['log', 'JSON logs', 3, 0.5, 'store']],
   [['fe', 'main'], ['main', 'h'], ['main', 's'], ['main', 'a'], ['main', 'r'], ['a', 'sup'], ['r', 'rag'], ['main', 'log', '', 'd']],
   'The API layer only calls code that already exists; Pydantic checks every body at the door.')},
 31: {hero: A([
   ['n', 'Stage 1\nnode:20-alpine', 0, 0, 'code'], ['dist', 'frontend/dist', 1, 0, 'store'], ['p', 'Stage 2\npython:3.12-slim', 0, 1], ['img', 'Image', 2, 0.5, 'ai'], ['ctr', 'Container :8080', 3, 0.5, 'code'],
   ['gcs', 'Cloud Storage', 4, 0, 'store'], ['vx', 'Vector Search', 4, 1, 'store']],
   [['n', 'dist', 'npm run build'], ['dist', 'img', 'COPY --from'], ['p', 'img', 'pip install'], ['img', 'ctr', 'docker run'], ['ctr', 'gcs', 'files, logs'], ['ctr', 'vx', 'vectors']],
   'Two build stages, one container. Anything that must survive lives outside it.')},
 32: {hero: A([
   ['push', 'git push main', 0, 1, 'user'], ['gha', 'GitHub Actions\ndeploy.yml', 1, 1, 'code'], ['sa', 'Service account\nJSON key secret', 1, 0, 'warn'], ['sm', 'Secret Manager\nGemini key', 2, 0, 'store'],
   ['cb', 'Cloud Build', 2, 1], ['ar', 'Artifact Registry', 3, 1, 'store'], ['cr', 'Cloud Run', 4, 1, 'ai'], ['vx', 'Vector index\n(if missing)', 2, 2, 'store']],
   [['push', 'gha'], ['sa', 'gha', 'auth'], ['gha', 'sm', 'copy key'], ['gha', 'cb'], ['cb', 'ar'], ['ar', 'cr', 'deploy', 'h'], ['gha', 'vx', 'create once']],
   'Infrastructure as code: every step checks before it creates, so reruns are safe.')},
 33: {hero: A([
   ['up', 'Shipment papers\nPDF · scan · JSON', 0, 1, 'user'], ['cr', 'Code readers\ntext, xlsx, JSON', 1, 0, 'code'], ['vi', 'Vision model\nscans only', 1, 2, 'ai'], ['f', 'Filled forms', 2, 1, 'store'],
   ['dec', 'Code decides\nvalidate · group · match', 3, 1, 'code'], ['ag', 'Agent explains', 4, 0, 'ai'], ['ok', 'Person approves', 4, 2, 'user']],
   [['up', 'cr'], ['up', 'vi'], ['cr', 'f'], ['vi', 'f'], ['f', 'dec'], ['dec', 'ag'], ['dec', 'ok', 'every rupee', 'h']],
   'AI reads, code decides every rupee, a person approves.')},
 34: {hero: A([
   ['s0', 'Step 0\nenvironment', 0, 0], ['s1', 'Step 1\none agent', 1, 0, 'ai'], ['s2', 'Step 2\nkind + fingerprint', 2, 0], ['s3', 'Step 3\nread · validate\ngroup · match', 3, 0, 'code'],
   ['s4', 'Step 4\nAPI + Postgres', 3, 1], ['s5', 'Step 5\nRedis + Celery', 2, 1, 'store'], ['s6', 'Step 6\napproval agent', 1, 1, 'ai'], ['s7', 'Step 7-8\nobserve + GKE', 0, 1, 'ext']],
   [['s0', 's1'], ['s1', 's2'], ['s2', 's3'], ['s3', 's4'], ['s4', 's5'], ['s5', 's6'], ['s6', 's7']],
   'One branch per step; each step adds a part only when the last one shows a problem.')},
 35: {hero: A([
   ['f', 'Incoming file', 0, 1, 'user'], ['fp', 'SHA-256\nfingerprint', 1, 1, 'code'], ['sk', 'skipped\n(saved answer)', 1, 0, 'store'], ['ty', 'File type?', 2, 1, 'mw'],
   ['cd', 'Code reader\nJSON · xlsx · text PDF', 3, 0, 'code'], ['vs', 'Vision: copy page\n(< 40 chars/page)', 3, 2, 'ai'], ['sp', 'Split by title\n→ papers', 4, 1], ['jl', 'results.jsonl', 4, 2, 'store']],
   [['f', 'fp'], ['fp', 'sk', 'seen'], ['fp', 'ty', 'new'], ['ty', 'cd'], ['ty', 'vs'], ['cd', 'sp'], ['vs', 'sp'], ['sp', 'jl', 'one line each']],
   'Read cheaply: code first, vision only for pages with no real text.')},
 36: {hero: A([
   ['p', '11 papers', 0, 1, 'store'], ['v', 'Validate\nsums · tax · formats', 1, 1, 'code'], ['k', 'Strong keys\nPO · e-way · GST+inv', 2, 1, 'code'], ['uf', 'Union-find', 3, 1, 'mw'],
   ['sh', '2 shipments', 4, 0.5, 'store'], ['m', 'Match vs master.json\nDecimal, 2% tolerance', 4, 1.6, 'code'], ['iss', 'PO 4002\nprice mismatch', 3, 2.4, 'warn']],
   [['p', 'v'], ['v', 'k'], ['k', 'uf'], ['uf', 'sh'], ['sh', 'm'], ['m', 'iss', '', 'h']],
   'All grouping and money logic is plain code; the model only filled the forms.')},
 37: {hero: A([
   ['api', 'Upload API', 0, 1, 'user'], ['pg', 'Postgres\nstate of truth', 1, 0, 'store'], ['rq', 'Redis queue', 1, 2, 'store'], ['rw', 'read_one workers\n(pool)', 2, 2, 'code'],
   ['fb', 'finalize_batch\n(last file queues it)', 3, 2, 'code'], ['ag', 'Approval agent\nexplain, tighten only', 3, 0.8, 'ai'], ['gate', 'Role + amount gate\n403 for junior', 4, 0.8, 'mw'], ['mon', 'Flower · Grafana\nLangSmith', 2, 0.6, 'ext']],
   [['api', 'pg', 'commit first'], ['api', 'rq', 'then enqueue'], ['rq', 'rw'], ['rw', 'fb', 'last file'], ['fb', 'ag'], ['ag', 'gate'], ['rw', 'pg', '', 'd'], ['mon', 'rw', '', 'd']],
   'A crash is a timeout, not a loss: tasks are acknowledged only after they finish.')},
 38: {hero: A([
   ['tf', 'Terraform\n(state bucket)', 0, 0, 'code'], ['gha', 'GitHub Actions\nWorkload Identity', 0, 2, 'code'], ['ar', 'Artifact Registry', 1, 2, 'store'],
   ['gke', 'GKE cluster\nAPI + worker pods', 2, 1, 'ai', 1.1], ['sql', 'Cloud SQL', 3.3, 0, 'store'], ['red', 'Memorystore Redis', 3.3, 1, 'store'], ['sm', 'Secret Manager', 3.3, 2, 'store'], ['pf', 'kubectl\nport-forward', 1, 0.2, 'user']],
   [['tf', 'gke', 'creates'], ['tf', 'sql', '', 'C'], ['gha', 'ar', 'build + push'], ['ar', 'gke', 'roll out'], ['gke', 'sql'], ['gke', 'red'], ['gke', 'sm'], ['pf', 'gke', '', 'd']],
   'Terraform builds the platform once; every push rolls out a new image.')},
 39: {hero: A([
   ['s', 'START', 0, 1, 'user'], ['m', 'model node\nllm_call', 1, 1, 'ai'], ['t', 'tool node', 2, 0, 'code'], ['e', 'END', 2, 2, 'user']],
   [['s', 'm'], ['m', 't', 'tool calls?'], ['t', 'm', 'results', 'C'], ['m', 'e', 'no tool calls', 'h']],
   'The agent loop as a graph: state, nodes, and one conditional edge.')},
 40: {hero: A([
   ['s', 'START', 0, 1, 'user'], ['g', 'generate', 1, 1, 'ai'], ['gr', 'grade', 2, 1, 'code'], ['e', 'END', 3, 1, 'user'], ['st', 'State\nlog: Annotated[list, add]', 1.5, 0, 'store'], ['cfg', 'config\nrecursion_limit=10', 1.5, 2, 'mw']],
   [['s', 'g'], ['g', 'gr'], ['gr', 'g', 'retry (score < 0.8)', 'c'], ['gr', 'e', 'done'], ['st', 'g', '', 'd'], ['cfg', 'gr', '', 'd']],
   'Nodes return partial updates; a conditional edge with a path map makes the loop.')},
 41: {hero: A([
   ['s', 'START', 0, 1, 'user'], ['c', 'classify\nstructured output', 1, 1, 'ai'], ['tr', 'track_order\nagent', 2, 0, 'ai'], ['tn', 'ToolNode', 3, 0, 'code'], ['rf', 'refund_policy\nrules in code', 2, 1, 'code'], ['gr', 'general_reply\none LLM call', 2, 2, 'ai'], ['e', 'END', 3.3, 1.5, 'user']],
   [['s', 'c'], ['c', 'tr', 'track'], ['c', 'rf', 'refund'], ['c', 'gr', 'other'], ['tr', 'tn', 'tools_condition'], ['tn', 'tr', '', 'C'], ['tr', 'e'], ['rf', 'e'], ['gr', 'e']],
   'FoodieDesk: the right kind of step for each job.')},
 42: {hero: A([
   ['a', 'A', 0, 1, 'code'], ['b', 'B (slow)', 1, 0, 'ai'], ['c', 'C', 1, 2, 'ai'], ['b2', 'B2', 2, 0], ['d', 'D (join)\ndefer=True', 3, 1, 'mw']],
   [['a', 'b'], ['a', 'c'], ['b', 'b2'], ['b2', 'd'], ['c', 'd']],
   'B and C share a super-step and see the same input; the join decides how often D runs.', [['super-step 2', 1, 0, 1, 3]])},
 43: {hero: A([
   ['sp', 'split', 0, 1, 'code'], ['w1', 'count_words', 1, 0, 'ai'], ['w2', 'count_words', 1, 1, 'ai'], ['w3', 'count_words', 1, 2, 'ai'], ['ad', 'add_up\n(reducer)', 2, 1, 'code'],
   ['tri', 'decide\nreturns Command', 3, 1, 'mw'], ['ar', 'auto_refund', 4, 0.4], ['mr', 'manager_review', 4, 1.6, 'warn']],
   [['sp', 'w1', 'Send'], ['sp', 'w2', 'Send'], ['sp', 'w3', 'Send'], ['w1', 'ad'], ['w2', 'ad'], ['w3', 'ad'], ['ad', 'tri'], ['tri', 'ar', 'goto'], ['tri', 'mr', 'goto']],
   'Send maps one worker per input at runtime; Command updates state and routes in one step.')},
};
