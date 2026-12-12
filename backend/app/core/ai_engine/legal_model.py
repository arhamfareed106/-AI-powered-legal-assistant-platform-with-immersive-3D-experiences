"""
Legal AI Engine - Real OpenAI Integration
Implements RAG pipeline for legal document analysis and chat
"""
import os
from typing import List, Dict, Optional, Any
import openai
from openai import OpenAI
import tiktoken
from datetime import datetime

class LegalAIEngine:
    def __init__(self):
        """Initialize the AI engine with OpenAI client"""
        api_key = os.getenv("OPENAI_API_KEY")
        if api_key and not api_key.startswith("your-"):
            self.client = OpenAI(api_key=api_key)
            self.enabled = True
        else:
            self.client = None
            self.enabled = False
            print("⚠️  OpenAI API key not configured - AI features will be limited")
        
        self.model = "gpt-4"  # or gpt-3.5-turbo for cost savings
        self.embedding_model = "text-embedding-ada-002"
        self.max_tokens = 2000
        self.temperature = 0.7
        
    def count_tokens(self, text: str, model: str = "gpt-4") -> int:
        """Count tokens in text"""
        try:
            encoding = tiktoken.encoding_for_model(model)
            return len(encoding.encode(text))
        except:
            # Rough estimate if tiktoken fails
            return len(text.split()) * 1.3
    
    def create_legal_system_prompt(self) -> str:
        """Create system prompt for legal assistant"""
        return """You are an expert legal AI assistant. Your role is to:
1. Provide accurate legal information and guidance
2. Help analyze legal documents and cases
3. Answer questions about law and legal procedures
4. ALWAYS cite sources when possible
5. NEVER provide specific legal advice - recommend consulting a licensed attorney for specific situations
6. Be clear about jurisdictional limitations
7. Use clear, professional language

When uncertain, say so. When information could vary by jurisdiction, mention that.
Your responses should be helpful, accurate, and educational."""

    async def generate_response(
        self,
        messages: List[Dict[str, str]],
        context: Optional[Dict[str, Any]] = None,
        stream: bool = False
    ) -> Dict[str, Any]:
        """
        Generate AI response for conversation
        
        Args:
            messages: List of message dicts with 'role' and 'content'
            context: Optional context (documents, cases, etc.)
            stream: Whether to stream response
        
        Returns:
            Dict with response, tokens used, cost estimate
        """
        if not self.enabled:
            return {
                "content": "AI features are not configured. Please set OPENAI_API_KEY.",
                "tokens": 0,
                "cost": 0.0,
                "model": "none"
            }
        
        try:
            # Prepare messages with system prompt
            full_messages = [
                {"role": "system", "content": self.create_legal_system_prompt()}
            ]
            
            # Add context if provided
            if context:
                context_message = self._format_context(context)
                if context_message:
                    full_messages.append({
                        "role": "system",
                        "content": f"Additional context:\n{context_message}"
                    })
            
            # Add conversation messages
            full_messages.extend(messages)
            
            # Count input tokens
            input_text = "\n".join([m["content"] for m in full_messages])
            input_tokens = self.count_tokens(input_text)
            
            # Generate response
            response = self.client.chat.completions.create(
                model=self.model,
                messages=full_messages,
                max_tokens=self.max_tokens,
                temperature=self.temperature,
                n=1,
            )
            
            # Extract response
            message = response.choices[0].message
            content = message.content
            finish_reason = response.choices[0].finish_reason
            
            # Calculate tokens and cost
            output_tokens = response.usage.completion_tokens
            total_tokens = response.usage.total_tokens
            
            # Rough cost estimate (GPT-4 pricing)
            input_cost = (input_tokens / 1000) * 0.03  # $0.03 per 1K input tokens
            output_cost = (output_tokens / 1000) * 0.06  # $0.06 per 1K output tokens
            total_cost = input_cost + output_cost
            
            return {
                "content": content,
                "finish_reason": finish_reason,
                "tokens": {
                    "input": input_tokens,
                    "output": output_tokens,
                    "total": total_tokens
                },
                "cost": round(total_cost, 4),
                "model": self.model,
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error generating AI response: {e}")
            return {
                "content": f"Error generating response: {str(e)}",
                "error": True,
                "tokens": 0,
                "cost": 0.0
            }
    
    def _format_context(self, context: Dict[str, Any]) -> str:
        """Format context information for AI"""
        parts = []
        
        if context.get("documents"):
            docs = context["documents"]
            parts.append(f"Relevant documents: {len(docs)}")
            for doc in docs[:3]:  # Include first 3 docs
                parts.append(f"- {doc.get('title', 'Unknown')}: {doc.get('summary', '')[:200]}")
        
        if context.get("case"):
            case = context["case"]
            parts.append(f"Case: {case.get('title', 'Unknown')}")
            parts.append(f"Status: {case.get('status', 'Unknown')}")
        
        if context.get("jurisdiction"):
            parts.append(f"Jurisdiction: {context['jurisdiction']}")
        
        return "\n".join(parts)
    
    async def analyze_document(self, document_text: str, document_type: str = "contract") -> Dict[str, Any]:
        """
        Analyze a legal document
        
        Args:
            document_text: The text content of the document
            document_type: Type of document (contract, pleading, brief, etc.)
        
        Returns:
            Analysis with summary, key points, risks, recommendations
        """
        if not self.enabled:
            return {"error": "AI not configured"}
        
        try:
            # Truncate if too long
            max_length = 10000
            if len(document_text) > max_length:
                document_text = document_text[:max_length] + "...[truncated]"
            
            prompt = f"""Analyze this {document_type} and provide:
1. A brief summary (2-3 sentences)
2. Key points (bullet list)
3. Potential risks or concerns
4. Recommendations

Document:
{document_text}

Provide a structured analysis."""

            response = await self.generate_response([
                {"role": "user", "content": prompt}
            ])
            
            return {
                "summary": response["content"],
                "tokens": response["tokens"],
                "cost": response["cost"],
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error analyzing document: {e}")
            return {"error": str(e)}
    
    async def generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for text chunks (for RAG)"""
        if not self.enabled:
            return []
        
        try:
            response = self.client.embeddings.create(
                model=self.embedding_model,
                input=texts
            )
            return [item.embedding for item in response.data]
        except Exception as e:
            print(f"Error generating embeddings: {e}")
            return []
    
    async def search_similar(self, query: str, document_embeddings: List[Dict]) -> List[Dict]:
        """
        Search for similar documents using embeddings
        
        Args:
            query: Search query
            document_embeddings: List of dicts with 'id', 'embedding', 'text'
        
        Returns:
            Sorted list of relevant documents
        """
        if not self.enabled or not document_embeddings:
            return []
        
        try:
            # Get query embedding
            query_emb = await self.generate_embeddings([query])
            if not query_emb:
                return []
            
            query_vector = query_emb[0]
            
            # Calculate cosine similarity
            import numpy as np
            results = []
            for doc in document_embeddings:
                doc_vector = doc["embedding"]
                similarity = np.dot(query_vector, doc_vector) / (
                    np.linalg.norm(query_vector) * np.linalg.norm(doc_vector)
                )
                results.append({
                    **doc,
                    "similarity": float(similarity)
                })
            
            # Sort by similarity
            results.sort(key=lambda x: x["similarity"], reverse=True)
            return results[:5]  # Return top 5
            
        except Exception as e:
            print(f"Error in similarity search: {e}")
            return []
