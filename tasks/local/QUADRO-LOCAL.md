# Quadro local — craft-anything

**Objetivo:** quadro do modo local (`tasks/local/`), usado enquanto não há gravação no banco (C77/C88).
**Regra:** `C:/fontes/rules-ai/regras/quadro-sem-banco.md` e `quadro-de-tarefas.md`.
**Nível sem Jev:** padrão C71 (`MEDIO · só Sonnet · effort medium`); Jev não disponível neste projeto.

## Tarefas

| Tarefa | Título | Prioridade | Modelo | Depende de | Status | Em uso por | Etapa |
|---|---|---|---|---|---|---|---|
| **CLONE-FUNCOES-TAREFA-LOCAL** | Recriar funções de trabalho em Rust: skills e workflows, documentos Markdown e automações | 🟡 | — (não reservável) | — | ⬜ Pendente | — (não reservável) | — |
| CLONE-FUNCOES-TAREFA-LOCAL.1 | Ferramentas de skills e workflows — `crates/engine/src/tools/skill_tools.rs` | 🟡 | MEDIO · só Sonnet (effort medium) | — | 🔄 Em progresso (código escrito; falta compilar (Rust não instalado)) | Claude Code (Sonnet · agente 1) (local · main) (desde 2026-12-14 12:25) · 0% | — |
| CLONE-FUNCOES-TAREFA-LOCAL.2 | Ferramentas de documentos Markdown — `crates/engine/src/tools/document_tools.rs` | 🟡 | MEDIO · só Sonnet (effort medium) | — | 🔄 Em progresso (código escrito; falta compilar (Rust não instalado)) | Claude Code (Sonnet · agente 2) (local · main) (desde 2026-12-14 12:25) · 0% | — |
| CLONE-FUNCOES-TAREFA-LOCAL.3 | Ferramentas de automação por agenda — `crates/engine/src/tools/automation_tools.rs` | 🟡 | MEDIO · só Sonnet (effort medium) | — | 🔄 Em progresso (código escrito; falta compilar (Rust não instalado)) | Claude Code (Sonnet · agente 3) (local · main) (desde 2026-12-14 12:25) · 0% | — |
| CLONE-FUNCOES-TAREFA-LOCAL.4 | Registrar as ferramentas em `crates/engine/src/tools/mod.rs` e gerar `docs/tools.md` | 🟡 | MEDIO · só Sonnet (effort medium) | .1, .2, .3 | 🔄 Em progresso | Claude Code (Sonnet · agente 4) (local · main) (desde 2026-12-14 12:30) · 0% | Arquivos: `Cargo.toml`, `crates/engine/Cargo.toml`, `crates/engine/src/registry.rs`, `docs/tool-ids.md`, `docs/file-formats.md` |
