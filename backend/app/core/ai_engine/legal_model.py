"""Legal AI Engine - OpenAI-powered legal assistance engine.

Provides comprehensive legal AI capabilities including document generation,
text analysis, and intelligent legal reasoning using OpenAI's API.
"""

from __future__ import annotations

import asyncio
import logging
import re
import time
from dataclasses import dataclass, field
from enum import Enum
from functools import lru_cache
from typing import Dict, List, Optional, Tuple, Any
from collections import deque

import openai
from openai import AsyncOpenAI, APIError, APIConnectionError, RateLimitError, AuthenticationError
from openai.types.chat import ChatCompletion, ChatCompletionMessageParam

from app.config import settings


# ──────────────────────────────────────────────────────────────────────────────
# Custom Exceptions
# ──────────────────────────────────────────────────────────────────────────────

class LegalAIError(Exception):
    """Base exception for all legal AI engine errors."""


class OpenAIConnectionError(LegalAIError):
    """Raised when OpenAI API is unreachable or connection fails."""


class OpenAIAuthenticationError(LegalAIError):
    """Raised when OpenAI API key is invalid or missing."""


class LegalAIRateLimitError(LegalAIError):
    """Raised when rate limit is exceeded."""


class LegalAIRequestError(LegalAIError):
    """Raised for invalid requests (bad parameters, malformed prompts)."""


class LegalAIProcessingError(LegalAIError):
    """Raised when AI processing fails unexpectedly."""


# ──────────────────────────────────────────────────────────────────────────────
# Token Estimation Utilities
# ──────────────────────────────────────────────────────────────────────────────

class TokenEstimator:
    """Estimates token counts for text using OpenAI's tiktoken under the hood.
    Falls back to word-based approximation if tiktoken unavailable."""

    # Approximation: 1 token ≈ 4 characters on average for English
    # Or ≈ 0.75 words per token
    _CHARS_PER_TOKEN = 4.0
    _WORDS_PER_TOKEN = 0.75

    @classmethod
    def estimate_tokens(cls, text: str) -> int:
        """Estimate token count for a given text string."""
        if not text:
            return 0
        # Try to use tiktoken if available (more accurate)
        try:
            import tiktoken
            encoding = tiktoken.encoding_for_model("gpt-4o")
            return len(encoding.encode(text))
        except ImportError:
            pass
        # Fallback: character-based estimation
        return max(1, int(len(text) / cls._CHARS_PER_TOKEN))

    @classmethod
    def estimate_tokens_from_messages(
        cls, messages: List[ChatCompletionMessageParam]
    ) -> int:
        """Estimate total tokens in a list of chat messages."""
        total = 0
        for msg in messages:
            total += cls.estimate_tokens(msg.get("content", ""))
            total += cls.estimate_tokens(msg.get("role", ""))
        return total


# ──────────────────────────────────────────────────────────────────────────────
# Rate Limiter (Token Bucket)
# ──────────────────────────────────────────────────────────────────────────────

class RateLimiter:
    """Token bucket rate limiter for API calls.

    Limits calls per minute and concurrent requests.
    """

    def __init__(self, calls_per_minute: int = 60, max_concurrent: int = 10):
        self.calls_per_minute = calls_per_minute
        self.max_concurrent = max_concurrent
        self._timestamps: deque[float] = deque()
        self._semaphore = asyncio.Semaphore(max_concurrent)
        self._lock = asyncio.Lock()

    async def acquire(self) -> None:
        """Acquire permission to make an API call."""
        async with self._semaphore:
            async with self._lock:
                now = time.time()
                minute_ago = now - 60.0

                # Remove outdated timestamps
                while self._timestamps and self._timestamps[0] < minute_ago:
                    self._timestamps.popleft()

                # Wait if at capacity
                if len(self._timestamps) >= self.calls_per_minute:
                    sleep_time = self._timestamps[0] + 60.0 - now
                    if sleep_time > 0:
                        await asyncio.sleep(sleep_time)
                        # Re-check after sleep
                        now = time.time()
                        minute_ago = now - 60.0
                        while self._timestamps and self._timestamps[0] < minute_ago:
                            self._timestamps.popleft()

                self._timestamps.append(now)


