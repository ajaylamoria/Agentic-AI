window.G = window.G || {mods: [], classes: [], glossary: []};
G.mods.push(
  {id: 'm0', name: 'Orientation', blurb: 'The roadmap, the cadence and the four rules every design decision in the course comes back to.'},
  {id: 'm1', name: 'Python and Pydantic', blurb: 'uv, APIs, OOP, decorators and Pydantic validation, each framed as the agent vocabulary it becomes later.'},
  {id: 'm2', name: 'Agents in pure Python', blurb: 'Stateless model calls, tool schemas and the agentic loop built by hand before any framework.'},
);

G.classes.push(
/* ---------------- Class 0 ---------------- */
{n: 0, mod: 'm0', date: 'Sun 21 Jun 2026', title: 'Course induction and roadmap', short: 'Induction and roadmap',
 key: 'The map before the road trip: where Agentic AI 3.0 sits, how the curriculum is sequenced, and the four rules (cost, failure rate, latency, quality) used to judge every design for the rest of the course.',
 topics: [
  {h: 'Where the course sits', p: ['People arrive from three routes: the traditional path (data science, then GenAI, then agents), a modern path with some experience, and an advanced path. This course blends the modern and advanced paths, so it assumes you can code a little and moves quickly to building real systems.',
    'The arc runs from foundations (LLMs, tokens, providers) through the core frameworks (LangChain, LangGraph, MCP, A2A, RAG), mini-projects, cloud-deployed projects, the coding-agent ecosystem, extended frameworks such as Google ADK and the Claude Agent SDK, and finally production capstones.'],
   flow: {steps: ['Foundations', 'Core frameworks', 'Mini-projects', 'Deployed projects', 'Coding agents', 'Extended frameworks', 'Capstones'], hl: ['Core frameworks', 'Deployed projects']}},
  {h: 'Concepts before frameworks', p: ['The guiding principle: an agent is a concept, so you learn it in plain Python before touching a framework. That is why Classes 1 to 5 build tools, structured output and the agent loop by hand, and LangChain only arrives in Class 6. When the framework appears, you recognise every piece it automates.']},
  {h: 'The four golden rules', p: ['Mayank repeats one line throughout: "Simple is scalable." Every architecture choice is weighed against four measures:'],
   table: {head: ['Rule', 'What it means in practice'], rows: [
    ['Cost', 'Tokens are money. Fewer, smaller model calls and cheaper models where they are good enough.'],
    ['Failure rate', 'Push it toward zero: validation, retries, fallbacks, guardrails.'],
    ['Latency', 'Users wait for every model call; parallelise and cut unnecessary calls.'],
    ['Quality', 'Is the output actually useful? Measure it, do not assume it.']]},
   tip: 'When an interview question asks "which design would you choose?", answer through these four rules. It is the lens the whole course uses.'},
  {h: 'How the course runs', p: ['Live classes every Saturday and Sunday, 8 to 11 AM IST, for about six months, with recordings within a day and access for two years. Running notes, links and Colab notebooks live in Mayank\'s Craft notes and in the course GitHub repo, which holds the code folder, notes and transcript for every class.']},
 ],
 got: ['Do not start with a framework tutorial. If you cannot explain the loop in plain Python, LangChain will feel like magic and you will not be able to debug it.'],
 quiz: [
  ['What are the four golden rules?', 'Cost (including tokens), failure rate, latency and quality.'],
  ['Why does the course teach agents in plain Python before LangChain?', 'An agent is a concept. Building it by hand first means you understand what the framework automates, and can debug it.'],
 ]},

/* ---------------- Class 1 ---------------- */
{n: 1, mod: 'm1', date: 'Sat 27 Jun 2026', title: 'Python setup, uv, virtual environments and a first API call', short: 'Python setup and first API call',
 folder: 'modules/01-python-and-pydantic/2026-06-27-python-setup-and-api-basics',
 key: 'Set up a reproducible Python environment with uv and VS Code, learn the basic types as agent vocabulary, call a real API, and meet the first hint of tools: a plain function with a docstring.',
 topics: [
  {h: 'The dev environment', p: ['Windows users work in Git Bash or Windows Terminal, never plain CMD. Everyone installs Python 3.10 or newer, <b>uv</b> and VS Code.',
    '<b>Why uv?</b> One fast tool replaces pip, venv and conda. <code>uv init</code> creates a project with a <code>pyproject.toml</code> (the dependency list), a <code>uv.lock</code> (exact installed versions) and a <code>.python-version</code>. Any teammate can reproduce the same environment, the way <code>package.json</code> works in Node.',
    '<b>Why VS Code and not Jupyter?</b> Agentic work is <code>.py</code> scripts, real terminals (you will SSH into cloud machines later) and proper debugging.'],
   flow: {steps: ['Pick OS', 'Python 3.10+', 'uv', 'VS Code'], hl: ['uv']},
   code: `uv init my-first-project
cd my-first-project
uv add requests          # adds to pyproject.toml and uv.lock
uv run main.py           # runs inside the project environment, no activate needed`, lang: 'bash'},
  {h: 'Python types as agent vocabulary', p: ['The teaching file captions each type with the agent concept it becomes: a string is a tool argument, a float is a tool result, a boolean is a decision, a list is a sequence of readings.'],
   code: `city = "Tokyo"                    # str   -> a tool ARGUMENT
temperature = 22.5                # float -> a tool RESULT
is_raining = False                # bool  -> a DECISION inside an agent
forecast = [22.5, 23.1, 21.8]     # list  -> readings, in order

print(f"That's {temperature * 9 / 5 + 32:.1f}°F.")   # maths inside an f-string

for day_temp in forecast:
    if day_temp > 23:
        print(f"{day_temp}°C - warm day")`},
  {h: 'What an API call is', p: ['The analogy: with an old keypad phone and no internet, you call a travel agent for a flight price. They fetch it and call you back. That is an API: you send a request, a service fetches data, you get a response.',
    'The live demo calls the free Frankfurter currency API. It is the same shape every LLM call takes for the rest of the course: send a request, get structured JSON back, handle failure.'],
   code: `import requests

url = "https://api.frankfurter.app/latest"
params = {"from": "USD", "to": "INR", "amount": 100}

try:
    response = requests.get(url, params=params, timeout=10)  # hang up after 10 s
    response.raise_for_status()                              # 4xx/5xx -> exception
    data = response.json()
    print(f"100 USD = {data['rates']['INR']:.2f} INR")
except requests.exceptions.RequestException as e:
    print("Request failed:", e)`},
  {h: 'The first hint of tools', p: ['Two plain functions with a docstring and a return value are already tools in all but name. <code>tools.py</code> wraps them in a hand-built <code>@tool</code> decorator that times each call and registers it in a <code>TOOL_REGISTRY</code> dictionary.',
    'The calculator only allows digits and operators before calling <code>eval</code>. Feeding it <code>"12 + ; DROP TABLE users;"</code> proves the guard works. Once an LLM, not a human, chooses the input string, this defensive habit matters.'],
   code: `TOOL_REGISTRY: dict[str, Callable] = {}

def tool(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"[tool call] {func.__name__} -> {result!r}")
        return result
    TOOL_REGISTRY[func.__name__] = wrapper
    return wrapper

@tool
def calculator(expression: str) -> float:
    """Safely evaluate a simple arithmetic expression, e.g. '12 * (4 + 1)'."""
    allowed = set("0123456789+-*/(). ")
    if not set(expression) <= allowed:
        raise ValueError(f"Characters not allowed: {expression!r}")
    return eval(expression)   # safe ONLY because of the check above`},
 ],
 got: ['Forgetting <code>timeout=</code> on a request lets a call hang forever.', 'Using <code>eval</code> on untrusted input without a whitelist is a code-injection hole. LLM output counts as untrusted.', 'On Windows, plain CMD or PowerShell causes path and activation problems; use Git Bash.'],
 quiz: [
  ['What do pyproject.toml and uv.lock each record?', 'pyproject.toml lists the dependencies you asked for; uv.lock pins the exact versions that were installed, so the environment is reproducible.'],
  ['Why call raise_for_status() after requests.get?', 'Without it, an HTTP error such as 404 or 500 returns quietly and your code tries to parse an error page. It turns HTTP errors into exceptions you can catch.'],
  ['What makes a plain function "tool-shaped"?', 'Clear typed arguments, a docstring describing what it does, and a return value. That is exactly what a model reads later.'],
 ]},

/* ---------------- Class 2 ---------------- */
{n: 2, mod: 'm1', date: 'Sun 28 Jun 2026', title: 'Python refresher: OOP, dataclasses and decorators', short: 'Python refresher',
 folder: 'modules/01-python-and-pydantic/2026-06-28-python-refresher-and-pydantic',
 key: 'Classes hold state, dataclasses remove boilerplate, decorators wrap behaviour around a function. All three come back unchanged when you build agents and tools, and the gap they leave (no runtime validation) is why Pydantic exists.',
 topics: [
  {h: 'Classes and state: BankAccount', p: ['A class is a blueprint; each instance holds its own state. The guard clause in <code>withdraw</code> previews the safety checks agents need: reject a bad request instead of silently corrupting state.'],
   code: `class BankAccount:
    def __init__(self, owner: str, balance: float = 0.0):
        self.owner = owner        # every instance has its OWN state
        self.balance = balance
        self.history = []

    def withdraw(self, amount: float) -> None:
        if amount > self.balance:              # guard clause
            print(f"Insufficient funds: balance is {self.balance}")
            return
        self.balance -= amount
        self.history.append(f"Withdrew {amount}")

acc = BankAccount("Mayank", 1000)
acc.withdraw(5000)   # rejected cleanly`},
  {h: 'Dataclasses', p: ['<code>@dataclass</code> generates <code>__init__</code> (and <code>__repr__</code>, <code>__eq__</code>) from type-hinted fields. Mutable defaults need <code>field(default_factory=list)</code>, otherwise every instance shares one list.',
    'Important: a dataclass <b>does not validate</b> anything at runtime. <code>Book(title=42)</code> is accepted. That gap is what Pydantic closes in Class 3.'],
   code: `from dataclasses import dataclass, field

@dataclass
class Book:
    title: str
    author: str
    pages_read: int = 0
    tags: list = field(default_factory=list)   # NOT tags: list = []

    def read(self, pages: int) -> None:
        self.pages_read += pages`},
  {h: 'Decorators: wrapping without changing', p: ['A decorator takes a function and returns a new function that adds behaviour before and after. <code>functools.wraps</code> keeps the original name and docstring, which matters because frameworks read the docstring as the tool description. Stacked decorators apply bottom-up.'],
   code: `def timed(func):
    @functools.wraps(func)            # keeps __name__ and __doc__
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {(time.perf_counter()-start)*1000:.2f} ms")
        return result
    return wrapper

@announce      # applied second (outer)
@timed         # applied first (inner)
def slow_greeting(name):
    return f"Hello there, {name}!"`,
   tip: 'LangChain\'s <code>@tool</code>, FastMCP\'s <code>@mcp.tool</code> and middleware decorators are all this same pattern.'},
  {h: 'Errors and the case for Pydantic', p: ['<code>try / except / finally</code> catches specific exception types; a missing dictionary key raises <code>KeyError</code>. Python is dynamically typed, so <code>create_user(25, "Mayank")</code> runs without complaint and breaks something downstream, such as a database or an LLM call. Manual <code>isinstance</code> checks do not scale, and that pain leads straight into Pydantic.'],
   flow: {steps: ['Wrong type passed in', 'Python accepts it', 'Breaks downstream'], hl: ['Python accepts it']}},
 ],
 got: ['Mutable default arguments (<code>tags=[]</code>) are shared across instances.', 'Without <code>functools.wraps</code> the wrapped function loses its name and docstring, so a framework sees "wrapper" with no description.', 'Dataclass type hints are documentation only; nothing is enforced.'],
 quiz: [
  ['In which order do @announce and @timed run when stacked as shown?', '@timed wraps the function first (it is closest), then @announce wraps that. At call time announce prints first, then timed measures the inner call.'],
  ['Why is a list of dicts the most important data structure for later classes?', 'Chat history is a list of message dicts like {"role": "user", "content": "..."}; it is exactly what you send to a model.'],
  ['What does a dataclass not do that Pydantic does?', 'Validate and coerce values at runtime.'],
 ]},

/* ---------------- Class 3 ---------------- */
{n: 3, mod: 'm1', date: 'Sat 4 Jul 2026', title: 'Pydantic deep dive and five AI terms', short: 'Pydantic deep dive',
 folder: 'modules/01-python-and-pydantic/2026-06-28-python-refresher-and-pydantic',
 key: 'Pydantic turns "an LLM said something" into "my code can trust it": define the shape once with BaseModel, add constraints with Field and custom rules with field_validator, and validate raw JSON text with model_validate_json.',
 topics: [
  {h: 'The problem in one line', p: ['An LLM replies <code>{"amount": "five hundred", "currency": "us dollars"}</code>. You cannot do maths with "five hundred", and "us dollars" is not a currency code. You need a contract the reply must meet before any code uses it.']},
  {h: 'BaseModel: the shape you trust', p: ['A model is a class with typed fields. Pydantic coerces safe conversions (<code>"100"</code> becomes <code>100.0</code>) and raises <code>ValidationError</code> for values it cannot convert.'],
   code: `from pydantic import BaseModel, Field, field_validator, ValidationError

class CurrencyAmount(BaseModel):
    amount: float
    currency: str

CurrencyAmount(amount="100", currency="USD")          # "100" -> 100.0, fine
try:
    CurrencyAmount(amount="five hundred", currency="USD")
except ValidationError as exc:
    print(exc)                                         # rejected instantly`},
  {h: 'Field constraints', p: ['<code>Field()</code> adds rules beyond the type: <code>gt</code>, <code>ge</code>, <code>le</code>, <code>min_length</code>, <code>max_length</code>, <code>pattern</code>, plus a <code>description</code> (which models read later in structured output).'],
   code: `class BoundedAmount(BaseModel):
    amount: float = Field(gt=0, description="Must be positive")
    currency: str = Field(min_length=3, max_length=3)

BoundedAmount(amount=-50, currency="USD")   # right type, wrong VALUE -> rejected`},
  {h: 'Custom rules with field_validator', p: ['When a rule cannot be expressed as a constraint, write a validator. It can also <b>normalise</b> the value: here <code>"usd"</code> becomes <code>"USD"</code>.'],
   code: `KNOWN = {"USD", "INR", "EUR", "GBP", "JPY"}

class StrictAmount(BaseModel):
    amount: float = Field(gt=0)
    currency: str

    @field_validator("currency")
    @classmethod
    def must_be_known(cls, value: str) -> str:
        value = value.upper().strip()
        if value not in KNOWN:
            raise ValueError(f"{value!r} is not a recognised currency")
        return value`},
  {h: 'Nested models and validating LLM text', p: ['A field can itself be a model; validation runs recursively, and dicts are converted automatically. <code>model_validate_json</code> parses and validates a raw JSON string in one step. It is the bridge between model output and trusted data.'],
   code: `class ConversionRequest(BaseModel):
    source: StrictAmount            # nested model
    target_currency: str

ConversionRequest(source={"amount": 250, "currency": "eur"}, target_currency="GBP")

StrictAmount.model_validate_json('{"amount": 300, "currency": "usd"}')   # OK
StrictAmount.model_validate_json('{"amount": "a few hundred", "currency": "dollars"}')  # ValidationError`},
  {h: 'Five AI terms to know cold', table: {head: ['Term', 'Mental model'], rows: [
    ['LLM', 'Predicts the next token. Pattern completion, not understanding.'],
    ['Token', 'The billing unit, about three quarters of a word. Output tokens cost more than input.'],
    ['Vector embedding', 'Text turned into coordinates; similar meaning lands close together.'],
    ['Context window', 'A fixed-size whiteboard; when full, the oldest content is lost.'],
    ['Parameters', 'Billions of weights fixed at training time. Not the same as tokens.']]}},
 ],
 got: ['Pydantic v2 validators need <code>@classmethod</code> under <code>@field_validator</code>.', 'Coercion can surprise you: <code>"100"</code> silently becomes a float. Use <code>strict=True</code> if you need exact types.', 'Parameters and tokens are often confused in interviews.'],
 quiz: [
  ['Which Pydantic method validates a raw JSON string from an LLM?', '<code>Model.model_validate_json(text)</code>.'],
  ['When would you use field_validator instead of Field(...)?', 'When the rule cannot be expressed as a simple constraint, such as membership in a set, cross-checking, or normalising the value.'],
  ['What happens to the oldest messages when the context window fills?', 'They drop out (are effectively erased), so the model no longer sees them.'],
 ]},

/* ---------------- Class 4 ---------------- */
{n: 4, mod: 'm2', date: 'Sun 5 Jul 2026', title: 'LLMs are stateless, and the anatomy of an agent', short: 'Stateless LLMs and agent anatomy',
 folder: 'modules/02-agents-in-pure-python/project-0',
 key: 'A model call remembers nothing; chat "memory" is the whole history resent every time. An agent is a brain (LLM) plus memory plus tools. This class builds model, chatbot and agent side by side, then calls four real providers.',
 topics: [
  {h: 'LLM calls are stateless', p: ['Every call is input in, output out. What looks like memory in ChatGPT is the application resending the full conversation each turn. That is why long chats cost more: every turn pays again for all the earlier tokens.']},
  {h: 'Model, chatbot, agent', p: ['The three differ only in what wraps the model. A chatbot adds a history list. An agent adds tools and decides when to use them. In this first version the decision is a naive keyword match; Class 5 replaces it with the model choosing by meaning.'],
   flow: {steps: ['Model: one-shot prediction', 'Chatbot: + history', 'Agent: + history + tools'], hl: ['Agent: + history + tools']},
   code: `class Agent:
    def __init__(self, tools: dict[str, callable]):
        self.history: list[dict] = []
        self.tools = tools

    def decide_tool(self, question: str) -> str | None:
        for name in self.tools:
            if name in question.lower():     # naive keyword match, replaced in Class 5
                return name
        return None

    def ask(self, question: str) -> str:
        self.history.append({"role": "user", "content": question})
        tool_name = self.decide_tool(question)
        answer = self.tools[tool_name]() if tool_name else ai_model(question)
        self.history.append({"role": "assistant", "content": answer})
        return answer`},
  {h: 'Four providers, one shape', p: ['OpenAI, Groq and OpenRouter all use the OpenAI SDK; Groq and OpenRouter just change <code>base_url</code>. Anthropic is the one exception: <code>.messages.create()</code> and <code>response.content[0].text</code> instead of <code>.chat.completions.create()</code> and <code>.choices[0].message.content</code>. An <code>ask_ai()</code> helper picks whichever key is set, free providers first.'],
   code: `from openai import OpenAI

client = OpenAI(api_key=os.environ["GROQ_API_KEY"],
                base_url="https://api.groq.com/openai/v1")   # same SDK, new URL
resp = client.chat.completions.create(
    model="llama-3.3-70b-versatile", max_tokens=200,
    messages=[{"role": "user", "content": question}])
print(resp.choices[0].message.content)

# Anthropic differs:
# client.messages.create(...).content[0].text`},
  {h: 'Structuring the reply, then a manual tool', p: ['Ask the model for only JSON, strip any markdown fences, parse it, then validate with Pydantic. In <code>_04</code> the extracted city is passed to <code>get_weather</code>, but <b>we</b> decide to call the tool, not the model. That gap is what Class 5 closes.'],
   code: `class WeatherQuestion(BaseModel):
    city: str
    wants_fahrenheit: bool = False

raw = ask_ai('Reply with ONLY JSON like {"city": "...", "wants_fahrenheit": false}. '
             f"User's message: {user_message!r}")
cleaned = raw.strip().removeprefix("\`\`\`json").removesuffix("\`\`\`").strip()
question = WeatherQuestion(**json.loads(cleaned))   # may raise -> handle it
return get_weather(question.city)                   # WE chose to call the tool`},
 ],
 got: ['Models often wrap JSON in markdown fences; strip them before <code>json.loads</code>.', 'Mixing up Anthropic\'s response shape with OpenAI\'s is a common bug.', 'Never hard-code API keys; read them from <code>.env</code>.'],
 quiz: [
  ['If LLMs are stateless, how does a chatbot remember your name?', 'The app keeps the history and sends all of it with every request.'],
  ['What are the three parts of an agent?', 'Brain (LLM), memory, tools.'],
  ['In _04, which step is decided by us rather than the model?', 'Calling get_weather. The model only extracted the city.'],
 ]},

/* ---------------- Class 5 ---------------- */
{n: 5, mod: 'm2', date: 'Sat 11 Jul 2026', title: 'Tool schemas and the agentic loop in pure Python', short: 'Tool schemas and the agentic loop',
 folder: 'modules/02-agents-in-pure-python/project-0',
 key: 'Give the model a menu of JSON tool schemas and let it choose; then run the loop: call the model, execute any tool calls, feed results back as tool messages, and stop when it answers in plain text.',
 topics: [
  {h: 'Tool schemas: the model sees a menu, not code', p: ['A schema has a name, a description and JSON Schema parameters. The model never sees the Python function, only this description, so the description decides when it is used. Note the "Don\'t use it for AQI" line: descriptions also say when <i>not</i> to use a tool.'],
   code: `get_weather_schema = {
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city. Use whenever the user asks "
                       "about weather or temperature in a place. Don't use it for AQI.",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string", "description": "City name, e.g. 'Tokyo'"}},
            "required": ["city"],
        },
    },
}`},
  {h: 'What the model sends back', p: ['When it wants a tool, the reply has <code>content=None</code> and a list of <code>tool_calls</code>, each with an id, a function name and JSON-string arguments. One question can trigger several tool calls at once: "What is the capital of Japan?" produced three <code>get_capital</code> calls in class.']},
  {h: 'The agentic loop', p: ['Call the model with the tools attached. If it returns tool calls, append its message, run every tool, and append each result as a <code>role: "tool"</code> message with the matching <code>tool_call_id</code>. Loop. When it replies with plain content, that is the final answer. <code>max_turns</code> stops runaway loops.'],
   flow: {steps: ['Call model + tools', 'tool_calls?', 'Run each tool', 'Append tool results', 'Call model again', 'Plain answer: stop'], hl: ['tool_calls?', 'Plain answer: stop'], cap: 'The model never "knows" a tool result until you send it back as a message.'},
   code: `def run_agent(messages: list, max_turns: int = 4) -> str:
    for _ in range(max_turns):
        msg = client.chat.completions.create(
            model=model, messages=messages, tools=TOOL_SCHEMAS).choices[0].message

        if not msg.tool_calls:                         # final answer
            messages.append({"role": "assistant", "content": msg.content})
            return msg.content

        messages.append({"role": "assistant", "content": msg.content,
                         "tool_calls": [{"id": c.id, "type": "function",
                                         "function": {"name": c.function.name,
                                                      "arguments": c.function.arguments}}
                                        for c in msg.tool_calls]})
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            result = TOOLS_BY_NAME[call.function.name](**args)
            messages.append({"role": "tool", "tool_call_id": call.id, "content": str(result)})

    return "Reached max_turns without a final answer."`},
  {h: 'Memory and the Streamlit front end', p: ['In the terminal REPL, <code>conversation_memory</code> (one growing list) is the agent\'s entire memory. The Streamlit app runs the same loop with three tools (mock weather, a sandboxed calculator, live currency conversion) and keeps history in <code>st.session_state</code>, because Streamlit reruns the script on every interaction and a plain variable would reset.']},
 ],
 got: ['Forgetting to append the assistant message that contains <code>tool_calls</code> before the tool results makes the API reject the next call.', 'Each tool result must carry the exact <code>tool_call_id</code> it answers.', 'Arguments arrive as a JSON string; parse them with <code>json.loads</code>.', 'Without <code>max_turns</code> a confused model can loop forever and burn tokens.'],
 quiz: [
  ['Why does the loop call the model again after running a tool?', 'The model only sees the result once it is sent back as a tool message; it then uses it to form the answer or call more tools.'],
  ['How does the loop know it is finished?', 'The model replies with plain content and no tool_calls.'],
  ['Why use st.session_state for history in Streamlit?', 'Streamlit reruns the whole script on each interaction; session_state survives reruns.'],
 ]},
);
