"""Central Gemini model configuration for Spektrum.

Keep secrets (such as GEMINI_API_KEY) in `.env`; configure model IDs here.
"""

# Calibrated routing, PDF visual triage, and evidence review (Decisions API v1beta).
DECISION_MODEL = "gemini-decision-1"

# Lightweight, fast, low-cost LLM for parameter extraction, short clarifications,
# pasted-excerpt writing, and chart column binding (plot_table).
FAST_MODEL = "gemini-3.5-flash-lite"

# Main multimodal & reasoning LLM for grounded synthesis, multi-round document tools,
# and visual OCR on scanned pages / embedded images.
HYDROGEN_MODEL = "gemini-4-hydrogen"

# Narrative synthesis model for corpus PDF explanations (defaults to HYDROGEN_MODEL).
SYNTHESIS_MODEL = HYDROGEN_MODEL

# Multimodal semantic embeddings for uploaded passages (768 dimensions).
EMBEDDING_MODEL = "gemini-embedding-2"
EMBEDDING_DIM = 768

MODEL_TIERS = {
    "fast": FAST_MODEL,
    "hydrogen": HYDROGEN_MODEL,
}
