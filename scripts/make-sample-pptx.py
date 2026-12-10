"""Writes fixtures/files/sample.pptx for the file viewer.

Uses python-pptx, whose default template was saved by PowerPoint, so the result is shaped
like real lecture decks. Run: pip install python-pptx && python3 scripts/make-sample-pptx.py
"""
from pathlib import Path

from pptx import Presentation

OUT = Path(__file__).resolve().parent.parent / "fixtures" / "files" / "sample.pptx"

prs = Presentation()
prs.slide_width, prs.slide_height = 12192000, 6858000  # 16:9
for title, body in [
    ("Graph algorithms", "SCS2201 · Lecture 1 (sample)"),
    ("Breadth-first search", "Visit neighbours level by level using a queue"),
    ("Dijkstra", "Shortest paths with non-negative weights"),
]:
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    slide.shapes.title.text = title
    slide.placeholders[1].text = body
prs.save(OUT)
print(f"wrote {OUT}")
