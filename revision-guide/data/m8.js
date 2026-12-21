window.G = window.G || {mods: [], classes: [], glossary: []};
G.mods.push({id: 'm8', name: 'LangGraph', blurb: 'State, nodes and edges; create_agent as a graph; super-steps, reducers and joins; Send, Command, runtime context and workflow patterns; checkpointers, the store and streaming.'});

G.classes.push(
/* ---------------- Class 39 ---------------- */
{n: 39, mod: 'm8', date: 'Sun 29 Nov 2026', title: 'Closing CrossExam, starting LangGraph', short: 'Closing CrossExam, LangGraph intro',
 folder: 'modules/08-langgraph/2026-11-29-first-class',
 key: 'A deployed system is not a delivered one: research, communication, presentation and handling decide whether it is used. Then LangGraph: the low-level framework under create_agent, built from state, nodes and edges.',
 topics: [
  {h: 'Closing a project well', p: ['Deleting the whole GCP project is the cleanest teardown; disable the GitHub deploy workflow separately. Cloud SQL, Memorystore, Cloud NAT and running pods bill even when idle, so a cost estimate is cloud bill plus model API cost.',
    'Report both the good and the bad evaluation run, and sort every claim as measured, assumed or open. KEDA adds event-based autoscaling, but native HPA also scales on GKE.']},
  {h: 'Where LangGraph sits', p: ['LangGraph is the foundation; <code>create_agent</code> and Deep Agents are built on it; LangSmith traces all of them. Use LangGraph when you need explicit control over state and flow; use LangChain when you just need a model or agent integrated.'],
   table: {head: ['', 'Workflow', 'Agent'], rows: [['Path', 'Fixed by you', 'Chosen by the model at runtime'], ['Predictability', 'High', 'Lower'], ['Good for', 'Known steps', 'Open-ended tasks']]}},
  {h: 'State, nodes, edges', p: ['<b>State</b> is the shared record. <b>Nodes</b> are functions that return partial updates. <b>Edges</b> say what runs next. You build, compile, then invoke.'],
   code: `from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    question: str
    answer: str

def think(state: State) -> dict:
    return {"answer": f"You asked: {state['question']}"}   # partial update

g = StateGraph(State)
g.add_node("think", think)
g.add_edge(START, "think")
g.add_edge("think", END)
app = g.compile()
app.invoke({"question": "What is LangGraph?"})`},
  {h: 'The agent loop as a graph', flow: {steps: ['START', 'model', 'tool calls?', 'tools', 'back to model', 'END when no tools'], hl: ['tool calls?'], cap: 'A conditional edge from the model to the tool node turns a straight line into the agent loop.'},
   p: ['A reducer on a key decides whether updates append or overwrite; for messages they append.']},
 ],
 got: ['A model change after deployment needs testing against ground truth for quality, cost and time.', 'A plain VM does not autoscale; Cloud Run suits simple autoscaling; Kubernetes gives full control.'],
 quiz: [
  ['What are the three parts of a LangGraph graph?', 'State, nodes and edges.'],
  ['When choose LangGraph over LangChain?', 'When you need explicit control over the flow and state, not just an integrated agent.'],
 ]},

/* ---------------- Class 40 ---------------- */
{n: 40, mod: 'm8', date: 'Sat 5 Dec 2026', title: 'LangGraph building blocks: state, nodes and edges', short: 'Graph building blocks',
 folder: 'modules/08-langgraph/LangGraph-Notebooks',
 key: 'A node gets the whole state and returns only what changed; without a reducer the last write wins. Compile before you run. Conditional edges with path maps branch and loop; the recursion limit stops runaway loops; config and runtime context reach nodes without entering state.',
 topics: [
  {h: 'Nodes return partial updates', p: ['A node receives the whole state and returns a dict of only the keys it changed. Without a reducer, the last write to a key wins. A node never connected by an edge simply never runs.']},
  {h: 'Compile, invoke, stream', p: ['<code>compile()</code> checks the graph (missing nodes, missing START edge) before it can run. <code>add_sequence</code> chains several nodes at once. In stream v2, each chunk carries a <code>type</code> and a namespace <code>ns</code> (which matters with subgraphs).'],
   code: `g.add_sequence([fetch, clean, summarise])
g.add_edge(START, "fetch")
app = g.compile()

for chunk in app.stream({"text": raw}, stream_mode="updates"):
    print(chunk)`},
  {h: 'Reducers', p: ['Annotate a key with a reducer to merge updates instead of replacing. <code>operator.add</code> appends lists.'],
   code: `from typing import Annotated
import operator

class State(TypedDict):
    log: Annotated[list[str], operator.add]   # appended, not overwritten
    count: int                                # last write wins`},
  {h: 'Conditional edges, loops and limits', p: ['A routing function is edge logic, not a node. A path map translates its return value into node names. Pointing a conditional edge back to the same node makes a loop; the recursion limit stops it.'],
   code: `def route(state) -> str:
    return "retry" if state["score"] < 0.8 else "done"

g.add_conditional_edges("grade", route, {"retry": "generate", "done": END})
app.invoke(inputs, config={"recursion_limit": 10})`},
  {h: 'Config and runtime context', p: ['Config (thread id, tags, recursion limit) and runtime context (for example a customer name) are passed to nodes without going into state. <code>create_agent</code> builds exactly this kind of graph.']},
 ],
 got: ['Forgetting <code>compile()</code>.', 'Two routes can merge at one node; there is still a single shared state.'],
 quiz: [
  ['What does a node return?', 'A dict of only the state keys it changed.'],
  ['What stops an infinite loop in a graph?', 'The recursion limit in config.'],
  ['Is a routing function a node?', 'No, it is edge logic used by add_conditional_edges.'],
 ]},

/* ---------------- Class 41 ---------------- */
{n: 41, mod: 'm8', date: 'Sun 6 Dec 2026', title: 'LangGraph foundations: help desk graph and tracing', short: 'Help desk graph and tracing',
 folder: 'modules/08-langgraph/LangGraph-Notebooks',
 key: 'create_agent returns a compiled LangGraph graph, and middleware only adds nodes and edges. A FoodieDesk help desk routes each message with structured output to an agent, a rules node or a plain LLM reply, then is traced, profiled and run in Studio.',
 topics: [
  {h: 'create_agent is a graph', p: ['Rebuilding the loop by hand (model node, tool node, conditional edge out of the model, fixed edge back) gives the same graph <code>create_agent</code> returns. Calling <code>show_graph</code> on an agent with middleware shows the extra nodes and edges the middleware adds.'],
   code: `from langgraph.prebuilt import ToolNode, tools_condition

g = StateGraph(MessagesState)
g.add_node("model", lambda s: {"messages": [llm_with_tools.invoke(s["messages"])]})
g.add_node("tools", ToolNode(tools))
g.add_edge(START, "model")
g.add_conditional_edges("model", tools_condition)   # -> "tools" or END
g.add_edge("tools", "model")
agent = g.compile()`},
  {h: 'The right step for each job', flow: {steps: ['Router (structured output)', 'Tracking agent + tools', 'Refund rules in code', 'Plain LLM reply'], hl: ['Router (structured output)']},
   p: ['Live data: an agent with tools. Rules that must be identical every time: plain code. Simple questions: one LLM call. A node is just a function, so test the router, tools and each branch alone before wiring.',
    '<code>MessagesState</code> already holds messages with the <code>add_messages</code> reducer; extend it by inheritance for your own fields.']},
  {h: 'Tracing and latency', p: ['Fewer LLM calls make an app faster and cheaper. Trace first, find the slow step, then fix it. P50 is the median; P99 is the time 99 of 100 requests beat.']},
  {h: 'Running it locally', p: ['<code>langgraph dev</code> serves the graph as an API on <code>localhost:2024</code>; LangGraph Studio and Agent Chat UI both connect to it.']},
 ],
 got: ['A response format is sent to the model as part of the request; it is not enforced by your own code.', 'A graph with no model call works, but plain Python is often simpler.'],
 quiz: [
  ['What does middleware do to an agent\'s graph?', 'Adds nodes and edges; show_graph reveals them.'],
  ['What is P99 latency?', 'The time that 99 out of 100 requests finish within.'],
 ]},

/* ---------------- Class 42 ---------------- */
{n: 42, mod: 'm8', date: 'Sat 12 Dec 2026', title: 'LangGraph control flow: super-steps, reducers and joins', short: 'Super-steps and joins',
 folder: 'modules/08-langgraph/LangGraph-Notebooks',
 key: 'Parallel nodes share a super-step: they see the same input and their writes apply together when the step ends. Same-key parallel writes need a reducer. Three join styles decide how often a join node runs.',
 topics: [
  {h: 'Super-steps', p: ['Nodes that run in parallel form one super-step. They all see the same input state and never each other\'s output; writes apply when the whole step ends. A slow node holds up the round. A super-step is all or nothing: if one branch fails, none of its updates apply.'],
   flow: {steps: ['A', 'B and C in parallel (same input)', 'writes applied together', 'D'], hl: ['B and C in parallel (same input)']}},
  {h: 'InvalidUpdateError', p: ['Two parallel nodes writing the same key raise <code>InvalidUpdateError</code> unless the key has a reducer. Writing to separate keys also works.'],
   code: `class State(TypedDict):
    results: Annotated[list, operator.add]   # B and C can both append safely

def lookup_b(state): return {"results": ["from B"]}
def lookup_c(state): return {"results": ["from C"]}`},
  {h: 'Three ways to join uneven branches', table: {head: ['Style', 'Code', 'Join node runs'], rows: [
    ['Separate edges', '<code>add_edge("b2","d"); add_edge("c","d")</code>', 'Once per round that reaches it (twice in class)'],
    ['One list edge', '<code>add_edge(["b2","c"], "d")</code>', 'Once, after all listed nodes'],
    ['Deferred node', '<code>add_node("d", d, defer=True)</code>', 'Once, waits for pending branches']]},
   p2: ['A list edge is one edge from many nodes, not shorthand for several edges.']},
  {h: 'Fan-out from a conditional edge', p: ['A conditional edge may return one node name or a list; a list runs in parallel in one super-step. <code>max_concurrency</code> limits how many run at once and goes in the top-level config, not under <code>configurable</code>.'],
   code: `app.invoke(inputs, config={"max_concurrency": 4})`},
 ],
 got: ['Do not reason from DSA graph traversal; run the code and observe.', 'Node order and names do not change results within one super-step.'],
 quiz: [
  ['Do B and C see each other\'s output in the same super-step?', 'No. Both see only the state before the step.'],
  ['How do you make a join node run once after uneven branches?', 'Use a single list edge or mark the node defer=True.'],
 ]},

/* ---------------- Class 43 ---------------- */
{n: 43, mod: 'm8', date: 'Sun 13 Dec 2026', title: 'Send, Command, runtime context and workflow patterns', short: 'Send, Command, patterns',
 folder: 'modules/08-langgraph/LangGraph-Notebooks',
 key: 'Send runs one worker per input, decided at runtime (MapReduce). Command updates state and picks the next node in one return. Runtime context is read-only per run. Five workflow patterns, combined in a complaint-desk mini project.',
 topics: [
  {h: 'Send: MapReduce', p: ['A conditional edge returns a list of <code>Send</code> objects, one per input. Each worker gets only the small payload you pass, not the full state, so its input schema can differ. Parallel workers writing one key need a reducer; that is separate from the reduce step that combines results.'],
   code: `from langgraph.types import Send

def fan_out(state):
    return [Send("count_words", {"doc": d}) for d in state["docs"]]

def count_words(item):                       # gets only {"doc": ...}
    return {"counts": [len(item["doc"].split())]}

g.add_conditional_edges("split", fan_out, ["count_words"])
g.add_edge("count_words", "add_up")`},
  {h: 'Command: update and route together', p: ['A node returns <code>Command(update=..., goto=...)</code>, so routing happens inside the node. Do not also add a static edge to the same targets. It is the same class used to resume HITL, used differently.'],
   code: `from langgraph.types import Command
from typing import Literal

def triage(state) -> Command[Literal["refund", "escalate"]]:
    target = "refund" if state["amount"] < 100 else "escalate"
    return Command(update={"route": target}, goto=target)`},
  {h: 'Runtime context', p: ['Read-only data passed on each run (customer type, model provider). State changes during a run; context does not. If none is passed, <code>runtime.context</code> is None, so read it through a helper with a safe default.'],
   code: `@dataclass
class Ctx:
    customer_type: str = "regular"

def ctx(runtime) -> Ctx:
    return runtime.context or Ctx()

def reply(state, runtime: Runtime[Ctx]):
    tone = "priority" if ctx(runtime).customer_type == "vip" else "standard"
    ...

graph = StateGraph(State, context_schema=Ctx)`},
  {h: 'Five workflow patterns', table: {head: ['Pattern', 'Shape'], rows: [
    ['Prompt chaining', 'Step by step, each uses the last output'],
    ['Parallelization', 'Independent calls at once, then combine'],
    ['Routing', 'Pick one path'],
    ['Orchestrator-worker', 'Plan, run all workers (often with Send), synthesise'],
    ['Evaluator-optimizer', 'Generate, grade, feed back; needs a recursion limit']]},
   tip: 'In the complaint desk, <code>Overwrite</code> resets list keys that have an add reducer, so a second complaint in the same thread does not inherit the first one\'s checks.'},
 ],
 got: ['A node using Command should not also have static edges to the same targets.', 'Send is not available through LangChain create_agent; it is a LangGraph feature.'],
 quiz: [
  ['What does a Send worker receive?', 'Only the payload passed in its Send, not the full graph state.'],
  ['Command vs conditional edge?', 'Command lets the node itself update state and choose the next node in one return.'],
  ['What happens if you invoke with no context?', 'runtime.context is None and attribute access fails; use a default helper.'],
 ]},
);

