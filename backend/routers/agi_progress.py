from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Dict, List, Literal, Optional
from datetime import datetime

try:
    from backend.db import database
    _COL = database.get_collection("agi_progress")
except Exception:
    _COL = None

router = APIRouter(prefix="/api/agi", tags=["AGI Progress"])

DomainKey = Literal["K","RW","M","R","WM","MS","MR","V","A","S"]

class AGIItem(BaseModel):
    model: str = Field(..., examples=["Claude Opus 4.7"])
    year: int = Field(..., examples=[2026])
    # Optional month (1–12) — when present the frontend renders the release as
    # "<month-name>-<year>" (e.g. "juni-2026") locale-aware, otherwise just the year.
    month: Optional[int] = Field(None, ge=1, le=12, examples=[6])
    scores: Dict[DomainKey, int]
    total: int = Field(..., ge=0, le=100)
    created_at: Optional[datetime] = None
    notes: Optional[str] = None
    # Optional honest counterpoint — rendered as a highlighted callout under the
    # notes. Use it when a vendor's headline claims ("beats everyone") outrun the
    # independent evidence, so the UI shows the caveat, not just the benchmark note.
    counterpoint: Optional[str] = None

# Curated AGI progress data — scores on 0-10 scale per domain, total = sum (0-100).
# Domains (Hendrycks et al. 2025, CHC-inspired):
#   K  = General Knowledge          RW = Reading & Writing
#   M  = Mathematical Ability       R  = On-the-Spot Reasoning
#   WM = Working Memory             MS = Long-Term Memory Storage
#   MR = Long-Term Memory Retrieval V  = Visual Processing
#   A  = Auditory Processing        S  = Speed
#
# Note: MS (long-term memory storage) remains the architectural bottleneck for all
# current LLMs (score 0) — they must re-learn context in every interaction.
# Scores are directional approximations synthesized from public benchmarks
# (MMLU, GPQA Diamond, MATH-500, SWE-bench, ARC-AGI-2, HumanEval, etc.).
DEFAULT_DATA: List[AGIItem] = [
    AGIItem(
        model="GPT-4", year=2023,
            scores={"K":8,"RW":6,"M":4,"R":0,"WM":2,"MS":0,"MR":4,"V":0,"A":0,"S":3},
        total=27,
        notes="Baseline frontier model (2023). Strong knowledge/writing, weak reasoning, no native audio/vision-in-reasoning loop.",
    ),
    AGIItem(
        model="GPT-5", year=2025,
            scores={"K":9,"RW":10,"M":10,"R":7,"WM":5,"MS":0,"MR":4,"V":4,"A":6,"S":3},
        total=58,
        notes="Major jump in math, reasoning, and multimodality. Per Hendrycks et al. (2025): ~57% AGI score.",
    ),
    AGIItem(
        model="Claude Opus 4.6", year=2025,
        scores={"K":9,"RW":10,"M":10,"R":8,"WM":6,"MS":0,"MR":5,"V":5,"A":5,"S":3},
        total=61,
        notes="Anthropic late-2025. GPQA Diamond 78.2%, MATH-500 97.1%, SWE-bench Verified 74.0%, WebDev Arena 82.1%, ARC-AGI-2 32.4%.",
    ),
    AGIItem(
        model="Gemini 3.1 Pro", year=2026, month=2,
        scores={"K":9,"RW":9,"M":9,"R":7,"WM":6,"MS":0,"MR":5,"V":6,"A":6,"S":4},
        total=61,
        notes="Google, flagship Gemini Pro line (last major update Feb 2026). By mid-2026 it leads several reasoning benchmarks (GPQA Diamond ~94%). Strong multimodal (visual+audio) and broad knowledge; this breadth score is its early-2026 snapshot.",
    ),
    AGIItem(
        model="Claude Opus 4.7", year=2026, month=3,
        scores={"K":9,"RW":10,"M":10,"R":9,"WM":7,"MS":0,"MR":6,"V":6,"A":6,"S":4},
        total=67,
        notes="Anthropic 2026. SWE-bench Pro 64.3% (leads field), SWE-bench Verified 87.6%, GPQA Diamond 94.2%, +14% on multi-step agentic tasks.",
    ),
    AGIItem(
        model="Claude Opus 4.8", year=2026, month=5,
        scores={"K":9,"RW":10,"M":10,"R":9,"WM":8,"MS":0,"MR":7,"V":7,"A":7,"S":4},
        total=71,
        notes="Anthropic mid-2026. Incremental refinement of Opus 4.7. Improvements in long-context working memory and multimodal (vision + audio) integration. Estimated SWE-bench Verified ~89%, GPQA Diamond ~95%, ARC-AGI-2 ~38%. Reasoning depth and tool-use chains both extended.",
    ),
    AGIItem(
        model="Claude Fable 5", year=2026, month=6,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":9,"MS":0,"MR":8,"V":9,"A":9,"S":5},
        total=80,
        notes="Anthropic juni-2026. Available, but gated behind a special access tier that requires usage credits (not a default/free model). Now publicly ranked on Artificial Analysis (Intelligence Index ~60, Agentic ~52.8). Estimates: ARC-AGI-2 ~55%, near-human multi-step agentic performance, breakthroughs on cross-modal reasoning. Long-term memory storage (MS) remains the unresolved architectural bottleneck for all LLMs of this generation — Fable 5 sits at the upper bound of what is achievable without solving persistent online memory.",
    ),
    # ── Refresh through August 2026 (added 2026-08-13, web-sourced). Scores are
    # CHC-breadth approximations mapped from public benchmarks + leaderboards —
    # a directional indicator, NOT a task-benchmark ranking. Note the deliberate
    # divergence for text-first open-weight models (Kimi): they can lead coding /
    # reasoning benchmarks yet score lower HERE because this metric weights native
    # vision (V) and audio (A) equally with the other domains.
    AGIItem(
        model="Kimi K2.6", year=2026, month=4,
        scores={"K":9,"RW":9,"M":10,"R":9,"WM":6,"MS":0,"MR":5,"V":3,"A":2,"S":6},
        total=59,
        notes="Moonshot AI (China), April 2026. 1T-parameter open-weight MoE — the most famous Chinese frontier model. Benchmark-competitive with the proprietary frontier on text tasks: SWE-bench Pro 58.6% (ahead of GPT-5.4 and Opus 4.6), SWE-bench Verified 80.2%, GPQA-Diamond 90.5%, AIME 2026 96.4%. Ranked #4 of 346 models and #1 open-weight on Artificial Analysis. Text-first: limited native vision/audio keeps its CHC-breadth score below the multimodal frontier despite elite coding/reasoning.",
    ),
    AGIItem(
        model="Kimi K3", year=2026, month=7,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":7,"MS":0,"MR":6,"V":4,"A":3,"S":6},
        total=66,
        notes="Moonshot AI (China), mid-2026. 2.8T-parameter open-weight MoE — #3 overall on the Artificial Analysis Intelligence Index, ahead of every proprietary model except Claude Fable 5 and GPT-5.6 Sol, and the top open-weight model. Frontier-level knowledge and reasoning; still text-centric, so native vision/audio breadth trails the fully-multimodal leaders.",
    ),
    AGIItem(
        model="GPT-5.6 Sol", year=2026, month=7,
        scores={"K":10,"RW":10,"M":10,"R":9,"WM":8,"MS":0,"MR":7,"V":8,"A":7,"S":6},
        total=75,
        notes="OpenAI, general availability 9 July 2026. Top overall on the LLM Stats snapshot (57.2); Artificial Analysis Intelligence 59 / Agentic 54.0. Its sibling GPT-5.5 Pro leads FrontierMath Tier 4 (39.6%). Strong across reasoning, coding and multimodality.",
    ),
    AGIItem(
        model="Claude Opus 5", year=2026, month=7,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":8,"MS":0,"MR":7,"V":8,"A":8,"S":5},
        total=76,
        notes="Anthropic, 24 July 2026. Top model overall on Artificial Analysis's rebased leaderboard (Intelligence Index 61) and leads the Agentic Index (55.3). Frontier reasoning + agentic tool-use with strong multimodal (vision + audio). MS (persistent long-term memory) remains the shared architectural bottleneck for this LLM generation.",
    ),
    AGIItem(
        model="Gemini 3.6 Flash", year=2026, month=7,
        scores={"K":9,"RW":9,"M":9,"R":8,"WM":6,"MS":0,"MR":5,"V":7,"A":6,"S":7},
        total=66,
        notes="Google DeepMind, 21 July 2026. The newest Gemini release — a fast, low-cost 'workhorse' model with improved coding, knowledge and multimodal performance and ~17% lower token use than 3.5 Flash. Not the flagship (the Gemini Pro line was last updated Feb 2026). High Speed (S) is its distinguishing strength.",
    ),
    AGIItem(
        model="Grok 4.5", year=2026,
        scores={"K":9,"RW":9,"M":10,"R":9,"WM":7,"MS":0,"MR":6,"V":7,"A":5,"S":6},
        total=68,
        notes="xAI, 2026. Strong agentic/coding: SWE-bench Pro 64.7% and leads Humanity's Last Exam (50.7%). Notably did NOT publish the classic academic benchmarks (GPQA/MMLU/AIME/SWE-bench Verified/ARC-AGI-2) at launch, reporting agentic/coding evals instead. Real-time knowledge via X integration; multimodal vision.",
    ),
    AGIItem(
        model="Grok 4.6", year=2026, month=8,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":8,"MS":0,"MR":7,"V":7,"A":5,"S":6},
        total=73,
        notes="SpaceXAI (xAI), 12 Aug 2026. Frontier reasoning + agentic coding and long-running tasks; 500K context; text+image input (text-only output). Artificial Analysis Intelligence Index 61 (up from Grok 4.5's 56) — third overall, matching GPT-5.6 Sol and overtaking Kimi K3. CursorBench v3.2 69.9%, DeepSWE 65.9%, APEX-Agents 57.5%, Terminal-Bench 26%. Available in Cursor (acquired by SpaceXAI), Grok Build, API, OpenRouter and Vercel. Native audio (A) still trails the fully-multimodal leaders, so its CHC-breadth score sits just below Opus 5 / GPT-5.6 Sol despite matching them on the intelligence index.",
    ),
    # ── Refresh through September 2026 (added 2026-09-16, web-sourced). An unusually
    # active month: five frontier launches in ten days. Scores remain CHC-breadth
    # approximations (multimodal-weighted), NOT a task-benchmark ranking — which is
    # why a reasoning/math leader can tie a fully-multimodal peer here.
    AGIItem(
        model="Claude Fable 5.1", year=2026, month=9,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":8,"V":9,"A":9,"S":6},
        total=82,
        notes="Anthropic, 1 Sep 2026. Highest score ever on Artificial Analysis's Intelligence Index (66 at max effort), ahead of Claude Opus 5 (63), Claude Fable 5 (62) and GPT-5.6 Sol / Grok 4.6 (61). An incremental but real bump over Fable 5 (juni-2026): fully multimodal (vision + audio), which keeps its CHC-breadth total at the very top, tied with GPT-6 Astra. Fable tier still requires usage credits (not a default/free model). MS (persistent long-term memory) remains unsolved across this generation.",
    ),
    AGIItem(
        model="Gemini 3.8 Flash", year=2026, month=9,
        scores={"K":9,"RW":9,"M":9,"R":8,"WM":6,"MS":0,"MR":5,"V":8,"A":7,"S":8},
        total=69,
        notes="Google DeepMind, 2 Sep 2026. Latest fast, low-cost 'workhorse' Flash model (the Gemini Pro flagship line was last updated Feb 2026). Improves on 3.6 Flash in reasoning, coding and multimodal, with Google's characteristic high Speed (S) and strong native vision/audio. A cost/latency-optimized model rather than a frontier flagship, so its breadth total sits below the top-tier launches.",
    ),
    AGIItem(
        model="GPT-6 Astra", year=2026, month=9,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":9,"A":7,"S":7},
        total=82,
        notes="OpenAI, 3 Sep 2026 — billed as its 'most intelligent and aligned' model and the standout September launch. Saturates the hardest reasoning/math/cyber benchmarks: ARC-AGI-3 99.9% (abstract reasoning), FrontierMath Tier 4 97.6%, ExploitBench 100% (vs 78.5% for GPT-5.6 Sol), OSWorld 2.0 72.6% computer-use at ~47% less time per task. 1.05M-token context, knowledge cutoff Apr 2026. Its CHC-breadth total ties Claude Fable 5.1 here because the model card lists text+image input (native audio is not its headline), so audio (A) — weighted equally in this metric — is the one domain where it doesn't top the field despite leading reasoning, math and cyber. On a reasoning-only view it is the clear frontier leader.",
    ),
    # ── Late-September 2026 wave (added 2026-09-29, web-sourced). Opus 5.5 is the
    # acknowledged new frontier leader; Grok 4.7 keeps the xAI line current;
    # DeepSeek V4.1-Flash is the standout Chinese open-weight (cyber + usage share).
    AGIItem(
        model="Claude Opus 5.5", year=2026, month=9,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":9,"A":9,"S":6},
        total=83,
        notes="Anthropic, 22 Sep 2026 — the new frontier leader: widest lead at the top of Artificial Analysis's Intelligence Index in months (~58) and +304 Elo over GPT-6 Astra on GDPval-AA. SWE-bench Multilingual 93.9%, Global-MMLU 94.3%, Terminal-Bench 4.0 66.4%. Fully multimodal (vision + audio), which puts its CHC-breadth total at the very top (83), just above the GPT-6 Astra / Fable 5.1 tie. Honest caveat: indices disagree at the very top — BenchLM's index still puts GPT-5.6 Sol marginally ahead on raw intelligence, and GPT-6 Astra still leads pure reasoning/math saturation. MS (persistent long-term memory) remains 0 for all LLMs this generation.",
    ),
    AGIItem(
        model="Grok 4.7", year=2026, month=9,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":8,"MS":0,"MR":7,"V":7,"A":5,"S":7},
        total=74,
        notes="SpaceXAI (xAI), 21 Sep 2026 — incremental over Grok 4.6 with better agentic coding and roughly a third of Opus 5.5's price ($2/$6). CursorBench 4.0 46.3%, Terminal-Bench 4.0 38.0%, Senior SWE-Bench pass@3 40.0%. Text+image (native audio still trails the fully-multimodal leaders), so its CHC-breadth total sits below the top tier despite strong coding/agentic work.",
    ),
    AGIItem(
        model="DeepSeek V4.1-Flash", year=2026, month=9,
        scores={"K":9,"RW":9,"M":10,"R":9,"WM":6,"MS":0,"MR":5,"V":3,"A":2,"S":8},
        total=61,
        notes="DeepSeek (China), Sep 2026 — an open-weight 'Flash' (fast/cheap) model that jumped from 7th to 1st on the CyberGym vulnerability-discovery test within ten days of release, and led global usage by request share the week of 14 Sep. Elite on cyber/coding and very fast, but text-centric — limited native vision/audio keeps its CHC-breadth total below the multimodal frontier (same honest divergence noted for Kimi). Domain scores here are directional; less public breadth data than the proprietary leaders.",
    ),
    # ── October 2026 wave (added 2026-11-02, web-sourced). Gemini 4 finally
    # refreshes Google's flagship line (Argon GA, then Carbon). OpenAI ships
    # GPT-6.1 Terra after Astra; Moonshot ships Kimi K3.1 Pro as the new
    # open-weight Intelligence Index leader. CHC totals remain multimodal-
    # weighted approximations — Artificial Analysis ranks can diverge.
    AGIItem(
        model="Gemini 4 Argon", year=2026, month=10,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":9,"MS":0,"MR":8,"V":9,"A":8,"S":6},
        total=80,
        notes="Google DeepMind, general availability 13 Oct 2026 — first Gemini 4 flagship after a long gap since Gemini 3.1 Pro (Feb). Positioned for long-horizon reasoning across software engineering, enterprise knowledge work and cyber defence. Artificial Analysis Intelligence Index ~50 (High). Fully multimodal; CHC-breadth sits just under the Sep multimodal leaders (Opus 5.5 / Astra / Fable 5.1) and below its sibling Carbon. MS remains 0.",
    ),
    AGIItem(
        model="Kimi K3.1 Pro", year=2026, month=10,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":8,"MS":0,"MR":7,"V":5,"A":3,"S":6},
        total=69,
        notes="Moonshot AI (China), 23 Oct 2026 — successor to Kimi K3 and the new open-weight leader on Artificial Analysis (~46 Intelligence Index at launch, ahead of prior open-weight peers). Stronger agentic/coding and retrieval than K3; still text-first, so native vision/audio keep its CHC-breadth below the fully-multimodal proprietary frontier despite elite text/reasoning. MS remains 0.",
    ),
    AGIItem(
        model="GPT-6.1 Terra", year=2026, month=10,
        scores={"K":10,"RW":10,"M":10,"R":9,"WM":9,"MS":0,"MR":8,"V":9,"A":7,"S":7},
        total=79,
        notes="OpenAI, 26 Oct 2026 — next GPT-6.1 line after GPT-6 Astra (Sep). ~1.1M context; Artificial Analysis Intelligence Index ~51 at Max effort (below Astra Max ~57 on the same board). Strong multimodal text+image; native audio still not its headline vs Claude/Gemini leaders, so CHC-breadth sits a step under Astra/Opus 5.5 despite being the current OpenAI shipping tip. Sibling variants (Terra Pro / Fast / EU) share the same capability class. MS remains 0.",
    ),
    AGIItem(
        model="Gemini 4 Carbon", year=2026, month=10,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":10,"A":9,"S":7},
        total=85,
        notes="Google DeepMind, announced 28 Oct 2026 — billed as Google's strongest model with SOTA cybersecurity and long-horizon capabilities; introductory price matched Argon ($2/$10 per M tokens). As of early Nov 2026 it leads Artificial Analysis's Intelligence Index at High effort (~59) just ahead of Claude Opus 5.5 Max (~58). Fully multimodal with Google's characteristic vision strength; CHC-breadth total edges Opus 5.5 as the new tracker tip. Honest caveats: consumer/dev rollout was still ramping (limited access in places); index leads can shift weekly; MS (persistent long-term memory) remains unsolved for this generation.",
    ),
    # ── November 2026 wave (added 2026-12-11, web-sourced audit). Three new
    # frontier launches, but NONE exceeds Gemini 4 Carbon (85) on this multimodal
    # CHC-breadth scale: they advance the reasoning/text Intelligence Index (Fable
    # 5.2 now leads it) — a DIFFERENT axis the tracker weights V+A equally against.
    # Carbon remains the tracker tip. Scores stay neutral (reasoning-index leader
    # ≠ breadth leader) and consistent with the Sep/Oct siblings above.
    AGIItem(
        model="Claude Fable 5.2", year=2026, month=11,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":9,"A":9,"S":6},
        total=83,
        notes="Anthropic, 9 Nov 2026 (API; sibling Claude Mythos 5.2 same day) — successor to Fable 5.1. Now the leader of Artificial Analysis's Intelligence Index v5 (~65 at Max effort, ahead of GPT-6.2 Astra ~62), and tops factual-accuracy (79% vs Astra 69%) and FrontierCode 2.0 coding (49.1%). Fully multimodal (vision + audio). Honest axis note: it leads the reasoning/text index, but on this multimodal-weighted CHC-breadth metric its total (83, tied with Opus 5.5) sits just BELOW Gemini 4 Carbon (85) because Google still leads native vision (V). High cost at max effort (~$26/task). MS remains 0.",
    ),
    AGIItem(
        model="GPT-6.2 Astra", year=2026, month=11,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":9,"A":7,"S":7},
        total=82,
        notes="OpenAI, 17 Nov 2026 (with GPT-6.2 Sol) — successor to GPT-6 Astra (Sep) and GPT-6.1 Terra (Oct). #2 on Artificial Analysis's Intelligence Index v5 (~62 Max, just behind Fable 5.2 ~65); some Dec snapshots put it marginally top (~61.8). Leads several vendor-reported agentic/science/legal evals (Agents' Last Exam, GDPval v2, Harvey LAB-AA, Terminal-Bench-Science) — many from OpenAI's own charts, not independent. Text+image headline (native audio still not its focus), so audio (A, weighted equally here) keeps its CHC-breadth total at 82 — frontier reasoning, breadth just under the fully-multimodal Carbon. MS remains 0.",
    ),
    AGIItem(
        model="Gemini 4 Neon", year=2026, month=11,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":9,"MS":0,"MR":8,"V":9,"A":8,"S":9},
        total=83,
        notes="Google DeepMind, general availability 18 Nov 2026 — a FAST, cost-competitive mid-tier sibling of Carbon, not a replacement for it. Artificial Analysis Intelligence Index ~61 (#3 behind Fable 5.2 and GPT-6.2 Astra); runs ~110 tok/s (≈2× Carbon's ~57), so its headline is Speed (S). Fully multimodal with strong vision/video (LVBench 89.0% vs GPT-6.2 Sol 87.6%, Opus 5.5 83.7%). CHC-breadth total 83: higher Speed than Carbon but slightly lower peak working-memory/retrieval, so it sits below Google's own flagship Carbon (85), which remains the tracker tip. MS remains 0.",
    ),
    # ── December 2026 wave (added 2026-12-31, web-sourced audit). Opus 5.6 is the
    # new reasoning/text Intelligence-Index LEADER (AA ~65), GPT-6.3 Astra is the
    # cost-efficiency #2, and Gemini Helium is a high-volume efficiency tier. KEY
    # honest finding (consistent with Oct/Nov): NONE exceeds Gemini 4 Carbon (85)
    # on this multimodal CHC-breadth scale — they advance the reasoning index and
    # cost/throughput, a DIFFERENT axis the tracker weights V+A equally against.
    # Carbon remains the tracker tip. Scores stay neutral (reasoning-index leader
    # ≠ breadth leader). Grok 5 (the model Musk first floated as "Grok 4.8") is now
    # ADDED below: its 31 Dec 2026 public beta has an independent AA index (~60), so
    # unlike the Sep skip it is no longer unverifiable — but that index still places
    # it BELOW Opus 5.6, and its headline "beats everyone" numbers are xAI's own.
    AGIItem(
        model="Claude Opus 5.6", year=2026, month=12,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":9,"A":9,"S":7},
        total=84,
        notes="Anthropic, 21 Dec 2026 (with Claude Sonnet 5.6) — successor to Opus 5.5 and the new leader of Artificial Analysis's Intelligence Index (~65 at max effort, #1 of 100+ models evaluated), at roughly half Claude Fable 5.2's cost per task; pricing unchanged at $4/$20 per M tokens. Terminal-Bench 4.1 ~73% (ahead of Kimi K3.1 Pro ~68%). Fully multimodal (vision + audio). Honest axis note: it tops the reasoning/text index, but on this multimodal-weighted CHC-breadth metric its total (84) sits just BELOW Gemini 4 Carbon (85) because Google still leads native vision (V) — the same reasoning-vs-breadth divergence the tracker documents for Fable 5.2. MS (persistent long-term memory) remains 0 for all LLMs this generation.",
    ),
    AGIItem(
        model="GPT-6.3 Astra", year=2026, month=12,
        scores={"K":10,"RW":10,"M":10,"R":10,"WM":10,"MS":0,"MR":9,"V":9,"A":7,"S":7},
        total=82,
        notes="OpenAI, December 2026 — successor to GPT-6.2 Astra (Nov). Launched at #2 on Artificial Analysis's Intelligence Index (~64 at max effort, one point behind Claude Fable 5.2) at ~4× lower cost per task, and leads Terminal-Bench-Science; Claude Opus 5.6 (21 Dec) then retook #1. Independent caveat: higher hallucination rate than Fable 5.2 on AA-Omniscience (~64% vs 59%). Text+image headline (native audio still not its focus), so audio (A, weighted equally here) holds its CHC-breadth total at 82 — flat vs GPT-6.2 Astra on this axis: the real gains are cost-efficiency and reasoning-index position, not multimodal breadth. MS remains 0.",
    ),
    AGIItem(
        model="Gemini Helium", year=2026, month=12,
        scores={"K":10,"RW":10,"M":10,"R":9,"WM":9,"MS":0,"MR":8,"V":9,"A":8,"S":9},
        total=82,
        notes="Google DeepMind, 18 Dec 2026 — a cost-efficient, high-throughput model built for high-volume workloads and parallel subagents, NOT a replacement for the Gemini 4 Carbon flagship. In Google's own tests it scored ~55 at xhigh on Artificial Analysis's Intelligence Index v5.1 (ahead of its Gemini Hydrogen sibling, Claude Sonnet 5.5 and GPT-6.1 Terra, but below Carbon/Neon) at ~37% lower cost per benchmark task. Fully multimodal with Google's vision strength and high Speed (S); CHC-breadth total 82 sits below Neon (83) and Carbon (85). Early/limited independent data — scores here are directional (same caveat as other fast workhorse tiers). MS remains 0.",
    ),
    AGIItem(
        model="Grok 5", year=2026, month=12,
        scores={"K":9,"RW":9,"M":10,"R":9,"WM":10,"MS":0,"MR":9,"V":8,"A":7,"S":9},
        total=80,
        notes="SpaceXAI (xAI), public beta opened 31 Dec 2026 — the frontier model Musk first floated as \"Grok 4.8\", then shipped/renamed Grok 5 (reported ~1.8T params). KEY honest finding: its INDEPENDENT Artificial Analysis Intelligence Index is ~60 (up sharply from Grok 4.7's ~46), which ranks it roughly 4th and still BELOW Claude Opus 5.6 (~65). xAI's own launch table claims wins over public models on SpaceX/Tesla engineering evals (e.g. 94.8% on a SpaceX guidance-navigation-control eval) and strong agentic terminal benchmarks (Terminal-Bench-Science ~79%, Terminal-Bench 4.1 ~68%) — but these are COMPANY-REPORTED and not independently verified; an independent review has Grok 5 TRAILING Opus 5.6 on HLE-Diamond (60.2% vs 75.9%). Strengths are agentic coding + a 500K context (WM); text+image, with multimodal breadth weaker than the Gemini/Opus leaders. Pricing ~$2/$6 per M tokens (doubles past 256K), beta-gated access. CHC-breadth total 80 sits below the Dec leaders (Opus 5.6 84, GPT-6.3 Astra / Gemini Helium 82) and the tracker tip Gemini 4 Carbon (85): a genuine new frontier entrant, but independent benchmarks do not (yet) put it ahead of them. MS (persistent long-term memory) remains 0.",
        counterpoint="A TV segment reported Grok 5 'surpassing' the top models — but those headline wins (SpaceX/Tesla engineering, agentic terminal tests) come from xAI's OWN launch table and are not independently verified. The independent Artificial Analysis Intelligence Index (~60) still places Grok 5 BELOW Claude Opus 5.6 (~65), GPT-6.3 Astra and Gemini 4 Carbon, and an independent review has it trailing Opus 5.6 on HLE-Diamond (60.2% vs 75.9%). So: a real leap over Grok 4.7 and a strong agentic/coding model, but treat 'beats everyone' as vendor marketing until third parties confirm it.",
    ),
]


async def _ensure_seed():
    """Idempotent seed: upsert each default model by name so updates to
    DEFAULT_DATA are reflected even when the collection already has old entries.
    Manually-added models via POST /api/agi/progress are preserved."""
    if _COL is None:
        return
    try:
        for item in DEFAULT_DATA:
            await _COL.update_one(
                {"model": item.model, "year": item.year},
                {"$set": item.model_dump()},
                upsert=True,
            )
    except Exception:
        pass


@router.get("/progress", response_model=List[AGIItem])
async def get_progress():
    try:
        if _COL is not None:
            await _ensure_seed()
            items = await _COL.find({}, {"_id": 0}).to_list(1000)
            if items:
                # Sort by year then total for stable UI ordering
                items.sort(key=lambda x: (x.get("year", 0), x.get("total", 0)))
            return items
    except Exception:
        pass
    return DEFAULT_DATA


@router.post("/progress", response_model=AGIItem)
async def add_progress(item: AGIItem):
    item.created_at = datetime.utcnow()
    try:
        if _COL is not None:
            await _COL.update_one(
                {"model": item.model, "year": item.year},
                {"$set": item.model_dump()},
                upsert=True,
            )
    except Exception:
        pass
    return item
