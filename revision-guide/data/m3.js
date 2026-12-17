window.G = window.G || {mods: [], classes: [], glossary: []};
G.mods.push({id: 'm3', name: 'LangChain', blurb: 'create_agent, models and messages, structured output, tools, memory, the full middleware catalogue, custom hooks, runtime and human-in-the-loop.'});

G.classes.push(
/* ---------------- Class 6 ---------------- */
{n: 6, mod: 'm3', date: 'Sun 12 Jul 2026', title: 'From the Python loop to a first LangChain agent', short: 'First LangChain agent',
 folder: 'modules/03-langchain/2026-07-12-intro-to-langchain',
 key: 'create_agent() does what your hand-written loop did (call the model, run tools, feed results back) in one call. You give it a model, tools and a system prompt; it gives you a runnable agent.',
 topics: [
  {h: 'Three levels of control', p: ['The cooking analogy: <b>Deep Agents</b> are a ready meal (batteries included, little control), <b>LangChain</b> is a real kitchen (you control the spice level), <b>LangGraph</b> is raw vegetables (total control). The course centres on LangChain and drops to LangGraph later.',
    'The point of an agent: if ChatGPT told you "go search Google yourself and paste the results back", it would be useless. The agent calls the tool, not you.'],
   flow: {steps: ['Deep Agents', 'LangChain', 'LangGraph'], hl: ['LangChain'], cap: 'Less control on the left, more on the right.'}},
  {h: 'create_agent in practice', p: ['Any function with a docstring can be a tool; <code>@tool</code> makes the schema explicit. The result is a dict whose <code>messages</code> list is the same history you built by hand in Class 5: human, AI with tool calls, tool results, final AI answer.'],
   code: `from langchain.agents import create_agent
from langchain.tools import tool

@tool
def fetch_text_from_url(url: str) -> str:
    """Fetch the document from a URL."""
    ...

def get_weather(city: str) -> str:
    """Get weather for a given city."""
    return f"It's always sunny in {city}!"

agent = create_agent(
    model="openai:gpt-5-mini",
    tools=[get_weather, fetch_text_from_url],
    system_prompt="You are a helpful assistant",
)
result = agent.invoke({"messages": [{"role": "user", "content": "Weather in Tokyo?"}]})
print(result["messages"][-1].content)`},
  {h: 'A grounded research agent', p: ['The Great Gatsby example points the URL tool at a 280 KB Project Gutenberg text and asks for exact line counts. The system prompt forbids guessing: if the answer cannot be verified with the tools, return <code>null</code> and explain the limitation. That is a guardrail written as a prompt, long before guardrails get their own class.',
    'It also uses <code>init_chat_model</code> for settings (temperature, timeout, max_tokens) and a <code>checkpointer</code> with a <code>thread_id</code> so the conversation is remembered.'],
   code: `model = init_chat_model("openai:gpt-5-mini", temperature=0.5, timeout=300, max_tokens=25000)
agent = create_agent(model=model, tools=[fetch_text_from_url],
                     system_prompt=SYSTEM_PROMPT, checkpointer=checkpointer)
agent.invoke({"messages": [{"role": "user", "content": question}]},
             config={"configurable": {"thread_id": "great-gatsby"}})`},
  {h: 'The five-step recipe', p: ['LangChain\'s quickstart, followed by both class files: 1) write a detailed system prompt, 2) create tools, 3) configure the model, 4) add memory, 5) assemble and run the agent.'],
   flow: {steps: ['System prompt', 'Tools', 'Model config', 'Memory', 'create_agent + invoke']}},
 ],
 got: ['Keep keys in <code>.env</code>, list <code>.env</code> in <code>.gitignore</code>, and commit only <code>.env.example</code>.', 'A model asked to count lines in a long text will happily invent a number unless you give it a tool and forbid guessing.'],
 quiz: [
  ['What does create_agent automate compared with Class 5?', 'The whole loop: sending tool schemas, executing tool calls, appending tool messages and stopping on a final answer.'],
  ['Where is the final answer in the result?', '<code>result["messages"][-1]</code>, the last AI message.'],
  ['What does thread_id do?', 'With a checkpointer, it names the conversation so later calls on the same thread see earlier messages.'],
 ]},

/* ---------------- Class 7 ---------------- */
{n: 7, mod: 'm3', date: 'Sat 18 Jul 2026', title: 'The LangChain family, harness engineering and first models', short: 'LangChain family and the harness',
 folder: 'modules/03-langchain/2026-07-18-model-layer',
 key: 'LangGraph, LangChain, Deep Agents and LangSmith are not competitors; you use what you need. An agent is a model calling tools in a loop until the task is done; the harness is everything around that loop.',
 topics: [
  {h: 'Four products, four jobs', table: {head: ['Product', 'Job'], rows: [
    ['LangGraph', 'Low-level orchestration: state, branching, loops, persistence, durable execution.'],
    ['LangChain', '<code>create_agent</code>: a configurable harness built on top of LangGraph.'],
    ['Deep Agents', 'Built on create_agent; adds planning, a virtual filesystem and sub-agents.'],
    ['LangSmith', 'Not for building: observability and evaluation. Traces every call.']]}},
  {h: 'The most important sentence in the course', p: ['<b>An agent is a model calling tools in a loop until a given task is complete. A harness is everything around that loop.</b>',
    'The model is raw reasoning with no ability to act. The harness (system prompt, tools, middleware, memory) turns it into something useful. <code>create_agent</code> configures a harness around a model; it never builds a new model.'],
   flow: {steps: ['LangGraph: build the harness yourself', 'LangChain: pre-built, customisable harness', 'Deep Agents: harness + planning + files + sub-agents'], hl: ['LangChain: pre-built, customisable harness']}},
  {h: 'Why LangSmith exists', p: ['With a normal script you read the stack trace and the code. An agent decides what to do at runtime, so the code only says what it <i>could</i> do, not what it <i>did</i>. A trace records every model call, tool call and decision with latency and token cost. Print statements are a diary; a trace is a flight recorder.'],
   code: `LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your-key-here`, lang: 'bash'},
  {h: 'A timeline that spots outdated tutorials', table: {head: ['Date', 'Event'], rows: [
    ['Oct 2022', 'LangChain launches with "Chains"'],
    ['Dec 2022', 'First ReAct-style agents (model writes JSON, LangChain parses it)'],
    ['Feb 2024', 'LangGraph released'],
    ['Oct 2025', 'LangChain v1.0: one agent abstraction, old code moves to <code>langchain-classic</code>'],
    ['Mar 2026', 'Deep Agents released']]},
   tip: 'A 2026 tutorial importing <code>AgentExecutor</code> from <code>langchain</code> is outdated: it now lives in <code>langchain-classic</code> and raises ImportError.'},
 ],
 got: ['For a single one-off question, just call the model; the harness earns its cost once you need tools, memory or debugging.', 'Learning LangGraph first is like learning assembly before Python; drop down only when LangChain cannot do something.'],
 quiz: [
  ['Fill in: "An agent is a model calling ___ in a ___ until a given task is complete."', 'Tools, loop.'],
  ['Your agent misbehaved on one production run. Which tool do you reach for?', 'LangSmith, to read the trace of that run.'],
  ['What is the harness?', 'Everything around the model loop: system prompt, tools, middleware, memory.'],
 ]},

/* ---------------- Class 8 ---------------- */
{n: 8, mod: 'm3', date: 'Sun 19 Jul 2026', title: 'Models: parameters, messages, streaming and tool binding', short: 'Models and message types',
 folder: 'modules/03-langchain/2026-07-18-model-layer',
 key: 'Everything a model call returns: the AIMessage with text, tool_calls and real token usage; streaming chunks that add up with +; bind_tools that makes a model aware of tools without running them; ToolMessage with a hidden artifact; and prompt templates.',
 topics: [
  {h: 'Keys and init_chat_model', p: ['Load keys with <code>load_dotenv()</code> and fail fast if missing. If auth fails in a notebook, either <code>.env</code> is not in the working folder or you created it after starting the kernel: restart it. <code>init_chat_model("provider:model")</code> creates any provider\'s model with one string; switching to a local model is one string change.'],
   code: `from dotenv import load_dotenv
load_dotenv()
assert os.environ.get("OPENAI_API_KEY"), "Missing OPENAI_API_KEY"

model = init_chat_model("openai:gpt-5-mini", temperature=0.3, max_tokens=500)
# free/local: init_chat_model("ollama:llama3.2")  -- needs real RAM, lower quality`},
  {h: 'What comes back: AIMessage', table: {head: ['Field', 'Holds'], rows: [
    ['<code>.text</code>', 'The plain reply string'],
    ['<code>.content_blocks</code>', 'Standardised rich content: text, reasoning, citations'],
    ['<code>.tool_calls</code>', 'Requested tool calls (empty if none)'],
    ['<code>.usage_metadata</code>', 'input_tokens, output_tokens, total_tokens'],
    ['<code>.response_metadata</code>', 'Exact model, stop reason, provider extras']]},
   tip: 'No token-counting library needed: billed numbers are on every response.'},
  {h: 'Streaming', p: ['<code>.stream()</code> yields <code>AIMessageChunk</code> objects. Chunks add with <code>+</code>, so summing them gives a message identical in shape to what <code>.invoke()</code> returns.'],
   code: `full = None
for chunk in model.stream("Write one short sentence about the ocean."):
    print(chunk.text, end="", flush=True)
    full = chunk if full is None else full + chunk
print(full.content)`},
  {h: 'bind_tools: aware, not executing', p: ['<code>bind_tools</code> sends tool schemas with the call. The model may return <code>tool_calls</code>, but nothing runs: executing and looping is the agent\'s job.'],
   code: `model_with_tools = model.bind_tools([get_weather])
resp = model_with_tools.invoke("What's the weather in Paris?")
for tc in resp.tool_calls:
    print(tc["name"], tc["args"], tc["id"])     # a REQUEST only`},
  {h: 'Messages, ToolMessage and artifact', p: ['History is a list of <code>SystemMessage</code>, <code>HumanMessage</code>, <code>AIMessage</code> and <code>ToolMessage</code>. Inserting an AIMessage is fine for restoring real history; faking one to manipulate the model is not.',
    'A <code>ToolMessage</code> has two audiences: <code>content</code> goes to the model, <code>artifact</code> stays with your app (for example a document id for a citation link).'],
   code: `ToolMessage(content="It was the best of times...",
            tool_call_id="call_123", name="search_books",
            artifact={"document_id": "doc_123", "page": 0})   # model never sees this`},
  {h: 'Prompt templates', p: ['<code>ChatPromptTemplate</code> separates fixed structure from variables, and <code>|</code> pipes the template into the model.'],
   code: `prompt = ChatPromptTemplate.from_messages([
    ("system", "You generate one surprising fun fact. Tone: {tone}."),
    ("human", "Topic: {topic}"),
])
chain = prompt | model
chain.invoke({"tone": "deadpan", "topic": "octopuses"})`},
 ],
 got: ['bind_tools never executes a tool.', 'Free local models cost hardware, not money, and lag frontier models on quality.', 'Forgetting to restart the kernel after creating <code>.env</code>.'],
 quiz: [
  ['Where do you find how many tokens a call used?', '<code>response.usage_metadata</code>.'],
  ['What is the difference between content and artifact on a ToolMessage?', 'content is sent to the model; artifact is kept for your application only.'],
  ['Does bind_tools run the tool?', 'No. It only lets the model request it.'],
 ]},

/* ---------------- Class 9 ---------------- */
{n: 9, mod: 'm3', date: 'Sat 25 Jul 2026', title: 'Structured output in LangChain: CineBot', short: 'Structured output (CineBot)',
 folder: 'modules/03-langchain/2026-07-25-structured-output-and-tools',
 key: 'Free text is not a contract. with_structured_output and response_format force every reply into the same Pydantic shape; Union handles several intents; and a validation error is fed back so the model corrects itself.',
 topics: [
  {h: 'The free-text problem', p: ['Three booking messages sent with no schema came back as three shapes: one prose, two JSON with different keys (<code>name</code> vs <code>customer_name</code>, <code>action</code> vs <code>request</code>). No code can read all three reliably.']},
  {h: 'One schema, same shape every time', p: ['Literal fields create a closed set the model cannot escape; descriptions guide it; defaults fill gaps.'],
   code: `class BookingRequest(BaseModel):
    customer_name: str = Field(description="The customer's name")
    movie_title: str = Field(description="The movie they want to see")
    action: Literal["book", "cancel"]
    ticket_count: int = Field(default=1, description="Default 1 if not mentioned")

structured = model.with_structured_output(BookingRequest)
structured.invoke("can u book me a seat for dune part two? im rohan")
# BookingRequest(customer_name='Rohan', movie_title='Dune Part Two', action='book', ticket_count=1)`},
  {h: 'Check model.profile first', p: ['<code>model.profile</code> reports capabilities. gpt-3.5-turbo shows <code>structured_output: False</code> and <code>tool_calling: False</code>; current models show True. For a model without native support, use <code>ToolStrategy</code>, which fakes structured output via a synthetic tool call. <code>ProviderStrategy</code> uses the provider\'s native feature. Pass a bare schema and LangChain picks.']},
  {h: 'Tools and structured output together need an agent', p: ['<code>model.bind_tools(...).with_structured_output(...)</code> returns a valid object but never actually calls the tool. On <code>create_agent</code>, <code>tools</code> and <code>response_format</code> coexist: the agent runs tools, then returns <code>result["structured_response"]</code>.'],
   code: `booking_agent = create_agent(model="openai:gpt-5-mini",
                             tools=[peek_showtimes],
                             response_format=BookingRequest)`},
  {h: 'Several intents with Union', p: ['Give a Union of schemas and the model picks the right one from intent alone, with no if/else routing.'],
   code: `union_agent = create_agent(model="openai:gpt-5-mini", tools=[],
    response_format=ToolStrategy(Union[NewBooking, CancelBooking]))
union_agent.invoke({"messages": [{"role": "user", "content": "Cancel my Oppenheimer booking, I am Mayank"}]})["structured_response"]
# CancelBooking(customer_name='Mayank', movie_title='Oppenheimer')`},
  {h: 'Automatic error recovery', p: ['With <code>ticket_count: int = Field(ge=1, le=10)</code>, a prompt-injection asking for 15 tickets made the first attempt fail validation. LangChain fed the error back as a ToolMessage ("Please fix your mistakes") and the model corrected to 10 on the next turn. A custom <code>handle_errors</code> message controls what hint the model sees.'],
   flow: {steps: ['Model returns 15', 'ValidationError', 'Error fed back as ToolMessage', 'Model returns 10'], hl: ['ValidationError']}},
 ],
 got: ['Not every model supports structured output; check <code>.profile</code>.', 'Combining ToolStrategy with real tools has been unreliable on some models; test your case.', 'BaseModel validates; TypedDict defines a shape with no validation.'],
 quiz: [
  ['Where does an agent with response_format put the parsed object?', '<code>result["structured_response"]</code>.'],
  ['ProviderStrategy vs ToolStrategy?', 'Provider uses native structured output (fast, where supported); Tool fakes it with a synthetic tool call (works almost everywhere).'],
  ['Why did the 15-ticket injection fail?', 'The schema\'s le=10 constraint rejected it; the error went back to the model, which corrected itself.'],
 ]},

/* ---------------- Class 10 ---------------- */
{n: 10, mod: 'm3', date: 'Sun 26 Jul 2026', title: 'Tools deep dive: CineBot gets hands', short: 'Tools deep dive',
 folder: 'modules/03-langchain/2026-07-25-structured-output-and-tools',
 key: 'A tool is a name, a description and an argument schema. Write good docstrings, use args_schema for real constraints, avoid reserved argument names, and remember that binding is not running. ToolRuntime gives tools hidden access to state, context and long-term store.',
 topics: [
  {h: 'Anatomy of a tool', p: ['<code>@tool</code> reads the function name, docstring and type hints. The model sees only <code>.name</code>, <code>.description</code> and <code>.args</code>, so the docstring\'s <code>Args:</code> section is part of the prompt.'],
   code: `@tool
def check_showtimes(movie_title: str) -> str:
    """Check available showtimes for a movie at the cinema.

    Args:
        movie_title: The exact title of the movie to check
    """
    return SHOWTIMES.get(movie_title.lower(), "No showtimes found.")

check_showtimes.name, check_showtimes.description, check_showtimes.args`},
  {h: 'Overrides and args_schema', p: ['<code>@tool("book_seats", description=...)</code> renames a tool and replaces its docstring. <code>args_schema</code> attaches a Pydantic model for ranges, Literals and defaults.'],
   code: `class SeatBookingInput(BaseModel):
    movie_title: str = Field(description="Exact movie title")
    seat_count: int = Field(ge=1, le=10)
    preferred_row: Literal["front", "middle", "back"] = "middle"

@tool(args_schema=SeatBookingInput)
def book_seats(movie_title: str, seat_count: int, preferred_row: str = "middle") -> str:
    """Book seats for a movie."""
    return f"Booked {seat_count} seat(s) in the {preferred_row} row for {movie_title}."`},
  {h: 'The reserved-name trap', p: ['<code>config</code> and <code>runtime</code> are reserved argument names. A tool using them defines fine but fails when called. Rename the argument.']},
  {h: 'ToolRuntime: the mirror', p: ['A parameter annotated <code>ToolRuntime</code> is hidden from the model\'s schema. Through it the tool reads <code>runtime.state</code> (this conversation), <code>runtime.context</code> (per-run config), <code>runtime.store</code> (long-term memory) and <code>runtime.stream_writer</code> (progress updates).'],
   code: `@tool
def save_favourite_genre(customer_id: str, genre: str, runtime: ToolRuntime) -> str:
    """Save a customer's favourite genre for future visits."""
    runtime.store.put((customer_id, "preferences"), "favorite_genre", {"value": genre})
    return f"I'll remember you like {genre}."

agent = create_agent(model="openai:gpt-5-mini",
                     tools=[save_favourite_genre, recall_favorite_genre],
                     store=InMemoryStore())`,
   tip: '<code>state</code> lasts for one conversation; <code>store</code> survives across separate sessions.'},
  {h: 'return_direct', p: ['<code>@tool(return_direct=True)</code> skips the model\'s rewording pass and returns the tool output as the answer. Use it when a paraphrase could change the meaning, such as a refund policy.']},
 ],
 got: ['Argument names <code>config</code> and <code>runtime</code> break at call time.', 'When you pass <code>description=</code>, the docstring is ignored.', 'A tool without a clear description is rarely chosen correctly.'],
 quiz: [
  ['Why does a ToolRuntime parameter not appear in tool.args?', 'LangChain strips it from the schema; it is injected at call time.'],
  ['When would you use return_direct=True?', 'When the exact tool output must reach the user unchanged, such as policy wording.'],
  ['state vs store?', 'state is the current conversation; store is long-term memory across sessions.'],
 ]},

/* ---------------- Class 11 ---------------- */
{n: 11, mod: 'm3', date: 'Sat 1 Aug 2026', title: 'Agents, dynamic tool gating, memory and TripMate', short: 'Tool gating, memory, TripMate',
 folder: 'modules/03-langchain/2026-08-01-agents-memory-middleware',
 key: 'Hide tools a user may not use instead of asking the model not to use them; give agents short-term memory with a checkpointer and thread_id; and see it all combined in TripMate with real weather, search, SQLite and long-term preferences.',
 topics: [
  {h: 'Gate tools in code, not in the prompt', p: ['A <code>wrap_model_call</code> middleware receives the outgoing request and can remove tools before the model sees them. A regular member literally cannot choose <code>vip_lounge_booking</code>, which is a far stronger guarantee than "please don\'t use this tool".'],
   code: `@wrap_model_call
def gate_vip_tools(request: ModelRequest, handler) -> ModelResponse:
    if not request.state.get("is_vip_member", False):
        allowed = [t for t in request.tools if t.name != "vip_lounge_booking"]
        request = request.override(tools=allowed)
    return handler(request)

agent.invoke({"messages": [("user", "Book a VIP seat for Dune")], "is_vip_member": True})`},
  {h: 'Short-term memory: checkpointer + thread_id', p: ['Without a checkpointer, two <code>invoke</code> calls are strangers: "Empty and nothing remembered". With <code>InMemorySaver</code> and the same <code>thread_id</code>, the second call sees every earlier message.'],
   flow: {steps: ['invoke #1', 'checkpointer saves thread', 'invoke #2, same thread_id', 'history restored'], hl: ['checkpointer saves thread']},
   code: `from langgraph.checkpoint.memory import InMemorySaver

agent = create_agent(model=model, tools=tools, checkpointer=InMemorySaver())
config = {"configurable": {"thread_id": "mayank-session-1"}}
agent.invoke({"messages": [("user", "I'm Mayank")]}, config=config)
agent.invoke({"messages": [("user", "What's my name?")]}, config=config)   # remembers`},
  {h: 'TripMate: everything together', p: ['The capstone for this block combines real tools: live weather from Open-Meteo, web search via Tavily, a persistent SQLite trip database, long-term preferences through <code>ToolRuntime.store</code>, and a premium concierge tool gated to members.'],
   flow: {steps: ['get_real_weather', 'search_travel_info', 'save_trip / get_saved_trips', 'save/recall preference', 'gated concierge'], cap: 'Five capabilities, one agent.'}},
 ],
 got: ['Memory lives in the checkpointer, keyed by thread_id; a new thread_id starts a blank conversation.', 'InMemorySaver is lost when the process stops; production uses a database-backed checkpointer.'],
 quiz: [
  ['Why gate a tool in middleware rather than in the system prompt?', 'The model cannot pick a tool it never sees; a prompt instruction can be ignored or injected around.'],
  ['What two things give an agent short-term memory?', 'A checkpointer and a consistent thread_id.'],
 ]},

/* ---------------- Class 12 ---------------- */
{n: 12, mod: 'm3', date: 'Sat 8 Aug 2026', title: 'Middleware: summarization, human-in-the-loop, call limits and fallback', short: 'Middleware 1',
 folder: 'modules/03-langchain/2026-08-08-middleware',
 key: 'Middleware gives tight control over what happens inside the agent loop. This class covers condensing long chats, pausing for human approval on irreversible tools, capping model calls per run and per thread, and falling back to another model.',
 topics: [
  {h: 'Where middleware sits', p: ['Middleware hooks run around the model call and the tool call. Uses: logging and analytics; transforming prompts, tools and output; retries, fallbacks and early stops; rate limits, guardrails and PII detection.'],
   flow: {steps: ['Request', 'before_agent', 'before_model', 'wrap_model_call', 'Model', 'after_model', 'wrap_tool_call', 'Tool', 'after_agent'], hl: ['wrap_model_call', 'wrap_tool_call']}},
  {h: 'SummarizationMiddleware', p: ['When history passes a token threshold, older messages are condensed by a (often cheaper) model while the latest are kept verbatim. It compresses text only; media in old messages becomes a text summary, so store images elsewhere and pass references.'],
   code: `SummarizationMiddleware(
    model="openai:gpt-5-mini",   # cheaper model just for condensing
    trigger=("tokens", 4000),    # when to summarise
    keep=("messages", 10),       # keep the last 10 untouched
)`},
  {h: 'HumanInTheLoopMiddleware', p: ['An intern with a great brain still needs sign-off before something irreversible. HITL pauses before a listed tool runs and waits for a decision: approve, edit, reject or respond. It needs a checkpointer because the run must pause and resume.'],
   code: `guarded = create_agent(model="openai:gpt-5-mini", tools=cinebot_tools,
    middleware=[HumanInTheLoopMiddleware(interrupt_on={
        "cancel_booking": {"allowed_decisions": ["approve", "edit", "reject", "respond"]}})],
    checkpointer=InMemorySaver())                  # REQUIRED

guarded.invoke({"messages": [("user", "Cancel BK1042")]}, config=config)   # pauses
guarded.invoke(Command(resume={"decisions": [{"type": "approve"}]}), config=config)`},
  {h: 'ModelCallLimitMiddleware: run vs thread', p: ['The chapati analogy: a <b>run limit</b> caps chapatis per meal (one invoke); a <b>thread limit</b> caps the whole day (the conversation, which needs a checkpointer). <code>exit_behavior="end"</code> stops gracefully instead of raising.'],
   code: `ModelCallLimitMiddleware(thread_limit=5, run_limit=2, exit_behavior="end")`},
  {h: 'ModelFallbackMiddleware', p: ['If the primary model fails, try the next in the list, so users never see "I am unable to connect".'],
   code: `ModelFallbackMiddleware("openai:gpt-5-mini", "ollama:llama3.2")`},
 ],
 got: ['HITL and thread limits silently fail to persist without a checkpointer.', 'Each HITL decision list has one entry per interrupted tool call.', 'Summaries lose detail; keep enough recent messages for the current task.'],
 quiz: [
  ['What are the four HITL decisions?', 'approve, edit (change args), reject (skip), respond (answer instead of running the tool).'],
  ['run_limit vs thread_limit?', 'run_limit caps calls in one invoke; thread_limit caps calls across the whole conversation.'],
  ['How do you resume a paused agent?', '<code>agent.invoke(Command(resume={"decisions": [...]}), config=config)</code> with the same thread.'],
 ]},

/* ---------------- Class 13 ---------------- */
{n: 13, mod: 'm3', date: 'Sun 9 Aug 2026', title: 'Middleware: guardrails, PII, planning and tool resilience', short: 'Middleware 2',
 folder: 'modules/03-langchain/2026-08-08-middleware',
 key: 'A guardrail is the goal (control agent behaviour); middleware is one way to build it. This class covers per-tool call limits, PII detection with four strategies and custom detectors, to-do planning, query-based tool selection, graceful tool errors, retries with backoff and tool emulation.',
 topics: [
  {h: 'Guardrail vs middleware', p: ['The highway barrier analogy: a guardrail keeps the car on the road. "A guardrail is a way to control the AI agent\'s behaviour, that\'s it." Middleware is one mechanism; prompts and external libraries are others. Even a tool call limit is a guardrail. Compliance (HIPAA, GDPR, SOC 2) is defined outside the framework.']},
  {h: 'ToolCallLimitMiddleware', p: ['Global and per-tool limits can stack: at most 8 tool calls per run overall, and <code>cancel_booking</code> at most once per run and twice per conversation.'],
   code: `middleware=[
    ToolCallLimitMiddleware(run_limit=8),
    ToolCallLimitMiddleware(tool_name="cancel_booking", thread_limit=2, run_limit=1),
]`},
  {h: 'PIIMiddleware', table: {head: ['Strategy', 'Effect'], rows: [
    ['<code>block</code>', 'Raise as soon as PII is found'],
    ['<code>redact</code>', 'Replace with a type label; value gone'],
    ['<code>mask</code>', 'Partially hide, such as last four digits'],
    ['<code>hash</code>', 'Deterministic hash: same input, same hash, identity kept']]},
   code: `def detect_booking_code(content: str) -> list[dict]:
    return [{"text": m.group(0), "start": m.start(), "end": m.end()}
            for m in re.finditer(r"BK\\d{4}", content)]

middleware=[
    PIIMiddleware("email", strategy="redact", apply_to_input=True),
    PIIMiddleware("credit_card", strategy="mask", apply_to_input=True),
    PIIMiddleware("booking_code", detector=detect_booking_code, strategy="hash"),
]`,
   tip: 'The credit-card detector checks the Luhn checksum, so a random digit string will not be flagged. For real payments, use a headless tool: a secure payment page the model never sees.'},
  {h: 'TodoListMiddleware and LLMToolSelectorMiddleware', p: ['<b>Todo list</b> gives the agent a structured plan it keeps updating turn by turn, the scaffolding behind tools like Claude Code. It needs a checkpointer.',
    '<b>Tool selector</b> uses a cheaper model to send only relevant tools to the main call. Earlier gating filtered by known <i>state</i>; this filters by <i>what is asked</i>. <code>always_include</code> tools do not count against <code>max_tools</code>.'],
   code: `LLMToolSelectorMiddleware(model="openai:gpt-5-mini", max_tools=2,
                          always_include=["check_showtimes"])`},
  {h: 'Tool errors, retries and emulation', p: ['<b>ToolErrorMiddleware</b> turns an exception into a message the model can act on; return the exception <i>type</i>, not internal text. Returning <code>None</code> lets it propagate. It does not retry.',
    '<b>ToolRetryMiddleware</b> retries with exponential backoff: <code>delay = initial_delay × backoff_factor^retry</code>, so 1 s, 2 s, 4 s. <code>max_retries=3</code> means up to 4 calls. In class it produced 8 calls: after the 4 failed, the model itself chose to try again.',
    '<b>LLMToolEmulator</b> lets a model fake chosen tools, so you can test decisions without sending real emails or payments.'],
   code: `ToolRetryMiddleware(max_retries=3, backoff_factor=2.0, initial_delay=1.0, on_failure="continue")
LLMToolEmulator(tools=["book_seats", "cancel_booking"], model="openai:gpt-5-mini")`},
 ],
 got: ['Tool Error handles a failure once; Tool Retry retries. They are different.', 'Retry middleware cannot stop the model from retrying on its own after seeing a failure.', 'If a tool should never be available to a user, gate it in code, not with an LLM selector.'],
 quiz: [
  ['Which PII strategy keeps identity without exposing the value?', 'hash.'],
  ['With max_retries=3, backoff 2 and initial delay 1 s, what are the waits?', '1 s, 2 s, 4 s, for up to 4 total calls.'],
  ['Why did a test card number not get masked?', 'It failed the Luhn checksum, so the detector did not treat it as a card.'],
 ]},

/* ---------------- Class 14 ---------------- */
{n: 14, mod: 'm3', date: 'Sun 16 Aug 2026', title: 'Shell tool middleware and custom middleware hooks', short: 'Shell tools and custom middleware',
 folder: 'modules/03-langchain/2026-08-16-custom-middleware',
 key: 'Shell access is how coding agents edit files. Built-ins are generic, so you write custom middleware with six hooks, as decorators or classes. Before and wrap hooks run in declared order; after hooks run in reverse.',
 topics: [
  {h: 'ShellToolMiddleware', p: ['How do Claude Code, Cursor and Copilot create files? A terminal. Give an agent shell access and it can write, run and delete files. It runs where your code runs (in Colab, a real Linux box at <code>/content</code>), not on a LangChain server.'],
   code: `ShellToolMiddleware(workspace_root="/content/cinebot_workspace",
                    execution_policy=HostExecutionPolicy())   # trusted environments only`,
   table: {head: ['Policy', 'Isolation'], rows: [['Host', 'Full access to the machine'], ['Docker', 'A container per run'], ['Codex sandbox', 'Reuses the Codex CLI sandbox']]}},
  {h: 'The six hooks', p: ['<code>before_agent</code> and <code>after_agent</code> run once per invocation. The others can run many times, once per loop pass. LangChain has no separate before_tool/after_tool; <code>wrap_tool_call</code> covers both.'],
   flow: {steps: ['before_agent', 'before_model', 'wrap_model_call', 'after_model', 'wrap_tool_call', 'after_agent'], hl: ['wrap_model_call', 'wrap_tool_call'], cap: 'Node-style hooks observe state; wrap-style hooks receive and can change the request.'}},
  {h: 'before_model vs wrap_model_call', p: ['<code>before_model(state, runtime)</code> is for observing and small state updates; return <code>None</code> for no change. <code>wrap_model_call(request, handler)</code> gets the actual request and can swap the model, tools, messages or response format.',
    'Why mask PII at before_model and not before_agent? A tool like get_booking may need the real id; masking right before the model protects the brain while tools still see the real value.'],
   code: `@wrap_model_call
def dynamic_model_selection(request, handler):
    chosen = advanced_model if len(request.state["messages"]) > 10 else basic_model
    return handler(request.override(model=chosen))`},
  {h: 'Decorator vs class middleware', p: ['Decorators suit one quick hook. Classes suit several hooks, internal state, sync plus async versions and reuse. You can subclass a built-in such as PIIMiddleware to change a hook or add one.'],
   code: `class CallCounterMiddleware(AgentMiddleware):
    def __init__(self, warn_after: int = 3):
        super().__init__()
        self._num_calls = 0
        self.warn_after = warn_after

    def before_model(self, state, runtime):
        self._num_calls += 1
        if self._num_calls > self.warn_after:
            print("That's a lot of calls - keep your credit card ready.")
        return None`},
  {h: 'Execution order', p: ['Before and wrap hooks run in the order listed. After hooks run in <b>reverse</b>, like a stack: whatever opened first closes last. Exception: <code>wrap_tool_call</code> keeps declared order.'],
   flow: {steps: ['MW1 before', 'MW2 before', 'MW3 before', 'model', 'MW3 after', 'MW2 after', 'MW1 after'], hl: ['MW3 after']}},
 ],
 got: ['Use a built-in middleware when one exists.', 'A bug inside your middleware can crash the agent; handle errors inside it.', 'Browsers cannot get Claude Code-style terminal access; that needs an installed app or MCP.'],
 quiz: [
  ['Which hooks run only once per invoke?', 'before_agent and after_agent.'],
  ['Three middlewares are listed 1, 2, 3. In what order do their after_model hooks run?', '3, 2, 1.'],
  ['Which hook would you use to switch to a stronger model in long conversations?', 'wrap_model_call, using request.override(model=...).'],
 ]},

/* ---------------- Class 15 ---------------- */
{n: 15, mod: 'm3', date: 'Sat 22 Aug 2026', title: 'Runtime and human-in-the-loop in depth', short: 'Runtime and HITL',
 folder: 'modules/03-langchain/2026-08-22-runtime-and-hitl',
 key: 'Runtime carries what is not conversation (who the user is, their tier, connections) into every tool and hook. Human-in-the-loop brings a person into the loop with four decisions and can fire only when the data calls for it.',
 topics: [
  {h: 'The hospital wristband', p: ['A wristband lets every department read who the patient is without asking again. Runtime is that wristband: information that is not chat history but travels with the agent into every tool call and hook.']},
  {h: 'Five runtime components', table: {head: ['Component', 'Holds'], rows: [
    ['<code>context</code>', 'Static per-run data: user id, connections, config'],
    ['<code>store</code>', 'Long-term memory across sessions'],
    ['<code>stream_writer</code>', 'Custom progress updates'],
    ['<code>execution_info</code>', 'Thread id, run id, retry attempt'],
    ['<code>server_info</code>', 'Metadata when running on a LangGraph server']]}},
  {h: 'context_schema and dynamic prompts', p: ['Declare the shape with <code>context_schema</code> and pass <code>context=</code> at invoke time. Passing it does not make the agent use it; you link it in, for example with <code>@dynamic_prompt</code>.'],
   code: `@dataclass
class CineBotContext:
    user_name: str

@dynamic_prompt
def personalize(request):
    return f"You are CineBot. Always address the user as {request.runtime.context.user_name}."

agent = create_agent(model="openai:gpt-5-mini", tools=[], context_schema=CineBotContext,
                     middleware=[personalize])
agent.invoke({"messages": [("user", "What's my name?")]}, context=CineBotContext("Priya"))`},
  {h: 'Who gets what', p: ['State holds messages and custom fields. Runtime holds the five components. Tools get both, bundled as the tool runtime. Node hooks get <code>(state, runtime)</code> as two parameters; wrap hooks get one <code>request</code> containing both. A hook with zero parameters fails with "takes 0 positional arguments but 2 were given": position and count matter, not names.',
    'State is mutable and persists within a conversation; context is immutable per run.']},
  {h: 'HITL with conditional interrupts', p: ['<code>interrupt_on</code> can be <code>True</code>, <code>False</code> or a dict. A <code>when</code> function makes the interrupt depend on the call\'s data: a $25 refund goes through, $500 pauses.'],
   code: `def is_large_refund(request: ToolCallRequest) -> bool:
    return request.tool_call["args"].get("amount", 0) > 100

HumanInTheLoopMiddleware(interrupt_on={
    "cancel_booking_priced": {"allowed_decisions": ["approve", "edit", "reject"],
                              "when": is_large_refund}})`,
   tip: '<code>respond</code> skips the tool and feeds the human\'s message back as if it were the tool result.'},
 ],
 got: ['Context is read-only for the run; put changing data in state.', 'HITL needs a checkpointer and the same thread_id to resume.'],
 quiz: [
  ['State vs runtime context?', 'State is mutable conversation data that persists in the thread; context is immutable per-run data such as a user id.'],
  ['How do you make HITL fire only for large refunds?', 'Add a when= function in interrupt_on that checks the tool call args.'],
  ['What does the respond decision do?', 'Skips the tool and returns the human\'s message to the model as the tool result.'],
 ]},
);
