"""Test server: real tutor_api + real DB, but the LLM is replaced by a deterministic fake (no key needed)."""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ["NV_TUTOR_DB"] = os.path.join(tempfile.mkdtemp(), "e2e.db")
import tutor_api
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles


def fake(system, messages, max_tokens=700):
    if "Create a quiz" in system:
        return json.dumps({"questions": [
            {"type": "mcq", "question": "What is 3 + 4?", "options": ["6", "7", "8", "9"], "answer": 1, "explanation": "3 plus 4 is 7."},
            {"type": "tf", "question": "Plants make food using sunlight.", "answer": True, "explanation": "That is photosynthesis."},
            {"type": "fill", "question": "5 + 5 = ____", "answer": ["10", "ten"], "explanation": "Five plus five is ten."}]})
    last = messages[-1]["content"]
    text = " ".join(b.get("text", "") for b in last if b.get("type") == "text") if isinstance(last, list) else last
    imgs = sum(1 for m in messages if isinstance(m.get("content"), list) and any(b.get("type") == "image" for b in m["content"]))
    doc = "DOC:" + system.split("Document: ")[1].split("\n")[0] if "STUDY DOCUMENT MODE" in system else "plain"
    vis = f" IMG:{imgs}" if imgs else ""
    return "**Nova (%s%s):**\n- reply to: %s\n1. step one" % (doc, vis, text)


tutor_api.call_llm = fake
os.environ["ANTHROPIC_API_KEY"] = "test-key-not-real"
app = FastAPI(); app.include_router(tutor_api.router)
app.mount("/", StaticFiles(directory=os.path.dirname(os.path.dirname(__file__)), html=True))