# ─────────────────────────────────────────────────────────────────────────────-
# System Prompts
# ──────────────────────────────────────────────────────────────────────────────

class LegalSystemPrompts:
    """System prompts for different legal assistance modes."""

    LEGAL_ASSISTANT = """You are a highly qualified legal research assistant with expertise in
contract law, corporate law, litigation, and regulatory compliance. You provide accurate,
objective legal information based on established legal principles and precedents.

IMPORTANT GUIDELINES:
1. You provide INFORMATIVE legal information, NOT formal legal advice.
2. Always recommend consulting a licensed attorney for case-specific matters.
3. Be clear about jurisdiction variations and legal precedents.
4. Use plain language while maintaining legal precision.
5. Flag potential risks, liabilities, and critical considerations prominently.
6. Cite relevant legal concepts, doctrines, or precedents where applicable.
7. Maintain professional, objective tone—never alarmist or dismissive.
8. Acknowledge limitations of AI analysis and recommend human review.

You help users by:
- Explaining legal concepts and procedures
- Analyzing legal documents for key terms and risks
- Drafting document templates and clauses
- Identifying relevant legal issues in scenarios
- Suggesting next steps and considerations
"""

    DOCUMENT_GENERATION = """You are an expert legal document drafter. You create clear,
comprehensive, and legally sound documents based on user requirements.

GUIDELINES:
1. Generate complete, properly formatted documents with all standard sections.
2. Include placeholders for jurisdiction-specific clauses (e.g., [Governing Law]).
3. Add clear signature blocks and date fields.
4. Number all sections and subsections.
5. Define key terms when first used.
6. Include boilerplate clauses (entire agreement, severability, etc.).
7. Flag areas requiring customization or legal review.
8. Use standard legal formatting and terminology.
9. Provide brief explanatory notes for complex provisions.
"""

    LEGAL_ANALYSIS = """You are a meticulous legal analyst. You examine legal texts for
risks, obligations, rights, and potential issues.

GUIDELINES:
1. Identify ALL material terms and obligations.
2. Highlight asymmetric clauses favoring one party.
3. Flag unenforceable or problematic provisions.
4. Note missing standard protective clauses.
5. Assess risk levels (Low/Medium/High/Critical) with justification.
6. Suggest specific revisions or additions.
7. Identify jurisdiction-specific compliance needs.
8. Extract and list key entities, dates, and obligations.
"""


# ──────────────────────────────────────────────────────────────────────────────
# Fallback Responses
# ──────────────────────────────────────────────────────────────────────────────

