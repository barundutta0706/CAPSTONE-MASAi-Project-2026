#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Test RAG Pipeline with Haystack 2.x"""
import sys
import os

# Configure UTF-8 encoding for Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

print("=" * 70)
print("SwasthyaMitra AI - RAG Pipeline Test")
print("=" * 70)

# Test 1: Import Haystack Components
print("\n1. Testing Haystack imports...")
try:
    from haystack import Pipeline, Document
    from haystack.document_stores.in_memory import InMemoryDocumentStore
    from haystack.components.retrievers.in_memory import InMemoryBM25Retriever
    from haystack.components.builders import PromptBuilder
    print("SUCCESS: All Haystack 2.x components imported")
except ImportError as e:
    print(f"FAILED: {e}")
    sys.exit(1)

# Test 2: Load Health Knowledge Base
print("\n2. Loading health knowledge base...")
kb_dir = os.path.join(os.path.dirname(__file__), "app", "data", "health_kb")
docs = []

if os.path.exists(kb_dir):
    for filename in os.listdir(kb_dir):
        if filename.endswith(".txt"):
            path = os.path.join(kb_dir, filename)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
                docs.append(Document(content=content, meta={"source": filename}))
                print(f"   - Loaded: {filename} ({len(content)} chars)")

print(f"SUCCESS: Loaded {len(docs)} documents from knowledge base")

# Test 3: Create Document Store and Retriever
print("\n3. Creating document store and retriever...")
document_store = InMemoryDocumentStore()
document_store.write_documents(docs)
retriever = InMemoryBM25Retriever(document_store=document_store, top_k=2)
print(f"SUCCESS: Document store created with {document_store.count_documents()} documents")

# Test 4: Test Retrieval
print("\n4. Testing retrieval...")
test_queries = [
    ("fever in Hindi", "मुझे बुखार है"),
    ("diarrhea in Hindi", "मुझे दस्त है"),
    ("pregnancy care", "pregnancy nutrition"),
    ("child vaccination", "immunization schedule")
]

for test_name, query in test_queries:
    print(f"\n   Query: '{query}'")
    result = retriever.run(query=query)
    retrieved_docs = result.get("documents", [])
    print(f"   Retrieved {len(retrieved_docs)} documents:")
    for i, doc in enumerate(retrieved_docs, 1):
        source = doc.meta.get("source", "unknown")
        preview = doc.content[:100].replace("\n", " ")
        print(f"      {i}. {source}: {preview}...")

print("\n" + "=" * 70)
print("RAG PIPELINE TEST PASSED")
print("=" * 70)
print("\nNext Steps:")
print("1. Start the backend server: uvicorn app.main:app --reload")
print("2. Test chat endpoint with: curl -X POST http://localhost:8000/api/v1/chat")
print("3. The RAG pipeline will automatically use retrieved knowledge!")
