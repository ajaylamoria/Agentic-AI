window.G = window.G || {mods: [], classes: [], glossary: []};
G.mods.push(
  {id: 'm4', name: 'Model Context Protocol', blurb: 'Why MCP exists, host, client and server, primitives, lifecycle, JSON-RPC, transports, building, deploying and writing clients.'},
  {id: 'm5', name: 'LangChain with MCP and multi-agent', blurb: 'The LangChain MCP adapter, metadata and auth, then subagents, handoffs, skills and routers.'},
);

G.classes.push(
/* ---------------- Class 16 ---------------- */
{n: 16, mod: 'm4', date: 'Sun 23 Aug 2026', title: 'Why MCP exists: host, client, server and a first server', short: 'Why MCP exists',
 folder: 'modules/04-mcp',
 key: 'Function calling gave the brain hands, but every team wrapping every API created an N-by-M maintenance problem. MCP is a shared protocol: the provider maintains one server, any host connects through a client.',
 topics: [
  {h: 'From black box to hands', flow: {steps: ['ChatGPT: just a brain', 'Function calling', 'Every team wraps every API', 'MCP: one shared protocol'], hl: ['Every team wraps every API', 'MCP: one shared protocol']},
   p: ['ChatGPT (Nov 2022) could write a leave email but not send it. Function calling (2023) let a model name a function and arguments. At company scale this broke down: many assistants, each with dozens of tools, each with its own auth, formats and breakage when an API changes. Anthropic\'s answer was a protocol, not another wrapper, the way HTTP is for the web.',
    '"MCP is not about giving our LLM more intelligence. It is about giving it the ability to see more." That is the "context" in Model Context Protocol.']},
  {h: 'Before vs after', table: {head: ['', 'Before MCP', 'With MCP'], rows: [
    ['Maintenance', 'Every team maintains its own wrapper', 'The server owner maintains it once'],
    ['API changes', 'Every integrator updates code', 'The server absorbs it'],
    ['Integrations', 'About N apps × M tools', 'About N + M'],
    ['Auth', 'Per tool, owned by you', 'Still needed, centralised at the server']]}},
  {h: 'Host, client, server', p: ['The <b>host</b> is the app a person uses (Claude Desktop, VS Code, Cursor, a LangChain app). It never talks to a server directly: it starts one <b>client</b> per server, each with a dedicated 1:1 connection. Analogy: phone is the host, the network is the server, the SIM is the client.',
    'Why one client per server? Isolation, parallelism and separate auth: killing one server (Ctrl+C) leaves the others untouched.'],
   flow: {steps: ['Person', 'Host', 'Client', 'Server'], hl: ['Client']}},
  {h: 'Three primitives', table: {head: ['Primitive', 'Is', 'Example'], rows: [
    ['Tools', 'Something that does', 'send_email, create_issue'],
    ['Resources', 'Something to read (no side effects)', 'A schema, a style guide'],
    ['Prompts', 'A form to fill in', 'A structured escalation template']]},
   p2: ['About 99% of real servers are mostly tools wrapped around APIs that already existed.']},
  {h: 'A first FastMCP server', code: `from fastmcp import FastMCP

mcp = FastMCP("Warm-Up Server")

@mcp.tool
def greet(name: str) -> str:
    """Greet someone by name."""
    return f"Hello, {name}! Welcome to MCP."

@mcp.tool
def add(a: int, b: int) -> int:
    """Add two numbers together."""
    return a + b

if __name__ == "__main__":
    mcp.run()          # STDIO by default`,
   p2: ['<code>uv run fastmcp dev server.py</code> opens MCP Inspector, which acts as host and client so you can call tools by hand. The same server works in VS Code and Claude Desktop with no changes.']},
 ],
 got: ['Every connected server\'s full tool list is sent on the first message, so many servers inflate token use.', 'MCP is not RAG: RAG injects retrieved text; MCP lets a model call actions on external systems.', 'MCP is a free, open specification, not a paid Anthropic product.'],
 quiz: [
  ['How many clients does a host connected to five servers run?', 'Five, one per server.'],
  ['What transport protocol language do client and server speak?', 'JSON-RPC 2.0, not plain REST.'],
  ['Name the three primitives.', 'Tools, resources and prompts.'],
 ]},

/* ---------------- Class 17 ---------------- */
{n: 17, mod: 'm4', date: 'Sat 5 Sep 2026', title: 'MCP primitives, lifecycle and JSON-RPC', short: 'Primitives, lifecycle, JSON-RPC',
 folder: 'modules/04-mcp',
 key: 'Each primitive has list and use operations. Every connection goes through initialization, operation and shutdown. Messages are JSON-RPC 2.0, and the handshake is initialize, response, then an initialized notification with version agreement.',
 topics: [
  {h: 'Primitive operations', table: {head: ['Primitive', 'Discover', 'Use', 'Who triggers it'], rows: [
    ['Tools', '<code>tools/list</code>', '<code>tools/call</code>', 'The model, mid-conversation'],
    ['Resources', '<code>resources/list</code>', '<code>resources/read</code>', 'Usually the host, to inject context'],
    ['Prompts', '<code>prompts/list</code>', '<code>prompts/get</code>', 'The user or host, before the chat']]},
   p2: ['Resources and prompts are optional; the GitHub server ships tools only. A resource is near-static reference data (a README, a schema), not a knowledge base, so it is not RAG.']},
  {h: 'Adding a resource and a prompt', p: ['Going from tools-only to all three primitives is two more decorators on the same server.'],
   code: `@mcp.resource("file://server-notes")
def server_notes() -> str:
    """Read-only notes every client can fetch."""
    return "Valid tags: quick, vegetarian, dessert"

@mcp.prompt
def structured_escalation(issue: str, tried: str, sentiment: str, next_step: str) -> str:
    """A template that forces a structured escalation note."""
    return f"Issue: {issue}\\nTried: {tried}\\nSentiment: {sentiment}\\nNext: {next_step}"`},
  {h: 'The lifecycle', flow: {steps: ['Initialization', 'Operation', 'Shutdown'], hl: ['Initialization']},
   p: ['Every connection passes through these three phases in order. In class, real Claude Desktop logs and the lifecycle simulator showed each message.']},
  {h: 'JSON-RPC 2.0', p: ['Lightweight, transport-agnostic and two-way: either side may start a request. A request has an <code>id</code>; the response echoes it so replies match requests. A <b>notification</b> has no id and expects no reply.'],
   code: `{"jsonrpc": "2.0", "id": 1, "method": "tools/call",
 "params": {"name": "add", "arguments": {"a": 2, "b": 3}}}

{"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": "5"}]}}

{"jsonrpc": "2.0", "method": "notifications/initialized"}   // no id`, lang: 'json'},
  {h: 'Handshake and version negotiation', flow: {steps: ['initialize (client)', 'initialize result (server)', 'initialized notification'], hl: ['initialized notification']},
   p: ['The client sends only the latest protocol version it supports. The server agrees or counter-offers one version; if they still disagree, they disconnect.']},
 ],
 got: ['A client is not shared between servers, even for one user.', 'Resources are not a retrieval system; use RAG for large knowledge.', 'Without MCP: N × M integrations. With MCP: about N + M.'],
 quiz: [
  ['What distinguishes a JSON-RPC notification?', 'It has no id and gets no response.'],
  ['What are the three handshake steps?', 'initialize request, initialize response, initialized notification.'],
  ['Who usually triggers a resource read?', 'The host application, to add context, rather than the model.'],
 ]},

/* ---------------- Class 18 ---------------- */
{n: 18, mod: 'm4', date: 'Sun 6 Sep 2026', title: 'Capability negotiation, the operation phase and a no-code news agent', short: 'Capabilities and operation',
 folder: 'modules/04-mcp',
 key: 'During initialization each side declares what it supports. Then discovery (tools/list) and execution (tools/call) do the work. Everything a tool returns reaches the model provider, so protect sensitive data yourself.',
 topics: [
  {h: 'Capability negotiation', p: ['Each side lists what it can do: an honest menu, nothing ordered yet. A server might declare tools, resources and prompts; a client might declare elicitation.',
    '<b>Elicitation</b>: the server asks the user for missing input through the client mid-call. It proves MCP traffic goes both ways. It is not the same as human-in-the-loop approval.']},
  {h: 'Operation: discover, then call', flow: {steps: ['tools/list (discovery)', 'model picks a tool', 'tools/call', 'result to host', 'result to model'], hl: ['tools/list (discovery)', 'tools/call']},
   p: ['Discovery runs right after the handshake, automatically, using no LLM tokens. It returns each tool\'s name, description and input schema. Capability negotiation only said "tools exist"; discovery says which.',
    'A good description decides whether the model picks the tool. A tool error comes back as a result flagged as an error, not a crash.']},
  {h: 'Data privacy', p: ['Whatever a tool returns goes to the host and then to the model provider. Lock sensitive data at the application level, or filter it in code or middleware. Per-user tool restrictions are ordinary software engineering, not an MCP feature.']},
  {h: 'Seeing the wire with MCPJam', p: ['MCPJam showed the full trace for a two-tool time server: initialize, tools/list, tools/call, including the fallback to the legacy protocol version. Most servers still use the older handshake, so a real client must support both.']},
  {h: 'A no-code AI news updater', p: ['Built only from Claude connectors: Tavily for search, Gmail to send, Google Calendar, Apple Notes, then Alpha Vantage for stocks plus scheduling. The model decides which tool to call; tools only move data. Summaries are written by the model, not by the search tool.'],
   tip: 'Plan an automation by mapping the manual process first, marking where a brain is needed and which apps are needed, before opening any tool.'},
 ],
 got: ['Negotiation ≠ discovery: one says a category exists, the other returns the actual tools.', 'The handshake and discovery cost no LLM tokens; sending the tool list to the model does.', 'You cannot build a server inside Claude; you connect one hosted elsewhere.'],
 quiz: [
  ['Why call tools/list if capabilities already said "tools"?', 'Capabilities only say the category exists; tools/list returns names, descriptions and schemas.'],
  ['Is elicitation the same as human-in-the-loop?', 'No. Elicitation is the server asking the user for missing input through the client.'],
 ]},

/* ---------------- Class 19 ---------------- */
{n: 19, mod: 'm4', date: 'Sat 12 Sep 2026', title: 'Shutdown, transports and a first FastMCP RecipeBox', short: 'Transports and RecipeBox',
 folder: 'modules/04-mcp/MCP-Precoded',
 key: 'JSON-RPC is the language; the transport is the wire. STDIO runs a local sub-process; Streamable HTTP serves POSTs on /mcp. Shutdown depends only on the transport. FastMCP replaces the low-level SDK\'s hand-written schema and dispatch with decorators.',
 topics: [
  {h: 'STDIO vs Streamable HTTP', table: {head: ['', 'STDIO', 'Streamable HTTP'], rows: [
    ['How', 'Client starts the server as a sub-process; they share stdin/stdout', 'POST requests to one endpoint, normally /mcp'],
    ['Where', 'Same machine only', 'Anywhere on the network'],
    ['Strengths', 'Fast, simple, private', 'Many clients, hosted, shareable'],
    ['Shutdown', 'Close input, SIGTERM, then kill as a last resort. No JSON-RPC message', 'Close the HTTP connection; client should try to reconnect']]},
   p2: ['Choose by the job: local files suit STDIO; anything web-hosted Claude must reach needs HTTP. The older HTTP+SSE transport is deprecated.']},
  {h: 'Low-level SDK vs FastMCP', table: {head: ['', 'Low-level <code>mcp</code>', '<code>fastmcp</code>'], rows: [
    ['Lines of code', '72', '31'],
    ['JSON Schema', 'Hand-written', 'From type hints'],
    ['Dispatch', 'Manual if/elif', 'From function names'],
    ['Transport', 'Explicit stdio_server()', 'Inside mcp.run()']]},
   p2: ['FastMCP sits on the official SDK, like Keras on TensorFlow. FastMCP and FastAPI are separate projects.']},
  {h: 'RecipeBox with a resource and a prompt', code: `mcp = FastMCP("RecipeBox")

@mcp.tool
def search_recipes(tag: str) -> list[str]:
    """Find recipes with a tag. Valid tags are listed in recipe://tags."""
    return [r["name"] for r in RECIPES if tag in r["tags"]]

@mcp.resource("recipe://tags")
def valid_tags() -> list[str]:
    """Every tag search_recipes accepts."""
    return sorted({t for r in RECIPES for t in r["tags"]})

@mcp.prompt
def search_for_quick_recipes(max_minutes: int) -> str:
    return f"Find recipes I can cook in under {max_minutes} minutes."`,
   p2: ['A resource listing valid tags teaches the model which values the tool accepts. MCP Inspector shows the real protocol calls regardless of which library built the server.']},
 ],
 got: ['WebSockets are not one of the transports used.', 'Inspector "protocol" messages are not logs; logging is a separate server capability.', 'In Inspector you call tools by hand; with Claude, the model chooses.'],
 quiz: [
  ['How does a STDIO connection shut down?', 'The client closes input, sends a terminate signal and kills the process if needed. No JSON-RPC shutdown message.'],
  ['What endpoint does Streamable HTTP usually use?', '/mcp, with POST requests.'],
 ]},

/* ---------------- Class 20 ---------------- */
{n: 20, mod: 'm4', date: 'Sun 13 Sep 2026', title: 'Connecting servers to hosts, and the Time Tracker project', short: 'Hosts and Time Tracker',
 folder: 'modules/04-mcp/timetrack-project',
 key: 'Hosted servers are added as connectors; local ones go in the host\'s config file as the command that starts them. Real MCP servers sit on top of an existing app: TimeTrack serves a website and an MCP endpoint from one FastAPI app sharing one SQLite database.',
 topics: [
  {h: 'Two ways to add a server', p: ['<b>Connectors</b> for hosted URLs. <b>Config file</b> (<code>claude_desktop_config.json</code>, VS Code <code>mcp.json</code>) for local servers: the entry is just the command the host runs. Use the full path from <code>which uv</code>, not a bare <code>uv</code>, or the host may not find it.'],
   code: `{
  "mcpServers": {
    "recipebox": {
      "command": "/Users/you/.local/bin/uv",
      "args": ["--directory", "/path/to/project", "run", "server.py"]
    }
  }
}`, lang: 'json'},
  {h: 'The server never decides', p: ['There is no AI on the server. The client sends <code>tools/call</code>; the model on the client side chose the tool. Approval prompts and HITL checks belong to the host or client too.',
    'Third-party servers such as Gmail or Tavily often run locally via <code>npx</code> or Docker and still call remote APIs inside their tools.']},
  {h: 'TimeTrack: one app, two interfaces', p: ['A timesheet app with <code>database.py</code> (SQLite), a FastAPI backend with Swagger and an HTML front end. MCP is added on top, so the browser and Claude read and write the same data, and if the API changes the MCP layer keeps working for every client.'],
   table: {head: ['Primitive', 'Name', 'Does'], rows: [
    ['Tool', 'log_time', 'Logs an entry; appears on the site immediately'],
    ['Tool', 'get_timesheet', 'One employee\'s entries, optional date range'],
    ['Tool', 'get_project_summary', 'Hours per project per employee (GROUP BY)'],
    ['Tool', 'list_projects', 'Projects with logged time'],
    ['Resource', 'timesheet://projects', 'Known project names'],
    ['Prompt', 'generate_weekly_report', 'Structures a weekly report request']]}},
  {h: 'Mounting MCP inside FastAPI', code: `mcp_app = mcp.http_app(path="/")            # NOT "/mcp" - the mount adds it
app = FastAPI(lifespan=mcp_app.lifespan)    # must be set at construction
app.mount("/mcp", mcp_app)`,
   tip: '<code>FastMCP.from_fastapi(app)</code> turns every route into a tool in four lines, but gives no prompts, resources or good descriptions. Hand-written tools give control and can combine several APIs in one tool.'},
 ],
 got: ['Setting both <code>path="/mcp"</code> and mounting at <code>/mcp</code> gives <code>/mcp/mcp</code>.', 'Forgetting <code>lifespan=mcp_app.lifespan</code> means the session manager never starts, silently.', 'Local servers do not appear in the connectors list.'],
 quiz: [
  ['Why use the full path to uv in the host config?', 'The host may not have your shell PATH, so a bare "uv" is not found.'],
  ['Why add MCP to an app that already has a UI?', 'So AI assistants can use it too, and API changes are absorbed once in the MCP layer.'],
 ]},

/* ---------------- Class 21 ---------------- */
{n: 21, mod: 'm4', date: 'Sat 19 Sep 2026', title: 'Deploying the TimeTrack MCP server: Horizon and Vercel', short: 'Deploying an MCP server',
 folder: 'modules/04-mcp/timetrack-project',
 key: 'A local server goes online: call the endpoint by hand with curl, push a clean repo, deploy on Prefect Horizon and on Vercel, connect it to Claude. And a reminder: the model never calls a tool; the client does.',
 topics: [
  {h: 'Two ways to run it', p: ['<code>uv run fastmcp run main.py</code> starts only the MCP server. <code>uv run uvicorn main:app</code> starts the whole FastAPI app with MCP mounted at /mcp.']},
  {h: 'Talking to /mcp by hand', p: ['A browser cannot use an MCP endpoint. You POST JSON-RPC: first <code>initialize</code>, which returns an <code>Mcp-Session-Id</code> header, then calls such as <code>tools/list</code> with that id.'],
   code: `curl -i -X POST http://localhost:8000/mcp/ \\
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1"}}}'

curl -X POST http://localhost:8000/mcp/ -H "Mcp-Session-Id: <id from above>" ... \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'`, lang: 'bash'},
  {h: 'Deploying', flow: {steps: ['Clean repo', 'Push to GitHub', 'Connect host', 'Live /mcp URL', 'Add to Claude'], hl: ['Live /mcp URL']},
   p: ['Push only <code>main.py</code>, <code>database.py</code>, <code>pyproject.toml</code> and <code>uv.lock</code>; keep the DB and venv out with <code>.gitignore</code>. <b>Horizon</b> hosts the MCP piece and requires sign-in on the free plan. <b>Vercel</b> hosts the whole app; turn off deployment protection for open access.',
    'Each deployment re-runs DB init and creates a fresh SQLite file, so data resets. A separate hosted database fixes that.']},
  {h: 'Why build your own client', p: ['The model never calls a tool. The client lists tools, sends them to the model with the message, runs whatever the model asks for, and loops. That is harness engineering. A server does not even need an API underneath; the calculator server has none.'],
   tip: 'Use a plain API for fixed steps that run on every transaction. MCP helps when an AI must discover a wide set of tools.'},
 ],
 got: ['Data on a serverless deploy is ephemeral; use an external database.', 'STDIO servers serve one local client; shared enterprise servers use HTTP.'],
 quiz: [
  ['What does the initialize call return that later calls need?', 'A session id in the Mcp-Session-Id header (legacy protocol).'],
  ['Why did data reset after redeploying?', 'Each deployment creates a fresh SQLite file.'],
 ]},

/* ---------------- Class 22 ---------------- */
{n: 22, mod: 'm4', date: 'Sun 20 Sep 2026', title: 'Legacy vs modern MCP, and building MCP clients', short: 'Modern MCP and clients',
 folder: 'modules/04-mcp',
 key: 'The 28 July 2026 spec drops the handshake and session id: every request carries its own context, so any server instance can answer. Clients do five things: create, handshake, call, use, close. Sampling is gone; elicitation, ping, timeout and progress remain.',
 topics: [
  {h: 'Legacy vs modern', table: {head: ['', 'Legacy', 'Modern (28 Jul 2026)'], rows: [
    ['Start', 'initialize handshake', 'No handshake'],
    ['State', 'Mcp-Session-Id ties you to one server', 'Each request carries its own context'],
    ['Scaling', 'Sticky sessions', 'Any instance can answer']]},
   p2: ['Everything built so far still runs. The modern spec is opt-in, and most servers will stay legacy for months.']},
  {h: 'A FastMCP client', p: ['Every client: create, handshake, call tools, use the response, close. <code>async with</code> handles cleanup. In-memory transport connects directly to a server object in the same process, handy for tests.'],
   code: `import asyncio
from fastmcp import Client

async def main():
    async with Client("http://localhost:8000/mcp/") as client:   # handshake on enter
        tools = await client.list_tools()
        result = await client.call_tool("get_timesheet", {"employee": "Priya"})
        print(result)
                                                               # closed on exit
asyncio.run(main())`},
  {h: 'An agent loop on top', flow: {steps: ['client.list_tools()', 'send tools + message to model', 'model asks for a tool', 'client.call_tool()', 'result back to model', 'repeat until no tool asked'], hl: ['client.call_tool()']},
   p: ['Drawn on the whiteboard with the Anthropic SDK: the model only asks; the client executes. LangChain\'s MCP adapter, CrewAI and AutoGen build this client for you.']},
  {h: 'Advanced client features', table: {head: ['Feature', 'Status'], rows: [
    ['Sampling (server asks client\'s LLM)', 'Deprecated, removed from FastMCP; call an LLM provider directly in the tool'],
    ['Elicitation', 'Works; needs <code>mode="legacy"</code> on the client'],
    ['Ping', 'Works; legacy mode'],
    ['Timeout and cancellation', 'Works'],
    ['Progress notifications', 'Works']]},
   tip: 'A server can only ask the user something while it is handling a request the client already sent.'},
 ],
 got: ['Do not rewrite working servers for the modern spec yet; nothing forces it.', 'If two tools look similar (Gmail vs Outlook), a good model asks back; if no tool fits, it cannot do the task.'],
 quiz: [
  ['Why does the modern spec scale more easily?', 'No session: each request carries its context, so any instance can serve it.'],
  ['What replaces sampling?', 'The tool calls an LLM provider directly with its own key.'],
 ]},

/* ---------------- Class 23 ---------------- */
{n: 23, mod: 'm5', date: 'Sun 27 Sep 2026', title: 'The LangChain MCP adapter, and why multi-agent', short: 'MCP adapter and why multi-agent',
 folder: 'modules/05-langchain-mcp-and-multi-agent/2026-09-27-langchain-mcp-client',
 key: 'To an agent, MCP is just a source of tools; the loop does not change. The adapter translates MCP tools and results into LangChain form. Then: one agent bloats its context, sub-agents isolate it, and six multi-agent patterns.',
 topics: [
  {h: 'The adapter is a translator', p: ['It wraps the FastMCP client so tools, results and errors come back as LangChain objects. Use <code>adapter.list_tools()</code>, not <code>client.list_tools()</code>, when tools must work inside an agent. Needs LangChain 1.4.0 or newer.',
    'A <b>client group</b> keeps each server on its own connection, so legacy and modern servers and different credentials coexist. In a deployed app, authorise per user; never store one person\'s token for everyone. Elicitation becomes a LangGraph interrupt.']},
  {h: 'Context bloat vs sub-agents', p: ['In the Agent Flow visualiser on Claude Code, one agent reading a codebase hit 178K tokens. With a sub-agent, the sub-agent spent its own tokens reading and returned only a summary: the main agent stayed at 11K. Like reading an intern\'s summary instead of every file.',
    'Why not just compress the main chat? If 170K of 178K is code, the summary is mostly code and crowds out the conversation.'],
   flow: {steps: ['Main agent', 'delegates to sub-agent', 'sub-agent reads 170K', 'returns short summary', 'main stays small'], hl: ['returns short summary']}},
  {h: 'Six patterns', table: {head: ['Pattern', 'Shape'], rows: [
    ['Chain', 'A → B → C; each needs the previous output'],
    ['Parallel', 'Independent workers at once, then merge'],
    ['Router', 'Classify and hand off; the router does not get it back'],
    ['Reactive', 'Agents triggered by events'],
    ['Hierarchical', 'Orchestrator delegates and uses sub-agent results'],
    ['Planner-executor', 'One plans, others carry out the steps']]},
   p2: ['Routing quality depends on each agent\'s name and description, exactly like tool selection.']},
 ],
 got: ['A router sends the request on and does not receive it back; a hierarchical orchestrator does.', 'There is no best pattern; pick by whether work is independent or sequential.'],
 quiz: [
  ['How did tokens drop from 178K to 11K?', 'A sub-agent spent its own tokens reading code and returned only a summary.'],
  ['Router vs hierarchical?', 'Router hands off and does not get the result; hierarchical receives sub-agent results and uses them.'],
 ]},

/* ---------------- Class 24 ---------------- */
{n: 24, mod: 'm5', date: 'Sat 3 Oct 2026', title: 'MCP in LangChain: adapter, metadata, servers and auth', short: 'MCP in LangChain, hands-on',
 folder: 'modules/05-langchain-mcp-and-multi-agent/2026-10-03-mcp-in-langchain',
 key: 'Hands-on with the beta langchain.mcp adapter: call tools directly before giving them to an agent, read content vs artifact, tell tool errors from transport errors, drive HITL from tool annotations, and authenticate per server and per user.',
 topics: [
  {h: 'Test the tool before the agent', p: ['Call an MCP tool directly first so you know it works before the model is involved. The adapter turns MCP results into ToolMessages with content blocks, because an agent cannot read raw MCP replies. LangChain has moved from <code>langchain-mcp-adapters</code> to the beta <code>langchain.mcp</code>.']},
  {h: 'content vs artifact', p: ['<code>message.content</code> is what the model sees. <code>message.artifact</code> holds the exact structured data for your code, so you can trim large JSON in content and save tokens while keeping the full data.']},
  {h: 'Two kinds of errors', table: {head: ['Failure', 'How it arrives'], rows: [
    ['Tool ran and failed', 'A ToolMessage with <code>status="error"</code>; the model can react'],
    ['Transport or session failed', 'A raised exception; your code must catch it']]}},
  {h: 'Annotations drive HITL', p: ['Servers can mark tools with hints such as <code>destructive_hint</code>. These show up in tool metadata, so you can require approval for every destructive tool without hard-coding names.'],
   p2: ['The adapter puts the server\'s annotations under <code>tool.metadata["mcp"]["tool"]["annotations"]</code>, in snake_case.']},
  {h: 'Several servers, and auth', p: ['Use an MCP config for several servers by default; use a client group when servers need different protocol modes or auth. A shared service can use one bearer token; a personal service such as Gmail needs each user to authenticate (OAuth). The demo: one agent using Context7, TimeTrack and CineBot together.'],
   tip: 'Elicitation is the server asking a question mid-call. An agent asking the user for a missing argument is not elicitation.'},
 ],
 got: ['The friendly sentence around a tool result is written by the LLM, not returned by the server.', 'If a third-party server changes its output, your code must change too; print tools and metadata in development.'],
 quiz: [
  ['A tool raises inside the server. What does the agent receive?', 'A ToolMessage with status error.'],
  ['When would you use a client group over one MCP config?', 'When servers need different protocol modes or different authentication.'],
 ]},

/* ---------------- Class 25 ---------------- */
{n: 25, mod: 'm5', date: 'Sun 4 Oct 2026', title: 'Multi-agent patterns in LangChain v1', short: 'Multi-agent patterns',
 folder: 'modules/05-langchain-mcp-and-multi-agent/2026-10-04-multi-agent-patterns',
 key: 'Start with one agent; split only for context, team ownership or parallel work. LangChain\'s five patterns are subagents, handoffs, skills, router and custom workflow, each with different call counts and who talks to the user.',
 topics: [
  {h: 'Subagents', p: ['A full agent wrapped in a tool. Its answer always returns to the supervisor; the user never talks to it directly. Context is isolated.'],
   code: `@tool
def booking_specialist(request: str) -> str:
    """Handles all ticket booking and cancellation requests."""
    result = booking_agent.invoke({"messages": [("user", request)]})
    return result["messages"][-1].content

supervisor = create_agent(model, tools=[booking_specialist, showtimes_specialist],
                          system_prompt="Delegate booking questions to booking_specialist.")`},
  {h: 'Handoffs', p: ['One agent whose system prompt, tools and optionally model change with a state variable, so the current specialist answers the user directly. Tools update the step with <code>Command</code>; a checkpointer keeps it across turns; middleware sends only the current step\'s tools. The warranty support demo has three steps.'],
   code: `@tool
def record_warranty_status(status: str, runtime: ToolRuntime) -> Command:
    """Save warranty status and move to the next step."""
    return Command(update={"warranty_status": status, "current_step": "issue_classifier",
                           "messages": [ToolMessage("Saved", tool_call_id=runtime.tool_call_id)]})`},
  {h: 'Skills and router', p: ['A <b>skill</b> is a prompt loaded on demand. The model must see skill names and descriptions to choose one, so a middleware that injects that list scales better than editing a tool description.',
    'A <b>router</b> is a classification function, not an agent. It fans out to specialists and a synthesise step merges answers. Three agents alone are not multi-agent until a workflow connects them.']},
  {h: 'Comparing them', table: {head: ['Pattern', 'Calls (buy coffee)', 'Who answers the user'], rows: [
    ['Subagents', '4', 'Supervisor'],
    ['Handoffs', '3', 'The active specialist'],
    ['Skills', '3', 'The single agent'],
    ['Router', '3', 'Synthesis step']]},
   p2: ['Concepts carry across frameworks (CrewAI crews, AutoGen teams), but LangChain and LangGraph give lower-level control over cost and observability. A2A is a protocol between different frameworks; inside one system, call the agent as a tool.']},
 ],
 got: ['Handoff does not isolate context like subagents do; its point is removing the middleman.', '<code>NotRequired</code> marks custom state keys that are filled in later.'],
 quiz: [
  ['If you want the specialist itself to reply to the user, subagent or handoff?', 'Handoff. A subagent\'s answer always goes back through the supervisor.'],
  ['Is a router an agent?', 'No, it is a classification function that dispatches to agents.'],
 ]},
);
