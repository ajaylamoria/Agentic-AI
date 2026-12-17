from langchain.agents import create_agent
from deepagents import create_deep_agent
# pip install -qU langchain "langchain[openai]"
from dotenv import load_dotenv

from langchain.agents import create_agent

import pprint
load_dotenv()
from langchain.agents import create_agent


import urllib.error
import urllib.request

from langchain.tools import tool

from langchain.chat_models import init_chat_model

# If you want to use Groq with LangChain, install the Python package and import it as a normal module.
# Example: from langchain_groq import ChatGroq

from langchain_groq import ChatGroq

GROQ_API_KEY = "your-api-key"

SYSTEM_PROMPT = """You are a literary data assistant.

Use the `fetch_text_from_url` tool when the user asks about a document URL.
Keep answers short and factual."""

@tool
def fetch_text_from_url(url: str) -> str:
    """Fetch the document from a URL.
    """
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; quickstart-research/1.0)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            raw = resp.read()
    except urllib.error.URLError as e:
        return f"Fetch failed: {e}"
    text = raw.decode("utf-8", errors="replace")
    return text

# model = init_chat_model(
#     "openai:gpt-5.5",
#     temperature=0.5,
#     timeout=300,
#     max_tokens=25000,
# )

model = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
    max_tokens=250,
)

# agent = create_agent(
#     model=model,
#     tools=[fetch_text_from_url],
#     system_prompt=SYSTEM_PROMPT,
#     # checkpointer is not defined in this file, so it is removed here.
#     # If you want persistence, define `checkpointer` before using it.
# )

# content = f"""Project Gutenberg hosts a full plain-text copy of F. Scott Fitzgerald's The Great Gatsby.
# URL: https://www.gutenberg.org/files/64317/64317-0.txt
# """

# agent_result = agent.invoke(
#     {"messages": [{"role": "user", "content": content}]},
#     config={"configurable": {"thread_id": "great-gatsby-lc"}},
# )

# print(agent_result["messages"][-1].content_blocks)
# print("\n")

# Direct model invoke
response = model.invoke([
    {"role": "system", "content": SYSTEM_PROMPT},
    {"role": "user", "content": "Please fetch the book at https://www.gutenberg.org/files/64317/64317-0.txt and tell me its title."},
])

print("Model response:", response.content)