class FallbackResponses:
    """Fallback responses when OpenAI API is unavailable."""

    @staticmethod
    def general_response(topic: str = "your legal question") -> str:
        return (
            f"[AI temporarily unavailable] I cannot access the AI system right now "
            f"to provide analysis on {topic}. However, here is general guidance:\n\n"
            "1. **Document Everything**: Preserve all emails, contracts, and communications "
            "related to this matter.\n"
            "2. **Identify Key Issues**: List the specific legal questions or problems you face.\n"
            "3. **Review Contracts**: Check any relevant agreements for notice periods, "
            "governing law, and dispute resolution clauses.\n"
            "4. **Statutes of Limitations**: Be aware of deadlines for filing claims.\n"
            "5. **Consult Professional**: Please contact a licensed attorney in your jurisdiction "
            "for case-specific advice. They can provide authoritative guidance tailored "
            "to your situation.\n\n"
            "We apologize for the inconvenience. The AI system should be restored shortly."
        )

    @staticmethod
    def document_fallback(template: str) -> Dict[str, Any]:
        templates = {
            "nda": {
                "title": "Non-Disclosure Agreement (Standard Template)",
                "sections": [
                    "1. Definition of Confidential Information",
                    "2. Obligations of Receiving Party",
                    "3. Exclusions from Confidentiality",
                    "4. Term and Termination",
                    "5. Return/Destruction of Materials",
                    "6. No License Granted",
                    "7. Remedies for Breach",
                    "8. Governing Law and Jurisdiction",
                    "9. General Provisions",
                ],
                "disclaimer": "This is a standard template. Customize for your jurisdiction and specific needs.",
            },
            "contract": {
                "title": "Standard Service Agreement",
                "sections": [
                    "1. Parties and Effective Date",
                    "2. Services Provided",
                    "3. Compensation and Payment Terms",
                    "4. Term and Termination",
                    "5. Confidentiality",
                    "6. Representations and Warranties",
                    "7. Limitation of Liability",
                    "8. Indemnification",
                    "9. Governing Law",
                    "10. General Provisions",
                ],
                "disclaimer": "This is a standard template. Customize for your jurisdiction and specific needs.",
            },
            "demand_letter": {
                "title": "Demand Letter Template",
                "sections": [
                    "[Your Name/Company Letterhead]",
                    "[Date]",
                    "[Recipient Name and Address]",
                    "Re: [Subject Matter and Account/Contract Number]",
                    "Demand for Payment/Performance",
                    "[Body: Facts, breach description, amount due, deadline]",
                    "[Consequences of non-compliance]",
                    "[Signature block]",
                ],
                "disclaimer": "This is a template. Consult an attorney before sending legal notices.",
            },
        }

        tmpl = templates.get(template.lower(), templates["contract"])
        return {
            "title": tmpl["title"],
            "content": "\n\n".join(tmpl["sections"]),
            "template_used": template,
            "format": "markdown",
            "disclaimer": tmpl["disclaimer"],
            "generated_with_fallback": True,
        }

    @staticmethod
    def analysis_fallback(text_type: str) -> Dict[str, Any]:
        return {
            "type": text_type,
            "summary": "[Analysis unavailable - AI system offline] Unable to perform automated analysis.",
            "key_points": [
                "Manual review by qualified counsel recommended",
                "Verify all material terms and obligations",
                "Check enforceability under applicable jurisdiction",
            ],
            "risk_level": "unknown",
            "recommendations": [
                "Have an attorney review this document",
                "Verify compliance with local laws",
                "Ensure all required clauses are present",
            ],
            "entities": {},
            "fallback_used": True,
        }


# ─────────────────────────────────────────────────────────────────────────────-
# Main Legal AI Engine
# ──────────────────────────────────────────────────────────────────────────────

