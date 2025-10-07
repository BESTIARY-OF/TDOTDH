# TDOTDH Project Organization Structure

This document defines the project folder organization for TDOTDH implementations, following DSSCC architectural patterns.

## Project Hierarchy

```
DSSCC/
├── products/TDOTDH/          ← Product specification (already exists)
└── projects/TDOTDH/          ← Implementation projects
    ├── prototypes/           ← Early experiments and proof-of-concepts
    │   ├── web-designer-v1/  ← First web app prototype
    │   ├── constraint-solver/ ← Mathematical engine experiments
    │   └── config-framework/ ← YAML system prototype
    ├── implementations/      ← Production-ready versions
    │   ├── dungeon-designer/ ← Main web application
    │   ├── game-engine/      ← Roguelike game implementation
    │   └── tools/           ← Supporting utilities
    └── research/            ← Mathematical and design research
        ├── combinatorics/   ← Mathematical proofs and algorithms
        ├── game-design/     ← Design pattern research
        └── user-studies/    ← UX research and testing
```

## Classification System

### Prototypes (`prototypes/`)
- **Purpose**: Experimental implementations, proof-of-concepts, throwaway code
- **Lifecycle**: Short-term, disposable, learning-focused
- **Quality**: Working demos, not production-ready
- **Examples**: First attempts, technology evaluation, concept validation

### Implementations (`implementations/`)
- **Purpose**: Production-ready, maintainable codebases
- **Lifecycle**: Long-term, evolving, user-facing
- **Quality**: Full testing, documentation, deployment-ready
- **Examples**: Released applications, stable APIs, maintained tools

### Research (`research/`)
- **Purpose**: Mathematical foundations, design exploration, academic work
- **Lifecycle**: Reference materials, ongoing investigations
- **Quality**: Documented findings, reproducible results, peer-reviewable
- **Examples**: Algorithm research, mathematical proofs, design studies

## Project Naming Conventions

### Version Suffixes
- **v1, v2, v3**: Sequential prototype versions
- **alpha, beta**: Pre-release implementation stages
- **stable, lts**: Production release classifications

### Descriptive Names
- **web-designer**: Browser-based design tool
- **constraint-solver**: Mathematical validation engine
- **config-framework**: YAML configuration system
- **dungeon-designer**: Complete design application
- **game-engine**: Roguelike gameplay implementation

## Migration Patterns

### Prototype → Implementation
1. **Validation**: Prototype proves concept viability
2. **Architecture**: Design production-ready structure
3. **Implementation**: Rebuild with proper engineering practices
4. **Testing**: Comprehensive test coverage
5. **Documentation**: User and developer documentation
6. **Deployment**: Production infrastructure

### Research → Implementation
1. **Proof**: Mathematical or design concept validation
2. **Algorithm**: Efficient implementation design
3. **Integration**: Incorporation into larger system
4. **Optimization**: Performance and usability improvements

---

**Authority**: DSSCC Project Organization Standards
**Maintained By**: Engineering Department
**Last Updated**: October 7, 2025