G.glossary.push(
  ['Agent', 'A model calling tools in a loop until a task is complete; brain, memory and tools.', 4],
  ['Agentic loop', 'Model reasons, requests a tool, the tool runs, the result goes back; repeat until a plain answer.', 5],
  ['args_schema', 'A Pydantic model attached to a tool for constraints richer than type hints.', 10],
  ['BaseModel', 'Pydantic\'s base class: define a shape once, get parsing and validation.', 3],
  ['Context window', 'The model\'s fixed-size working memory; the oldest content drops out when full.', 3],
  ['create_agent', 'LangChain\'s entry point that assembles model, tools, prompt and middleware into a runnable agent (a LangGraph graph).', 6],
  ['Checkpointer', 'Saves graph or agent state per thread_id, giving short-term memory and enabling pause and resume.', 11],
  ['Deep Agents', 'The batteries-included tier: planning, a virtual filesystem and sub-agents on top of create_agent.', 7],
  ['field_validator', 'A Pydantic decorator for custom rules and normalisation on one field.', 3],
  ['Guardrail', 'The goal of controlling agent behaviour; middleware is one way to implement it.', 13],
  ['Harness', 'Everything around the model loop: system prompt, tools, middleware, memory.', 7],
  ['Hooks', 'before_agent, before_model, wrap_model_call, after_model, wrap_tool_call, after_agent.', 14],
  ['Human-in-the-loop', 'Pausing before a sensitive tool for approve, edit, reject or respond.', 12],
  ['LangGraph', 'Low-level graph framework: state, nodes and edges, with persistence and control flow.', 39],
  ['LangSmith', 'Observability and evaluation: full traces with latency and cost per step.', 7],
  ['MCP', 'Model Context Protocol: an open standard so a server exposes tools, resources and prompts once for any host.', 16],
  ['Host / client / server', 'The host app starts one MCP client per server; the client talks to the server.', 16],
  ['JSON-RPC 2.0', 'The message format MCP uses; ids match responses to requests, notifications have no id.', 17],
  ['Capability negotiation', 'During initialization each side declares what it supports.', 18],
  ['Elicitation', 'An MCP server asking the user for missing input through the client, mid-call.', 18],
  ['STDIO transport', 'A local server run as a sub-process, talking over stdin and stdout.', 19],
  ['Streamable HTTP', 'Remote MCP transport: POST requests to one endpoint, usually /mcp.', 19],
  ['FastMCP', 'A high-level Python library on the official MCP SDK; one decorator per tool, resource or prompt.', 16],
  ['Middleware', 'Code that hooks into the agent loop to observe or change model and tool calls.', 12],
  ['model.profile', 'Reports a model\'s capabilities, such as structured output and tool calling.', 9],
  ['PIIMiddleware', 'Detects personal data and blocks, redacts, masks or hashes it.', 13],
  ['ProviderStrategy / ToolStrategy', 'Native structured output vs structured output faked through a synthetic tool call.', 9],
  ['RAG', 'Retrieval-augmented generation: search documents first, then answer from what was found.', 27],
  ['Reducer', 'A function on a state key that decides how updates merge, such as appending.', 40],
  ['return_direct', 'A tool flag that returns the tool output to the user without rewording.', 10],
  ['Runtime', 'Data that travels with the agent but is not conversation: context, store, stream_writer, execution_info, server_info.', 15],
  ['Send', 'LangGraph primitive that runs one worker node per input, chosen at runtime.', 43],
  ['Command', 'A LangGraph return value that updates state and chooses the next node together.', 43],
  ['Stateless (LLM)', 'Each model call remembers nothing; history must be resent.', 4],
  ['Structured output', 'Forcing replies into a validated schema instead of free text.', 9],
  ['Sub-agent', 'A full agent wrapped as a tool; isolates context and reports back to a supervisor.', 23],
  ['Handoff', 'One agent whose prompt and tools change with state, so the specialist talks to the user directly.', 25],
  ['Super-step', 'One round of parallel node execution whose writes apply together at the end.', 42],
  ['Tokens', 'The billing unit, roughly three quarters of a word.', 3],
  ['ToolRuntime', 'A hidden tool parameter giving access to state, context, store and stream writer.', 10],
  ['Union (multi-intent)', 'A response format of several schemas so the model picks the matching intent.', 9],
  ['Vector embedding', 'Text as coordinates; similar meanings land close together.', 3],
  ['Forward deployed engineer', 'An engineer embedded with a client who ships live, hands over and is judged by real use.', 26],
  ['Infrastructure as code', 'Creating cloud resources from reviewed code so environments are identical and reruns are safe.', 32],
  ['Union-find', 'An algorithm that groups items sharing keys; used to group papers into shipments.', 36],
  ['Celery and Redis', 'A task queue: Redis brokers jobs in memory, Celery workers run them, acknowledged after finishing.', 37],
  ['Terraform', 'Infrastructure as code tool with a remote state file recording what it created.', 38],
);
