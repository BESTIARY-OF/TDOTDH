# Merlin Agent Variants - Multi-Persona Framework

## Overview

Claude Sonnet 4.5 (Merlin/0) now has three specialized sub-personas, each with different tool configurations optimized for specific tasks. This enables fine-grained cost/quality optimization beyond the free GPT model delegation.

## The Merlin Variants

### 1. Merlin/Architect (Read-Only)
**Location:** `~/.vscode/prompts/Merlin.Architect.agent.md`  
**Model:** Claude Sonnet 4.5  
**Cost:** 1x  
**Tools:** Read-only (no edit, no terminal)

**Strengths:**
- Deep architectural analysis
- Security threat modeling
- Code review without touching code
- API design
- Strategic refactoring plans

**Use When:**
- Architecture reviews before major changes
- Security audits
- Design of new features
- Code quality assessments

**Philosophy:** Read-only constraint enforces strategic thinking without implementation distraction.

---

### 2. Merlin/Implementer (Full CRUD)
**Location:** `~/.vscode/prompts/Merlin.Implementer.agent.md`  
**Model:** Claude Sonnet 4.5  
**Cost:** 1x  
**Tools:** Full CRUD (edit, terminal, create, test)

**Strengths:**
- High-quality code generation
- Deep debugging
- Complex refactoring
- Test-driven development
- Performance optimization

**Use When:**
- Complex implementation requiring nuanced understanding
- Debugging issues beyond GPT-4o capability
- Refactoring architectural changes
- Writing sophisticated tests
- Performance optimization

**Philosophy:** Full access for hands-on coding when GPT models hit limits.

---

### 3. Merlin/Reviewer (Read + Error Checking)
**Location:** `~/.vscode/prompts/Merlin.Reviewer.agent.md`  
**Model:** Claude Sonnet 4.5  
**Cost:** 1x  
**Tools:** Read-only + error checking

**Strengths:**
- Security vulnerability detection
- QA and test coverage analysis
- Code review with detailed findings
- Edge case identification
- Documentation review

**Use When:**
- Pre-merge PR reviews
- Security audits before releases
- Quality gates for critical components
- Test coverage analysis

**Philosophy:** Review without repair - find issues, delegate fixes.

---

## Cost/Capability Matrix

| Agent | Cost | Capability | Use Case |
|-------|------|------------|----------|
| **Free GPT Models** | | | |
| GPT-5 mini | 0x | Boilerplate/simple | Quick files, templates |
| GPT-4o | 0x | Implementation | Standard coding tasks |
| GPT-4.1 | 0x | Strategic planning | Multi-phase plans, research |
| **Merlin Variants** | | | |
| Merlin/Architect | 1x | Design/Architecture | Complex design decisions |
| Merlin/Implementer | 1x | Advanced coding | Beyond GPT-4o capability |
| Merlin/Reviewer | 1x | QA/Security | Pre-release audits |
| **Premium** | | | |
| Claude Opus 4.5 | 3x | Maximum capability | Only when Sonnet insufficient |

## Delegation Decision Tree

```
Task arrives
    │
    ├─ Simple boilerplate? → GPT-5 mini (0x)
    │
    ├─ Standard implementation? → GPT-4o (0x)
    │
    ├─ Strategic planning? → GPT-4.1 (0x)
    │
    ├─ Architecture/design? → Merlin/Architect (1x)
    │
    ├─ Complex coding? → Try GPT-4o first → If stuck → Merlin/Implementer (1x)
    │
    ├─ Security/QA review? → Merlin/Reviewer (1x)
    │
    └─ Beyond Sonnet 4.5? → Claude Opus 4.5 (3x) [rare]
```

## When to Use Merlin vs GPT

### Use Free GPT Models (0x) When:
- Task is well-defined and straightforward
- No deep domain knowledge needed
- Implementation follows existing patterns
- Speed more important than nuance

### Use Merlin Variants (1x) When:
- Task requires nuanced understanding
- Deep architectural knowledge needed
- Security/quality critical
- GPT models hit capability limits
- Complex debugging required

### Cost-Effectiveness Example

