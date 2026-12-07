# Introduction to Large Language Models

> DEMONSTRATION MATERIAL: sample content created to show how the portal works. It is not an official syllabus or course allocation.

## What is an LLM?
A Large Language Model is a neural network trained on large amounts of text to predict the next token in a sequence.

## Core concepts
- **Tokens**: pieces of text the model reads and writes.
- **Transformer**: an architecture that uses attention to relate tokens to each other.
- **Context window**: how much text the model can consider at once.
- **Prompt**: the input that steers the model's output.

## Common limitations
1. Models can produce confident but incorrect statements.
2. Knowledge stops at the training cutoff.
3. Long inputs may be handled less reliably.

## Why retrieval helps
Retrieval-Augmented Generation (RAG) adds relevant documents to the prompt so answers can be grounded in trusted sources.
