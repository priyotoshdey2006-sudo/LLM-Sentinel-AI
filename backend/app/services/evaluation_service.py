
import os
import json
import asyncio
import time
from pathlib import Path
from datetime import datetime, timezone

from dotenv import load_dotenv
from groq import Groq, AsyncGroq, RateLimitError

from deepeval import evaluate
from deepeval.models import DeepEvalBaseLLM
from deepeval.test_case import LLMTestCase
from deepeval.metrics import (
    AnswerRelevancyMetric,
    FaithfulnessMetric,
    HallucinationMetric,
)

# Load environment variables
load_dotenv(Path(__file__).resolve().parents[2] / ".env")


class GroqEvalModel(DeepEvalBaseLLM):

    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        self.model_name = "openai/gpt-oss-120b"

        if not self.api_key:
            raise ValueError(
                "GROQ_API_KEY is missing from backend/.env"
            )

        self.client = Groq(api_key=self.api_key)
        self.async_client = AsyncGroq(api_key=self.api_key)

    def load_model(self):
        return self.client

    def get_model_name(self):
        return self.model_name

    def generate(self, prompt: str, schema=None):

        for attempt in range(3):
            try:
                response = self.client.chat.completions.create(
                    model=self.model_name,
                    messages=[
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0,
                )

                content = response.choices[0].message.content or ""

                if schema:
                    return schema.model_validate_json(content)

                return content

            except RateLimitError:
                if attempt == 2:
                    raise
                time.sleep(15)

    async def a_generate(self, prompt: str, schema=None):

        for attempt in range(3):
            try:
                response = await self.async_client.chat.completions.create(
                    model=self.model_name,
                    messages=[
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0,
                )

                content = response.choices[0].message.content or ""

                if schema:
                    return schema.model_validate_json(content)

                return content

            except RateLimitError:
                if attempt == 2:
                    raise
                await asyncio.sleep(15)


def run_evaluation(
    question: str,
    answer: str,
    context: str
):

    evaluator = GroqEvalModel()

    test_case = LLMTestCase(
        input=question,
        actual_output=answer,
        context=[context],
        retrieval_context=[context],
    )

    metrics = [
        AnswerRelevancyMetric(
            threshold=0.5,
            model=evaluator,
        ),
        FaithfulnessMetric(
            threshold=0.5,
            model=evaluator,
        ),
        HallucinationMetric(
            threshold=0.5,
            model=evaluator,
        ),
    ]

    # Run DeepEval evaluation
    evaluation_result = evaluate(
        [test_case],
        metrics,
    )

    # Extract actual metric results
    metric_results = (
        evaluation_result.test_results[0].metrics_data
    )

    metric_report = {}

    for metric in metric_results:
        metric_report[metric.name] = {
            "score": metric.score,
            "passed": metric.success,
            "reason": metric.reason,
        }

    # Generate report
    results = {
        "timestamp": datetime.now(
            timezone.utc
        ).isoformat(),

        "question": question,
        "answer": answer,
        "evaluator": "Groq",

        "metrics": metric_report,

        "summary": {
            "total_metrics": len(metric_report),
            "passed": sum(
                1 for item in metric_report.values()
                if item["passed"]
            ),
            "failed": sum(
                1 for item in metric_report.values()
                if not item["passed"]
            ),
        },
    }

    # Save report
    reports_dir = (
        Path(__file__).resolve().parents[2] / "reports"
    )

    reports_dir.mkdir(
        parents=True,
        exist_ok=True,
    )

    report_file = (
        reports_dir / "evaluation_report.json"
    )

    report_file.write_text(
        json.dumps(
            results,
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    print(f"\nEvaluation report saved: {report_file}")

    return results