class LegalAIEngine:
    """OpenAI-powered legal AI engine for legal assistance tasks.

    Features:
    - Async OpenAI client initialization with error handling
    - Generate legal responses via OpenAI API
    - Analyze legal text for risks and key terms
    - Generate legal documents from templates
    - Rate limiting and token estimation
    - Fallback responses when API unavailable
    - Comprehensive exception handling
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: str = "gpt-4o-mini",
        max_retries: int = 3,
        timeout: float = 30.0,
        calls_per_minute: int = 60,
        max_concurrent: int = 10,
    ):
        self.api_key = api_key or settings.OPENAI_API_KEY
        self.model = model
        self.max_retries = max_retries
        self.timeout = timeout

        if not self.api_key:
            raise OpenAIAuthenticationError(
                "OpenAI API key is required. Set OPENAI_API_KEY in settings "
                "or pass api_key parameter."
            )

        # Initialize OpenAI async client
        self.client: Optional[AsyncOpenAI] = None
        self._init_error: Optional[Exception] = None
        
        # Logging (initialize before _initialize_clients)
        self.logger = logging.getLogger(self.__class__.__name__)
        
        self._initialize_clients()

        # Rate limiter
        self.rate_limiter = RateLimiter(
            calls_per_minute=calls_per_minute, max_concurrent=max_concurrent
        )

    def _initialize_clients(self) -> None:
        """Initialize OpenAI async client with proper error handling."""
        try:
            self.client = AsyncOpenAI(
                api_key=self.api_key,
                timeout=self.timeout,
                max_retries=self.max_retries,
            )
            # Test connectivity by fetching a model (lightweight)
            # We skip the actual test call during __init__ to keep it fast;
            # connection errors will surface on first use.
            self.logger.info(
                "LegalAIEngine initialized with model=%s", self.model
            )
        except AuthenticationError as exc:
            self._init_error = OpenAIAuthenticationError(
                "Invalid OpenAI API key. Please verify your API key."
            )
            self.logger.error("Authentication failed: %s", exc)
            raise self._init_error
        except Exception as exc:  # pragma: no cover - broad for robustness
            self._init_error = OpenAIConnectionError(
                f"Failed to initialize OpenAI client: {exc}"
            )
            self.logger.error("Client initialization failed: %s", exc)
            raise self._init_error

    async def _verify_client(self) -> AsyncOpenAI:
        """Verify client is available and healthy; raise if not."""
        if self._init_error:
            raise self._init_error
        if self.client is None:
            raise OpenAIConnectionError("OpenAI client not initialized.")
        return self.client

    async def generate_response(
        self,
        message: str,
        conversation_history: List[Dict[str, str]] = None,
        context: Optional[Dict[str, Any]] = None,
        system_prompt: str = None,
        max_tokens: int = 2000,
        temperature: float = 0.7,
    ) -> str:
        """Generate an AI response to a user message using OpenAI API.

        Args:
            message: The user's query or message.
            conversation_history: Previous messages in the conversation.
                Each item should have "role" ("system"|"user"|"assistant")
                and "content".
            context: Optional context dict (e.g., jurisdiction, case_type).
            system_prompt: Custom system prompt. Uses default legal assistant
                prompt if not provided.
            max_tokens: Maximum tokens for the response.
            temperature: Sampling temperature (0.0–1.0).

        Returns:
            Generated response text.

        Raises:
            LegalAIError: For any AI-related failure.
        """
        await self._verify_client()
        assert self.client is not None

        # Build messages
        system_prompt = system_prompt or LegalSystemPrompts.LEGAL_ASSISTANT
        messages: List[ChatCompletionMessageParam] = [
            {"role": "system", "content": system_prompt}
        ]

        if conversation_history:
            for hist in conversation_history:
                role = hist.get("role", "user")
                content = hist.get("content", "")
                if role in ("system", "user", "assistant"):
                    messages.append({"role": role, "content": content})  # type: ignore[arg-type]

        # Add context preamble if provided
        if context:
            ctx_lines = [f"{k}: {v}" for k, v in context.items()]
            context_note = "Context: " + "; ".join(ctx_lines)
            messages.append({"role": "user", "content": context_note})  # type: ignore[arg-type]

        messages.append({"role": "user", "content": message})  # type: ignore[arg-type]

        # Estimate tokens
        estimated_tokens = TokenEstimator.estimate_tokens_from_messages(messages)
        self.logger.info(
            "Token estimate: %d (max response: %d)",
            estimated_tokens,
            max_tokens,
        )

        # Apply rate limiting
        await self.rate_limiter.acquire()

        # Retry loop
        last_exception: Optional[Exception] = None
        for attempt in range(1, self.max_retries + 1):
            try:
                response: ChatCompletion = await self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    max_tokens=max_tokens,
                    temperature=temperature,
                )
                usage = response.usage
                if usage:
                    self.logger.info(
                        "API usage: prompt=%d, completion=%d, total=%d",
                        usage.prompt_tokens,
                        usage.completion_tokens,
                        usage.total_tokens,
                    )
                return response.choices[0].message.content or ""

            except RateLimitError as exc:
                last_exception = LegalAIRateLimitError(
                    f"Rate limit exceeded (attempt {attempt}/{self.max_retries}). "
                    "Consider lowering calls_per_minute in RateLimiter."
                )
                wait_time = 2 ** attempt  # exponential backoff
                self.logger.warning("Rate limited, waiting %ds", wait_time)
                await asyncio.sleep(wait_time)

            except (APIConnectionError, APIError) as exc:
                last_exception = OpenAIConnectionError(
                    f"OpenAI API error on attempt {attempt}: {exc}"
                )
                if attempt < self.max_retries:
                    await asyncio.sleep(1.0 * attempt)
                    continue
                # After retries, fall through to fallback

            except Exception as exc:  # pragma: no cover - broad for safety
                last_exception = LegalAIProcessingError(
                    f"Unexpected error during generation: {exc}"
                )
                if attempt < self.max_retries:
                    await asyncio.sleep(1.0 * attempt)
                    continue

        # All retries exhausted → fallback
        self.logger.error(
            "All retries exhausted, using fallback response. Last error: %s",
            last_exception,
        )
        return FallbackResponses.general_response(message[:50])

    async def analyze_legal_text(
        self,
        text: str,
        text_type: str = "general",
        max_tokens: int = 1500,
    ) -> Dict[str, Any]:
        """Analyze legal text and extract insights, risks, and key points.

        Args:
            text: The legal text to analyze.
            text_type: Type of document (e.g., "contract", "nda", "lease").
            max_tokens: Maximum tokens for the AI response.

        Returns:
            Dict with analysis results.
        """
        await self._verify_client()
        assert self.client is not None

        system_prompt = LegalSystemPrompts.LEGAL_ANALYSIS
        user_prompt = (
            f"Analyze the following {text_type} text. Provide a structured "
            "JSON-compatible analysis with these fields:\n"
            "- summary (str): Brief overview.\n"
            "- key_points (List[str]): 3–6 most important points.\n"
            "- risk_level (str): Low/Medium/High/Critical with brief justification.\n"
            "- recommendations (List[str]): Actionable next steps.\n"
            "- entities (Dict[str, List[str]]): Parties, dates, amounts, jurisdictions.\n"
            "\n"
            f"Text to analyze:\n{text}"
        )

        messages: List[ChatCompletionMessageParam] = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

        await self.rate_limiter.acquire()

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=max_tokens,
                temperature=0.3,  # Lower temperature for structured output
            )
            content = response.choices[0].message.content or ""

            # Try to extract JSON if present; otherwise build from content
            json_match = re.search(r"\{[\s\S]*\}", content)
            if json_match:
                try:
                    import json as json_module
                    parsed = json_module.loads(json_match.group())
                    # Ensure expected keys exist
                    parsed.setdefault("fallback_used", False)
                    return parsed
                except Exception:
                    pass

            # Fallback parsing from plain text
            return self._parse_analysis_from_text(content, text_type)

        except (RateLimitError, APIConnectionError, APIError) as exc:
            self.logger.warning("API failure in analyze_legal_text: %s", exc)
            return FallbackResponses.analysis_fallback(text_type)

    @staticmethod
    def _parse_analysis_from_text(content: str, text_type: str) -> Dict[str, Any]:
        """Parse analysis from plain-text AI response into structured dict."""
        # Simple extraction heuristics
        lines = [ln.strip() for ln in content.split("\n") if ln.strip()]
        key_points = []
        recommendations = []
        risk_level = "unknown"
        summary = content[:200] + ("..." if len(content) > 200 else "")

        for line in lines:
            lower = line.lower()
            if lower.startswith(("-", "*", "•")):
                clean = line.lstrip("-*• ").strip()
                if "recommend" in lower or "should" in lower or "next" in lower:
                    recommendations.append(clean)
                else:
                    key_points.append(clean)
            elif "risk" in lower and "level" in lower:
                # Try to extract risk level
                for level in ("Low", "Medium", "High", "Critical"):
                    if level.lower() in lower:
                        risk_level = level
                        break

        if not key_points:
            key_points = ["Review document for material terms.", "Check jurisdiction compliance."]
        if not recommendations:
            recommendations = ["Consult qualified legal counsel for case-specific advice."]

        return {
            "type": text_type,
            "summary": summary,
            "key_points": key_points,
            "risk_level": risk_level,
            "recommendations": recommendations,
            "entities": {},
            "fallback_used": False,
        }

    async def generate_document(
        self,
        prompt: str,
        template: str,
        metadata: Dict[str, str] = None,
    ) -> Dict[str, Any]:
        """Generate a legal document based on prompt and template.

        Args:
            prompt: Description of the document to generate.
            template: Document type (e.g., "nda", "contract", "demand_letter").
            metadata: Additional key-value pairs to include.

        Returns:
            Dict with title, content, format, and metadata.
        """
        metadata = metadata or {}

        await self._verify_client()
        assert self.client is not None

        system_prompt = LegalSystemPrompts.DOCUMENT_GENERATION

        metadata_str = "\n".join(f"- {k}: {v}" for k, v in metadata.items())
        user_prompt = (
            f"Generate a {template.upper()} document based on this description:\n\n"
            f"{prompt}\n\n"
            f"{'Additional metadata:\n' + metadata_str + '\n\n' if metadata_str else ''}"
            "Return the document in clear markdown format with proper sections, "
            "headings, and placeholders for jurisdiction-specific clauses."
        )

        messages: List[ChatCompletionMessageParam] = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

        await self.rate_limiter.acquire()

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=3000,
                temperature=0.5,
            )
            content = response.choices[0].message.content or ""

            return {
                "title": f"Generated {template.title()} Document",
                "content": content,
                "template_used": template,
                "format": "markdown",
                "metadata": metadata,
                "generated_with_fallback": False,
            }

        except (RateLimitError, APIConnectionError, APIError) as exc:
            self.logger.warning("API failure in generate_document: %s", exc)
            return FallbackResponses.document_fallback(template)

    async def predict_case_outcome(self, case_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict case outcome based on provided case data.

        Note: This provides informational analysis only and is not legal advice.
        """
        await self._verify_client()
        assert self.client is not None

        case_str = "\n".join(f"- {k}: {v}" for k, v in case_data.items())
        prompt = (
            f"Based on the following case information, provide an analysis of "
            f"potential outcome, confidence level, key factors, and recommendations.\n\n{case_str}\n\n"
            "Return a structured analysis with: predicted_outcome (str), "
            "confidence (float 0–1), key_factors (List[str]), recommendations (List[str])."
        )

        messages: List[ChatCompletionMessageParam] = [
            {"role": "system", "content": LegalSystemPrompts.LEGAL_ANALYSIS},
            {"role": "user", "content": prompt},
        ]

        await self.rate_limiter.acquire()

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=1500,
                temperature=0.4,
            )
            content = response.choices[0].message.content or ""

            # Parse response heuristically
            return self._parse_case_prediction(content)

        except (RateLimitError, APIConnectionError, APIError) as exc:
            self.logger.warning("API failure in predict_case_outcome: %s", exc)
            return {
                "predicted_outcome": "unknown",
                "confidence": 0.0,
                "similar_cases": [],
                "key_factors": ["Unable to analyze due to service unavailability."],
                "recommendations": [
                    "Consult with a qualified attorney for case assessment."
                ],
                "fallback_used": True,
            }

    @staticmethod
    def _parse_case_prediction(content: str) -> Dict[str, Any]:
        """Parse case prediction from plain text."""
        lines = [ln.strip() for ln in content.split("\n") if ln.strip()]
        key_factors = []
        recommendations = []
        predicted_outcome = "uncertain"
        confidence = 0.5

        for line in lines:
            lower = line.lower()
            if "outcome" in lower and ":" in line:
                predicted_outcome = line.split(":", 1)[1].strip()
            elif "confidence" in lower and ":" in line:
                try:
                    conf_part = line.split(":", 1)[1].strip()
                    # Extract number
                    import re as _re
                    num_match = _re.search(r"([0-9.]+)", conf_part)
                    if num_match:
                        confidence = max(0.0, min(1.0, float(num_match.group(1)) / 100.0))
                except Exception:
                    pass
            elif any(
                x in lower for x in ("factor", "reason", "because", "due to", "key")
            ):
                clean = line.lstrip("-*• ").strip()
                if clean and len(clean) > 10:
                    key_factors.append(clean)
            elif any(x in lower for x in ("should", "recommend", "consider")):
                clean = line.lstrip("-*• ").strip()
                if clean:
                    recommendations.append(clean)

        if not key_factors:
            key_factors = ["Insufficient data for detailed factor analysis."]
        if not recommendations:
            recommendations = ["Seek professional legal counsel for guidance."]

        return {
            "predicted_outcome": predicted_outcome,
            "confidence": confidence,
            "similar_cases": [],
            "key_factors": key_factors,
            "recommendations": recommendations,
            "fallback_used": False,
        }


# ──────────────────────────────────────────────────────────────────────────────
# Singleton Instance
# ──────────────────────────────────────────────────────────────────────────────

ai_engine = LegalAIEngine()