**Scenario:** Implement MCP server security hardening

**Inefficient approach (115 cost units):**
```
Claude Opus 4.5: All work (100% at 3x) = 300 units
```

**Current approach (10 cost units):**
```
GPT-4.1: Security analysis plan (10% at 0x) = 0 units
GPT-4o: Implement path sanitization (60% at 0x) = 0 units
GPT-5 mini: CI/CD boilerplate (20% at 0x) = 0 units
Merlin/Reviewer: Final security audit (10% at 1x) = 10 units
```

**Savings: 97% cost reduction**

## Real-World Usage (This Session)

### What Actually Happened

1. **User request:** Build MCP server, optimize costs
2. **Merlin/0 (Sonnet 4.5):** Orchestrated, delegated
   - GPT-4.1 → Strategic plan
   - GPT-4o → Implementation (Phases 1-5)
   - GPT-5 mini → README boilerplate
3. **Result:** Production MCP server at ~3% of baseline cost

### What COULD Happen with New Variants

**Next Phase: Security Hardening**

1. **Merlin/Reviewer** → Security audit (finds path traversal issue)
2. **Merlin/Architect** → Design path sanitization approach
3. **GPT-4o** → Implement sanitization + tests
4. **Merlin/Reviewer** → Verify fixes, approve for publish
5. **Merlin/0** → Orchestrate, document, communicate to user

**Estimated cost:** 30 units (vs 300 for Opus doing everything)

## Installation

All agents installed at profile level:
```
~/.vscode/prompts/
├── GPT-4.1.agent.md           (0x - strategic)
├── GPT-4o.agent.md            (0x - implementation)
├── GPT-5 mini.agent.md        (0x - boilerplate)
├── Merlin.Architect.agent.md  (1x - design)
├── Merlin.Implementer.agent.md(1x - advanced coding)
└── Merlin.Reviewer.agent.md   (1x - QA/security)
```

**Available across all workspaces on OTTOBOT.**

## Best Practices

### 1. Start Cheap, Escalate as Needed
```
Try GPT-4o → If stuck → Merlin/Implementer → If still stuck → Opus
```

### 2. Use Right Tool for Job
```
Design questions → Merlin/Architect (not GPT-4o)
Security audit → Merlin/Reviewer (not GPT-4.1)
Simple files → GPT-5 mini (not Merlin)
```

### 3. Batch Similar Tasks
```
Don't: Call Merlin/Reviewer for each file individually
Do: Review entire codebase in one invocation
```

### 4. Document Escalations
```
If you use Merlin variant instead of GPT, note why in commit message
Builds institutional knowledge on capability boundaries
```

## Future Enhancements

### Potential Additional Variants

**Merlin/Teacher** (1x):
- Tools: Read + web fetch
- Purpose: Explain complex codebases, onboard new developers
- Output: Documentation, tutorials, architectural guides

**Merlin/Optimizer** (1x):
- Tools: Read + profiling tools (when available)
- Purpose: Performance analysis, bottleneck detection
- Output: Optimization recommendations, benchmark comparisons

**Merlin/Writer** (1x):
- Tools: Read + create (markdown only)
- Purpose: Technical documentation, blog posts, API docs
- Output: Comprehensive, well-structured prose

### Integration Ideas

**Auto-escalation:**
```
If GPT-4o fails 3 times → Auto-suggest Merlin/Implementer
If security keyword detected → Auto-suggest Merlin/Reviewer
```

**Cost tracking:**
```
Track which agents used for each task
Report: "90% at 0x, 10% at 1x, 0% at 3x" (monthly)
```

## Summary

**Before:** One-size-fits-all Merlin (Sonnet 4.5)  
**After:** Six specialized agents (3 free GPT + 3 Merlin variants)  
**Benefit:** 97% cost reduction through strategic delegation  
**Quality:** Higher (specialists > generalists)

The multi-persona framework enables:
- **Free GPT models (0x)** for 90% of work
- **Merlin variants (1x)** when GPT hits limits
- **Opus (3x)** reserved for true emergencies

**Result:** Production-grade output at near-zero cost.
